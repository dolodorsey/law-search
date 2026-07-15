# THE LAW V2 Current-State Report

Date: 2026-07-15  
Canonical repository: `dolodorsey/law-search`  
Working branch: `rebuild/jurisdiction-intelligence-v2`

## Repositories and branches

- `law-search/main` is the canonical repository but currently contains one hardcoded Next.js page, Rule Radar branding, illustrative counts, and no committed lockfile or tests.
- `law-search/upgrade/verified-foundation-2026-07` contains a handoff and one migration applied to the shared MCP Gateway database. It measured 711 legacy records and found zero that met its verified-answer gate.
- `rule-radar-app/main` is the legacy deployed shell. It contains hardcoded legal records and counts, Next.js build checks disabled, a static-export Capacitor configuration, and the legacy `com.ruleradar.app` bundle identifier.

## Data and infrastructure

- The connected Supabase organization is `THE KOLLECTIVE HOSPITALITY`.
- No dedicated Supabase project named THE LAW exists.
- Legacy legal data is reported in the shared `MCP Gateway` project; `KHG_CIVIC` contains separate civic tables and is not the V2 target.
- Creating a dedicated project is intentionally deferred until the owner confirms the organization, region, and displayed Supabase cost.
- No local production secrets were found or copied.

## Rebuild decision

Build V2 as an independent schema and application. Preserve the legacy readiness migration under `supabase/legacy_migrations/` for mapping and audit purposes, but do not run it against a fresh V2 database and do not query `rr_*` tables from public code.

## Immediate risks

1. No legacy schema export or data dump is present in either repository.
2. Existing hardcoded records are not safe migration inputs and may include third-party rather than primary official sources.
3. A dedicated Supabase project and Vercel projects require external creation/confirmation.
4. No reviewer identities or publication approvals have been supplied; production seed data must therefore contain no published legal conclusions.

## Safe starting point

The local vertical slice will include reproducible jurisdiction reference data, staged source/candidate fixtures, immutable version controls, publication gates, RLS, public read APIs, and an operations workflow. Synthetic tests may exercise publication, but production seed data remains non-public until a human reviewer approves evidence.
