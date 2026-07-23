import request from "supertest";
import type { Express } from "express";

export async function loginAs(
  app: Express,
  email: string,
  password = "Password123!"
): Promise<{ token: string; userId: string }> {
  const res = await request(app).post("/api/auth/login").send({ email, password });
  if (res.status !== 200) {
    throw new Error(`loginAs(${email}) failed: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return { token: res.body.data.token as string, userId: res.body.data.user.id as string };
}
