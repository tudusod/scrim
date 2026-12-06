import { Router } from "express";
import { Team } from "../models/Team.js";
import { User } from "../models/User.js";
import { requireUser } from "./auth.js";
import { createHash, randomBytes } from "node:crypto";
import { Invitation } from "../models/invitation.js";
import { sendInvitationEmail } from "../services/invitation-email.js";

export const teamsRouter = Router();

async function getProfileNames(invitations, coachIds = []) {
  const ids = new Set(coachIds.map(String));
  for (const invite of invitations) {
    if (invite.usedAt && invite.usedBy) ids.add(String(invite.usedBy));
  }
  if (!ids.size) return new Map();

  const users = await User.find({ _id: { $in: [...ids] } }).select("fullName").lean();
  return new Map(users.map(({ _id, fullName }) => [String(_id), fullName]));
}

function getPlayers(invitations, profileNames) {
  const players = new Map();
  for (const invite of invitations) {
    if (!invite.usedAt || !invite.usedBy) continue;

    const id = String(invite.usedBy);
    if (!players.has(id)) players.set(id, { id, name: profileNames.get(id) || invite.name });
  }
  return [...players.values()];
}

teamsRouter.use(requireUser);

teamsRouter.get("/joined", async (req, res) => {
  if (req.user.role !== "player") return res.sendStatus(403);

  const teamIds = await Invitation.distinct("teamId", { usedBy: req.user.id });
  const teams = await Team.find({ _id: { $in: teamIds } }).select("name school coachId").sort({ name: 1 }).lean();
  const memberships = await Invitation.find({
    teamId: { $in: teams.map((team) => team._id) },
    usedBy: { $ne: null },
    usedAt: { $ne: null },
  }).select("teamId name usedBy usedAt").sort({ usedAt: -1 }).lean();
  const profileNames = await getProfileNames(memberships, teams.map((team) => team.coachId).filter(Boolean));
  const membershipsByTeam = Map.groupBy(memberships, ({ teamId }) => String(teamId));
  return res.json(teams.map(({ coachId, ...team }) => ({
    ...team,
    coachName: profileNames.get(String(coachId)),
    players: getPlayers(membershipsByTeam.get(String(team._id)) ?? [], profileNames),
  })));
});

teamsRouter.post("/join", async (req, res) => {
  if (req.user.role !== "player") return res.sendStatus(403);

  const code = typeof req.body?.code === "string" ? req.body.code.trim().toLowerCase() : "";
  if (!/^[a-f\d]{64}$/.test(code)) return res.sendStatus(400);

  const tokenHash = createHash("sha256").update(code).digest("hex");
  const invite = await Invitation.findOne({ tokenHash, email: req.user.email })
    .select("teamId").lean();
  if (!invite || !(await Team.exists({ _id: invite.teamId }))) return res.sendStatus(404);

  const now = new Date();
  const accepted = await Invitation.updateOne(
    { _id: invite._id, usedAt: null, expiresAt: { $gt: now } },
    { $set: { usedAt: now, usedBy: req.user.id } },
  );
  if (!accepted.modifiedCount && !(await Invitation.exists({ _id: invite._id, usedBy: req.user.id }))) {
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
    .select("name school")
    .sort({ createdAt: -1 })
    .lean();
  const invitations = await Invitation.find({ teamId: { $in: teams.map((team) => team._id) } })
    .select("teamId name email expiresAt usedAt usedBy")
    .sort({ _id: -1 })
    .lean();
  const profileNames = await getProfileNames(invitations);
  const invitationsByTeam = Map.groupBy(invitations, (invite) => String(invite.teamId));
  res.json(teams.map((team) => ({
    ...team,
    coachName: req.user.fullName,
    players: getPlayers(invitationsByTeam.get(String(team._id)) ?? [], profileNames),
    invitations: (invitationsByTeam.get(String(team._id)) ?? []).map((invite) => ({
      _id: invite._id,
      name: invite.name,
      email: invite.email,
      status: invite.usedAt ? "used" : new Date(invite.expiresAt) <= new Date() ? "expired" : "pending",
    })),
  })));
});

teamsRouter.post("/", async (req, res) => {
  const { name, school } = req.body ?? {};
  if (
    typeof name !== "string" || !name.trim() || name.trim().length > 100 ||
    typeof school !== "string" || !school.trim() || school.trim().length > 120
  ) {
    return res.status(400).json({ error: "Invalid team name or school" });
  }

  const team = await Team.create({ name, school, coachId: req.user.id });
  res.status(201).json({ _id: team.id, name: team.name, school: team.school });
});

teamsRouter.post("/:teamId/invitations", async (req, res) => {
  const { teamId } = req.params;
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body?.email === "string"
    ? req.body.email.trim().toLowerCase()
    : "";

  if (!/^[a-f\d]{24}$/i.test(teamId) ||
      (req.body?.name !== undefined && (!name || name.length > 100)) ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Invalid team ID, name or email" });
  }

  const team = await Team.findOne({ _id: teamId, coachId: req.user.id });
  if (!team) {
    return res.status(404).json({ error: "Team not found" });
  }

  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const invite = await Invitation.create({ teamId: team.id, name, email, tokenHash, expiresAt });
  const emailStatus = await sendInvitationEmail({ id: invite.id, email, name, teamName: team.name, token });

  return res.status(201).json({ id: invite.id, token, expiresAt, emailStatus });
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
  await Invitation.updateMany({ teamId, usedBy: playerId }, { $unset: { usedBy: 1 } });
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

  const result = await Invitation.deleteOne({ _id: inviteId, teamId, usedAt: null });
  if (result.deletedCount === 0) return res.sendStatus(404);
  return res.sendStatus(204);
});
