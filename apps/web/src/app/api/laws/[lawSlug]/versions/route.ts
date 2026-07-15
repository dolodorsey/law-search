import { NextResponse } from "next/server";
import { getLaw } from "@/lib/data";

export async function GET(_: Request, { params }: { params: Promise<{ lawSlug: string }> }) {
  const { lawSlug } = await params;
  const record = await getLaw(lawSlug);
  if (!record) return NextResponse.json({ code: "law_not_found", message: "No published law was found." }, { status: 404 });
  return NextResponse.json({ law_id: record.law.id, law_slug: lawSlug, as_of_date: new Date().toISOString().slice(0, 10), versions: record.versions });
}
