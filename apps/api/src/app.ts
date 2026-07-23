import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth.routes";
import { usersRouter } from "./routes/users.routes";
import { ordersRouter } from "./routes/orders.routes";
import { accountsRouter } from "./routes/accounts.routes";
import { logsRouter } from "./routes/logs.routes";
import { commentsRouter } from "./routes/comments.routes";
import { searchRouter } from "./routes/search.routes";
import { reportsRouter } from "./routes/reports.routes";
import { errorHandler } from "./middleware/errorHandler";

export function createApp() {
  const app = express();

  // PLANTED ISSUE (S4, security/high): `origin: true` reflects whatever
  // Origin header the browser sends back as an allowed origin, and pairs it
  // with `credentials: true`. Combined, this tells browsers it's fine for
  // *any* website to make credentialed requests (cookies/auth headers) to
  // this API on a victim's behalf -- effectively disabling the same-origin
  // protection CORS exists to provide. Should be an explicit allowlist of
  // known frontend origins. See ANSWER_KEY.md (S4).
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json());

  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  app.use("/api/auth", authRouter);
  app.use("/api/users", usersRouter);
  app.use("/api/orders", ordersRouter);
  app.use("/api/accounts", accountsRouter);
  app.use("/api/logs", logsRouter);
  app.use("/api/comments", commentsRouter);
  app.use("/api/search", searchRouter);
  app.use("/api/reports", reportsRouter);

  app.use(errorHandler);

  return app;
}
