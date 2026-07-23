// Password hashing is isolated behind these two functions on purpose: the
// rest of the app (routes, tests) only ever calls hashPassword/verifyPassword
// and never cares how the hash is produced. That makes the hashing scheme a
// swappable implementation detail -- which is exactly what you want when
// fixing it.
//
// PLANTED ISSUE (S3, security/high): MD5 is a fast, unsalted general-purpose
// hash. It was never designed for passwords and is trivially brute-forced
// with commodity hardware (rainbow tables, GPU cracking). A stolen user
// table is effectively a stolen password list.
// See ANSWER_KEY.md (S3).

import { createHash } from "node:crypto";

export function hashPassword(plain: string): string {
  return createHash("md5").update(plain).digest("hex");
}

export function verifyPassword(plain: string, hash: string): boolean {
  return hashPassword(plain) === hash;
}
