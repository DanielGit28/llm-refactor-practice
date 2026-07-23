import type { ApiResponse, Comment as CommentType, LogEntry, Order, User } from "@practice/shared";

// PLANTED ISSUE (D3, dev tooling/low): the API origin is hardcoded instead
// of read from build-time config (e.g. `import.meta.env.VITE_API_BASE`).
// Every environment (local, staging, prod) needs a source change and a
// rebuild just to point at a different backend, and there's no way to
// override it per-deploy. See ANSWER_KEY.md (D3).
const API_BASE = "http://localhost:4000";

// Storing the auth token in localStorage is a common (if imperfect)
// trade-off and isn't treated as a separate planted issue here -- it's
// worth knowing that XSS (S5, in CommentList.tsx) is what actually makes a
// token stored this way exfiltratable, which is part of why S5 is rated as
// critical rather than merely "annoying."
export function setToken(token: string): void {
  localStorage.setItem("token", token);
}

export function clearToken(): void {
  localStorage.removeItem("token");
}

function getToken(): string | null {
  return localStorage.getItem("token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });

  const body = (await res.json()) as ApiResponse<T>;
  if (!res.ok) {
    throw new Error(body.error?.message ?? `Request to ${path} failed with status ${res.status}`);
  }
  return body.data;
}

export async function login(email: string, password: string): Promise<{ token: string; user: User }> {
  return request<{ token: string; user: User }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export async function fetchComments(): Promise<CommentType[]> {
  return request<CommentType[]>("/api/comments");
}

export async function fetchOrder(orderId: string): Promise<Order> {
  return request<Order>(`/api/orders/${orderId}`);
}

export async function searchUsers(field: string, contains: string): Promise<User[]> {
  const query = new URLSearchParams({ field, contains }).toString();
  return request<User[]>(`/api/search/users?${query}`);
}

export async function fetchLogs(): Promise<LogEntry[]> {
  return request<LogEntry[]>("/api/logs");
}
