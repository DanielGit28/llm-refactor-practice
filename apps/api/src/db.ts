// A plain in-memory "database" so this practice project has zero native
// dependencies (no sqlite/postgres driver to install). It is intentionally
// simple -- the point of this repo is the application code around it, not
// the storage layer.

import type { Order, Comment, LogEntry } from "@practice/shared";
import { hashPassword } from "./auth/password";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  passwordHash: string;
}

export interface AccountRecord {
  userId: string;
  balanceCents: number;
}

export const users: UserRecord[] = [];
export const orders: Order[] = [];
export const comments: Comment[] = [];
export const logs: LogEntry[] = [];
export const accounts: AccountRecord[] = [];

let nextId = 1;
export function generateId(prefix: string): string {
  return `${prefix}_${nextId++}`;
}

function levelFor(i: number): LogEntry["level"] {
  if (i % 17 === 0) return "error";
  if (i % 5 === 0) return "warn";
  return "info";
}

export function seed(): void {
  users.length = 0;
  orders.length = 0;
  comments.length = 0;
  logs.length = 0;
  accounts.length = 0;
  nextId = 1;

  // Seed users. Password for both is "Password123!" hashed with the
  // (intentionally weak) hashing scheme in auth/password.ts.
  const alice: UserRecord = {
    id: generateId("user"),
    name: "Alice Johnson",
    email: "alice@example.com",
    role: "user",
    passwordHash: hashPassword("Password123!")
  };
  const bob: UserRecord = {
    id: generateId("user"),
    name: "Bob Martinez",
    email: "bob@example.com",
    role: "user",
    passwordHash: hashPassword("Password123!")
  };
  const admin: UserRecord = {
    id: generateId("user"),
    name: "Admin Account",
    email: "admin@example.com",
    role: "admin",
    passwordHash: hashPassword("AdminPass456!")
  };
  users.push(alice, bob, admin);

  accounts.push(
    { userId: alice.id, balanceCents: 5000 },
    { userId: bob.id, balanceCents: 12000 },
    { userId: admin.id, balanceCents: 0 }
  );

  orders.push({
    id: generateId("order"),
    userId: alice.id,
    status: "confirmed",
    items: [{ sku: "SKU-1", quantity: 2, unitPriceCents: 1500 }],
    createdAt: new Date().toISOString()
  });
  orders.push({
    id: generateId("order"),
    userId: bob.id,
    status: "pending",
    items: [{ sku: "SKU-2", quantity: 1, unitPriceCents: 4200 }],
    createdAt: new Date().toISOString()
  });

  comments.push({
    id: generateId("comment"),
    authorId: alice.id,
    body: "Great service, thanks!",
    createdAt: new Date().toISOString()
  });
  comments.push({
    id: generateId("comment"),
    authorId: bob.id,
    body: "<b>Loving</b> the new dashboard.",
    createdAt: new Date().toISOString()
  });

  // A realistically large log table so "return everything" is visibly a
  // problem rather than a theoretical one.
  for (let i = 0; i < 600; i++) {
    logs.push({
      id: generateId("log"),
      level: levelFor(i),
      message: `Request handled in ${20 + (i % 50)}ms`,
      timestamp: new Date(Date.now() - i * 60_000).toISOString()
    });
  }
}

seed();
