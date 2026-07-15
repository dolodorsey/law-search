import Link from "next/link";
import { getJurisdictions } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function LocationsPage() {
  const jurisdictions = await getJurisdictions();
  const groups = jurisdictions.reduce<Record<string, typeof jurisdictions>>((result, item) => {
    (result[item.type] ??= []).push(item);
    return result;
  }, {});
  return <main className="shell section"><header className="pageHero"><span className="eyebrow">Jurisdiction coverage</span><h1>Locations</h1><p>Choose a place to see its inherited legal stack. “Onboarding” means reference coverage exists but public law coverage is not yet verified.</p></header>
    {["federal", "state", "district", "territory", "county", "municipality"].map((type) => groups[type]?.length ? <section key={type} className="contentPanel" style={{ marginBottom: 16 }}><h2 style={{ textTransform: "capitalize" }}>{type.replace("municipality", "Cities and municipalities")}</h2><div className="topicGrid">{groups[type].map((item) => <Link href={`/locations/${item.slug}`} key={item.id}><span>{item.name}<small style={{ display: "block", color: "var(--muted)", marginTop: 5 }}>{item.status}</small></span><span>→</span></Link>)}</div></section> : null)}
  </main>;
}
