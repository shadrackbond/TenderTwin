import type { Qualification, TenderExtraction } from "./schemas";

const riskWeights: Record<string, number> = {
  low: 5,
  medium: 15,
  high: 30,
  critical: 50,
};

export function calculateOpportunityScore(
  qualification: Qualification,
  extraction: TenderExtraction,
): number {
  const averageRisk =
    extraction.risks.length === 0
      ? 0
      : extraction.risks.reduce(
          (total, risk) => total + (riskWeights[risk.severity] ?? 15),
          0,
        ) / extraction.risks.length;

  const riskAdjustedScore = Math.max(0, 100 - averageRisk);
  const score =
    qualification.eligibilityScore * 0.3 +
    qualification.technicalFitScore * 0.25 +
    qualification.capacityScore * 0.2 +
    qualification.deadlineFeasibilityScore * 0.15 +
    riskAdjustedScore * 0.1;

  return Math.round(Math.max(0, Math.min(100, score)));
}
