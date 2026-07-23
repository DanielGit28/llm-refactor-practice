import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { seed } from "../src/db";
import { loginAs } from "./helpers";

const app = createApp();

beforeEach(() => {
  seed();
});

describe("orders", () => {
  it("creates an order for the authenticated user", async () => {
    const { token } = await loginAs(app, "alice@example.com");

    const res = await request(app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${token}`)
      .send({ items: [{ sku: "SKU-9", quantity: 1, unitPriceCents: 999 }] });

    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe("pending");
    expect(res.body.data.items).toHaveLength(1);
  });

  it("lists the authenticated user's own orders with computed totals", async () => {
    const { token } = await loginAs(app, "alice@example.com");

    const res = await request(app).get("/api/orders").set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0]).toHaveProperty("totalCents");
  });

  it("lets a user fetch their own order by id", async () => {
    const { token } = await loginAs(app, "alice@example.com");
    const list = await request(app).get("/api/orders").set("Authorization", `Bearer ${token}`);
    const ownOrderId = list.body.data[0].id;

    const res = await request(app)
      .get(`/api/orders/${ownOrderId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(ownOrderId);
  });

  it("rejects unauthenticated requests", async () => {
    const res = await request(app).get("/api/orders");
    expect(res.status).toBe(401);
  });
});
