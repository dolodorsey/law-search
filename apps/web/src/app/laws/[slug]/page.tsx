import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/status-badge";
import { getLaw } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function LawDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const record = await getLaw(slug);
  if (!record) notFound();
  const current = record.versions.find((version) => version.id === record.law.current_version_id) ?? record.versions[0];
  return <main className="shell section"><header className="pageHero"><div style={{ display: "flex", gap: 10 }}><StatusBadge status={current.legal_status} /><span className="status">{record.law.law_type}</span></div><h1>{record.law.title}</h1><p><code>{current.official_citation}</code> · Effective {current.effective_from ?? "date not applicable"} · Verified publication {current.published_at?.slice(0, 10)}</p></header>
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.35fr) minmax(280px, .65fr)", gap: 20 }}>
      <div style={{ display: "grid", gap: 20 }}>
        <section className="contentPanel"><span className="eyebrow">Reviewed explanation</span><h2 style={{ marginTop: 10 }}>Plain language</h2><p style={{ lineHeight: 1.75 }}>{record.summary?.summary}</p>
          {["requirements", "prohibitions", "exceptions", "penalties"].map((key) => { const values = record.summary?.[key as keyof typeof record.summary]; return Array.isArray(values) && values.length ? <div key={key}><h3 style={{ textTransform: "capitalize" }}>{key}</h3><ul>{values.map((value, index) => <li key={index}>{String(value)}</li>)}</ul></div> : null; })}
        </section>
        <section className="contentPanel"><span className="eyebrow">Authoritative content</span><h2 style={{ marginTop: 10 }}>Official text</h2>{record.sections.map((section) => <article key={section.id} style={{ borderTop: "1px solid var(--line)", padding: "20px 0" }}><code>{section.section_identifier}</code><h3>{section.heading}</h3><p style={{ whiteSpace: "pre-wrap", lineHeight: 1.75 }}>{section.text}</p></article>)}</section>
        <section className="contentPanel"><span className="eyebrow">Immutable history</span><h2 style={{ marginTop: 10 }}>Versions</h2>{record.versions.map((version) => <article key={version.id} style={{ borderTop: "1px solid var(--line)", padding: "16px 0", display: "flex", justifyContent: "space-between" }}><div><strong>Version {version.version_number}</strong><p>{version.official_citation}</p></div><div><StatusBadge status={version.legal_status} /><p>{version.effective_from}</p></div></article>)}</section>
      </div>
      <aside className="contentPanel" style={{ alignSelf: "start", position: "sticky", top: 96 }}><span className="eyebrow">Official evidence</span><h2 style={{ marginTop: 10 }}>{record.citations.length} citation{record.citations.length === 1 ? "" : "s"}</h2>{record.citations.map((citation) => { const document = Array.isArray(citation.source_documents) ? citation.source_documents[0] : citation.source_documents; const source = document && (Array.isArray(document.legal_sources) ? document.legal_sources[0] : document.legal_sources); return <article key={citation.id} style={{ borderTop: "1px solid var(--line)", padding: "18px 0" }}><strong>{citation.citation_text}</strong><p>{citation.locator}</p><a className="textLink" style={{ color: "var(--blue)" }} href={source?.official_url ?? document?.document_url} target="_blank" rel="noreferrer">Open official source ↗</a><small style={{ display: "block", color: "var(--muted)", marginTop: 10 }}>Retrieved {document?.retrieved_at?.slice(0, 10)} · {source?.authority_rank}</small></article>; })}</aside>
    </div>
  </main>;
}
