begin;
create extension if not exists pgtap with schema extensions;
select plan(16);

select has_table('public', 'jurisdictions', 'jurisdictions table exists');
select has_table('public', 'jurisdiction_relationships', 'jurisdiction relationship graph exists');
select has_table('public', 'laws', 'stable laws table exists');
select has_table('public', 'law_versions', 'immutable law versions table exists');
select has_table('public', 'legal_sources', 'source registry exists');
select has_table('public', 'import_batches', 'governed import batches exist');
select has_table('public', 'audit_events', 'append-only audit table exists');

select is((select count(*)::integer from public.jurisdictions), 61, 'country, federal, states, DC, territories, and launch locations are seeded');
select results_eq(
  $$select name from public.get_jurisdiction_stack('atlanta-ga') order by depth desc$$,
  $$values ('Federal'::text), ('Georgia'::text), ('Fulton County'::text), ('Atlanta'::text)$$,
  'Atlanta resolves through the required federal-state-county-city stack'
);
select is((select count(*)::integer from public.law_versions where publication_status = 'published'), 0, 'reference seed publishes no unreviewed legal records');

select ok((select relrowsecurity from pg_class where oid = 'public.law_versions'::regclass), 'RLS is active on law versions');
select ok((select relrowsecurity from pg_class where oid = 'public.import_items'::regclass), 'RLS is active on import items');
select ok((select relrowsecurity from pg_class where oid = 'public.audit_events'::regclass), 'RLS is active on audit events');

insert into public.laws(id, canonical_slug, title, law_type, primary_jurisdiction_id)
values ('10000000-0000-4000-8000-000000000001', 'synthetic-test-law', 'Synthetic test law', 'ordinance', '00000000-0000-4000-8000-000000000200');
insert into public.law_versions(id, law_id, version_number, publication_status, legal_status, content_hash)
values ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 1, 'staged', 'draft', 'sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa');

select results_eq(
  $$select unnest(private.version_gate_failures('20000000-0000-4000-8000-000000000001')) order by 1$$,
  $$values ('missing_applicability'::text), ('missing_approval'::text), ('missing_citation'::text), ('missing_effective_date'::text), ('missing_official_text'::text), ('missing_reviewed_summary'::text), ('missing_verified_official_evidence'::text)$$,
  'publication gate reports every blocking evidence failure'
);
select is(public.display_status('20000000-0000-4000-8000-000000000001'), 'not_public', 'non-published versions never receive a public legal status');

update public.law_versions set publication_status = 'published', published_at = now() where id = '20000000-0000-4000-8000-000000000001';
select throws_ok(
  $$update public.law_versions set official_citation = 'changed' where id = '20000000-0000-4000-8000-000000000001'$$,
  '55000',
  'published law versions are immutable',
  'published versions cannot be overwritten'
);

select * from finish();
rollback;
