-- Applied to MCP Gateway production on 2026-07-10.
-- Source-control copy for THE LAW.

alter table public.rr_law_records
  add column if not exists publication_status text not null default 'draft',
  add column if not exists verification_status text not null default 'unverified',
  add column if not exists last_verified_at timestamptz,
  add column if not exists next_review_at timestamptz,
  add column if not exists risk_level text not null default 'standard',
  add column if not exists source_confidence numeric,
  add column if not exists published_at timestamptz;

alter table public.rr_legal_sources
  add column if not exists authority_level text not null default 'secondary',
  add column if not exists authority_rank smallint not null default 50,
  add column if not exists verification_status text not null default 'unverified',
  add column if not exists last_checked_at timestamptz,
  add column if not exists content_hash text,
  add column if not exists retrieval_metadata jsonb not null default '{}'::jsonb,
  add column if not exists superseded_by_source_id uuid references public.rr_legal_sources(id);

alter table public.rr_citations
  add column if not exists verification_status text not null default 'unverified',
  add column if not exists last_verified_at timestamptz,
  add column if not exists quote_excerpt text;

alter table public.rr_review_queue_items
  add column if not exists priority text not null default 'normal',
  add column if not exists review_reason text,
  add column if not exists due_at timestamptz,
  add column if not exists resolution_note text,
  add column if not exists resolved_at timestamptz;

do $$ begin
  alter table public.rr_law_records add constraint rr_law_records_publication_status_check check (publication_status in ('draft','in_review','approved','published','rejected','archived'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.rr_law_records add constraint rr_law_records_verification_status_check check (verification_status in ('unverified','machine_checked','human_reviewed','attorney_reviewed','disputed','stale'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.rr_law_records add constraint rr_law_records_risk_level_check check (risk_level in ('standard','sensitive','high_stakes'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.rr_law_records add constraint rr_law_records_source_confidence_check check (source_confidence is null or (source_confidence >= 0 and source_confidence <= 1));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.rr_legal_sources add constraint rr_legal_sources_authority_level_check check (authority_level in ('primary_official','primary_court','primary_agency','official_guidance','secondary_authoritative','secondary','unverified'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.rr_legal_sources add constraint rr_legal_sources_authority_rank_check check (authority_rank between 1 and 100);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.rr_legal_sources add constraint rr_legal_sources_verification_status_check check (verification_status in ('unverified','reachable','verified','stale','superseded','broken'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.rr_citations add constraint rr_citations_verification_status_check check (verification_status in ('unverified','verified','stale','broken','disputed'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.rr_review_queue_items add constraint rr_review_queue_priority_check check (priority in ('low','normal','high','urgent'));
exception when duplicate_object then null; end $$;

create index if not exists rr_law_records_publication_idx on public.rr_law_records(publication_status, verification_status, updated_at desc);
create index if not exists rr_law_records_review_due_idx on public.rr_law_records(next_review_at) where next_review_at is not null;
create index if not exists rr_legal_sources_authority_idx on public.rr_legal_sources(authority_level, authority_rank, verification_status);
create index if not exists rr_review_queue_priority_idx on public.rr_review_queue_items(queue_status, priority, due_at);

create or replace view public.rr_v_publication_readiness
with (security_invoker = true)
as
select
  l.id,
  l.law_title,
  l.slug,
  l.law_type,
  l.status as legal_status,
  l.publication_status,
  l.verification_status,
  l.risk_level,
  l.effective_date,
  l.last_verified_at,
  l.next_review_at,
  j.name as jurisdiction_name,
  j.jurisdiction_type,
  coalesce(c.citation_count,0)::int as citation_count,
  coalesce(c.verified_citation_count,0)::int as verified_citation_count,
  coalesce(s.source_count,0)::int as source_count,
  coalesce(s.primary_source_count,0)::int as primary_source_count,
  coalesce(v.version_count,0)::int as version_count,
  ((case when nullif(trim(l.short_summary),'') is not null then 15 else 0 end) +
   (case when nullif(trim(l.long_summary),'') is not null then 10 else 0 end) +
   (case when l.effective_date is not null then 10 else 0 end) +
   (case when coalesce(c.citation_count,0) > 0 then 15 else 0 end) +
   (case when coalesce(c.verified_citation_count,0) > 0 then 10 else 0 end) +
   (case when coalesce(s.source_count,0) > 0 then 15 else 0 end) +
   (case when coalesce(s.primary_source_count,0) > 0 then 15 else 0 end) +
   (case when coalesce(v.version_count,0) > 0 then 5 else 0 end) +
   (case when l.last_verified_at is not null and l.last_verified_at >= now() - interval '90 days' then 5 else 0 end))::int as readiness_score,
  case
    when l.publication_status = 'published'
      and l.verification_status in ('human_reviewed','attorney_reviewed')
      and coalesce(c.verified_citation_count,0) > 0
      and coalesce(s.primary_source_count,0) > 0
      and l.last_verified_at >= now() - interval '90 days'
    then true else false
  end as safe_for_verified_answer
from public.rr_law_records l
join public.rr_jurisdictions j on j.id = l.jurisdiction_id
left join lateral (
  select count(*) as citation_count,
         count(*) filter (where rc.verification_status='verified') as verified_citation_count
  from public.rr_citations rc where rc.law_record_id=l.id
) c on true
left join lateral (
  select count(distinct slr.source_id) as source_count,
         count(distinct slr.source_id) filter (where ls.authority_level in ('primary_official','primary_court','primary_agency')) as primary_source_count
  from public.rr_source_law_records slr
  join public.rr_legal_sources ls on ls.id=slr.source_id
  where slr.law_record_id=l.id
) s on true
left join lateral (
  select count(*) as version_count from public.rr_law_versions lv where lv.law_record_id=l.id
) v on true;

revoke all on public.rr_v_publication_readiness from anon, authenticated;
grant select on public.rr_v_publication_readiness to service_role;

comment on view public.rr_v_publication_readiness is 'Operational readiness score. A record is safe_for_verified_answer only after publication, recent human review, verified citation, and primary-source coverage.';
