import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { seed } from "../src/db";
import { loginAs } from "./helpers";

const app = createApp();

beforeEach(() => {
  seed();
});

describe("accounts", () => {
  it("returns the caller's own balance", async () => {
    const { token, userId } = await loginAs(app, "alice@example.com");

    const res = await request(app)
      .get(`/api/accounts/${userId}/balance`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.balanceCents).toBe(5000);
  });

  it("withdraws a valid amount from the caller's own account", async () => {
    const { token, userId } = await loginAs(app, "alice@example.com");

    const res = await request(app)
      .post(`/api/accounts/${userId}/withdraw`)
      .set("Authorization", `Bearer ${token}`)
      .send({ amountCents: 2000 });

    expect(res.status).toBe(200);
    expect(res.body.data.balanceCents).toBe(3000);
  });

  it("rejects a withdrawal larger than the current balance", async () => {
    const { token, userId } = await loginAs(app, "alice@example.com");

    const res = await request(app)
      .post(`/api/accounts/${userId}/withdraw`)
      .set("Authorization", `Bearer ${token}`)
      .send({ amountCents: 999999 });

    expect(res.status).toBe(400);
  });

  it("charges a card via the payment gateway", async () => {
    const { token, userId } = await loginAs(app, "alice@example.com");

    const res = await request(app)
      .post(`/api/accounts/${userId}/pay`)
      .set("Authorization", `Bearer ${token}`)
      .send({ amountCents: 1500 });

    expect(res.status).toBe(200);
    expect(res.body.data.approved).toBe(true);
  });
});
