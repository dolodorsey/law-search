import { supabase } from "@/lib/supabase";

export const revalidate = 60;

async function getLaws() {
  const { data } = await supabase.from("rr_law_records").select("*").order("created_at", { ascending: false }).limit(20);
  return data || [];
}
async function getTopics() {
  const { data } = await supabase.from("rr_topics").select("*").order("name").limit(20);
  return data || [];
}
async function getUpdates() {
  const { data } = await supabase.from("rr_legal_updates").select("*").order("created_at", { ascending: false }).limit(10);
  return data || [];
}
async function getJurisdictions() {
  const { data } = await supabase.from("rr_jurisdictions").select("*").order("name").limit(20);
  return data || [];
}
async function getStances() {
  const { data } = await supabase.from("law_campaign_stances").select("*, politics_officials(name, party), politics_topics(name)").order("created_at", { ascending: false }).limit(10);
  return data || [];
}

const stanceColors: Record<string, string> = {
  support: "text-emerald-400 bg-emerald-500/10",
  oppose: "text-red-400 bg-red-500/10",
  neutral: "text-white/40 bg-white/5",
  mixed: "text-amber-400 bg-amber-500/10",
  unknown: "text-white/20 bg-white/5",
};

export default async function Home() {
  const laws = await getLaws();
  const topics = await getTopics();
  const updates = await getUpdates();
  const jurisdictions = await getJurisdictions();
  const stances = await getStances();

  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="relative h-[70vh] flex items-end pb-16 px-8">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0e1a] via-navy to-[#080808]" />
        <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] rounded-full bg-[#C87941]/5 blur-[130px]" />
        <div className="relative z-10 max-w-6xl mx-auto w-full">
          <p className="font-mono text-xs tracking-[0.3em] text-[#C87941]/60 uppercase mb-4">The Kollective — Legal Intelligence</p>
          <h1 className="font-display text-[clamp(3rem,8vw,7rem)] leading-[0.9] font-light">
            Law<br/><span className="italic text-[#C87941]">Search</span>
          </h1>
          <p className="mt-6 font-mono text-sm text-white/35 max-w-lg">Search legislation. Track legal updates. Compare where officials stand on the issues that matter.</p>
        </div>
      </section>

      {/* Search + Topics */}
      <section className="px-8 py-16 max-w-6xl mx-auto">
        <div className="border border-white/10 p-4 flex items-center gap-3 mb-12">
          <span className="text-white/20 text-lg">⌕</span>
          <p className="font-mono text-sm text-white/20">Search laws, topics, jurisdictions...</p>
        </div>

        <h2 className="font-mono text-xs tracking-[0.3em] text-white/30 uppercase mb-6">Legal Topics</h2>
        <div className="flex flex-wrap gap-2 mb-12">
          {topics.map((t: any) => (
            <span key={t.id} className="font-mono text-[10px] tracking-widest uppercase border border-white/10 hover:border-[#C87941]/40 px-3 py-1.5 text-white/40 hover:text-[#C87941] cursor-pointer transition-all">
              {t.name}
            </span>
          ))}
        </div>

        {jurisdictions.length > 0 && (
          <>
            <h2 className="font-mono text-xs tracking-[0.3em] text-white/30 uppercase mb-6">Jurisdictions</h2>
            <div className="flex flex-wrap gap-2">
              {jurisdictions.map((j: any) => (
                <span key={j.id} className="font-mono text-[10px] tracking-widest uppercase border border-white/10 hover:border-[#C87941]/40 px-3 py-1.5 text-white/40 hover:text-[#C87941] cursor-pointer transition-all">
                  {j.name}
                </span>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Law Records */}
      <section className="px-8 py-16 max-w-6xl mx-auto border-t border-white/5">
        <h2 className="font-mono text-xs tracking-[0.3em] text-white/30 uppercase mb-8">Law Records</h2>
        <div className="space-y-3">
          {laws.map((law: any) => (
            <div key={law.id} className="border border-white/5 hover:border-[#C87941]/20 p-6 transition-all">
              <h3 className="font-display text-lg text-white/90">{law.title || law.name || 'Untitled Record'}</h3>
              <p className="text-sm text-white/40 mt-2 line-clamp-2">{law.summary || law.description || ''}</p>
              <div className="flex gap-3 mt-3">
                {law.jurisdiction && <span className="font-mono text-[9px] text-[#C87941]/60">{law.jurisdiction}</span>}
                {law.status && <span className="font-mono text-[9px] text-white/25">{law.status}</span>}
              </div>
            </div>
          ))}
          {laws.length === 0 && <p className="font-mono text-sm text-white/20">No law records yet. Data will populate as laws are tracked.</p>}
        </div>
      </section>

      {/* Campaign Stances */}
      {stances.length > 0 && (
        <section className="px-8 py-16 max-w-6xl mx-auto border-t border-white/5">
          <h2 className="font-mono text-xs tracking-[0.3em] text-white/30 uppercase mb-8">Campaign Stances</h2>
          <div className="space-y-3">
            {stances.map((s: any) => (
              <div key={s.id} className="border border-white/5 p-5 flex justify-between items-center">
                <div>
                  <p className="font-display text-base text-white/80">{s.politics_officials?.name}</p>
                  <p className="font-mono text-[10px] text-white/30">{s.politics_officials?.party} · {s.politics_topics?.name}</p>
                </div>
                <span className={`font-mono text-[10px] tracking-widest uppercase px-3 py-1 rounded ${stanceColors[s.stance] || ""}`}>
                  {s.stance}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Legal Updates */}
      {updates.length > 0 && (
        <section className="px-8 py-16 max-w-6xl mx-auto border-t border-white/5">
          <h2 className="font-mono text-xs tracking-[0.3em] text-white/30 uppercase mb-8">Legal Updates</h2>
          <div className="space-y-3">
            {updates.map((u: any) => (
              <div key={u.id} className="border border-white/5 p-5">
                <p className="font-display text-base text-white/80">{u.title}</p>
                <p className="text-xs text-white/35 mt-2 line-clamp-2">{u.summary}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer className="px-8 py-12 border-t border-white/5">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <p className="font-mono text-[10px] text-white/20">© 2026 THE KOLLECTIVE HOSPITALITY GROUP</p>
          <p className="font-mono text-[10px] text-white/20">LAW SEARCH</p>
        </div>
      </footer>
    </main>
  );
}
