import { z } from "genkit";

export const OrganizationSchema = z.object({
  name: z.string(),
  sector: z.string(),
  capabilities: z.array(z.string()),
  certifications: z.array(z.string()),
  regions: z.array(z.string()),
  notes: z.string(),
});

export const RequirementSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  sourceLocation: z.string(),
  evidenceNeeded: z.string(),
  mandatory: z.boolean(),
});

export const TenderExtractionSchema = z.object({
  tenderTitle: z.string(),
  issuer: z.string(),
  referenceNumber: z.string(),
  summary: z.string(),
  deadline: z.string(),
  submissionMethod: z.string(),
  estimatedValue: z.string(),
  currency: z.string(),
  categories: z.array(z.string()),
  mandatoryRequirements: z.array(RequirementSchema),
  evaluationCriteria: z.array(
    z.object({
      criterion: z.string(),
      weight: z.string(),
      details: z.string(),
    }),
  ),
  risks: z.array(
    z.object({
      title: z.string(),
      severity: z.enum(["low", "medium", "high", "critical"]),
      detail: z.string(),
      sourceLocation: z.string(),
    }),
  ),
  clarificationQuestions: z.array(z.string()),
});

export const QualificationSchema = z.object({
  decision: z.enum(["BID", "REVIEW", "NO_BID"]),
  eligibilityScore: z.number().min(0).max(100),
  technicalFitScore: z.number().min(0).max(100),
  capacityScore: z.number().min(0).max(100),
  deadlineFeasibilityScore: z.number().min(0).max(100),
  strengths: z.array(z.string()),
  gaps: z.array(z.string()),
  reasons: z.array(z.string()),
  recommendedActions: z.array(z.string()),
});

export const ComplianceSchema = z.object({
  executiveSummary: z.string(),
  complianceItems: z.array(
    z.object({
      requirementId: z.string(),
      requirement: z.string(),
      status: z.enum(["ready", "needs-evidence", "at-risk", "not-applicable"]),
      owner: z.string(),
      evidence: z.string(),
      nextAction: z.string(),
      sourceLocation: z.string(),
    }),
  ),
  actionPlan: z.array(
    z.object({
      phase: z.string(),
      task: z.string(),
      owner: z.string(),
      priority: z.enum(["low", "medium", "high", "urgent"]),
      dueDate: z.string(),
    }),
  ),
  proposalOutline: z.array(
    z.object({
      section: z.string(),
      guidance: z.string(),
      evidenceRequired: z.array(z.string()),
    }),
  ),
  redFlags: z.array(z.string()),
  confidence: z.number().min(0).max(100),
});

export const AgentTraceSchema = z.object({
  agent: z.string(),
  status: z.enum(["completed", "warning"]),
  summary: z.string(),
});

export const TenderAnalysisSchema = z.object({
  analysisId: z.string(),
  createdAt: z.string(),
  model: z.string(),
  opportunityScore: z.number().min(0).max(100),
  extraction: TenderExtractionSchema,
  qualification: QualificationSchema,
  compliance: ComplianceSchema,
  agentTrace: z.array(AgentTraceSchema),
  disclaimer: z.string(),
});

export const AnalyzeTenderInputSchema = z.object({
  fileName: z.string(),
  mimeType: z.string(),
  documentBase64: z.string(),
  organization: OrganizationSchema,
});

export type Organization = z.infer<typeof OrganizationSchema>;
export type TenderExtraction = z.infer<typeof TenderExtractionSchema>;
export type Qualification = z.infer<typeof QualificationSchema>;
export type Compliance = z.infer<typeof ComplianceSchema>;
export type TenderAnalysis = z.infer<typeof TenderAnalysisSchema>;
