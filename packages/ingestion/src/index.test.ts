import { describe, expect, it } from "vitest";
import { matchCandidate, parseImportPayload, validateCandidate } from "./index";

describe("ingestion validation", () => {
  it("fatally rejects missing legal identity and source", () => {
    const result = validateCandidate({ title: "x" });
    expect(result.messages.some((message) => message.severity === "fatal")).toBe(true);
  });
  it("stages an otherwise valid item without human verification", () => {
    const result = validateCandidate({
      external_id: "ATL-1", title: "Example Ordinance", law_type: "ordinance", jurisdiction_type: "municipality",
      jurisdiction_name: "Atlanta", state_code: "ga", government_body: "Atlanta City Council",
      official_citation: "Atlanta Code § 1", source_url: "https://www.atlantaga.gov/example", source_title: "Official page",
      effective_date: "2026-08-01", lifecycle_status: "effective_soon", summary: "A sufficiently detailed reviewed summary placeholder.",
      full_text: "A sufficiently long authoritative legal text placeholder.", topic_names: ["Licensing"],
    });
    expect(result.candidate?.state_code).toBe("GA");
    expect(result.messages).toContainEqual(expect.objectContaining({ ruleCode: "missing_verification", severity: "blocking" }));
  });
});

describe("candidate matching", () => {
  const existing = [{ id: "law-1", externalId: "ATL-1", citation: "§ 1", normalizedTitle: "example", jurisdictionId: "atlanta", governmentBody: "council", lawType: "ordinance" }];
  it("creates a new version on exact citation", () => {
    expect(matchCandidate({ citation: "§ 1", normalizedTitle: "changed", jurisdictionId: "atlanta", governmentBody: "council", lawType: "ordinance" }, existing).kind).toBe("new_version");
  });
  it("never auto-merges across jurisdictions", () => {
    expect(matchCandidate({ citation: "§ 1", normalizedTitle: "example", jurisdictionId: "fulton", governmentBody: "council", lawType: "ordinance" }, existing)).toEqual({ kind: "manual_review", lawId: "law-1", reason: "citation_jurisdiction_conflict" });
  });
});

describe("import adapters", () => {
  it("parses quoted CSV values", () => {
    expect(parseImportPayload('title,summary\n"Noise, control","Applies after 10 p.m."', "csv")).toEqual([
      { title: "Noise, control", summary: "Applies after 10 p.m." },
    ]);
  });

  it("requires JSON imports to be arrays", () => {
    expect(() => parseImportPayload('{"title":"No"}', "json")).toThrow("must be an array");
  });
});
