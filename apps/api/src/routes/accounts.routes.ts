import { Router } from "express";
import { z } from "zod";
import { accounts } from "../db";
import { authenticate, type AuthedRequest } from "../middleware/authenticate";
import { chargeCard } from "../services/paymentGateway";

export const accountsRouter = Router();

accountsRouter.use(authenticate);

function findAccount(userId: string) {
  return accounts.find((a) => a.userId === userId);
}

accountsRouter.get("/:id/balance", (req: AuthedRequest, res) => {
  const account = findAccount(req.params.id);
  if (!account || (req.user!.id !== req.params.id && req.user!.role !== "admin")) {
    res.status(404).json({ error: { message: "Account not found" } });
    return;
  }
  res.json({ data: { balanceCents: account.balanceCents } });
});

const amountSchema = z.object({ amountCents: z.number().int().positive() });

// PLANTED ISSUE (R1, reliability/critical): balance is read, awaited on
// (simulating a real DB round trip), and only then written back. Two
// concurrent withdrawals for the same account both read the pre-withdrawal
// balance, both pass the `>= amount` check, and both succeed -- the account
// can go negative. This is a textbook check-then-act race condition; it
// needs to be a single atomic operation (e.g. a conditional update, or a
// per-account lock/queue), not a read-then-write pair.
// See ANSWER_KEY.md (R1).
accountsRouter.post("/:id/withdraw", async (req: AuthedRequest, res) => {
  if (req.user!.id !== req.params.id) {
    res.status(403).json({ error: { message: "Cannot withdraw from another account" } });
    return;
  }

  const parsed = amountSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { message: "Invalid withdrawal amount" } });
    return;
  }

  const account = findAccount(req.params.id);
  if (!account) {
    res.status(404).json({ error: { message: "Account not found" } });
    return;
  }

  const { amountCents } = parsed.data;
  if (account.balanceCents < amountCents) {
    res.status(400).json({ error: { message: "Insufficient funds" } });
    return;
  }

  // Simulates a real persistence round trip between the check and the
  // write -- the exact window where the race condition becomes real.
  await new Promise((resolve) => setTimeout(resolve, 5));
  account.balanceCents -= amountCents;

  res.json({ data: { balanceCents: account.balanceCents } });
});

// Demonstrates R3 (see services/paymentGateway.ts): this call has no
// timeout, so a slow/hanging payment provider would hang this handler too.
accountsRouter.post("/:id/pay", async (req: AuthedRequest, res) => {
  if (req.user!.id !== req.params.id) {
    res.status(403).json({ error: { message: "Cannot charge another account" } });
    return;
  }

  const parsed = amountSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { message: "Invalid amount" } });
    return;
  }

  const result = await chargeCard(parsed.data.amountCents);
  res.json({ data: result });
});
