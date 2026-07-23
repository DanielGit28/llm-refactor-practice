import { Router } from "express";
import { z } from "zod";
import { comments, generateId } from "../db";
import { authenticate, type AuthedRequest } from "../middleware/authenticate";

export const commentsRouter = Router();

commentsRouter.use(authenticate);

commentsRouter.get("/", (_req, res) => {
  res.json({ data: comments });
});

const createCommentSchema = z.object({ body: z.string().min(1).max(2000) });

// Comment bodies are stored and returned as-is. That's correct behavior for
// a JSON API -- the API isn't responsible for how a client chooses to
// render text. The actual vulnerability (S5) is on the frontend, which
// renders this field as raw HTML. See apps/web/src/components/CommentList.tsx
// and ANSWER_KEY.md (S5).
commentsRouter.post("/", (req: AuthedRequest, res) => {
  const parsed = createCommentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { message: "Invalid comment" } });
    return;
  }

  const comment = {
    id: generateId("comment"),
    authorId: req.user!.id,
    body: parsed.data.body,
    createdAt: new Date().toISOString()
  };
  comments.push(comment);
  res.status(201).json({ data: comment });
});
