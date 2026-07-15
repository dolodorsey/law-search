# Rollback runbook

Application rollback and legal-content rollback are separate operations.

## Application

1. Pause new releases and imports.
2. Promote the last verified Vercel deployment.
3. Confirm both applications use the intended Supabase environment.
4. Record the incident and deployment IDs in the audit log.

## Legal content

Published versions are immutable. Never delete or overwrite them. Create a release whose items restore each law's prior approved version, run preflight, publish through the governed function, and retain the failed release and publication events.

## Database

Prefer a forward corrective migration. A physical database restore is reserved for platform-level loss and requires owner approval, a recovery point, and a post-restore publication audit.
