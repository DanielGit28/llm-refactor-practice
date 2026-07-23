import { Router } from "express";
import { pbkdf2Sync } from "node:crypto";
import { orders } from "../db";
import { authenticate } from "../middleware/authenticate";

export const reportsRouter = Router();

reportsRouter.use(authenticate);

// PLANTED ISSUE (P3, performance/high): pbkdf2Sync with a large iteration
// count is CPU-bound and synchronous -- it blocks Node's single event loop
// thread for the entire computation. While this runs, the process cannot
// handle *any* other request, including unrelated ones like health checks.
// The fix is to use the async variant (crypto.pbkdf2) or move the work off
// the main thread (a worker thread / job queue), not to make this endpoint
// itself faster.
// See ANSWER_KEY.md (P3).
function computeReportChecksum(input: string): string {
  return pbkdf2Sync(input, "report-salt", 150_000, 32, "sha512").toString("hex");
}

reportsRouter.get("/summary", (_req, res) => {
  const totalOrders = orders.length;
  const totalItems = orders.reduce((sum, o) => sum + o.items.length, 0);
  const checksum = computeReportChecksum(`${totalOrders}:${totalItems}`);

  res.json({ data: { totalOrders, totalItems, checksum } });
});
