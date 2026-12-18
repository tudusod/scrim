import { Router } from "express";
import { Match } from "../models/Match.js";
import { Team } from "../models/Team.js";
import { requireUser } from "./auth.js";

export const matchesRouter = Router();

const isId = (value) =>
    typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
const listingFields =
    "teamId teamName school grade division teamGender startsAt venue status";

function text(value, limit) {
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    return trimmed.length <= limit ? trimmed : null;
}

function parseStart(value) {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)
    )
        return null;
    const wallTime = new Date(`${value}:00.000Z`);
    if (
        !Number.isFinite(+wallTime) ||
        wallTime.toISOString().slice(0, 16) !== value
    )
        return null;
    const startsAt = new Date(`${value}:00+08:00`);
    return startsAt > new Date() ? startsAt : null;
}

async function ownedTeam(teamId, coachId) {
    if (!isId(teamId)) return null;
    return Team.findOne({ _id: teamId, coachId }).select("name school").lean();
}

matchesRouter.get("/", async (_req, res) => {
    const matches = await Match.find({
        status: "open",
        startsAt: { $gt: new Date() },
    })
        .select(listingFields)
        .sort({ startsAt: 1, _id: 1 })
        .lean();
    res.json(matches);
});

matchesRouter.use(requireUser, (req, res, next) => {
    if (req.user.role !== "coach") return res.sendStatus(403);
    next();
});

matchesRouter.get("/mine", async (req, res) => {
    const teams = await Team.find({ coachId: req.user.id })
        .select("name")
        .sort({ name: 1 })
        .lean();
    const teamIds = teams.map(({ _id }) => _id);
    const owned = new Set(teamIds.map(String));
    const matches = await Match.find({
        $or: [
            { teamId: { $in: teamIds } },
            { "requests.teamId": { $in: teamIds } },
        ],
    })
        .select(`${listingFields} acceptedRequestId requests +contactPhone`)
        .sort({ startsAt: -1, _id: -1 })
        .lean();

    const now = new Date();
    const posts = [];
    const sent = [];
    for (const {
        requests,
        acceptedRequestId,
        contactPhone,
        ...post
    } of matches) {
        const withStatus = (request) => ({
            ...request,
            status:
                String(request._id) === String(acceptedRequestId)
                    ? "accepted"
                    : post.status !== "open" ||
                        request.startsAt <= now ||
                        post.startsAt <= now
                      ? "closed"
                      : "pending",
        });
        if (post.status !== "deleted" && owned.has(String(post.teamId)))
            posts.push({
                ...post,
                contactPhone,
                requests: requests.map(withStatus),
            });
        for (const request of requests) {
            if (!owned.has(String(request.teamId))) continue;
            const details = withStatus(request);
            sent.push({
                post,
                request: details,
                contactPhone:
                    details.status === "accepted" ? contactPhone : undefined,
            });
        }
    }
    res.json({ teams, posts, sent });
});

matchesRouter.post("/", async (req, res) => {
    const {
        teamId,
        grade: rawGrade,
        startsAt: rawStart,
        venue: rawVenue,
        division,
        teamGender,
        contactPhone: rawPhone,
    } = req.body ?? {};
    const grade = text(rawGrade, 50);
    const startsAt = parseStart(rawStart);
    const venue = text(rawVenue ?? "", 120);
    const contactPhone = text(rawPhone ?? "", 24)?.replace(/[\s-]/g, "");
    if (
        !["Дунд анги", "Ахлах анги"].includes(grade) ||
        !startsAt ||
        venue === null ||
        !["D1", "D2", "both"].includes(division) ||
        !["boys", "girls", "mixed"].includes(teamGender) ||
        !contactPhone ||
        !/^(?:\+976)?\d{8}$/.test(contactPhone)
    ) {
        return res.sendStatus(400);
    }
    const team = await ownedTeam(teamId, req.user.id);
    if (!team) return res.sendStatus(403);

    try {
        await Match.create({
            teamId: team._id,
            teamName: team.name,
            school: team.school,
            grade,
            startsAt,
            venue,
            division,
            teamGender,
            contactPhone,
        });
        return res.sendStatus(201);
    } catch (error) {
        if (error.code === 11000) return res.sendStatus(409);
        throw error;
    }
});

matchesRouter.delete("/:matchId", async (req, res) => {
    const { matchId } = req.params;
    if (!isId(matchId)) return res.sendStatus(404);

    const teamIds = await Team.distinct("_id", { coachId: req.user.id });
    const ownedMatch = { _id: matchId, teamId: { $in: teamIds } };
    const result = await Match.updateOne(
        { ...ownedMatch, status: "open" },
        { $set: { status: "deleted" }, $unset: { contactPhone: "" } }
    );
    if (result.modifiedCount) return res.sendStatus(204);

    const match = await Match.findOne(ownedMatch).select("status").lean();
    if (!match) return res.sendStatus(404);
    return res.sendStatus(match.status === "deleted" ? 204 : 409);
});

matchesRouter.post("/:matchId/requests", async (req, res) => {
    const { matchId } = req.params;
    if (!isId(matchId)) return res.sendStatus(404);
    const { teamId, startsAt: rawStart, venue: rawVenue } = req.body ?? {};
    const team = await ownedTeam(teamId, req.user.id);
    if (!team) return res.sendStatus(403);

    const match = await Match.findById(matchId)
        .select("teamId startsAt venue")
        .lean();
    if (!match) return res.sendStatus(404);
    if (await Team.exists({ _id: match.teamId, coachId: req.user.id }))
        return res.sendStatus(403);

    const startsAt = rawStart ? parseStart(rawStart) : match.startsAt;
    const venue = text(rawVenue ?? "", 120);
    if (
        !startsAt ||
        startsAt <= new Date() ||
        venue === null ||
        (!venue && !match.venue)
    )
        return res.sendStatus(400);

    const result = await Match.updateOne(
        {
            _id: matchId,
            status: "open",
            startsAt: { $gt: new Date() },
            "requests.teamId": { $ne: team._id },
            "requests.99": { $exists: false },
        },
        {
            $push: {
                requests: {
                    teamId: team._id,
                    teamName: team.name,
                    startsAt,
                    venue: venue || match.venue,
                },
            },
        }
    );
    return res.sendStatus(result.modifiedCount ? 201 : 409);
});

matchesRouter.post("/:matchId/requests/:requestId/accept", async (req, res) => {
    const { matchId, requestId } = req.params;
    if (!isId(matchId) || !isId(requestId)) return res.sendStatus(404);

    const teamIds = await Team.distinct("_id", { coachId: req.user.id });
    const now = new Date();
    const result = await Match.updateOne(
        {
            _id: matchId,
            teamId: { $in: teamIds },
            status: "open",
            startsAt: { $gt: now },
            requests: {
                $elemMatch: { _id: requestId, startsAt: { $gt: now } },
            },
        },
        { $set: { status: "matched", acceptedRequestId: requestId } }
    );
    if (result.modifiedCount) return res.sendStatus(204);

    const alreadyAccepted = await Match.exists({
        _id: matchId,
        teamId: { $in: teamIds },
        acceptedRequestId: requestId,
    });
    return res.sendStatus(alreadyAccepted ? 204 : 409);
});
