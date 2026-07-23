// Shared types consumed by both apps/api and apps/web.
//
// NOTE: several fields below are typed `any`, which quietly defeats the
// purpose of sharing types in the first place -- callers on both sides get
// no compiler help at exactly the boundary where it matters most.
// Planted issue -- see ANSWER_KEY.md (D1).

export type Role = "user" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface OrderItem {
  sku: string;
  quantity: number;
  unitPriceCents: number;
}

export interface Order {
  id: string;
  userId: string;
  status: "pending" | "confirmed" | "cancelled";
  items: any[]; // should be OrderItem[]
  createdAt: string;
}

export interface Comment {
  id: string;
  authorId: string;
  body: string;
  createdAt: string;
}

export interface LogEntry {
  id: string;
  level: "info" | "warn" | "error";
  message: string;
  timestamp: string;
}

export interface ApiError {
  message: string;
  details?: any; // shape depends entirely on the caller reading the code
}

export interface ApiResponse<T> {
  data: T;
  error?: ApiError;
}
