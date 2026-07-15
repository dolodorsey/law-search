import Link from "next/link";
import { ArrowRight, MapPin, Search, ShieldCheck } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "@/components/status-badge";
import { getJurisdictionStack, getTopics, getUpdates, searchLaws } from "@/lib/data";
import { isDatabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [stack, laws, updates, topics] = await Promise.all([
    getJurisdictionStack("atlanta-ga"), searchLaws(""), getUpdates(4), getTopics(),
  ]);
  const configured = isDatabaseConfigured();
  return (
    <main>
      <section className="hero shell">
        <div className="heroCopy">
          <span className="eyebrow">City · County · State · Federal</span>
          <h1>Know what applies.<br /><em>See what changed.</em></h1>
          <p className="lead">Search legal information by place and trace every public claim to its jurisdiction, effective date, and official source.</p>
          <form action="/search" className="heroSearch">
            <Search aria-hidden="true" size={20} />
            <input aria-label="Search laws" name="q" placeholder="Search laws, citations, or plain-language questions" />
            <button type="submit">Search</button>
          </form>
          <div className="trustRow"><ShieldCheck size={18} /><span>Published only after evidence and human review</span></div>
        </div>
        <aside className="locationCard">
          <div className="cardHeading"><MapPin size={18} /><span>Selected legal stack</span></div>
          <h2>Atlanta, Georgia</h2>
          <div className="stackList">
            {stack.length ? stack.map((item, index) => (
              <Link href={`/locations/${item.slug}`} key={item.id}><span>{String(index + 1).padStart(2, "0")}</span><strong>{item.name}</strong><small>{item.type}</small></Link>
            )) : <p>{configured ? "Atlanta reference data is not loaded." : "Connect Supabase to resolve this stack live."}</p>}
          </div>
          <Link className="textLink" href="/locations/atlanta-ga">Open location dashboard <ArrowRight size={15} /></Link>
        </aside>
      </section>

      <section className="shell section">
        <div className="sectionHeading"><div><span className="eyebrow">Live publication</span><h2>Verified legal information</h2></div><Link href="/search">View all <ArrowRight size={15} /></Link></div>
        {laws.length ? <div className="lawGrid">{laws.slice(0, 6).map((law) => (
          <Link className="lawCard" href={`/laws/${law.canonical_slug}`} key={law.id}>
            <div><span className="jurisdictionLabel">{law.jurisdiction_name}</span><StatusBadge status={law.legal_status} /></div>
            <h3>{law.title}</h3><code>{law.official_citation}</code><p>{law.summary}</p>
            <footer><span>Effective {law.effective_from ?? "date verified on detail"}</span><span>{law.has_verified_evidence ? "Evidence attached" : "Evidence unavailable"}</span></footer>
          </Link>
        ))}</div> : <EmptyState title="No law has passed the publication gate yet" body="This is an intentional trust control. Staged records remain private until official evidence, a precise citation, timing, reviewed explanation, and reviewer approval are complete." action={{ label: "Browse coverage", href: "/locations" }} />}
      </section>

      <section className="darkSection"><div className="shell splitSection">
        <div><span className="eyebrow">Change intelligence</span><h2>Follow the law as it moves.</h2><p>Verified amendments, status changes, effective dates, and source corrections create immutable events rather than silently replacing history.</p><Link className="button light" href="/updates">View verified updates</Link></div>
        <div className="updateList">{updates.length ? updates.map((update) => <article key={String(update.id)}><StatusBadge status={String(update.event_type)} /><p>{String(update.summary)}</p><time>{String(update.published_at).slice(0, 10)}</time></article>) : <p className="mutedLight">No verified update events have been published.</p>}</div>
      </div></section>

      <section className="shell section"><div className="sectionHeading"><div><span className="eyebrow">Explore</span><h2>Topics</h2></div><Link href="/topics">All topics <ArrowRight size={15} /></Link></div>
        <div className="topicGrid">{topics.slice(0, 8).map((topic) => <Link href={`/topics#${topic.slug}`} key={topic.id}><span>{topic.name}</span><ArrowRight size={15} /></Link>)}</div>
      </section>
    </main>
  );
}
