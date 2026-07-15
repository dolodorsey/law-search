# Implementation Map

## Phase 0 - Audit and stabilization

- [x] Confirm canonical and legacy repositories.
- [x] Preserve verified-foundation history.
- [x] Record data and environment risks.
- [x] Define legacy mapping and ADRs.
- [ ] Capture the production deployment URL and screenshots once Vercel access is confirmed.

## Phase 1 - Database and jurisdiction foundation

- [x] Create the V2 migration and local Supabase configuration.
- [x] Model jurisdictions with relationship and geography tables.
- [x] Add profiles, roles, RLS, audit records, and seeded Atlanta stack.
- [ ] Create a dedicated hosted Supabase project after owner cost confirmation.

## Phase 2 - Laws, evidence, and publication

- [x] Separate stable laws from immutable versions.
- [x] Add sources, documents, citations, review records, and hard publication gates.
- [x] Protect published versions from mutation.
- [ ] Human-approve one official-source law per jurisdiction layer.

## Phase 3 - Imports and operations

- [x] CSV/JSON normalization adapters, role-gated staging endpoint, validation records, and staged import schema.
- [ ] Validation, matching, duplicate review, release preflight, publish, and rollback UI.

## Phase 4 - Change monitoring and alerts

- [ ] Source checks, checksums, diffs, status resolver, watch matching, and deduplication.

## Phase 5 - Search, compare, and Ask THE LAW

- [x] Public full-text search and jurisdiction/topic entry points.
- [x] Evidence viewer, version history, and evidence-constrained answer contract.
- [ ] Side-by-side version comparison UI.

## Phase 6 - Mobile and release

- [x] Responsive public/admin shells, Capacitor bundle `com.kollective.thelaw`, CI, and deployment/rollback runbooks.
- [ ] Native project generation, push/deep links, hosted cutover, and production smoke audit.
