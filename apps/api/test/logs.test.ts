import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { seed } from "../src/db";
import { loginAs } from "./helpers";

const app = createApp();

beforeEach(() => {
  seed();
});

describe("logs", () => {
  it("returns log entries as an array", async () => {
    const { token } = await loginAs(app, "alice@example.com");

    const res = await request(app).get("/api/logs").set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0]).toHaveProperty("level");
  });
});
