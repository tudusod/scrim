import { Router } from "express";
import { Team } from "../models/Team.js";
import { User } from "../models/User.js";
import { requireUser } from "./auth.js";
import { createHash, randomBytes } from "node:crypto";
import { Invitation } from "../models/invitation.js";
import { sendInvitationEmail } from "../services/invitation-email.js";
import {
    parseCardImage,
    readCardImage,
    sendStoredCardImage,
} from "../services/card-image.js";

export const teamsRouter = Router();

const directoryPageSize = 18;
const isId = (value) => /^[a-f\d]{24}$/i.test(value);
const playerProjection = {
    fullName: 1,
    jerseyNumber: 1,
    position: 1,
    heightCm: 1,
    hasPhoto: { $eq: [{ $type: "$avatarImage" }, "string"] },
};

teamsRouter.get("/directory", async (req, res) => {
    const page = Number(req.query.page ?? 1);
    const offset = (page - 1) * directoryPageSize;
    if (
        !Number.isSafeInteger(page) ||
        !Number.isSafeInteger(offset) ||
        offset < 0
    )
        return res.sendStatus(400);

    const results = await Team.aggregate([
        { $sort: { name: 1, _id: 1 } },
        { $skip: offset },
        { $limit: directoryPageSize + 1 },
        {
            $project: {
                name: 1,
                school: 1,
                hasLogo: { $eq: [{ $type: "$schoolLogo" }, "string"] },
            },
        },
    ]);
    res.json({
        teams: results.slice(0, directoryPageSize),
        hasNext: results.length > directoryPageSize,
    });
});

teamsRouter.get("/directory/:teamId/logo", async (req, res) => {
    const { teamId } = req.params;
    if (!/^[a-f\d]{24}$/i.test(teamId)) return res.sendStatus(404);

    const team = await Team.findById(teamId).select("schoolLogo").lean();
    return sendStoredCardImage(res, team?.schoolLogo, "public, max-age=60");
});

teamsRouter.get("/directory/:teamId", async (req, res) => {
    if (!isId(req.params.teamId)) return res.sendStatus(404);
    const team = await Team.findById(req.params.teamId)
        .select("name school schoolLogo")
        .lean();
    if (!team) return res.sendStatus(404);
    return res.json({
        _id: team._id,
        name: team.name,
        school: team.school,
        hasLogo: Boolean(team.schoolLogo),
    });
});

async function getProfiles(invitations, coachIds = []) {
    const ids = new Map(coachIds.map((id) => [String(id), id]));
    for (const invite of invitations) {
        if (invite.usedAt && invite.usedBy)
            ids.set(String(invite.usedBy), invite.usedBy);
    }
    if (!ids.size) return new Map();

    const users = await User.aggregate([
        { $match: { _id: { $in: [...ids.values()] } } },
        { $project: playerProjection },
    ]);
    return new Map(users.map(({ _id, ...profile }) => [String(_id), profile]));
}

function getPlayers(invitations, profiles) {
    const players = new Map();
    for (const invite of invitations) {
        if (!invite.usedAt || !invite.usedBy) continue;

        const id = String(invite.usedBy);
        if (players.has(id)) continue;
        const { fullName, ...details } = profiles.get(id) ?? {};
        players.set(id, {
            id,
            name: fullName || invite.name,
            hasPhoto: false,
            ...details,
        });
    }
    return [...players.values()];
}

teamsRouter.use(requireUser);

async function requireRosterAccess(req, res, next) {
    res.set("Cache-Control", "private, no-store");
    const { teamId } = req.params;
    if (!isId(teamId)) return res.sendStatus(404);
    const access =
        req.user.role === "coach"
            ? await Team.exists({ _id: teamId, coachId: req.user.id })
            : await Invitation.exists({
                  teamId,
                  usedBy: req.user.id,
                  usedAt: { $ne: null },
              });
    if (!access) return res.sendStatus(403);
    next();
}

async function rosterMembers(teamId, playerId) {
    const memberships = await Invitation.find({
        teamId,
        usedBy: playerId ?? { $ne: null },
        usedAt: { $ne: null },
    })
        .select("name usedBy")
        .sort({ usedAt: -1 })
        .lean();
    const names = new Map();
    for (const invite of memberships) {
        if (!names.has(String(invite.usedBy)))
            names.set(String(invite.usedBy), invite.name);
    }
    const players = await User.aggregate([
        {
            $match: {
                _id: { $in: memberships.map(({ usedBy }) => usedBy) },
                role: "player",
            },
        },
        { $project: playerProjection },
        { $sort: { fullName: 1, _id: 1 } },
    ]);
    return players.map(({ fullName, ...player }) => ({
        ...player,
        name: fullName || names.get(String(player._id)),
    }));
}

teamsRouter.get("/:teamId/roster", requireRosterAccess, async (req, res) => {
    res.json(await rosterMembers(req.params.teamId));
});

teamsRouter.get(
    "/:teamId/roster/:playerId",
    requireRosterAccess,
    async (req, res) => {
        const { teamId, playerId } = req.params;
        if (!isId(playerId)) return res.sendStatus(404);
        const [player] = await rosterMembers(teamId, playerId);
        return player
            ? res.json({ ...player, canManage: req.user.role === "coach" })
            : res.sendStatus(404);
    }
);

teamsRouter.get(
    "/:teamId/roster/:playerId/photo",
    requireRosterAccess,
    async (req, res) => {
        const { teamId, playerId } = req.params;
        if (
            !isId(playerId) ||
            !(await Invitation.exists({
                teamId,
                usedBy: playerId,
                usedAt: { $ne: null },
            }))
        )
            return res.sendStatus(404);
        const player = await User.findOne({ _id: playerId, role: "player" })
            .select("avatarImage")
            .lean();
        return sendStoredCardImage(
            res,
            player?.avatarImage,
            "private, no-store"
        );
    }
);

teamsRouter.get("/joined", async (req, res) => {
    if (req.user.role !== "player") return res.sendStatus(403);

    const teamIds = await Invitation.distinct("teamId", {
        usedBy: req.user.id,
    });
    const teams = await Team.find({ _id: { $in: teamIds } })
        .select("name school coachId +schoolLogo")
        .sort({ name: 1 })
        .lean();
    const memberships = await Invitation.find({
        teamId: { $in: teams.map((team) => team._id) },
        usedBy: { $ne: null },
        usedAt: { $ne: null },
    })
        .select("teamId name usedBy usedAt")
        .sort({ usedAt: -1 })
        .lean();
    const profiles = await getProfiles(
        memberships,
        teams.map((team) => team.coachId).filter(Boolean)
    );
    const membershipsByTeam = Map.groupBy(memberships, ({ teamId }) =>
        String(teamId)
    );
    return res.json(
        teams.map(({ coachId, ...team }) => ({
            ...team,
            coachName: profiles.get(String(coachId))?.fullName,
            players: getPlayers(
                membershipsByTeam.get(String(team._id)) ?? [],
                profiles
            ),
        }))
    );
});

teamsRouter.post("/join", async (req, res) => {
    if (req.user.role !== "player") return res.sendStatus(403);

    const code =
        typeof req.body?.code === "string"
            ? req.body.code.trim().toLowerCase()
            : "";
    if (!/^[a-f\d]{64}$/.test(code)) return res.sendStatus(400);

    const tokenHash = createHash("sha256").update(code).digest("hex");
    const invite = await Invitation.findOne({
        tokenHash,
        email: req.user.email,
    })
        .select("teamId")
        .lean();
    if (!invite || !(await Team.exists({ _id: invite.teamId })))
        return res.sendStatus(404);

    const now = new Date();
    const accepted = await Invitation.updateOne(
        { _id: invite._id, usedAt: null, expiresAt: { $gt: now } },
        { $set: { usedAt: now, usedBy: req.user.id } }
    );
    if (
        !accepted.modifiedCount &&
        !(await Invitation.exists({ _id: invite._id, usedBy: req.user.id }))
    ) {
        return res.sendStatus(404);
    }

    return res.sendStatus(204);
});

teamsRouter.use((req, res, next) => {
    if (req.user.role !== "coach") return res.sendStatus(403);
    next();
});

teamsRouter.get("/", async (req, res) => {
    const teams = await Team.find({ coachId: req.user.id })
        .select("name school +schoolLogo")
        .sort({ createdAt: -1 })
        .lean();
    const invitations = await Invitation.find({
        teamId: { $in: teams.map((team) => team._id) },
    })
        .select("teamId name email expiresAt usedAt usedBy")
        .sort({ _id: -1 })
        .lean();
    const profiles = await getProfiles(invitations);
    const invitationsByTeam = Map.groupBy(invitations, (invite) =>
        String(invite.teamId)
    );
    res.json(
        teams.map((team) => ({
            ...team,
            coachName: req.user.fullName,
            players: getPlayers(
                invitationsByTeam.get(String(team._id)) ?? [],
                profiles
            ),
            invitations: (invitationsByTeam.get(String(team._id)) ?? []).map(
                (invite) => ({
                    _id: invite._id,
                    name: invite.name,
                    email: invite.email,
                    status: invite.usedAt
                        ? "used"
                        : new Date(invite.expiresAt) <= new Date()
                          ? "expired"
                          : "pending",
                })
            ),
        }))
    );
});

teamsRouter.put("/:teamId/school-logo", parseCardImage, async (req, res) => {
    const { teamId } = req.params;
    if (!/^[a-f\d]{24}$/i.test(teamId)) return res.sendStatus(404);

    const schoolLogo = readCardImage(req);
    if (!schoolLogo) return res.sendStatus(400);

    const result = await Team.updateOne(
        { _id: teamId, coachId: req.user.id },
        { $set: { schoolLogo } }
    );
    return res.sendStatus(result.matchedCount ? 204 : 404);
});

teamsRouter.post("/", async (req, res) => {
    const { name, school } = req.body ?? {};
    if (
        typeof name !== "string" ||
        !name.trim() ||
        name.trim().length > 100 ||
        typeof school !== "string" ||
        !school.trim() ||
        school.trim().length > 120
    ) {
        return res.status(400).json({ error: "Invalid team name or school" });
    }

    const team = await Team.create({ name, school, coachId: req.user.id });
    res.status(201).json({
        _id: team.id,
        name: team.name,
        school: team.school,
    });
});

teamsRouter.post("/:teamId/invitations", async (req, res) => {
    const { teamId } = req.params;
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const email =
        typeof req.body?.email === "string"
            ? req.body.email.trim().toLowerCase()
            : "";

    if (
        !/^[a-f\d]{24}$/i.test(teamId) ||
        (req.body?.name !== undefined && (!name || name.length > 100)) ||
        email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
        return res
            .status(400)
            .json({ error: "Invalid team ID, name or email" });
    }

    const team = await Team.findOne({ _id: teamId, coachId: req.user.id });
    if (!team) {
        return res.status(404).json({ error: "Team not found" });
    }

    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const invite = await Invitation.create({
        teamId: team.id,
        name,
        email,
        tokenHash,
        expiresAt,
    });
    const emailStatus = await sendInvitationEmail({
        id: invite.id,
        email,
        name,
        teamName: team.name,
        token,
    });

    return res
        .status(201)
        .json({ id: invite.id, token, expiresAt, emailStatus });
});

teamsRouter.delete("/:teamId/players/:playerId", async (req, res) => {
    const { teamId, playerId } = req.params;
    if (!/^[a-f\d]{24}$/i.test(teamId) || !/^[a-f\d]{24}$/i.test(playerId)) {
        return res.sendStatus(400);
    }
    if (!(await Team.exists({ _id: teamId, coachId: req.user.id }))) {
        return res.sendStatus(404);
    }

    // Keep redeemed codes used while removing the player's membership.
    await Invitation.updateMany(
        { teamId, usedBy: playerId },
        { $unset: { usedBy: 1 } }
    );
    return res.sendStatus(204);
});

teamsRouter.delete("/:teamId/invitations/:inviteId", async (req, res) => {
    const { teamId, inviteId } = req.params;
    if (!/^[a-f\d]{24}$/i.test(teamId) || !/^[a-f\d]{24}$/i.test(inviteId)) {
        return res.sendStatus(400);
    }
    if (!(await Team.exists({ _id: teamId, coachId: req.user.id }))) {
        return res.sendStatus(404);
    }

    const result = await Invitation.deleteOne({
        _id: inviteId,
        teamId,
        usedAt: null,
    });
    if (result.deletedCount === 0) return res.sendStatus(404);
    return res.sendStatus(204);
});
