import { describe, expect, it } from "vitest";
import { publicationGate, readinessScore, type PublicationCandidate } from "./index";

const complete: PublicationCandidate = {
  hasStableIdentity: true,
  hasJurisdiction: true,
  hasGovernmentAuthority: true,
  sourceAuthority: "official_primary",
  hasCitation: true,
  hasLegalStatusEvidence: true,
  hasEffectiveTiming: true,
  hasOfficialText: true,
  hasReviewedSummary: true,
  hasVersionIntegrity: true,
  hasApproval: true,
  hasBlockingDispute: false,
};

describe("publicationGate", () => {
  it("allows a complete official-source record", () => {
    expect(publicationGate(complete)).toEqual({ canPublish: true, failures: [] });
    expect(readinessScore(complete)).toBe(100);
  });
  it("hard-blocks regardless of score", () => {
    const result = publicationGate({ ...complete, hasBlockingDispute: true });
    expect(result.canPublish).toBe(false);
    expect(result.failures).toContain("blocking_dispute");
    expect(readinessScore({ ...complete, hasBlockingDispute: true })).toBe(100);
  });
  it("does not accept a secondary discovery source as publication evidence", () => {
    expect(publicationGate({ ...complete, sourceAuthority: "trusted_secondary" }).failures).toContain("official_source");
  });
});
