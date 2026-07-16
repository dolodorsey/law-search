begin;

create or replace function private.has_blocking_dispute(target_law_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.content_disputes d
    where d.law_id = target_law_id
      and d.blocking
      and d.status in ('open', 'investigating')
  );
$$;

revoke all on function private.has_blocking_dispute(uuid) from public;
grant execute on function private.has_blocking_dispute(uuid) to anon, authenticated;

drop policy if exists laws_public_read on public.laws;
create policy laws_public_read on public.laws
for select to anon, authenticated
using (
  current_version_id is not null
  and exists (
    select 1
    from public.law_versions v
    where v.id = current_version_id
      and v.publication_status = 'published'
  )
  and not private.has_blocking_dispute(laws.id)
);

create or replace view public.published_law_search
with (security_invoker = true)
as
select
  l.id,
  l.canonical_slug,
  l.title,
  l.law_type,
  l.primary_jurisdiction_id,
  j.name as jurisdiction_name,
  j.type as jurisdiction_type,
  v.id as version_id,
  v.official_citation,
  v.legal_status,
  v.effective_from,
  v.published_at,
  v.search_vector,
  s.summary,
  exists (
    select 1
    from public.citations c
    where c.version_id = v.id
      and c.verified_at is not null
  ) as has_verified_evidence
from public.laws l
join public.jurisdictions j on j.id = l.primary_jurisdiction_id
join public.law_versions v
  on v.id = l.current_version_id
 and v.publication_status = 'published'
left join public.law_summaries s
  on s.version_id = v.id
 and s.audience = 'general'
where not private.has_blocking_dispute(l.id);

comment on function private.has_blocking_dispute(uuid) is
  'RLS-safe publication gate. Prevents public roles from needing direct access to dispute records.';

commit;
