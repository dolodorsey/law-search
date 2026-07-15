export type PublicationCandidate = {
  hasStableIdentity: boolean;
  hasJurisdiction: boolean;
  hasGovernmentAuthority: boolean;
  sourceAuthority?: "official_primary" | "official_secondary" | "authenticated_repository" | "trusted_secondary" | "unsupported";
  hasCitation: boolean;
  hasLegalStatusEvidence: boolean;
  hasEffectiveTiming: boolean;
  hasOfficialText: boolean;
  hasReviewedSummary: boolean;
  hasVersionIntegrity: boolean;
  hasApproval: boolean;
  hasBlockingDispute: boolean;
};

export type GateCode =
  | "stable_identity" | "jurisdiction" | "government_authority" | "official_source" | "citation"
  | "legal_status" | "effective_timing" | "official_text" | "reviewed_summary" | "version_integrity"
  | "approval" | "blocking_dispute";

export function publicationGate(candidate: PublicationCandidate): { canPublish: boolean; failures: GateCode[] } {
  const failures: GateCode[] = [];
  if (!candidate.hasStableIdentity) failures.push("stable_identity");
  if (!candidate.hasJurisdiction) failures.push("jurisdiction");
  if (!candidate.hasGovernmentAuthority) failures.push("government_authority");
  if (!candidate.sourceAuthority || !["official_primary", "official_secondary", "authenticated_repository"].includes(candidate.sourceAuthority)) failures.push("official_source");
  if (!candidate.hasCitation) failures.push("citation");
  if (!candidate.hasLegalStatusEvidence) failures.push("legal_status");
  if (!candidate.hasEffectiveTiming) failures.push("effective_timing");
  if (!candidate.hasOfficialText) failures.push("official_text");
  if (!candidate.hasReviewedSummary) failures.push("reviewed_summary");
  if (!candidate.hasVersionIntegrity) failures.push("version_integrity");
  if (!candidate.hasApproval) failures.push("approval");
  if (candidate.hasBlockingDispute) failures.push("blocking_dispute");
  return { canPublish: failures.length === 0, failures };
}

export function readinessScore(candidate: PublicationCandidate): number {
  const sourceQuality = candidate.sourceAuthority === "official_primary" ? 20 : candidate.sourceAuthority === "official_secondary" || candidate.sourceAuthority === "authenticated_repository" ? 15 : 0;
  return sourceQuality
    + (candidate.hasCitation ? 15 : 0)
    + (candidate.hasJurisdiction ? 15 : 0)
    + (candidate.hasEffectiveTiming && candidate.hasLegalStatusEvidence ? 15 : 0)
    + (candidate.hasVersionIntegrity ? 15 : 0)
    + (candidate.hasReviewedSummary ? 10 : 0)
    + (candidate.hasApproval ? 10 : 0);
}
