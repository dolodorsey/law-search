import { AccessGate } from "@/components/gate";
import { getAdminUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function OperationsPage() {
  const { db, user, roles } = await getAdminUser();
  const gate = <AccessGate configured={Boolean(db)} signedIn={Boolean(user)} roles={roles} />;
  if (!db || !user || !roles.some((role) => role !== "authenticated_user")) return gate;
  const [published, queue, sources, blocked, disputes, deliveries] = await Promise.all([
    db.from("law_versions").select("id", { count: "exact", head: true }).eq("publication_status", "published"),
    db.from("review_queue_items").select("id", { count: "exact", head: true }).in("status", ["queued", "in_review", "blocked"]),
    db.from("legal_sources").select("id", { count: "exact", head: true }).in("health_state", ["degraded", "failing"]),
    db.from("import_items").select("id", { count: "exact", head: true }).eq("status", "blocked"),
    db.from("content_disputes").select("id", { count: "exact", head: true }).in("status", ["open", "investigating"]),
    db.from("notification_deliveries").select("id", { count: "exact", head: true }).eq("status", "failed"),
  ]);
  const metrics = [["Published versions", published.count], ["Review backlog", queue.count], ["Unhealthy sources", sources.count], ["Blocked imports", blocked.count], ["Open disputes", disputes.count], ["Delivery failures", deliveries.count]];
  return <><header className="pageHead"><div><span className="eyebrow">Live operations</span><h1>Publication control</h1><p>Counts come from records visible to the signed-in role. No metric is fabricated.</p></div><small>{roles.join(" · ")}</small></header><section className="metrics">{metrics.map(([label, count]) => <article className="metric" key={String(label)}><span>{label}</span><strong>{count ?? "—"}</strong></article>)}</section><section className="panel"><h2>Trust boundary</h2><p>Imported material remains private until stable identity, jurisdiction, authority, official source, citation, timing, content, reviewed explanation, version integrity, approval, and dispute checks all pass.</p></section></>;
}
