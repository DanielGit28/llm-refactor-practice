// Stands in for a third-party payment API. In this practice repo it just
// resolves after a short simulated delay -- but the shape of the problem is
// real: any call to a dependency you don't control needs a bound on how
// long you'll wait for it.
//
// PLANTED ISSUE (R3, reliability/medium): chargeCard() has no timeout. In
// production, if the real payment provider hangs (slow network, an
// incident on their end), every request awaiting this call blocks
// indefinitely, tying up connections/handlers until the process runs out
// of capacity. There is no AbortController, no Promise.race with a timeout,
// nothing.
// See ANSWER_KEY.md (R3).

export interface ChargeResult {
  approved: boolean;
  transactionId: string;
}

export async function chargeCard(amountCents: number): Promise<ChargeResult> {
  const simulatedLatencyMs = Number(process.env.PAYMENT_GATEWAY_LATENCY_MS ?? 20);
  await new Promise((resolve) => setTimeout(resolve, simulatedLatencyMs));

  return {
    approved: amountCents > 0,
    transactionId: `txn_${Math.random().toString(36).slice(2, 10)}`
  };
}
