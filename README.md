# LLM Refactoring Practice Repo

A small, deliberately flawed full-stack TypeScript monorepo for practicing
timed code-audit assessments (the "read an unfamiliar codebase, find the
planted issues, fix them without breaking tests" format).

It's structured like a real (if small) production app: a pnpm workspace
with a Node/Express API, a React/Vite frontend, and a shared types package
-- plus CI config and lint rules that have their own problems to spot.

## Stack

- **apps/api** -- Express + TypeScript, in-memory data store (no real DB,
  so there's nothing native to compile), `vitest` + `supertest` for tests.
- **apps/web** -- React 18 + Vite + TypeScript, `vitest` + Testing Library.
- **packages/shared** -- shared TypeScript types consumed by both apps.

## Setup

```bash
pnpm install
pnpm test        # runs both test suites -- should be fully green out of the box
pnpm dev:api      # http://localhost:4000
pnpm dev:web      # http://localhost:5173 (separate terminal)
```

Seeded accounts (see `apps/api/src/db.ts`):

| Email | Password | Role |
|---|---|---|
| alice@example.com | Password123! | user |
| bob@example.com | Password123! | user |
| admin@example.com | AdminPass456! | admin |

## How to use this for practice

1. Set a timer (60-90 minutes, matching the real assessment format).
2. Read the whole repo before changing anything -- architecture, data flow,
   auth, the test setup, the CI config.
3. Audit for security, performance, reliability, and dev-tooling issues.
   Every category from a typical code-audit assessment is represented here.
4. Fix what you find. Run `pnpm test` after every change -- **all existing
   tests should stay green**; they only cover legitimate/happy-path
   behavior on purpose, so they won't catch the planted issues for you.
5. Write a one-paragraph justification per fix (see the prep guide you
   already have for a template): issue, severity, root cause, impact, fix.
6. Only after your attempt: open `ANSWER_KEY.md` to self-grade.

## A note on one issue

One planted issue (S6, in `search.routes.ts`) can't be fixed as a pure
internal refactor -- the vulnerable behavior (arbitrary JS evaluation) *is*
the feature as originally built, so a correct fix legitimately narrows the
feature's capability. The existing test still passes because it only
exercises the legitimate use case (`field=name`), which the safe
implementation still supports. This mirrors a real, common tension:
sometimes "don't break existing behavior" has to mean "don't break
legitimate existing behavior," not "preserve the vulnerability."

## What's intentionally out of scope

This repo is scoped for a single sitting, not a full production audit.
It won't have every possible issue category (e.g., no infra/deployment
config, no accessibility audit, no full dependency-CVE scan) -- it's built
to give broad, representative coverage across security, performance,
reliability, and tooling in a size you can actually get through.
