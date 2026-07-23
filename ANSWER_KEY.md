# Answer Key

Don't open this until after your timed attempt -- the value of this repo is
in finding these yourself. 20 issues are planted across security,
performance, reliability, and dev tooling. Each is also marked inline in
the code with a `PLANTED ISSUE (ID, ...)` comment, in case you want to
grep for `PLANTED ISSUE` after your attempt instead of reading this list
top to bottom.

Severity is rough (Critical / High / Medium / Low), meant to help you
prioritize under time pressure, not as a formal CVSS score.

---

## Security

**S1 -- IDOR on order lookup (Critical)**
`apps/api/src/routes/orders.routes.ts`, `GET /:id`
Looks up an order by id with no check that `order.userId` matches the
authenticated caller. Any logged-in user can read any other user's order
by guessing/incrementing the id.
*Fix:* check `order.userId === req.user!.id` (or allow admins) before
returning; 404 rather than 403 so the endpoint doesn't confirm existence.

**S2 -- Hardcoded JWT secret, unpinned algorithm (Critical)**
`apps/api/src/auth/token.ts`
`JWT_SECRET` silently falls back to a hardcoded string in any environment,
including production, and `jwt.verify` doesn't restrict `algorithms`.
*Fix:* require `JWT_SECRET` from env in production (dev/test fallback is
fine), and pass `{ algorithms: ["HS256"] }` to `verify`.

**S3 -- Weak password hashing, MD5 (Critical)**
`apps/api/src/auth/password.ts`
MD5 is fast and unsalted -- trivially brute-forced offline if the user
table leaks.
*Fix:* swap the implementation for bcrypt/argon2 (e.g. `bcryptjs`, pure JS,
no native build step). Because callers only use `hashPassword`/
`verifyPassword`, this is a self-contained, one-file fix.

**S4 -- Overly permissive CORS (High)**
`apps/api/src/app.ts`
`cors({ origin: true, credentials: true })` reflects any Origin header and
allows credentialed cross-site requests -- effectively disables the
same-origin protection CORS exists to provide.
*Fix:* explicit allowlist of known frontend origin(s).

**S5 -- Stored XSS via `dangerouslySetInnerHTML` (Critical)**
`apps/web/src/components/CommentList.tsx`
Renders other users' comment bodies as raw HTML. Any comment containing
`<script>` or an event-handler-laden tag executes in every viewer's
session.
*Fix:* render as plain text (`{comment.body}`, safe by default in React),
or sanitize with something like DOMPurify if rich text is a real
requirement.

**S6 -- Unsafe dynamic code execution via `new Function` (Critical)**
`apps/api/src/routes/search.routes.ts`
`field` (attacker-controlled) is spliced into `new Function("user", "return user." + field)`.
This compiles and runs arbitrary JS -- not meaningfully different from `eval`.
*Fix:* whitelist allowed fields and use bracket notation
(`ALLOWED_FIELDS.includes(field) ? user[field] : undefined`). This
preserves the existing `field`/`contains` query contract, so
`search.test.ts` keeps passing -- see the README note on this issue.

**S7 -- Sensitive data exposure (High)**
`apps/api/src/routes/users.routes.ts`, `GET /`
Returns the full user record, including `passwordHash`, to any
authenticated caller.
*Fix:* strip `passwordHash` (and any other internal-only fields) before
sending the response -- same pattern already used in the `GET /:id` and
`PATCH /:id` handlers just below it.

**S8 -- Mass assignment / privilege escalation (Critical)**
`apps/api/src/routes/users.routes.ts`, `PATCH /:id`
`Object.assign(user, req.body)` applies the entire request body with no
field whitelist and no ownership check -- a caller can `PATCH` their own
user with `{"role": "admin"}` and self-promote.
*Fix:* whitelist updatable fields (e.g. `name`, `email` only) and verify
`req.user!.id === req.params.id` (or admin) before applying.

**S9 -- No rate limiting on login (High)**
`apps/api/src/routes/auth.routes.ts`, `POST /login`
No lockout or throttling -- unlimited password guesses per account, or one
common password sprayed across every known email.
*Fix:* add a rate limiter (e.g. `express-rate-limit`) keyed by IP and/or
email, with sensible thresholds (a single successful login in tests stays
unaffected by any reasonable limit).

---

## Performance

**P1 -- N+1 pricing lookups (Medium)**
`apps/api/src/routes/orders.routes.ts`, `GET /`
Each order is priced with its own sequential `await` inside a `for` loop --
N sequential round trips instead of one batched or concurrent lookup.
*Fix:* `Promise.all(own.map(priceOrder))`, or batch the pricing lookup
itself if it were a real downstream call.

**P2 -- Missing pagination on logs (Medium)**
`apps/api/src/routes/logs.routes.ts`
Returns the entire log table (600 seeded rows here; unbounded in
production) on every call.
*Fix:* add `limit`/`offset` query params with a sane default and max,
keeping the response a plain array so `logs.test.ts` (which only checks
"is an array, non-empty") keeps passing.

**P3 -- Blocking synchronous crypto call (High)**
`apps/api/src/routes/reports.routes.ts`
`pbkdf2Sync` with a high iteration count is CPU-bound and blocks Node's
single event-loop thread for its entire duration -- no other request
(including unrelated ones) can be served meanwhile.
*Fix:* use the async `pbkdf2` variant, or move the work to a worker thread
/ background job.

**P4 -- Unbounded in-memory cache (Medium)**
`apps/api/src/cache.ts`
`viewCounts` is a `Map` with no size cap and no eviction -- every distinct
user id ever viewed stays resident forever (slow memory leak in a
long-running process).
*Fix:* bound it (max size + LRU eviction, or a TTL).

---

## Reliability

**R1 -- Race condition on withdrawal (Critical)**
`apps/api/src/routes/accounts.routes.ts`, `POST /:id/withdraw`
Balance is read, awaited on (simulating a DB round trip), then written
back -- classic check-then-act. Two concurrent withdrawals can both pass
the balance check and both succeed, taking the account negative.
*Fix:* make it one atomic operation (e.g. a single conditional update:
`UPDATE ... SET balance = balance - ? WHERE balance >= ?` in a real DB, or
a per-account mutex/queue here).

**R2 -- Silently swallowed error (Medium)**
`apps/api/src/routes/orders.routes.ts`, `POST /`
The confirmation-email call is wrapped in a `try/catch` with an empty
catch block -- no logging, no surfacing. If the mail provider is down,
orders go unconfirmed with zero record anything failed.
*Fix:* at minimum, log the failure; ideally retry or queue it, and make
that failure visible in whatever the team uses for alerting.

**R3 -- No timeout on external call (Medium)**
`apps/api/src/services/paymentGateway.ts` (used by `accounts.routes.ts`, `POST /:id/pay`)
No `AbortController`/timeout around the simulated external call. A slow
or hanging real provider would hang every request that depends on it.
*Fix:* wrap the call with an abort/timeout (e.g. `AbortController` + a
`setTimeout` that calls `.abort()`), and handle the resulting failure
explicitly.

**R4 -- Missing `useEffect` cleanup / interval leak (Medium)**
`apps/web/src/hooks/usePolling.ts`
`setInterval` is started but never cleared. On unmount, the interval keeps
firing, holding a stale closure and potentially calling `setState` on an
unmounted component.
*Fix:* `useEffect(() => { const id = setInterval(...); return () => clearInterval(id); }, [...])`.

---

## Dev tooling / types

**D1 -- `any` at API boundary types (Low/Medium)**
`packages/shared/src/index.ts` -- `Order.items: any[]`, `ApiError.details: any`
Shared types exist but don't constrain the exact fields that matter most
(the request/response payloads crossing the client/server boundary),
silently defeating the point of sharing them.
*Fix:* type `items` as `OrderItem[]`; give `details` a real shape or a
narrower type than `any` (e.g. `unknown` plus a type guard, or a
discriminated union of known error shapes).

**D2 -- CI never runs lint or tests (Medium)**
`.github/workflows/ci.yml`
The pipeline only runs `pnpm build`. A green check only proves the code
compiles -- it says nothing about whether it passes review rules or
actually works.
*Fix:* add `pnpm lint` and `pnpm test` steps (and ideally fail the build on
either).

**D3 -- Hardcoded API base URL (Low)**
`apps/web/src/api/client.ts`
`API_BASE` is a hardcoded `localhost` string instead of build-time config.
Every environment needs a source change and rebuild to point elsewhere.
*Fix:* read from `import.meta.env.VITE_API_BASE` with a local-dev default,
and document the env var in a `.env.example`.

---

## Bonus (tied to D1, not separately scored)

The root `.eslintrc.cjs` has `@typescript-eslint/no-explicit-any` turned
off repo-wide, which is *why* D1 was never caught by lint in the first
place. Worth re-enabling as part of fixing D1, or noting as a follow-up if
you're out of time.
