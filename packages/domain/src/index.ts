import { z } from "zod";

export const jurisdictionTypes = [
  "country", "federal", "state", "territory", "county", "municipality", "district", "special_authority",
] as const;

export const legalStatuses = [
  "draft", "pending_review", "approved", "effective_soon", "active", "blocked", "overturned", "repealed", "expired", "superseded",
] as const;

export type LegalStatus = (typeof legalStatuses)[number];

export type VersionTiming = {
  publicationStatus: "staged" | "blocked" | "in_review" | "approved" | "scheduled" | "published" | "unpublished" | "archived";
  effectiveFrom?: Date | null;
  blockedAt?: Date | null;
  reinstatedAt?: Date | null;
  repealedAt?: Date | null;
  expiresAt?: Date | null;
};

export function displayStatus(version: VersionTiming, now = new Date()): "not_public" | "blocked" | "repealed" | "expired" | "effective_soon" | "active" {
  if (version.publicationStatus !== "published") return "not_public";
  if (version.blockedAt && !version.reinstatedAt) return "blocked";
  if (version.repealedAt && version.repealedAt <= now) return "repealed";
  if (version.expiresAt && version.expiresAt <= now) return "expired";
  if (version.effectiveFrom && version.effectiveFrom > now) return "effective_soon";
  return "active";
}

export const askLawRequestSchema = z.object({
  question: z.string().trim().min(5).max(2_000),
  location: z.string().trim().min(2).max(300).optional(),
  as_of_date: z.iso.date().optional(),
  context: z.object({
    person_or_business: z.string().max(300).optional(),
    topic: z.string().max(120).optional(),
  }).optional(),
});

export const evidenceSchema = z.object({
  citation: z.string().min(1),
  source_url: z.url(),
  locator: z.string().min(1),
  authority: z.enum(["official_primary", "official_secondary", "authenticated_repository"]),
});

export const askLawResponseSchema = z.object({
  question: z.string(),
  resolved_location: z.object({
    city: z.string().optional(),
    county: z.string().optional(),
    state: z.string().optional(),
    country: z.string().default("United States"),
  }).nullable(),
  as_of_date: z.iso.date(),
  answer_summary: z.string(),
  applicable_laws: z.array(z.object({ law_id: z.uuid(), title: z.string(), version_id: z.uuid() })),
  requirements: z.array(z.string()),
  exceptions: z.array(z.string()),
  uncertainties: z.array(z.string()),
  citations: z.array(evidenceSchema),
  confidence: z.enum(["high", "medium", "low"]),
  informational_disclaimer: z.literal("Legal information, not legal advice."),
});

export type AskLawRequest = z.infer<typeof askLawRequestSchema>;
export type AskLawResponse = z.infer<typeof askLawResponseSchema>;

export function hasCitationCoverage(claims: string[], citationIndexes: number[][]): boolean {
  return claims.length === citationIndexes.length && citationIndexes.every((indexes) => indexes.length > 0);
}

export type JurisdictionNode = { id: string; parentIds: string[] };

export function resolveJurisdictionStack(nodes: JurisdictionNode[], startId: string): string[] {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const visited = new Set<string>();
  const ordered: string[] = [];
  const visit = (id: string) => {
    if (visited.has(id)) return;
    const node = byId.get(id);
    if (!node) throw new Error(`Unknown jurisdiction: ${id}`);
    visited.add(id);
    ordered.push(id);
    for (const parentId of node.parentIds) visit(parentId);
  };
  visit(startId);
  return ordered;
}
