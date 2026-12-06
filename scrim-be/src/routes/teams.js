import { Router } from "express";
import { Team } from "../models/Team.js";
import { requireUser } from "./auth.js";
import { createHash, randomBytes } from "node:crypto";
import { Invitation } from "../models/invitation.js";
import { sendInvitationEmail } from "../services/invitation-email.js";

export const teamsRouter = Router();

teamsRouter.use(requireUser);

teamsRouter.get("/joined", async (req, res) => {
  if (req.user.role !== "player") return res.sendStatus(403);

  const teamIds = await Invitation.distinct("teamId", { usedBy: req.user.id });
  const teams = await Team.find({ _id: { $in: teamIds } }).select("name school").sort({ name: 1 }).lean();
  return res.json(teams);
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
    .select("teamId name email expiresAt usedAt")
    .sort({ _id: -1 })
    .lean();
  const invitationsByTeam = Map.groupBy(invitations, (invite) => String(invite.teamId));
  res.json(teams.map((team) => ({
    ...team,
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
