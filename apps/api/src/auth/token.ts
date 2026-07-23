// PLANTED ISSUE (S2, security/critical): the signing secret has a hardcoded
// fallback that will silently be used in *any* environment, including
// production, if JWT_SECRET isn't set -- and jwt.verify() below doesn't
// restrict which algorithm it accepts. Without pinning `algorithms`, a
// library misconfiguration (or a token crafted with alg "none" against a
// permissive verifier) can bypass signature checks entirely.
// See ANSWER_KEY.md (S2).

import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "devsecret123";

export interface TokenPayload {
  sub: string;
  role: "user" | "admin";
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "2h" });
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, JWT_SECRET) as TokenPayload;
}
