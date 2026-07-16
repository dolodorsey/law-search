# Environments

| Environment | Data | Deployment rule |
| --- | --- | --- |
| local | Supabase CLI, deterministic seed, synthetic fixtures | No production secrets or public internet exposure. |
| preview | Dedicated non-production Supabase branch/project | Per-branch Vercel preview. No production legal data. |
| staging | Production-like isolated project | Full import/review/release rehearsal. |
| production | Dedicated THE LAW projects | Controlled release only; no shared MCP Gateway dependency. |

Required variables are documented in `.env.example`. Service-role, database, cron, parser, LLM, email, and push credentials are server-only.

## Provisioned Vercel targets

| Application | Project | Project ID | Repository root |
| --- | --- | --- | --- |
| Public web | `the-law-web` | `prj_5yQhz0HU1s14d3TB5s1kQCDFxm6O` | `apps/web` |
| Operations | `the-law-admin` | `prj_hBUgv2PodfEPDeqMctw84ZkOXJCC` | `apps/admin` |

Both projects belong to `DR DORSEY's projects`, use Node.js 22 and Next.js detection, and are connected to `dolodorsey/law-search`. Preview and production environment variables remain intentionally unset until the corresponding dedicated Supabase projects are provisioned.

## Supabase provisioning status

Organization: `THE KOLLECTIVE HOSPITALITY` (`cnwzmvjaoglqfaszuxka`). Staging and production creation is pending confirmation of the quoted recurring cost. The shared MCP Gateway project is not an allowed deployment target.
