import { Router } from "express";
import { z } from "zod";
import { users, accounts, generateId } from "../db";
import { hashPassword, verifyPassword } from "../auth/password";
import { signToken } from "../auth/token";

export const authRouter = Router();

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8)
});

authRouter.post("/register", (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { message: "Invalid registration payload", details: parsed.error.flatten() } });
    return;
  }

  const { name, email, password } = parsed.data;
  if (users.some((u) => u.email === email)) {
    res.status(409).json({ error: { message: "An account with that email already exists" } });
    return;
  }

  const user = {
    id: generateId("user"),
    name,
    email,
    role: "user" as const,
    passwordHash: hashPassword(password)
  };
  users.push(user);
  accounts.push({ userId: user.id, balanceCents: 0 });

  const token = signToken({ sub: user.id, role: user.role });
  res.status(201).json({ data: { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } } });
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

// PLANTED ISSUE (S9, security/high): there is no rate limiting or lockout
// on this endpoint. An attacker can attempt unlimited password guesses per
// account (or spray one common password across every known email) with no
// friction at all. See ANSWER_KEY.md (S9).
authRouter.post("/login", (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { message: "Invalid login payload" } });
    return;
  }

  const { email, password } = parsed.data;
  const user = users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: { message: "Invalid email or password" } });
    return;
  }

  const token = signToken({ sub: user.id, role: user.role });
  res.status(200).json({ data: { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } } });
});
