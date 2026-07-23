import { Router } from "express";
import { users } from "../db";
import { authenticate, type AuthedRequest } from "../middleware/authenticate";
import { recordView } from "../cache";

export const usersRouter = Router();

usersRouter.use(authenticate);

// PLANTED ISSUE (S7, security/high): this returns the full user record --
// including `passwordHash` -- to any authenticated caller. A hash isn't a
// plaintext password, but shipping it to the client at all is unnecessary
// exposure that only helps an attacker (offline cracking) and should never
// leave the server. See ANSWER_KEY.md (S7).
usersRouter.get("/", (_req, res) => {
  res.json({ data: users });
});

usersRouter.get("/:id", (req: AuthedRequest, res) => {
  const user = users.find((u) => u.id === req.params.id);
  if (!user) {
    res.status(404).json({ error: { message: "User not found" } });
    return;
  }
  const views = recordView(user.id);
  const { passwordHash: _passwordHash, ...safeUser } = user;
  res.json({ data: { ...safeUser, profileViews: views } });
});

// PLANTED ISSUE (S8, security/critical): this spreads the entire request
// body onto the stored user record with no field whitelist. A caller can
// PATCH their own user with `{ "role": "admin" }` (or overwrite
// `passwordHash` directly) and grant themselves administrator access --
// classic mass-assignment privilege escalation. There also isn't a check
// that the caller is patching *their own* record. See ANSWER_KEY.md (S8).
usersRouter.patch("/:id", (req: AuthedRequest, res) => {
  const user = users.find((u) => u.id === req.params.id);
  if (!user) {
    res.status(404).json({ error: { message: "User not found" } });
    return;
  }

  Object.assign(user, req.body);

  const { passwordHash: _passwordHash, ...safeUser } = user;
  res.json({ data: safeUser });
});
