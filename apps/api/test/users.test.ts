import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { seed } from "../src/db";
import { loginAs } from "./helpers";

const app = createApp();

beforeEach(() => {
  seed();
});

describe("users", () => {
  it("fetches a user's own profile", async () => {
    const { token, userId } = await loginAs(app, "alice@example.com");

    const res = await request(app).get(`/api/users/${userId}`).set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe("Alice Johnson");
    expect(res.body.data.email).toBe("alice@example.com");
  });

  it("updates the caller's own display name", async () => {
    const { token, userId } = await loginAs(app, "alice@example.com");

    const res = await request(app)
      .patch(`/api/users/${userId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Alice J. Updated" });

    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe("Alice J. Updated");
  });

  it("lists users for an authenticated caller", async () => {
    const { token } = await loginAs(app, "alice@example.com");

    const res = await request(app).get("/api/users").set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.some((u: { email: string }) => u.email === "bob@example.com")).toBe(true);
  });
});
