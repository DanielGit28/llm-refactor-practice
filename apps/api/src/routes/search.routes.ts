import { Router } from "express";
import { users } from "../db";
import { authenticate } from "../middleware/authenticate";

export const searchRouter = Router();

searchRouter.use(authenticate);

// PLANTED ISSUE (S6, security/critical): `field` is attacker-controlled and
// gets spliced directly into a `new Function(...)` body to do "generic"
// property access. `new Function` compiles and executes arbitrary
// JavaScript -- this is not meaningfully different from `eval`. A request
// like:
//   GET /api/search/users?field=constructor.constructor("return process")().mainModule&contains=x
// escapes the intended property lookup entirely and can lead to remote
// code execution on the server.
//
// The safe fix is a simple whitelist + bracket-notation access
// (`user[field]` where `field` is checked against an allowed list), which
// preserves the exact same `field`/`contains` query contract used by the
// legitimate "search by name" feature -- so no API consumers need to
// change. See ANSWER_KEY.md (S6).
searchRouter.get("/users", (req, res) => {
  const field = String(req.query.field ?? "name");
  const contains = String(req.query.contains ?? "").toLowerCase();

  const getField = new Function("user", `return user.${field}`) as (u: unknown) => unknown;

  const results = users
    .filter((u) => String(getField(u) ?? "").toLowerCase().includes(contains))
    .map(({ passwordHash: _passwordHash, ...safe }) => safe);

  res.json({ data: results });
});
