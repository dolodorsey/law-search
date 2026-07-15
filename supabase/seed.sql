-- Reference data only. No legal conclusion is published by this seed.
insert into public.jurisdictions (id, type, name, slug, country_code, status) values
  ('00000000-0000-4000-8000-000000000001', 'country', 'United States', 'united-states', 'US', 'active'),
  ('00000000-0000-4000-8000-000000000002', 'federal', 'Federal', 'federal', 'US', 'active')
on conflict (id) do nothing;

insert into public.jurisdictions (type, name, slug, state_code, status) values
  ('state', 'Alabama', 'alabama', 'AL', 'active'),
  ('state', 'Alaska', 'alaska', 'AK', 'active'),
  ('state', 'Arizona', 'arizona', 'AZ', 'active'),
  ('state', 'Arkansas', 'arkansas', 'AR', 'active'),
  ('state', 'California', 'california', 'CA', 'active'),
  ('state', 'Colorado', 'colorado', 'CO', 'active'),
  ('state', 'Connecticut', 'connecticut', 'CT', 'active'),
  ('state', 'Delaware', 'delaware', 'DE', 'active'),
  ('district', 'District of Columbia', 'district-of-columbia', 'DC', 'active'),
  ('state', 'Florida', 'florida', 'FL', 'active'),
  ('state', 'Georgia', 'georgia', 'GA', 'active'),
  ('state', 'Hawaii', 'hawaii', 'HI', 'active'),
  ('state', 'Idaho', 'idaho', 'ID', 'active'),
  ('state', 'Illinois', 'illinois', 'IL', 'active'),
  ('state', 'Indiana', 'indiana', 'IN', 'active'),
  ('state', 'Iowa', 'iowa', 'IA', 'active'),
  ('state', 'Kansas', 'kansas', 'KS', 'active'),
  ('state', 'Kentucky', 'kentucky', 'KY', 'active'),
  ('state', 'Louisiana', 'louisiana', 'LA', 'active'),
  ('state', 'Maine', 'maine', 'ME', 'active'),
  ('state', 'Maryland', 'maryland', 'MD', 'active'),
  ('state', 'Massachusetts', 'massachusetts', 'MA', 'active'),
  ('state', 'Michigan', 'michigan', 'MI', 'active'),
  ('state', 'Minnesota', 'minnesota', 'MN', 'active'),
  ('state', 'Mississippi', 'mississippi', 'MS', 'active'),
  ('state', 'Missouri', 'missouri', 'MO', 'active'),
  ('state', 'Montana', 'montana', 'MT', 'active'),
  ('state', 'Nebraska', 'nebraska', 'NE', 'active'),
  ('state', 'Nevada', 'nevada', 'NV', 'active'),
  ('state', 'New Hampshire', 'new-hampshire', 'NH', 'active'),
  ('state', 'New Jersey', 'new-jersey', 'NJ', 'active'),
  ('state', 'New Mexico', 'new-mexico', 'NM', 'active'),
  ('state', 'New York', 'new-york', 'NY', 'active'),
  ('state', 'North Carolina', 'north-carolina', 'NC', 'active'),
  ('state', 'North Dakota', 'north-dakota', 'ND', 'active'),
  ('state', 'Ohio', 'ohio', 'OH', 'active'),
  ('state', 'Oklahoma', 'oklahoma', 'OK', 'active'),
  ('state', 'Oregon', 'oregon', 'OR', 'active'),
  ('state', 'Pennsylvania', 'pennsylvania', 'PA', 'active'),
  ('state', 'Rhode Island', 'rhode-island', 'RI', 'active'),
  ('state', 'South Carolina', 'south-carolina', 'SC', 'active'),
  ('state', 'South Dakota', 'south-dakota', 'SD', 'active'),
  ('state', 'Tennessee', 'tennessee', 'TN', 'active'),
  ('state', 'Texas', 'texas', 'TX', 'active'),
  ('state', 'Utah', 'utah', 'UT', 'active'),
  ('state', 'Vermont', 'vermont', 'VT', 'active'),
  ('state', 'Virginia', 'virginia', 'VA', 'active'),
  ('state', 'Washington', 'washington', 'WA', 'active'),
  ('state', 'West Virginia', 'west-virginia', 'WV', 'active'),
  ('state', 'Wisconsin', 'wisconsin', 'WI', 'active'),
  ('state', 'Wyoming', 'wyoming', 'WY', 'active'),
  ('territory', 'American Samoa', 'american-samoa', 'AS', 'onboarding'),
  ('territory', 'Guam', 'guam', 'GU', 'onboarding'),
  ('territory', 'Northern Mariana Islands', 'northern-mariana-islands', 'MP', 'onboarding'),
  ('territory', 'Puerto Rico', 'puerto-rico', 'PR', 'onboarding'),
  ('territory', 'U.S. Virgin Islands', 'us-virgin-islands', 'VI', 'onboarding')
on conflict (slug) do nothing;

insert into public.jurisdiction_relationships(parent_id, child_id, relationship_type, evidence_url)
select '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', 'contains', 'https://www.usa.gov/branches-of-government'
where not exists (
  select 1 from public.jurisdiction_relationships where parent_id = '00000000-0000-4000-8000-000000000001' and child_id = '00000000-0000-4000-8000-000000000002'
);

insert into public.jurisdiction_relationships(parent_id, child_id, relationship_type, evidence_url)
select '00000000-0000-4000-8000-000000000002', id, 'contains', 'https://www.usa.gov/states-and-territories'
from public.jurisdictions
where type in ('state', 'territory', 'district')
on conflict do nothing;

insert into public.jurisdictions (id, type, name, slug, state_code, fips_code, status) values
  ('00000000-0000-4000-8000-000000000100', 'county', 'Fulton County', 'fulton-county-ga', 'GA', '13121', 'active'),
  ('00000000-0000-4000-8000-000000000101', 'county', 'DeKalb County', 'dekalb-county-ga', 'GA', '13089', 'active'),
  ('00000000-0000-4000-8000-000000000200', 'municipality', 'Atlanta', 'atlanta-ga', 'GA', '1304000', 'active')
on conflict (id) do nothing;

insert into public.jurisdiction_relationships(parent_id, child_id, relationship_type, evidence_url)
select parent.id, child.id, 'contains', 'https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html'
from public.jurisdictions parent, public.jurisdictions child
where parent.slug = 'georgia' and child.slug in ('fulton-county-ga', 'dekalb-county-ga')
on conflict do nothing;

insert into public.jurisdiction_relationships(parent_id, child_id, relationship_type, evidence_url) values
  ('00000000-0000-4000-8000-000000000100', '00000000-0000-4000-8000-000000000200', 'contains', 'https://www.atlantaga.gov/government/departments/city-planning/maps-and-gis'),
  ('00000000-0000-4000-8000-000000000101', '00000000-0000-4000-8000-000000000200', 'overlaps', 'https://www.atlantaga.gov/government/departments/city-planning/maps-and-gis')
on conflict do nothing;

insert into public.jurisdiction_geographies(jurisdiction_id, zip_codes, latitude, longitude, geometry_ref, source_url) values
  ('00000000-0000-4000-8000-000000000200', array['30303','30305','30306','30307','30308','30309','30310','30311','30312','30313','30314','30315','30316','30317','30318','30324','30327','30331'], 33.749000, -84.388000, 'Census place FIPS 1304000', 'https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html')
on conflict do nothing;

insert into public.government_bodies(jurisdiction_id, name, body_type, website_url, authority_scope) values
  ('00000000-0000-4000-8000-000000000002', 'United States Congress', 'legislature', 'https://www.congress.gov/', 'Federal statutes'),
  ((select id from public.jurisdictions where slug = 'georgia'), 'Georgia General Assembly', 'legislature', 'https://www.legis.ga.gov/', 'Georgia statutes'),
  ('00000000-0000-4000-8000-000000000100', 'Fulton County Board of Commissioners', 'county_commission', 'https://www.fultoncountyga.gov/commissioners', 'Fulton County ordinances'),
  ('00000000-0000-4000-8000-000000000200', 'Atlanta City Council', 'city_council', 'https://citycouncil.atlantaga.gov/', 'City of Atlanta ordinances')
on conflict (jurisdiction_id, name) do nothing;

insert into public.legal_topics(name, slug, description) values
  ('Business and licensing', 'business-licensing', 'Licenses, permits, entity operations, and professional requirements.'),
  ('Employment', 'employment', 'Wages, scheduling, leave, discrimination, safety, and classification.'),
  ('Housing and property', 'housing-property', 'Housing, tenancy, inspections, eviction, zoning, and property.'),
  ('Criminal and public safety', 'criminal-public-safety', 'Public safety, offenses, policing, fire, and emergency rules.'),
  ('Civil rights', 'civil-rights', 'Civil rights, access, equal protection, and discrimination.'),
  ('Taxes', 'taxes', 'Income, sales, property, excise, and local taxes.'),
  ('Transportation', 'transportation', 'Vehicles, roads, transit, licensing, and commercial transport.'),
  ('Healthcare', 'healthcare', 'Healthcare delivery, public health, insurance, and professional standards.'),
  ('Education', 'education', 'Schools, higher education, students, and education governance.'),
  ('Food and hospitality', 'food-hospitality', 'Food service, alcohol, lodging, events, occupancy, and sanitation.'),
  ('Consumer protection', 'consumer-protection', 'Market conduct, disclosures, fraud, warranties, and remedies.'),
  ('Technology and privacy', 'technology-privacy', 'Data protection, cybersecurity, platforms, AI, and communications.'),
  ('Environment and land use', 'environment-land-use', 'Environment, zoning, development, energy, and natural resources.')
on conflict (slug) do nothing;
