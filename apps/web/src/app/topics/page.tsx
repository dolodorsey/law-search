import { getTopics } from "@/lib/data";

export const dynamic = "force-dynamic";
export default async function TopicsPage() { const topics = await getTopics(); return <main className="shell section"><header className="pageHero"><span className="eyebrow">Browse by subject</span><h1>Topics</h1><p>Topic labels organize discovery; they never override jurisdiction, applicability, or official evidence.</p></header><div className="lawGrid">{topics.map((topic) => <section id={topic.slug} className="contentPanel" key={topic.id}><span className="eyebrow">Topic</span><h2 style={{ marginTop: 10 }}>{topic.name}</h2><p style={{ color: "var(--muted)", lineHeight: 1.6 }}>{topic.description}</p></section>)}</div></main>; }
