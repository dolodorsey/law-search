# Environments

| Environment | Data | Deployment rule |
| --- | --- | --- |
| local | Supabase CLI, deterministic seed, synthetic fixtures | No production secrets or public internet exposure. |
| preview | Dedicated non-production Supabase branch/project | Per-branch Vercel preview. No production legal data. |
| staging | Production-like isolated project | Full import/review/release rehearsal. |
| production | Dedicated THE LAW projects | Controlled release only; no shared MCP Gateway dependency. |

Required variables are documented in `.env.example`. Service-role, database, cron, parser, LLM, email, and push credentials are server-only.
