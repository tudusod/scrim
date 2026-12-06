import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

export const authRouter = Router();

function readCredentials({ email, password } = {}) {
  if (typeof email !== "string" || typeof password !== "string")
    return null;

  email = email.trim().toLowerCase();

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254 ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) return null;

  return { email, password };
}

function readProfile({ familyName, givenName, birthMonth }) {
  if (typeof familyName !== "string" || typeof givenName !== "string" ||
      typeof birthMonth !== "string") return null;
  familyName = familyName.trim();
  givenName = givenName.trim();
  const currentMonth = new Date().toISOString().slice(0, 7);
  if (!familyName || familyName.length > 100 || !givenName || givenName.length > 100 ||
      !/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(birthMonth) || birthMonth > currentMonth) {
    return null;
  }
  return { familyName, givenName, fullName: `${familyName} ${givenName}`, birthMonth };
}

authRouter.post("/sign-up", async (req, res) => {
  const data = readCredentials(req.body ?? {});
  if (!data)
    return res.status(400).json({ error: "Invalid credentials" });

  const profile = readProfile(req.body ?? {});
  if (!profile) return res.status(400).json({ error: "Invalid profile" });

  const { role = "player" } = req.body;
  if (role !== "player" && role !== "coach") {
    return res.status(400).json({ error: "Invalid role" });
  }

  try {
    const user = await User.create({
      email: data.email,
      passwordHash: await bcrypt.hash(data.password, 12),
      role,
      ...profile,
    });

    res.status(201).json({ id: user.id, email: user.email });
  } catch (error) {
    if (error.code === 11000)
      return res.status(409).json({ error: "Email already registered" });

    throw error;
  }
});

export async function requireUser(req, res, next) {
  const token = req.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return res.sendStatus(401);

  let session;
  try {
    session = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    return res.sendStatus(401);
  }

  if (!session || typeof session.sub !== "string" || !/^[a-f\d]{24}$/i.test(session.sub)) {
    return res.sendStatus(401);
  }

  const user = await User.findById(session.sub).select("email role familyName givenName fullName +birthMonth");
  if (!user) return res.sendStatus(401);

  req.user = user;
  next();
}

authRouter.get("/me", requireUser, (req, res) => {
  const { id, email, role, familyName, givenName, fullName, birthMonth } = req.user;
  res.json({ id, email, role, familyName, givenName, fullName, birthMonth });
});

authRouter.patch("/me", requireUser, async (req, res) => {
  const profile = readProfile(req.body ?? {});
  if (!profile) return res.status(400).json({ error: "Invalid profile" });

  const result = await User.updateOne({ _id: req.user.id }, { $set: profile });
  return res.sendStatus(result.matchedCount ? 204 : 401);
});
authRouter.post("/login", async (req, res) => {
  const data = readCredentials(req.body ?? {});
  if (!data)
    return res.status(400).json({ error: "Invalid credentials" });

  const user = await User.findOne({ email: data.email });

  if (!user || !(await bcrypt.compare(data.password, user.passwordHash)))
    return res.status(401).json({ error: "Invalid email or password" });

  res.json({
    token: jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    }),
  });
});
