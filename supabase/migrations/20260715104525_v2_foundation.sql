begin;

create schema if not exists extensions;
create schema if not exists private;
create extension if not exists pgcrypto with schema extensions;
create extension if not exists pg_trgm with schema extensions;

create type public.jurisdiction_type as enum (
  'country', 'federal', 'state', 'territory', 'county', 'municipality', 'district', 'special_authority'
);
create type public.jurisdiction_relationship_type as enum (
  'contains', 'overlaps', 'governed_by', 'part_of'
);
create type public.app_role as enum (
  'authenticated_user', 'data_operator', 'researcher', 'reviewer', 'senior_reviewer', 'publisher', 'admin'
);
create type public.law_type as enum (
  'constitution', 'statute', 'ordinance', 'regulation', 'rule', 'executive_order', 'emergency_order', 'guidance', 'case_effect'
);
create type public.legal_status as enum (
  'draft', 'pending_review', 'approved', 'effective_soon', 'active', 'blocked', 'overturned', 'repealed', 'expired', 'superseded'
);
create type public.publication_status as enum (
  'staged', 'blocked', 'in_review', 'approved', 'scheduled', 'published', 'unpublished', 'archived'
);
create type public.source_authority as enum (
  'official_primary', 'official_secondary', 'authenticated_repository', 'trusted_secondary', 'unsupported'
);
create type public.source_health_state as enum ('healthy', 'degraded', 'failing', 'paused', 'retired');
create type public.retrieval_method as enum ('api', 'json', 'xml', 'rss', 'html', 'pdf', 'csv', 'sftp', 'email', 'manual_upload');
create type public.change_type as enum (
  'metadata_only', 'clarification', 'substantive_amendment', 'effective_date_change', 'status_change', 'source_correction', 'jurisdiction_change'
);
create type public.law_relationship_type as enum (
  'amends', 'repeals', 'supersedes', 'implements', 'preempts', 'enjoins', 'interprets', 'related_to'
);
create type public.review_decision as enum ('approved', 'rejected', 'needs_changes', 'escalated');
create type public.validation_severity as enum ('fatal', 'blocking', 'warning', 'informational');
create type public.workflow_status as enum ('queued', 'processing', 'blocked', 'in_review', 'approved', 'rejected', 'completed', 'cancelled', 'failed');
create type public.notification_frequency as enum ('immediate', 'daily', 'weekly', 'none');

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  onboarding_state jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  granted_by uuid references auth.users(id),
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table public.jurisdictions (
  id uuid primary key default extensions.gen_random_uuid(),
  type public.jurisdiction_type not null,
  name text not null,
  slug text not null unique,
  country_code text not null default 'US' check (country_code ~ '^[A-Z]{2}$'),
  state_code text check (state_code is null or state_code ~ '^[A-Z]{2}$'),
  fips_code text,
  status text not null default 'active' check (status in ('active', 'onboarding', 'retired')),
  valid_from date,
  valid_to date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (valid_to is null or valid_from is null or valid_to > valid_from)
);

create table public.jurisdiction_relationships (
  id uuid primary key default extensions.gen_random_uuid(),
  parent_id uuid not null references public.jurisdictions(id),
  child_id uuid not null references public.jurisdictions(id),
  relationship_type public.jurisdiction_relationship_type not null,
  effective_from date,
  effective_to date,
  evidence_url text,
  created_at timestamptz not null default now(),
  check (parent_id <> child_id),
  check (effective_to is null or effective_from is null or effective_to > effective_from)
);
create unique index jurisdiction_relationship_unique_current
  on public.jurisdiction_relationships(parent_id, child_id, relationship_type)
  where effective_to is null;
create index jurisdiction_relationship_child_idx on public.jurisdiction_relationships(child_id, relationship_type);

create table public.jurisdiction_geographies (
  id uuid primary key default extensions.gen_random_uuid(),
  jurisdiction_id uuid not null references public.jurisdictions(id) on delete cascade,
  geometry_ref text,
  zip_codes text[] not null default '{}',
  latitude numeric(9,6),
  longitude numeric(9,6),
  geocoder_metadata jsonb not null default '{}'::jsonb,
  source_url text,
  created_at timestamptz not null default now()
);
create index jurisdiction_zip_idx on public.jurisdiction_geographies using gin(zip_codes);

create table public.government_bodies (
  id uuid primary key default extensions.gen_random_uuid(),
  jurisdiction_id uuid not null references public.jurisdictions(id),
  name text not null,
  body_type text not null,
  website_url text,
  authority_scope text,
  status text not null default 'active' check (status in ('active', 'retired')),
  created_at timestamptz not null default now(),
  unique (jurisdiction_id, name)
);

create table public.legal_topics (
  id uuid primary key default extensions.gen_random_uuid(),
  parent_topic_id uuid references public.legal_topics(id),
  name text not null,
  slug text not null unique,
  description text,
  public_status text not null default 'public' check (public_status in ('public', 'internal', 'retired')),
  created_at timestamptz not null default now()
);

create table public.government_body_topics (
  government_body_id uuid not null references public.government_bodies(id) on delete cascade,
  topic_id uuid not null references public.legal_topics(id) on delete cascade,
  authority_level text not null,
  primary key (government_body_id, topic_id)
);

create table public.laws (
  id uuid primary key default extensions.gen_random_uuid(),
  canonical_slug text not null unique,
  title text not null,
  law_type public.law_type not null,
  primary_jurisdiction_id uuid not null references public.jurisdictions(id),
  governing_body_id uuid references public.government_bodies(id),
  current_version_id uuid,
  lifecycle_status public.legal_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index laws_jurisdiction_idx on public.laws(primary_jurisdiction_id, lifecycle_status);
create index laws_title_trgm_idx on public.laws using gin(title extensions.gin_trgm_ops);

create table public.law_versions (
  id uuid primary key default extensions.gen_random_uuid(),
  law_id uuid not null references public.laws(id) on delete restrict,
  version_number integer not null check (version_number > 0),
  official_citation text,
  publication_status public.publication_status not null default 'staged',
  legal_status public.legal_status not null default 'draft',
  enacted_at date,
  effective_from date,
  effective_to date,
  blocked_at timestamptz,
  reinstated_at timestamptz,
  repealed_at timestamptz,
  expires_at timestamptz,
  supersedes_version_id uuid references public.law_versions(id),
  content_hash text not null check (content_hash ~ '^sha256:[a-f0-9]{64}$'),
  official_text text,
  parser_version text,
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  search_vector tsvector generated always as (
    to_tsvector('english', coalesce(official_citation, '') || ' ' || coalesce(official_text, ''))
  ) stored,
  unique (law_id, version_number),
  check (effective_to is null or effective_from is null or effective_to > effective_from),
  check (published_at is null or publication_status in ('published', 'unpublished', 'archived'))
);
alter table public.laws
  add constraint laws_current_version_fk foreign key (current_version_id) references public.law_versions(id);
create index law_versions_current_idx on public.law_versions(law_id, publication_status, effective_from desc);
create index law_versions_search_idx on public.law_versions using gin(search_vector);

create table public.law_sections (
  id uuid primary key default extensions.gen_random_uuid(),
  version_id uuid not null references public.law_versions(id) on delete cascade,
  parent_section_id uuid references public.law_sections(id),
  section_identifier text not null,
  heading text,
  text text not null,
  sort_order integer not null default 0,
  unique (version_id, section_identifier)
);

create table public.law_summaries (
  id uuid primary key default extensions.gen_random_uuid(),
  version_id uuid not null references public.law_versions(id) on delete cascade,
  audience text not null default 'general',
  summary text not null,
  key_points jsonb not null default '[]'::jsonb,
  requirements jsonb not null default '[]'::jsonb,
  prohibitions jsonb not null default '[]'::jsonb,
  exceptions jsonb not null default '[]'::jsonb,
  penalties jsonb not null default '[]'::jsonb,
  reviewer_id uuid references auth.users(id),
  reviewed_at timestamptz,
  unique (version_id, audience)
);

create table public.law_applicability (
  id uuid primary key default extensions.gen_random_uuid(),
  law_id uuid not null references public.laws(id) on delete cascade,
  version_id uuid references public.law_versions(id) on delete cascade,
  jurisdiction_id uuid not null references public.jurisdictions(id),
  applies boolean not null default true,
  scope_type text not null default 'general',
  conditions jsonb not null default '[]'::jsonb,
  exclusions jsonb not null default '[]'::jsonb,
  evidence_url text,
  unique (law_id, version_id, jurisdiction_id, scope_type)
);
create index law_applicability_jurisdiction_idx on public.law_applicability(jurisdiction_id, applies);

create table public.law_relationships (
  id uuid primary key default extensions.gen_random_uuid(),
  from_law_id uuid not null references public.laws(id),
  to_law_id uuid not null references public.laws(id),
  relationship_type public.law_relationship_type not null,
  effective_from date,
  effective_to date,
  evidence_citation text not null,
  review_status text not null default 'unresolved' check (review_status in ('unresolved', 'reviewed', 'rejected')),
  reviewer_note text,
  check (from_law_id <> to_law_id)
);

create table public.legal_definitions (
  id uuid primary key default extensions.gen_random_uuid(),
  version_id uuid not null references public.law_versions(id) on delete cascade,
  term text not null,
  definition text not null,
  section_reference text,
  unique (version_id, term)
);

create table public.law_topics (
  law_id uuid not null references public.laws(id) on delete cascade,
  topic_id uuid not null references public.legal_topics(id) on delete cascade,
  confidence numeric(4,3) check (confidence between 0 and 1),
  assigned_by text not null default 'human',
  reviewed_at timestamptz,
  primary key (law_id, topic_id)
);

create table public.legal_sources (
  id uuid primary key default extensions.gen_random_uuid(),
  jurisdiction_id uuid references public.jurisdictions(id),
  government_body_id uuid references public.government_bodies(id),
  name text not null,
  official_url text not null,
  source_type text not null,
  authority_rank public.source_authority not null,
  retrieval_method public.retrieval_method not null,
  cadence text not null default 'manual' check (cadence in ('hourly', 'daily', 'weekly', 'monthly', 'event_driven', 'manual')),
  parser_config jsonb not null default '{}'::jsonb,
  freshness_slo interval,
  terms_and_limits text,
  health_state public.source_health_state not null default 'healthy',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (official_url)
);

create table public.source_documents (
  id uuid primary key default extensions.gen_random_uuid(),
  source_id uuid not null references public.legal_sources(id),
  retrieved_at timestamptz not null,
  published_at timestamptz,
  document_url text not null,
  storage_path text,
  mime_type text not null,
  checksum text not null check (checksum ~ '^sha256:[a-f0-9]{64}$'),
  parser_version text not null,
  metadata jsonb not null default '{}'::jsonb,
  unique (source_id, checksum)
);

create table public.citations (
  id uuid primary key default extensions.gen_random_uuid(),
  law_id uuid not null references public.laws(id) on delete cascade,
  version_id uuid not null references public.law_versions(id) on delete cascade,
  section_id uuid references public.law_sections(id) on delete set null,
  source_document_id uuid not null references public.source_documents(id),
  citation_text text not null,
  locator text not null,
  quotation_span text,
  verified_at timestamptz,
  verified_by uuid references auth.users(id),
  unique (version_id, source_document_id, locator)
);
create index citations_version_idx on public.citations(version_id);

create table public.source_checks (
  id uuid primary key default extensions.gen_random_uuid(),
  source_id uuid not null references public.legal_sources(id),
  checked_at timestamptz not null default now(),
  response_status integer,
  checksum text,
  change_detected boolean not null default false,
  error_details jsonb,
  latency_ms integer,
  next_check_at timestamptz
);
create index source_checks_source_time_idx on public.source_checks(source_id, checked_at desc);

create table public.import_batches (
  id uuid primary key default extensions.gen_random_uuid(),
  import_type text not null,
  source_id uuid references public.legal_sources(id),
  uploaded_by uuid references auth.users(id),
  idempotency_key text not null unique,
  status public.workflow_status not null default 'queued',
  row_count integer not null default 0,
  processed_count integer not null default 0,
  blocked_count integer not null default 0,
  started_at timestamptz,
  completed_at timestamptz,
  rollback_pointer jsonb,
  created_at timestamptz not null default now()
);

create table public.import_items (
  id uuid primary key default extensions.gen_random_uuid(),
  batch_id uuid not null references public.import_batches(id) on delete cascade,
  source_row integer not null,
  original_payload jsonb not null,
  normalized_payload jsonb,
  matching_decision text,
  status public.workflow_status not null default 'queued',
  target_entity_type text,
  target_entity_id uuid,
  created_at timestamptz not null default now(),
  unique (batch_id, source_row)
);

create table public.validation_errors (
  id uuid primary key default extensions.gen_random_uuid(),
  item_id uuid not null references public.import_items(id) on delete cascade,
  rule_code text not null,
  severity public.validation_severity not null,
  field text,
  message text not null,
  suggested_resolution text,
  created_at timestamptz not null default now()
);

create table public.duplicate_candidates (
  id uuid primary key default extensions.gen_random_uuid(),
  import_item_id uuid not null references public.import_items(id) on delete cascade,
  candidate_law_id uuid not null references public.laws(id),
  similarity_score numeric(5,4) not null check (similarity_score between 0 and 1),
  reasons jsonb not null default '[]'::jsonb,
  resolution_state text not null default 'unresolved' check (resolution_state in ('unresolved', 'new_law', 'new_version', 'duplicate', 'related', 'rejected')),
  resolved_by uuid references auth.users(id),
  resolved_at timestamptz
);

create table public.review_queue_items (
  id uuid primary key default extensions.gen_random_uuid(),
  entity_type text not null,
  entity_id uuid not null,
  reason text not null,
  priority integer not null default 50 check (priority between 0 and 100),
  assigned_reviewer uuid references auth.users(id),
  due_at timestamptz,
  status public.workflow_status not null default 'queued',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.verification_reviews (
  id uuid primary key default extensions.gen_random_uuid(),
  entity_type text not null,
  entity_id uuid not null,
  version_id uuid references public.law_versions(id),
  reviewer_id uuid not null references auth.users(id),
  decision public.review_decision not null,
  notes text not null,
  checklist_snapshot jsonb not null,
  reviewed_at timestamptz not null default now()
);

create table public.content_disputes (
  id uuid primary key default extensions.gen_random_uuid(),
  law_id uuid not null references public.laws(id),
  version_id uuid references public.law_versions(id),
  submitted_by uuid references auth.users(id),
  issue_type text not null,
  evidence jsonb not null default '[]'::jsonb,
  status text not null default 'open' check (status in ('open', 'investigating', 'resolved', 'rejected')),
  blocking boolean not null default true,
  resolution text,
  resolved_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create table public.releases (
  id uuid primary key default extensions.gen_random_uuid(),
  name text not null,
  status text not null default 'draft' check (status in ('draft', 'preflight_failed', 'ready', 'published', 'rolled_back')),
  created_by uuid not null references auth.users(id),
  preflight_report jsonb,
  published_at timestamptz,
  rolled_back_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.release_items (
  release_id uuid not null references public.releases(id) on delete cascade,
  version_id uuid not null references public.law_versions(id),
  prior_version_id uuid references public.law_versions(id),
  primary key (release_id, version_id)
);

create table public.publication_events (
  id uuid primary key default extensions.gen_random_uuid(),
  entity_type text not null,
  entity_id uuid not null,
  action text not null,
  actor_id uuid references auth.users(id),
  prior_state jsonb,
  new_state jsonb not null,
  release_id uuid references public.releases(id),
  created_at timestamptz not null default now()
);

create table public.version_diffs (
  id uuid primary key default extensions.gen_random_uuid(),
  prior_version_id uuid not null references public.law_versions(id),
  new_version_id uuid not null references public.law_versions(id),
  prior_hash text not null,
  new_hash text not null,
  change_type public.change_type not null,
  changed_fields jsonb not null default '[]'::jsonb,
  section_operations jsonb not null default '[]'::jsonb,
  reviewed_summary text,
  effective_timing text,
  reviewed_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  unique (prior_version_id, new_version_id)
);

create table public.saved_locations (
  id uuid primary key default extensions.gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  jurisdiction_id uuid not null references public.jurisdictions(id),
  label text not null,
  resolution_metadata jsonb not null default '{}'::jsonb,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index one_default_location_per_user on public.saved_locations(user_id) where is_default;

create table public.saved_laws (
  user_id uuid not null references auth.users(id) on delete cascade,
  law_id uuid not null references public.laws(id) on delete cascade,
  notes text,
  notification_frequency public.notification_frequency not null default 'weekly',
  created_at timestamptz not null default now(),
  primary key (user_id, law_id)
);

create table public.watchlists (
  id uuid primary key default extensions.gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  purpose text,
  digest_preference public.notification_frequency not null default 'weekly',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.watchlist_rules (
  id uuid primary key default extensions.gen_random_uuid(),
  watchlist_id uuid not null references public.watchlists(id) on delete cascade,
  jurisdiction_id uuid references public.jurisdictions(id),
  topic_id uuid references public.legal_topics(id),
  law_id uuid references public.laws(id),
  keyword text,
  industry_profile text,
  event_types public.change_type[] not null default '{}',
  check (num_nonnulls(jurisdiction_id, topic_id, law_id, keyword, industry_profile) > 0)
);

create table public.legal_update_events (
  id uuid primary key default extensions.gen_random_uuid(),
  law_id uuid not null references public.laws(id),
  prior_version_id uuid references public.law_versions(id),
  new_version_id uuid not null references public.law_versions(id),
  event_type public.change_type not null,
  changed_fields jsonb not null default '[]'::jsonb,
  effective_from date,
  severity text not null check (severity in ('none', 'low', 'medium', 'high', 'critical')),
  summary text not null,
  published_at timestamptz not null default now(),
  unique (new_version_id, event_type)
);

create table public.notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  channels jsonb not null default '{"email": true}'::jsonb,
  frequency public.notification_frequency not null default 'weekly',
  quiet_hours jsonb not null default '{}'::jsonb,
  overrides jsonb not null default '{}'::jsonb
);

create table public.notification_deliveries (
  id uuid primary key default extensions.gen_random_uuid(),
  event_id uuid not null references public.legal_update_events(id),
  user_id uuid not null references auth.users(id) on delete cascade,
  channel text not null,
  status text not null default 'queued' check (status in ('queued', 'sent', 'opened', 'failed', 'dismissed')),
  deduplication_key text not null unique,
  sent_at timestamptz,
  opened_at timestamptz,
  failure_details jsonb
);

create table public.correction_requests (
  id uuid primary key default extensions.gen_random_uuid(),
  law_id uuid not null references public.laws(id),
  version_id uuid references public.law_versions(id),
  requested_by uuid references auth.users(id),
  requested_change text not null,
  evidence_url text,
  triage_status text not null default 'new' check (triage_status in ('new', 'investigating', 'resolved', 'rejected')),
  resolution text,
  created_at timestamptz not null default now()
);

create table public.audit_events (
  id uuid primary key default extensions.gen_random_uuid(),
  actor_id uuid references auth.users(id),
  actor_role public.app_role,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  old_state jsonb,
  new_state jsonb,
  reason text,
  occurred_at timestamptz not null default now()
);
create index audit_entity_idx on public.audit_events(entity_type, entity_id, occurred_at desc);

create or replace function private.has_app_role(required_roles public.app_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role = any(required_roles)
  );
$$;
revoke all on function private.has_app_role(public.app_role[]) from public;
grant execute on function private.has_app_role(public.app_role[]) to authenticated;

create or replace function private.version_gate_failures(target_version_id uuid)
returns text[]
language sql
stable
security invoker
set search_path = ''
as $$
  select array_remove(array[
    case when v.official_citation is null or btrim(v.official_citation) = '' then 'missing_citation' end,
    case when v.effective_from is null then 'missing_effective_date' end,
    case when v.official_text is null or btrim(v.official_text) = '' then 'missing_official_text' end,
    case when not exists (
      select 1 from public.citations c
      join public.source_documents d on d.id = c.source_document_id
      join public.legal_sources s on s.id = d.source_id
      where c.version_id = v.id
        and c.verified_at is not null
        and s.authority_rank in ('official_primary', 'official_secondary', 'authenticated_repository')
    ) then 'missing_verified_official_evidence' end,
    case when not exists (
      select 1 from public.law_summaries s
      where s.version_id = v.id and s.reviewer_id is not null and s.reviewed_at is not null
    ) then 'missing_reviewed_summary' end,
    case when not exists (
      select 1 from public.law_applicability a where a.law_id = v.law_id and a.applies
    ) then 'missing_applicability' end,
    case when not exists (
      select 1 from public.verification_reviews r
      where r.version_id = v.id and r.decision = 'approved'
    ) then 'missing_approval' end,
    case when exists (
      select 1 from public.content_disputes d
      where d.version_id = v.id and d.blocking and d.status in ('open', 'investigating')
    ) then 'blocking_dispute' end
  ], null)::text[]
  from public.law_versions v where v.id = target_version_id;
$$;

create or replace function private.protect_published_version()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if old.publication_status = 'published' then
    raise exception using errcode = '55000', message = 'published law versions are immutable';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;
create trigger protect_published_version
before update or delete on public.law_versions
for each row execute function private.protect_published_version();

create or replace function private.publish_version(target_version_id uuid, target_release_id uuid, publication_reason text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  failures text[];
  target_law_id uuid;
  prior_version_id uuid;
  event_id uuid;
  actor uuid := (select auth.uid());
begin
  if actor is null or not private.has_app_role(array['publisher'::public.app_role, 'admin'::public.app_role]) then
    raise exception using errcode = '42501', message = 'publisher role required';
  end if;
  if publication_reason is null or btrim(publication_reason) = '' then
    raise exception using errcode = '22023', message = 'publication reason required';
  end if;
  select private.version_gate_failures(target_version_id) into failures;
  if failures is null then
    raise exception using errcode = 'P0002', message = 'version not found';
  end if;
  if cardinality(failures) > 0 then
    raise exception using errcode = '23514', message = 'publication gate failed', detail = array_to_string(failures, ',');
  end if;
  select v.law_id, l.current_version_id into target_law_id, prior_version_id
  from public.law_versions v join public.laws l on l.id = v.law_id
  where v.id = target_version_id for update of v, l;
  update public.law_versions
    set publication_status = 'published', published_at = now(), reviewed_by = coalesce(reviewed_by, actor), reviewed_at = coalesce(reviewed_at, now())
    where id = target_version_id;
  update public.laws
    set current_version_id = target_version_id,
        lifecycle_status = (select legal_status from public.law_versions where id = target_version_id),
        updated_at = now()
    where id = target_law_id;
  insert into public.release_items(release_id, version_id, prior_version_id)
    values (target_release_id, target_version_id, prior_version_id)
    on conflict do nothing;
  insert into public.publication_events(entity_type, entity_id, action, actor_id, prior_state, new_state, release_id)
    values ('law_version', target_version_id, 'published', actor,
      jsonb_build_object('current_version_id', prior_version_id),
      jsonb_build_object('current_version_id', target_version_id), target_release_id)
    returning id into event_id;
  insert into public.audit_events(actor_id, actor_role, action, entity_type, entity_id, old_state, new_state, reason)
    values (actor, 'publisher', 'law.version_published', 'law_version', target_version_id,
      jsonb_build_object('publication_status', 'approved'),
      jsonb_build_object('publication_status', 'published', 'release_id', target_release_id), publication_reason);
  return event_id;
end;
$$;
revoke all on function private.publish_version(uuid, uuid, text) from public;
grant execute on function private.publish_version(uuid, uuid, text) to authenticated;

create or replace function public.display_status(version_id uuid, as_of timestamptz default now())
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select case
    when publication_status <> 'published' then 'not_public'
    when blocked_at is not null and reinstated_at is null then 'blocked'
    when repealed_at is not null and repealed_at <= as_of then 'repealed'
    when expires_at is not null and expires_at <= as_of then 'expired'
    when effective_from is not null and effective_from > as_of::date then 'effective_soon'
    else 'active'
  end
  from public.law_versions where id = version_id;
$$;

create or replace function public.get_jurisdiction_stack(target_slug text, as_of date default current_date)
returns table (id uuid, slug text, name text, type public.jurisdiction_type, depth integer)
language sql
stable
security invoker
set search_path = ''
as $$
  with recursive stack as (
    select j.id, j.slug, j.name, j.type, 0 as depth
    from public.jurisdictions j where j.slug = target_slug
    union all
    select parent.id, parent.slug, parent.name, parent.type, stack.depth + 1
    from stack
    join public.jurisdiction_relationships rel on rel.child_id = stack.id
      and rel.relationship_type in ('contains', 'part_of')
      and stack.type <> 'federal'
      and (rel.effective_from is null or rel.effective_from <= as_of)
      and (rel.effective_to is null or rel.effective_to > as_of)
    join public.jurisdictions parent on parent.id = rel.parent_id
  )
  select distinct on (stack.id) stack.id, stack.slug, stack.name, stack.type, stack.depth
  from stack
  order by stack.id, stack.depth;
$$;

create view public.published_law_search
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
  exists(select 1 from public.citations c where c.version_id = v.id and c.verified_at is not null) as has_verified_evidence
from public.laws l
join public.jurisdictions j on j.id = l.primary_jurisdiction_id
join public.law_versions v on v.id = l.current_version_id and v.publication_status = 'published'
left join public.law_summaries s on s.version_id = v.id and s.audience = 'general'
where not exists (
  select 1 from public.content_disputes d
  where d.law_id = l.id and d.blocking and d.status in ('open', 'investigating')
);

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.jurisdictions enable row level security;
alter table public.jurisdiction_relationships enable row level security;
alter table public.jurisdiction_geographies enable row level security;
alter table public.government_bodies enable row level security;
alter table public.legal_topics enable row level security;
alter table public.government_body_topics enable row level security;
alter table public.laws enable row level security;
alter table public.law_versions enable row level security;
alter table public.law_sections enable row level security;
alter table public.law_summaries enable row level security;
alter table public.law_applicability enable row level security;
alter table public.law_relationships enable row level security;
alter table public.legal_definitions enable row level security;
alter table public.law_topics enable row level security;
alter table public.legal_sources enable row level security;
alter table public.source_documents enable row level security;
alter table public.citations enable row level security;
alter table public.source_checks enable row level security;
alter table public.import_batches enable row level security;
alter table public.import_items enable row level security;
alter table public.validation_errors enable row level security;
alter table public.duplicate_candidates enable row level security;
alter table public.review_queue_items enable row level security;
alter table public.verification_reviews enable row level security;
alter table public.content_disputes enable row level security;
alter table public.releases enable row level security;
alter table public.release_items enable row level security;
alter table public.publication_events enable row level security;
alter table public.version_diffs enable row level security;
alter table public.saved_locations enable row level security;
alter table public.saved_laws enable row level security;
alter table public.watchlists enable row level security;
alter table public.watchlist_rules enable row level security;
alter table public.legal_update_events enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.notification_deliveries enable row level security;
alter table public.correction_requests enable row level security;
alter table public.audit_events enable row level security;

create policy profiles_select_own on public.profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy profiles_insert_own on public.profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy profiles_update_own on public.profiles for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy roles_select_own on public.user_roles for select to authenticated using ((select auth.uid()) = user_id);

create policy jurisdictions_public_read on public.jurisdictions for select to anon, authenticated using (status <> 'retired');
create policy jurisdiction_relationships_public_read on public.jurisdiction_relationships for select to anon, authenticated
  using (effective_to is null or effective_to > current_date);
create policy jurisdiction_geographies_public_read on public.jurisdiction_geographies for select to anon, authenticated using (true);
create policy government_bodies_public_read on public.government_bodies for select to anon, authenticated using (status = 'active');
create policy topics_public_read on public.legal_topics for select to anon, authenticated using (public_status = 'public');
create policy government_body_topics_public_read on public.government_body_topics for select to anon, authenticated using (true);

create policy laws_public_read on public.laws for select to anon, authenticated using (
  current_version_id is not null
  and exists (select 1 from public.law_versions v where v.id = current_version_id and v.publication_status = 'published')
  and not exists (select 1 from public.content_disputes d where d.law_id = laws.id and d.blocking and d.status in ('open', 'investigating'))
);
create policy versions_public_read on public.law_versions for select to anon, authenticated using (publication_status = 'published');
create policy sections_public_read on public.law_sections for select to anon, authenticated using (
  exists (select 1 from public.law_versions v where v.id = version_id and v.publication_status = 'published')
);
create policy summaries_public_read on public.law_summaries for select to anon, authenticated using (
  reviewed_at is not null and exists (select 1 from public.law_versions v where v.id = version_id and v.publication_status = 'published')
);
create policy applicability_public_read on public.law_applicability for select to anon, authenticated using (
  exists (select 1 from public.laws l where l.id = law_id and l.current_version_id is not null)
);
create policy relationships_public_read on public.law_relationships for select to anon, authenticated using (review_status = 'reviewed');
create policy definitions_public_read on public.legal_definitions for select to anon, authenticated using (
  exists (select 1 from public.law_versions v where v.id = version_id and v.publication_status = 'published')
);
create policy law_topics_public_read on public.law_topics for select to anon, authenticated using (
  exists (select 1 from public.laws l where l.id = law_id and l.current_version_id is not null)
);
create policy sources_public_read on public.legal_sources for select to anon, authenticated using (
  exists (
    select 1 from public.source_documents d
    join public.citations c on c.source_document_id = d.id
    join public.law_versions v on v.id = c.version_id
    where d.source_id = legal_sources.id and v.publication_status = 'published'
  )
);
create policy source_documents_public_read on public.source_documents for select to anon, authenticated using (
  exists (
    select 1 from public.citations c join public.law_versions v on v.id = c.version_id
    where c.source_document_id = source_documents.id and v.publication_status = 'published'
  )
);
create policy citations_public_read on public.citations for select to anon, authenticated using (
  verified_at is not null and exists (select 1 from public.law_versions v where v.id = version_id and v.publication_status = 'published')
);
create policy publication_events_public_read on public.publication_events for select to anon, authenticated using (
  entity_type = 'law_version' and exists (
    select 1 from public.law_versions v where v.id = entity_id and v.publication_status = 'published'
  )
);
create policy version_diffs_public_read on public.version_diffs for select to anon, authenticated using (
  reviewed_by is not null and exists (
    select 1 from public.law_versions v where v.id = new_version_id and v.publication_status = 'published'
  )
);
create policy legal_update_events_public_read on public.legal_update_events for select to anon, authenticated using (
  exists (select 1 from public.law_versions v where v.id = new_version_id and v.publication_status = 'published')
);

create policy saved_locations_own_all on public.saved_locations for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy saved_laws_own_all on public.saved_laws for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy watchlists_own_all on public.watchlists for all to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy watchlist_rules_own_all on public.watchlist_rules for all to authenticated
  using (exists (select 1 from public.watchlists w where w.id = watchlist_id and w.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.watchlists w where w.id = watchlist_id and w.owner_id = (select auth.uid())));
create policy notification_preferences_own_all on public.notification_preferences for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy notification_deliveries_own_read on public.notification_deliveries for select to authenticated
  using ((select auth.uid()) = user_id);
create policy correction_requests_public_insert on public.correction_requests for insert to anon, authenticated
  with check (requested_by is null or requested_by = (select auth.uid()));
create policy correction_requests_own_read on public.correction_requests for select to authenticated
  using (requested_by = (select auth.uid()));

create policy user_roles_admin_manage on public.user_roles for all to authenticated
  using (private.has_app_role(array['admin'::public.app_role]))
  with check (private.has_app_role(array['admin'::public.app_role]));
create policy sources_staff_manage on public.legal_sources for all to authenticated
  using (private.has_app_role(array['data_operator'::public.app_role, 'researcher'::public.app_role, 'reviewer'::public.app_role, 'admin'::public.app_role]))
  with check (private.has_app_role(array['data_operator'::public.app_role, 'researcher'::public.app_role, 'admin'::public.app_role]));
create policy source_documents_staff_manage on public.source_documents for all to authenticated
  using (private.has_app_role(array['data_operator'::public.app_role, 'researcher'::public.app_role, 'reviewer'::public.app_role, 'admin'::public.app_role]))
  with check (private.has_app_role(array['data_operator'::public.app_role, 'researcher'::public.app_role, 'admin'::public.app_role]));
create policy source_checks_staff_read on public.source_checks for select to authenticated
  using (private.has_app_role(array['data_operator'::public.app_role, 'researcher'::public.app_role, 'reviewer'::public.app_role, 'publisher'::public.app_role, 'admin'::public.app_role]));
create policy source_checks_operator_insert on public.source_checks for insert to authenticated
  with check (private.has_app_role(array['data_operator'::public.app_role, 'admin'::public.app_role]));
create policy laws_staff_manage on public.laws for all to authenticated
  using (private.has_app_role(array['data_operator'::public.app_role, 'researcher'::public.app_role, 'reviewer'::public.app_role, 'senior_reviewer'::public.app_role, 'publisher'::public.app_role, 'admin'::public.app_role]))
  with check (private.has_app_role(array['data_operator'::public.app_role, 'researcher'::public.app_role, 'admin'::public.app_role]));
create policy versions_staff_manage on public.law_versions for all to authenticated
  using (private.has_app_role(array['data_operator'::public.app_role, 'researcher'::public.app_role, 'reviewer'::public.app_role, 'senior_reviewer'::public.app_role, 'publisher'::public.app_role, 'admin'::public.app_role]))
  with check (private.has_app_role(array['data_operator'::public.app_role, 'researcher'::public.app_role, 'admin'::public.app_role]));
create policy citations_staff_manage on public.citations for all to authenticated
  using (private.has_app_role(array['data_operator'::public.app_role, 'researcher'::public.app_role, 'reviewer'::public.app_role, 'admin'::public.app_role]))
  with check (private.has_app_role(array['data_operator'::public.app_role, 'researcher'::public.app_role, 'admin'::public.app_role]));
create policy import_batches_operator_manage on public.import_batches for all to authenticated
  using (private.has_app_role(array['data_operator'::public.app_role, 'reviewer'::public.app_role, 'publisher'::public.app_role, 'admin'::public.app_role]))
  with check (private.has_app_role(array['data_operator'::public.app_role, 'admin'::public.app_role]));
create policy import_items_operator_manage on public.import_items for all to authenticated
  using (private.has_app_role(array['data_operator'::public.app_role, 'reviewer'::public.app_role, 'admin'::public.app_role]))
  with check (private.has_app_role(array['data_operator'::public.app_role, 'admin'::public.app_role]));
create policy validation_errors_staff_read on public.validation_errors for select to authenticated
  using (private.has_app_role(array['data_operator'::public.app_role, 'reviewer'::public.app_role, 'admin'::public.app_role]));
create policy validation_errors_operator_manage on public.validation_errors for insert to authenticated
  with check (private.has_app_role(array['data_operator'::public.app_role, 'admin'::public.app_role]));
create policy duplicate_candidates_staff_manage on public.duplicate_candidates for all to authenticated
  using (private.has_app_role(array['data_operator'::public.app_role, 'reviewer'::public.app_role, 'admin'::public.app_role]))
  with check (private.has_app_role(array['data_operator'::public.app_role, 'reviewer'::public.app_role, 'admin'::public.app_role]));
create policy review_queue_staff_manage on public.review_queue_items for all to authenticated
  using (private.has_app_role(array['data_operator'::public.app_role, 'researcher'::public.app_role, 'reviewer'::public.app_role, 'senior_reviewer'::public.app_role, 'admin'::public.app_role]))
  with check (private.has_app_role(array['data_operator'::public.app_role, 'researcher'::public.app_role, 'reviewer'::public.app_role, 'senior_reviewer'::public.app_role, 'admin'::public.app_role]));
create policy verification_reviews_staff_read on public.verification_reviews for select to authenticated
  using (private.has_app_role(array['reviewer'::public.app_role, 'senior_reviewer'::public.app_role, 'publisher'::public.app_role, 'admin'::public.app_role]));
create policy verification_reviews_reviewer_insert on public.verification_reviews for insert to authenticated
  with check (reviewer_id = (select auth.uid()) and private.has_app_role(array['reviewer'::public.app_role, 'senior_reviewer'::public.app_role, 'admin'::public.app_role]));
create policy disputes_staff_manage on public.content_disputes for all to authenticated
  using (private.has_app_role(array['reviewer'::public.app_role, 'senior_reviewer'::public.app_role, 'publisher'::public.app_role, 'admin'::public.app_role]))
  with check (private.has_app_role(array['reviewer'::public.app_role, 'senior_reviewer'::public.app_role, 'admin'::public.app_role]));
create policy releases_publisher_manage on public.releases for all to authenticated
  using (private.has_app_role(array['publisher'::public.app_role, 'admin'::public.app_role]))
  with check (private.has_app_role(array['publisher'::public.app_role, 'admin'::public.app_role]));
create policy release_items_publisher_manage on public.release_items for all to authenticated
  using (private.has_app_role(array['publisher'::public.app_role, 'admin'::public.app_role]))
  with check (private.has_app_role(array['publisher'::public.app_role, 'admin'::public.app_role]));
create policy audit_staff_read on public.audit_events for select to authenticated
  using (private.has_app_role(array['senior_reviewer'::public.app_role, 'publisher'::public.app_role, 'admin'::public.app_role]));

grant usage on schema public to anon, authenticated;
grant select on public.jurisdictions, public.jurisdiction_relationships, public.jurisdiction_geographies,
  public.government_bodies, public.legal_topics, public.government_body_topics, public.laws,
  public.law_versions, public.law_sections, public.law_summaries, public.law_applicability,
  public.law_relationships, public.legal_definitions, public.law_topics, public.legal_sources,
  public.source_documents, public.citations, public.publication_events, public.version_diffs,
  public.legal_update_events, public.published_law_search to anon, authenticated;
grant execute on function public.display_status(uuid, timestamptz), public.get_jurisdiction_stack(text, date) to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.saved_locations, public.saved_laws,
  public.watchlists, public.watchlist_rules, public.notification_preferences to authenticated;
grant select on public.user_roles, public.notification_deliveries to authenticated;
grant select, insert on public.correction_requests to anon, authenticated;
grant select, insert, update, delete on public.user_roles, public.legal_sources, public.source_documents,
  public.laws, public.law_versions, public.citations, public.import_batches, public.import_items,
  public.duplicate_candidates, public.review_queue_items, public.content_disputes, public.releases,
  public.release_items to authenticated;
grant select, insert on public.source_checks, public.validation_errors, public.verification_reviews to authenticated;
grant select on public.audit_events to authenticated;

comment on table public.laws is 'Stable identity for a legal instrument; mutable current_version_id points only to a published immutable version.';
comment on table public.law_versions is 'Immutable once published. All public legal content resolves through a published version.';
comment on function private.publish_version(uuid, uuid, text) is 'Controlled publication transition. Requires publisher/admin role and every hard evidence gate.';

commit;
