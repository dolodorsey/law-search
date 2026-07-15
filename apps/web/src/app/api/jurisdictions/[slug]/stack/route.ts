import { NextResponse } from "next/server";
import { getJurisdictionStack } from "@/lib/data";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const stack = await getJurisdictionStack(slug);
  if (!stack.length) return NextResponse.json({ code: "jurisdiction_not_found", message: "No active jurisdiction stack was found." }, { status: 404 });
  return NextResponse.json({ location_slug: slug, as_of_date: new Date().toISOString().slice(0, 10), stack });
}
