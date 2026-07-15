import { z } from "zod";

export const normalizedCandidateSchema = z.object({
  external_id: z.string().trim().min(1),
  title: z.string().trim().min(3),
  law_type: z.enum(["constitution", "statute", "ordinance", "regulation", "rule", "executive_order", "emergency_order", "guidance", "case_effect"]),
  jurisdiction_type: z.enum(["federal", "state", "territory", "county", "municipality", "district", "special_authority"]),
  jurisdiction_name: z.string().trim().min(2),
  state_code: z.string().trim().length(2).toUpperCase().optional(),
  government_body: z.string().trim().min(2),
  official_citation: z.string().trim().min(1),
  source_url: z.url(),
  source_title: z.string().trim().min(2),
  enacted_date: z.iso.date().optional(),
  effective_date: z.iso.date(),
  expiration_date: z.iso.date().optional(),
  lifecycle_status: z.enum(["draft", "pending_review", "approved", "effective_soon", "active", "blocked", "overturned", "repealed", "expired", "superseded"]),
  summary: z.string().trim().min(20),
  full_text: z.string().trim().min(20),
  topic_names: z.array(z.string().trim().min(1)).min(1),
  applies_to: z.array(z.string()).default([]),
  exceptions: z.array(z.string()).default([]),
  penalties: z.array(z.string()).default([]),
  last_verified_at: z.iso.datetime().optional(),
});

export type NormalizedCandidate = z.infer<typeof normalizedCandidateSchema>;

function parseCsvRow(line: string): string[] {
  const values: string[] = [];
  let current = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"' && quoted && line[index + 1] === '"') {
      current += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === "," && !quoted) {
      values.push(current.trim());
      current = "";
    } else {
      current += character;
    }
  }
  if (quoted) throw new Error("CSV contains an unterminated quoted value.");
  values.push(current.trim());
  return values;
}

export function parseCsv(text: string): Record<string, string>[] {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) return [];
  const headers = parseCsvRow(lines[0]);
  if (new Set(headers).size !== headers.length || headers.some((header) => !header)) {
    throw new Error("CSV headers must be present and unique.");
  }
  return lines.slice(1).map((line, rowIndex) => {
    const values = parseCsvRow(line);
    if (values.length !== headers.length) throw new Error(`CSV row ${rowIndex + 2} has ${values.length} columns; expected ${headers.length}.`);
    return Object.fromEntries(headers.map((header, index) => [header, values[index]]));
  });
}

export function parseImportPayload(input: string, format: "csv" | "json"): unknown[] {
  if (format === "csv") return parseCsv(input);
  const value: unknown = JSON.parse(input);
  if (!Array.isArray(value)) throw new Error("JSON import must be an array of law candidates.");
  return value;
}

export type ValidationMessage = { severity: "fatal" | "blocking" | "warning" | "informational"; ruleCode: string; field?: string; message: string };

export function validateCandidate(input: unknown): { candidate?: NormalizedCandidate; messages: ValidationMessage[] } {
  const parsed = normalizedCandidateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      messages: parsed.error.issues.map((issue) => ({
        severity: ["title", "jurisdiction_name", "source_url", "full_text"].includes(String(issue.path[0])) ? "fatal" : "blocking",
        ruleCode: `invalid_${String(issue.path[0] ?? "payload")}`,
        field: issue.path.join("."),
        message: issue.message,
      })),
    };
  }
  const messages: ValidationMessage[] = [];
  if (!parsed.data.last_verified_at) messages.push({ severity: "blocking", ruleCode: "missing_verification", field: "last_verified_at", message: "Human verification timestamp is required before publication." });
  return { candidate: parsed.data, messages };
}

export type MatchableLaw = { id: string; externalId?: string; citation?: string; normalizedTitle: string; jurisdictionId: string; governmentBody: string; lawType: string };

export function matchCandidate(candidate: { externalId?: string; citation?: string; normalizedTitle: string; jurisdictionId: string; governmentBody: string; lawType: string }, laws: MatchableLaw[]): { kind: "new_law" | "new_version" | "manual_review"; lawId?: string; reason: string } {
  const external = candidate.externalId && laws.find((law) => law.externalId === candidate.externalId);
  if (external) return external.jurisdictionId === candidate.jurisdictionId ? { kind: "new_version", lawId: external.id, reason: "external_id" } : { kind: "manual_review", lawId: external.id, reason: "external_id_jurisdiction_conflict" };
  const citation = candidate.citation && laws.find((law) => law.citation === candidate.citation);
  if (citation) return citation.jurisdictionId === candidate.jurisdictionId ? { kind: "new_version", lawId: citation.id, reason: "official_citation" } : { kind: "manual_review", lawId: citation.id, reason: "citation_jurisdiction_conflict" };
  const identity = laws.find((law) => law.normalizedTitle === candidate.normalizedTitle && law.jurisdictionId === candidate.jurisdictionId && law.governmentBody === candidate.governmentBody && law.lawType === candidate.lawType);
  return identity ? { kind: "new_version", lawId: identity.id, reason: "normalized_identity" } : { kind: "new_law", reason: "no_exact_match" };
}
