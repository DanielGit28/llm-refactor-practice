import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { seed } from "../src/db";
import { loginAs } from "./helpers";

const app = createApp();

beforeEach(() => {
  seed();
});

describe("search", () => {
  it("finds users by a substring of their name", async () => {
    const { token } = await loginAs(app, "alice@example.com");

    const res = await request(app)
      .get("/api/search/users")
      .query({ field: "name", contains: "ali" })
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.some((u: { name: string }) => u.name === "Alice Johnson")).toBe(true);
  });

  it("does not return password hashes in results", async () => {
    const { token } = await loginAs(app, "alice@example.com");

    const res = await request(app)
      .get("/api/search/users")
      .query({ field: "name", contains: "a" })
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    for (const user of res.body.data) {
      expect(user).not.toHaveProperty("passwordHash");
    }
  });
});
