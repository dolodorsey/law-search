import { NextRequest, NextResponse } from "next/server";
import { getPublicSupabase } from "@/lib/supabase/server";
import { z } from "zod";

const reportSchema = z.object({ law_id: z.uuid(), version_id: z.uuid().optional(), requested_change: z.string().trim().min(10).max(5_000), evidence_url: z.url().optional() });

export async function POST(request: NextRequest) {
  const parsed = reportSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ code: "invalid_report", message: "The correction report is incomplete." }, { status: 400 });
  const db = getPublicSupabase();
  if (!db) return NextResponse.json({ code: "database_not_configured", message: "Correction intake is not configured." }, { status: 503 });
  const { data, error } = await db.from("correction_requests").insert(parsed.data).select("id,triage_status,created_at").single();
  if (error) return NextResponse.json({ code: "report_failed", message: "The correction report could not be recorded." }, { status: 500 });
  return NextResponse.json({ correction_request: data }, { status: 201 });
}
