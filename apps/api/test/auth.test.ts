import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { seed } from "../src/db";

const app = createApp();

beforeEach(() => {
  seed();
});

describe("auth", () => {
  it("registers a new user and returns a token", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Carla Diaz",
      email: "carla@example.com",
      password: "SuperSecret1"
    });

    expect(res.status).toBe(201);
    expect(res.body.data.token).toBeTypeOf("string");
    expect(res.body.data.user.email).toBe("carla@example.com");
  });

  it("rejects registration with a duplicate email", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Carla Diaz",
      email: "carla@example.com",
      password: "SuperSecret1"
    });

    const res = await request(app).post("/api/auth/register").send({
      name: "Someone Else",
      email: "carla@example.com",
      password: "AnotherPass1"
    });

    expect(res.status).toBe(409);
  });

  it("logs in a seeded user with the correct password", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "alice@example.com",
      password: "Password123!"
    });

    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeTypeOf("string");
    expect(res.body.data.user.email).toBe("alice@example.com");
  });

  it("rejects login with the wrong password", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "alice@example.com",
      password: "wrong-password"
    });

    expect(res.status).toBe(401);
  });
});
