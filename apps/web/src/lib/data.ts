import { getPublicSupabase } from "@/lib/supabase/server";

export type Jurisdiction = { id: string; slug: string; name: string; type: string; state_code?: string | null; status: string };
export type SearchLaw = {
  id: string;
  canonical_slug: string;
  title: string;
  law_type: string;
  primary_jurisdiction_id: string;
  jurisdiction_name: string;
  jurisdiction_type: string;
  version_id: string;
  official_citation: string;
  legal_status: string;
  effective_from: string;
  published_at: string;
  summary?: string | null;
  has_verified_evidence: boolean;
};

export async function getJurisdictions(): Promise<Jurisdiction[]> {
  const db = getPublicSupabase();
  if (!db) return [];
  const { data, error } = await db.from("jurisdictions").select("id,slug,name,type,state_code,status").order("type").order("name");
  if (error) throw new Error(`Unable to load jurisdictions: ${error.message}`);
  return (data ?? []) as Jurisdiction[];
}

export async function getJurisdiction(slug: string): Promise<Jurisdiction | null> {
  const db = getPublicSupabase();
  if (!db) return null;
  const { data, error } = await db.from("jurisdictions").select("id,slug,name,type,state_code,status").eq("slug", slug).maybeSingle();
  if (error) throw new Error(`Unable to load jurisdiction: ${error.message}`);
  return data as Jurisdiction | null;
}

export async function getJurisdictionStack(slug: string): Promise<Jurisdiction[]> {
  const db = getPublicSupabase();
  if (!db) return [];
  const { data, error } = await db.rpc("get_jurisdiction_stack", { target_slug: slug });
  if (error) throw new Error(`Unable to resolve jurisdiction stack: ${error.message}`);
  const precedence: Record<string, number> = { federal: 0, state: 1, territory: 1, district: 1, county: 2, municipality: 3 };
  return ((data ?? []) as Jurisdiction[]).sort((a, b) => (precedence[a.type] ?? 9) - (precedence[b.type] ?? 9));
}

export async function searchLaws(query = "", jurisdictionId?: string): Promise<SearchLaw[]> {
  const db = getPublicSupabase();
  if (!db) return [];
  let request = db.from("published_law_search").select("id,canonical_slug,title,law_type,primary_jurisdiction_id,jurisdiction_name,jurisdiction_type,version_id,official_citation,legal_status,effective_from,published_at,summary,has_verified_evidence");
  if (query.trim()) request = request.or(`title.ilike.%${query.trim()}%,official_citation.ilike.%${query.trim()}%,summary.ilike.%${query.trim()}%`);
  if (jurisdictionId) request = request.eq("primary_jurisdiction_id", jurisdictionId);
  const { data, error } = await request.order("published_at", { ascending: false }).limit(50);
  if (error) throw new Error(`Unable to search laws: ${error.message}`);
  return (data ?? []) as SearchLaw[];
}

export async function getLaw(slug: string) {
  const db = getPublicSupabase();
  if (!db) return null;
  const { data: law, error } = await db.from("laws").select("id,canonical_slug,title,law_type,lifecycle_status,primary_jurisdiction_id,current_version_id").eq("canonical_slug", slug).maybeSingle();
  if (error) throw new Error(`Unable to load law: ${error.message}`);
  if (!law) return null;
  const [versionResult, summaryResult, sectionsResult, citationsResult] = await Promise.all([
    db.from("law_versions").select("id,version_number,official_citation,legal_status,effective_from,effective_to,published_at,created_at").eq("law_id", law.id).order("version_number", { ascending: false }),
    db.from("law_summaries").select("summary,key_points,requirements,prohibitions,exceptions,penalties,reviewed_at").eq("version_id", law.current_version_id).eq("audience", "general").maybeSingle(),
    db.from("law_sections").select("id,section_identifier,heading,text,sort_order").eq("version_id", law.current_version_id).order("sort_order"),
    db.from("citations").select("id,citation_text,locator,quotation_span,verified_at,source_documents(document_url,retrieved_at,checksum,mime_type,legal_sources(name,official_url,authority_rank))").eq("version_id", law.current_version_id),
  ]);
  for (const result of [versionResult, summaryResult, sectionsResult, citationsResult]) {
    if (result.error) throw new Error(`Unable to load law evidence: ${result.error.message}`);
  }
  return { law, versions: versionResult.data ?? [], summary: summaryResult.data, sections: sectionsResult.data ?? [], citations: citationsResult.data ?? [] };
}

export async function getUpdates(limit = 20) {
  const db = getPublicSupabase();
  if (!db) return [];
  const { data, error } = await db.from("legal_update_events").select("id,event_type,severity,summary,effective_from,published_at,laws(canonical_slug,title)").order("published_at", { ascending: false }).limit(limit);
  if (error) throw new Error(`Unable to load updates: ${error.message}`);
  return data ?? [];
}

export async function getTopics() {
  const db = getPublicSupabase();
  if (!db) return [];
  const { data, error } = await db.from("legal_topics").select("id,name,slug,description").order("name");
  if (error) throw new Error(`Unable to load topics: ${error.message}`);
  return data ?? [];
}
