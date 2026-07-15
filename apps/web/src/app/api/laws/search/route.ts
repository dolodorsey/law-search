import { NextRequest, NextResponse } from "next/server";
import { searchLaws } from "@/lib/data";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.slice(0, 300) ?? "";
  const results = await searchLaws(query);
  return NextResponse.json({ query, as_of_date: new Date().toISOString().slice(0, 10), publication_status: "published", count: results.length, results });
}
