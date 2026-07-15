import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "@/components/status-badge";
import { getJurisdiction, getJurisdictionStack, searchLaws } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function LocationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const jurisdiction = await getJurisdiction(slug);
  if (!jurisdiction) notFound();
  const [stack, laws] = await Promise.all([getJurisdictionStack(slug), searchLaws("", jurisdiction.id)]);
  return <main className="shell section"><header className="pageHero"><span className="eyebrow">{jurisdiction.type}</span><h1>{jurisdiction.name}</h1><p>As of {new Date().toISOString().slice(0, 10)}. Results include only records that passed the publication gate.</p></header>
    <section className="contentPanel" style={{ marginBottom: 24 }}><h2>Applicable jurisdiction stack</h2><div className="topicGrid">{stack.map((item) => <Link key={item.id} href={`/locations/${item.slug}`}><span>{item.name}<small style={{ display: "block", color: "var(--muted)", marginTop: 4 }}>{item.type}</small></span><span>→</span></Link>)}</div></section>
    <section><div className="sectionHeading"><div><span className="eyebrow">Verified publication</span><h2>Legal information</h2></div><span>{laws.length} published</span></div>
      {laws.length ? <div className="lawGrid">{laws.map((law) => <Link className="lawCard" href={`/laws/${law.canonical_slug}`} key={law.id}><div><span className="jurisdictionLabel">{law.jurisdiction_name}</span><StatusBadge status={law.legal_status} /></div><h3>{law.title}</h3><code>{law.official_citation}</code><p>{law.summary}</p></Link>)}</div> : <EmptyState title="No verified laws are public for this layer" body="Reference geography is active, but law records remain staged until the evidence and human-review gates pass." />}
    </section>
  </main>;
}
