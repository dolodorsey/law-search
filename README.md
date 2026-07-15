# THE LAW

Evidence-first jurisdiction intelligence for federal, state, county, and municipal law. The system keeps stable law identities separate from immutable versions and never exposes staged or unverified content as published law.

## Workspace

- `apps/web` — public Next.js application and read APIs
- `apps/admin` — role-gated operations console
- `packages/domain` — jurisdiction, status, and Ask contracts
- `packages/ingestion` — CSV/JSON normalization and matching
- `packages/verification` — publication and readiness gates
- `supabase` — schema, RLS, seed data, and database tests
- `docs` — audit, ADRs, implementation map, and runbooks

## Local setup

1. Install Node 22+, pnpm 11, Docker, and the Supabase CLI dependencies.
2. Run `pnpm install --frozen-lockfile`.
3. Copy `.env.example` to `.env.local` and use the values printed by `pnpm db:start`.
4. Run `pnpm db:reset`, then `pnpm dev` or `pnpm dev:admin`.

`pnpm verify` runs lint, type checking, unit tests, and production builds. `pnpm db:test` runs the database contract suite against local Supabase.

No service-role key belongs in either browser application. Hosted environments must use a dedicated THE LAW Supabase project and separate preview/production Vercel projects.
