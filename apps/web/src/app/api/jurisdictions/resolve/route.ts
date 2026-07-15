import { NextRequest, NextResponse } from "next/server";
import { getPublicSupabase } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim();
  if (!query) return NextResponse.json({ code: "missing_query", message: "Enter a city, county, state, ZIP, or address." }, { status: 400 });
  const db = getPublicSupabase();
  if (!db) return NextResponse.json({ code: "database_not_configured", message: "Jurisdiction resolution is not configured." }, { status: 503 });
  const normalized = query.replaceAll(/[%_,()]/g, " ").slice(0, 200);
  const { data, error } = await db.from("jurisdictions").select("id,slug,name,type,state_code,status").or(`name.ilike.%${normalized}%,slug.ilike.%${normalized.toLowerCase().replaceAll(" ", "-")}%`).limit(10);
  if (error) return NextResponse.json({ code: "resolution_failed", message: "Location resolution failed." }, { status: 500 });
  return NextResponse.json({ query, candidates: data ?? [], requires_selection: (data?.length ?? 0) !== 1, as_of_date: new Date().toISOString().slice(0, 10) });
}
