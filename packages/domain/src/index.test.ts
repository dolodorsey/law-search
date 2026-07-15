import { describe, expect, it } from "vitest";
import { askLawRequestSchema, displayStatus, hasCitationCoverage, resolveJurisdictionStack } from "./index";

describe("displayStatus", () => {
  const now = new Date("2026-07-15T12:00:00Z");
  it("never exposes a non-published version", () => {
    expect(displayStatus({ publicationStatus: "approved" }, now)).toBe("not_public");
  });
  it("handles future, blocked, repealed, expired, and active versions", () => {
    expect(displayStatus({ publicationStatus: "published", effectiveFrom: new Date("2026-08-01") }, now)).toBe("effective_soon");
    expect(displayStatus({ publicationStatus: "published", blockedAt: new Date("2026-07-01") }, now)).toBe("blocked");
    expect(displayStatus({ publicationStatus: "published", repealedAt: new Date("2026-07-01") }, now)).toBe("repealed");
    expect(displayStatus({ publicationStatus: "published", expiresAt: new Date("2026-07-01") }, now)).toBe("expired");
    expect(displayStatus({ publicationStatus: "published", effectiveFrom: new Date("2026-01-01") }, now)).toBe("active");
  });
});

describe("jurisdiction graph", () => {
  it("supports Atlanta overlapping multiple counties without duplicating ancestors", () => {
    const stack = resolveJurisdictionStack([
      { id: "federal", parentIds: [] },
      { id: "georgia", parentIds: ["federal"] },
      { id: "fulton", parentIds: ["georgia"] },
      { id: "dekalb", parentIds: ["georgia"] },
      { id: "atlanta", parentIds: ["fulton", "dekalb"] },
    ], "atlanta");
    expect(stack).toEqual(["atlanta", "fulton", "georgia", "federal", "dekalb"]);
  });
});

describe("Ask THE LAW contract", () => {
  it("rejects empty questions and verifies citation coverage", () => {
    expect(askLawRequestSchema.safeParse({ question: "?" }).success).toBe(false);
    expect(hasCitationCoverage(["claim 1", "claim 2"], [[0], [1, 2]])).toBe(true);
    expect(hasCitationCoverage(["claim 1", "claim 2"], [[0], []])).toBe(false);
  });
});
