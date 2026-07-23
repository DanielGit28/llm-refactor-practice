import type { Comment as CommentType } from "@practice/shared";

interface CommentListProps {
  comments: CommentType[];
}

// PLANTED ISSUE (S5, security/critical): comment bodies come from other
// users and are rendered via `dangerouslySetInnerHTML` with no
// sanitization. Any user can post a comment containing a <script> tag, an
// onerror-laden <img>, etc., and it will execute in every viewer's browser
// session (stored XSS) -- including reading anything in localStorage
// (see the note in api/client.ts about the auth token) or document.cookie.
// The fix is either to render as plain text (`{comment.body}`, safe by
// default in React) or, if rich text is a real requirement, to sanitize
// with a library like DOMPurify before rendering.
// See ANSWER_KEY.md (S5).
export function CommentList({ comments }: CommentListProps) {
  return (
    <ul className="comment-list">
      {comments.map((comment) => (
        <li key={comment.id} dangerouslySetInnerHTML={{ __html: comment.body }} />
      ))}
    </ul>
  );
}
