# Deployment runbook

## Preconditions

- Dedicated Supabase project exists for the target environment.
- Migration and database contract tests pass from an empty database.
- `pnpm verify` passes at the release commit.
- Preview and production Vercel projects have only their matching Supabase URL and publishable key.
- No legal version is included unless its publication gate reports zero failures.

## Sequence

1. Apply migrations to the preview Supabase project with `supabase db push --linked`.
2. Deploy both Next.js applications to preview and run the smoke checklist.
3. Record the commit, migration versions, environment, approver, and verification result.
4. Apply the same migrations to production; never edit a previously applied migration.
5. Promote the verified web and admin deployments.
6. Verify Atlanta jurisdiction inheritance, search empty states/results, evidence links, admin role denial, and correction reporting.

## Mobile wrapper

The public web application is the source of truth. Capacitor uses bundle ID `com.kollective.thelaw`; native projects should be generated only after the production URL and deep-link domains are confirmed.
