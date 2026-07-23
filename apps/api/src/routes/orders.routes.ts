import { Router } from "express";
import { z } from "zod";
import { orders, generateId } from "../db";
import { authenticate, type AuthedRequest } from "../middleware/authenticate";
import { sendOrderConfirmation } from "../services/mailer";

export const ordersRouter = Router();

ordersRouter.use(authenticate);

// Simulates a per-order pricing/tax lookup that would realistically be a
// network call to another service (or a separate DB query) in a real
// system. Deliberately has a small fixed cost so the N+1 pattern below is
// measurable rather than theoretical.
async function priceOrder(order: (typeof orders)[number]): Promise<number> {
  await new Promise((resolve) => setTimeout(resolve, 5));
  return order.items.reduce((sum, item) => sum + item.quantity * item.unitPriceCents, 0);
}

// PLANTED ISSUE (P1, performance/medium): each order is priced with its own
// sequential `await` inside the loop. For N orders this is N sequential
// round trips (N * ~5ms here; N * network-latency in a real system) instead
// of one batched lookup or N concurrent ones. It works fine with 2 seed
// orders and gets linearly worse as the table grows.
// See ANSWER_KEY.md (P1).
ordersRouter.get("/", async (req: AuthedRequest, res) => {
  const own = orders.filter((o) => o.userId === req.user!.id);
  const withTotals = [];
  for (const order of own) {
    const totalCents = await priceOrder(order);
    withTotals.push({ ...order, totalCents });
  }
  res.json({ data: withTotals });
});

// PLANTED ISSUE (S1, security/critical): this looks up an order purely by
// its id and never checks that `order.userId` matches the authenticated
// caller. Any logged-in user can read any other user's order by
// incrementing/guessing the id (IDOR). See ANSWER_KEY.md (S1).
ordersRouter.get("/:id", (req: AuthedRequest, res) => {
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) {
    res.status(404).json({ error: { message: "Order not found" } });
    return;
  }
  res.json({ data: order });
});

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        sku: z.string().min(1),
        quantity: z.number().int().positive(),
        unitPriceCents: z.number().int().nonnegative()
      })
    )
    .min(1)
});

// PLANTED ISSUE (R2, reliability/medium): the confirmation email is sent
// inside a try/catch that swallows any failure with no logging and no
// surfacing to the caller. If the mail provider is down, orders silently
// go unconfirmed with zero record that anything went wrong.
// See ANSWER_KEY.md (R2).
//
// This endpoint is also not idempotent: if a client's request times out
// and retries (a very common real-world pattern), a second identical POST
// creates a second, duplicate order rather than returning the original.
ordersRouter.post("/", async (req: AuthedRequest, res) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { message: "Invalid order payload", details: parsed.error.flatten() } });
    return;
  }

  const order = {
    id: generateId("order"),
    userId: req.user!.id,
    status: "pending" as const,
    items: parsed.data.items,
    createdAt: new Date().toISOString()
  };
  orders.push(order);

  try {
    await sendOrderConfirmation(order.userId, order.id);
  } catch {
    // intentionally empty -- see planted issue R2 above
  }

  res.status(201).json({ data: order });
});
