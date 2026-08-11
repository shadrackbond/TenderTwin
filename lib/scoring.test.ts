import { describe, expect, it } from "vitest";
import { calculateOpportunityScore } from "./scoring";
import type { Qualification, TenderExtraction } from "./schemas";

const qualification: Qualification = {
  decision: "BID",
  eligibilityScore: 90,
  technicalFitScore: 80,
  capacityScore: 70,
  deadlineFeasibilityScore: 60,
  strengths: [],
  gaps: [],
  reasons: [],
  recommendedActions: [],
};

const extraction: TenderExtraction = {
  tenderTitle: "Test",
  issuer: "Test issuer",
  referenceNumber: "REF-1",
  summary: "Test",
  deadline: "2026-09-01",
  submissionMethod: "Portal",
  estimatedValue: "Unknown",
  currency: "KES",
  categories: [],
  mandatoryRequirements: [],
  evaluationCriteria: [],
  risks: [{ title: "Risk", severity: "medium", detail: "Test", sourceLocation: "p.1" }],
  clarificationQuestions: [],
};

describe("calculateOpportunityScore", () => {
  it("returns a bounded weighted score", () => {
    expect(calculateOpportunityScore(qualification, extraction)).toBe(79);
  });

  it("does not exceed 100", () => {
    expect(
      calculateOpportunityScore(
        {
          ...qualification,
          eligibilityScore: 100,
          technicalFitScore: 100,
          capacityScore: 100,
          deadlineFeasibilityScore: 100,
        },
        { ...extraction, risks: [] },
      ),
    ).toBe(100);
  });
});
