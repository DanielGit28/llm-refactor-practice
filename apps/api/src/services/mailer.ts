// Stands in for a transactional email provider. Failures are controlled by
// an env flag so the test suite stays deterministic -- but in production
// this call can and will occasionally fail (rate limits, provider
// downtime, invalid address), which is the point of the planted issue in
// orders.routes.ts (R2): the caller swallows this failure silently.

export async function sendOrderConfirmation(userId: string, orderId: string): Promise<void> {
  if (process.env.SIMULATE_EMAIL_FAILURES === "true") {
    throw new Error(`Email provider rejected confirmation for order ${orderId}`);
  }
  // In real life: call out to an email API here.
  void userId;
  void orderId;
}
