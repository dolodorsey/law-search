import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "@/components/status-badge";
import { searchLaws } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const results = await searchLaws(q);
  return <main className="shell section"><header className="pageHero"><span className="eyebrow">Evidence-backed retrieval</span><h1>Search THE LAW</h1><p>Search reviewed public versions by plain language, title, or official citation.</p></header>
    <form className="heroSearch" action="/search"><span aria-hidden>⌕</span><input name="q" defaultValue={q} aria-label="Search query" placeholder="Noise ordinance, 29 U.S.C. § 206, business license…" /><button>Search</button></form>
    <section style={{ marginTop: 38 }}><p>{results.length} published result{results.length === 1 ? "" : "s"}{q ? ` for “${q}”` : ""}</p>
      {results.length ? <div className="lawGrid">{results.map((law) => <Link className="lawCard" href={`/laws/${law.canonical_slug}`} key={law.id}><div><span className="jurisdictionLabel">{law.jurisdiction_name}</span><StatusBadge status={law.legal_status} /></div><h3>{law.title}</h3><code>{law.official_citation}</code><p>{law.summary}</p><footer><span>{law.effective_from ? `Effective ${law.effective_from}` : "Timing on detail"}</span><span>{law.has_verified_evidence ? "Official evidence" : "Evidence unavailable"}</span></footer></Link>)}</div> : <EmptyState title="No published match" body="THE LAW does not fill gaps with illustrative or unreviewed records. Try another phrase, or return after source review is complete." />}
    </section>
  </main>;
}
