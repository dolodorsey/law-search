import { askLawRequestSchema } from "@the-law/domain";
import { NextRequest, NextResponse } from "next/server";
import { getJurisdictionStack, searchLaws } from "@/lib/data";
import { getPublicSupabase } from "@/lib/supabase/server";

async function parseRequest(request: NextRequest) {
  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) return request.json();
  const form = await request.formData();
  return { question: form.get("question"), location: form.get("location") };
}

export async function POST(request: NextRequest) {
  const parsed = askLawRequestSchema.safeParse(await parseRequest(request));
  if (!parsed.success) return NextResponse.json({ code: "invalid_question", message: "A specific question is required.", issues: parsed.error.issues }, { status: 400 });
  const asOf = parsed.data.as_of_date ?? new Date().toISOString().slice(0, 10);
  if (!parsed.data.location) return NextResponse.json({
    question: parsed.data.question, resolved_location: null, as_of_date: asOf, answer_summary: "A location is required to determine which city, county, state, and federal laws apply.", applicable_laws: [], requirements: [], exceptions: [], uncertainties: ["Location is missing."], citations: [], confidence: "low", informational_disclaimer: "Legal information, not legal advice.",
  });
  const db = getPublicSupabase();
  if (!db) return NextResponse.json({ code: "database_not_configured", message: "Evidence retrieval is not configured." }, { status: 503 });
  const location = parsed.data.location.replaceAll(/[%_,()]/g, " ").trim();
  const { data: matches } = await db.from("jurisdictions").select("id,slug,name,type,state_code").ilike("name", `%${location}%`).limit(2);
  if (!matches?.length) return NextResponse.json({
    question: parsed.data.question, resolved_location: null, as_of_date: asOf, answer_summary: "THE LAW could not resolve that location confidently.", applicable_laws: [], requirements: [], exceptions: [], uncertainties: ["Select a canonical city, county, or state before relying on results."], citations: [], confidence: "low", informational_disclaimer: "Legal information, not legal advice.",
  });
  if (matches.length > 1) return NextResponse.json({ code: "ambiguous_location", message: "Choose one canonical jurisdiction.", candidates: matches }, { status: 409 });
  const [stack, laws] = await Promise.all([getJurisdictionStack(matches[0].slug), searchLaws(parsed.data.question)]);
  const applicableIds = new Set(stack.map((item) => item.id));
  const applicable = laws.filter((law) => applicableIds.has(law.primary_jurisdiction_id));
  if (!applicable.length) return NextResponse.json({
    question: parsed.data.question,
    resolved_location: { city: matches[0].type === "municipality" ? matches[0].name : undefined, state: matches[0].state_code, country: "United States" },
    as_of_date: asOf,
    answer_summary: "The published evidence set is not sufficient to answer this question.",
    applicable_laws: [], requirements: [], exceptions: [], uncertainties: ["No applicable published version with reviewed evidence matched the question."], citations: [], confidence: "low", informational_disclaimer: "Legal information, not legal advice.",
  });
  return NextResponse.json({
    question: parsed.data.question,
    resolved_location: { city: matches[0].type === "municipality" ? matches[0].name : undefined, state: matches[0].state_code, country: "United States" },
    as_of_date: asOf,
    answer_summary: "Relevant published records were found. Review each linked law and official citation; this endpoint does not generate unsupported conclusions.",
    applicable_laws: applicable.map((law) => ({ law_id: law.id, title: law.title, version_id: law.version_id })),
    requirements: [], exceptions: [], uncertainties: ["Fact-specific applicability may require professional review."], citations: [], confidence: "low", informational_disclaimer: "Legal information, not legal advice.",
  });
}
