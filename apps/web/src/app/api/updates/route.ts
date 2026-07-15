import { NextRequest, NextResponse } from "next/server";
import { getUpdates } from "@/lib/data";

export async function GET(request: NextRequest) {
  const limit = Math.min(Math.max(Number(request.nextUrl.searchParams.get("limit") ?? 20), 1), 100);
  const updates = await getUpdates(limit);
  return NextResponse.json({ as_of_date: new Date().toISOString().slice(0, 10), publication_status: "published", count: updates.length, updates });
}
