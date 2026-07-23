import { Router } from "express";
import { logs } from "../db";
import { authenticate } from "../middleware/authenticate";

export const logsRouter = Router();

logsRouter.use(authenticate);

// PLANTED ISSUE (P2, performance/medium): returns the entire log table on
// every call, with no limit/offset and no upper bound. This repo seeds 600
// rows so it's already noticeable; in a production system a log table can
// easily reach millions of rows, at which point this endpoint (and every
// client that calls it) falls over. Any fix should keep the response a
// plain array so existing callers/tests keep working, just bounded by a
// sane default + explicit limit/offset params.
// See ANSWER_KEY.md (P2).
logsRouter.get("/", (_req, res) => {
  res.json({ data: logs });
});
