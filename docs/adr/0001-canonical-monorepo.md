# ADR 0001: Canonical monorepo

Status: accepted

Use `dolodorsey/law-search` as the only V2 repository. Keep public web and admin as separate Next.js applications with shared domain, database, ingestion, verification, search, notification, UI, and configuration packages. The legacy `rule-radar-app` remains read-only until cutover.
