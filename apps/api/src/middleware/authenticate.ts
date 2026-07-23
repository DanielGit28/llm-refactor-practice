import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../auth/token";

export interface AuthedRequest extends Request {
  user?: { id: string; role: "user" | "admin" };
}

export function authenticate(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ error: { message: "Missing or malformed Authorization header" } });
    return;
  }

  const token = header.slice("Bearer ".length);
  try {
    const payload = verifyToken(token);
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    res.status(401).json({ error: { message: "Invalid or expired token" } });
  }
}
