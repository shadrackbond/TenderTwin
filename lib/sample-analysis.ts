import type { TenderAnalysis } from "./schemas";

export const sampleAnalysis: TenderAnalysis = {
  analysisId: "sample-analysis",
  createdAt: "2026-08-11T12:00:00.000Z",
  model: "Demo data",
  opportunityScore: 82,
  extraction: {
    tenderTitle: "Digital Services Framework for SME Enablement",
    issuer: "East Africa Enterprise Growth Programme",
    referenceNumber: "EAEGP/ICT/2026/014",
    summary:
      "A two-year framework for designing and supporting digital business services for small and medium-sized enterprises.",
    deadline: "29 August 2026, 11:00 EAT",
    submissionMethod: "Electronic submission through the procurement portal",
    estimatedValue: "Not stated",
    currency: "KES",
    categories: ["Software development", "Training", "Technical support"],
    mandatoryRequirements: [
      {
        id: "REQ-01",
        title: "Certificate of incorporation",
        description: "Provide a valid certificate of incorporation.",
        sourceLocation: "Section 3.1, page 12",
        evidenceNeeded: "Certificate of incorporation",
        mandatory: true,
      },
      {
        id: "REQ-02",
        title: "Three similar assignments",
        description:
          "Demonstrate at least three comparable projects completed in the last five years.",
        sourceLocation: "Section 4.2, page 18",
        evidenceNeeded: "Contracts, LPOs, or completion certificates",
        mandatory: true,
      },
      {
        id: "REQ-03",
        title: "Technical implementation plan",
        description: "Submit an approach, work plan, and delivery schedule.",
        sourceLocation: "Section 5.1, page 21",
        evidenceNeeded: "Technical proposal",
        mandatory: true,
      },
    ],
    evaluationCriteria: [
      {
        criterion: "Relevant experience",
        weight: "30%",
        details: "Comparable digital transformation assignments.",
      },
      {
        criterion: "Technical methodology",
        weight: "40%",
        details: "Approach, work plan, quality, and risk management.",
      },
      {
        criterion: "Key personnel",
        weight: "30%",
        details: "Qualifications and availability of proposed staff.",
      },
    ],
    risks: [
      {
        title: "Short clarification window",
        severity: "medium",
        detail: "Clarification questions close seven days before submission.",
        sourceLocation: "Tender data sheet, page 7",
      },
    ],
    clarificationQuestions: [
      "Can consortium experience count toward the three-assignment threshold?",
    ],
  },
  qualification: {
    decision: "REVIEW",
    eligibilityScore: 88,
    technicalFitScore: 91,
    capacityScore: 72,
    deadlineFeasibilityScore: 76,
    strengths: [
      "Strong alignment with software delivery and SME enablement.",
      "Capabilities cover the requested implementation lifecycle.",
      "The technical methodology can be grounded in existing work.",
    ],
    gaps: [
      "Evidence for the third comparable assignment has not been attached.",
      "Availability of the proposed project lead requires confirmation.",
    ],
    reasons: [
      "The opportunity is strategically aligned.",
      "Two evidence gaps prevent an unconditional BID recommendation.",
    ],
    recommendedActions: [
      "Confirm the third reference project within 24 hours.",
      "Secure written availability from the proposed project lead.",
    ],
  },
  compliance: {
    executiveSummary:
      "The opportunity is a strong technical match, but the team should resolve two evidence gaps before committing bid resources.",
    complianceItems: [
      {
        requirementId: "REQ-01",
        requirement: "Certificate of incorporation",
        status: "ready",
        owner: "Operations lead",
        evidence: "Current certificate listed in the organization profile",
        nextAction: "Validate legibility and expiry details",
        sourceLocation: "Section 3.1, page 12",
      },
      {
        requirementId: "REQ-02",
        requirement: "Three similar assignments",
        status: "needs-evidence",
        owner: "Bid lead",
        evidence: "Two comparable assignments identified",
        nextAction: "Add a third contract or completion certificate",
        sourceLocation: "Section 4.2, page 18",
      },
      {
        requirementId: "REQ-03",
        requirement: "Technical implementation plan",
        status: "at-risk",
        owner: "Technical lead",
        evidence: "Delivery methodology is available; schedule is missing",
        nextAction: "Prepare the work breakdown and milestone plan",
        sourceLocation: "Section 5.1, page 21",
      },
    ],
    actionPlan: [
      {
        phase: "Qualify",
        task: "Resolve mandatory experience evidence",
        owner: "Bid lead",
        priority: "urgent",
        dueDate: "Within 24 hours",
      },
      {
        phase: "Structure",
        task: "Assign proposal sections and evidence owners",
        owner: "Proposal manager",
        priority: "high",
        dueDate: "Day 2",
      },
      {
        phase: "Draft",
        task: "Complete methodology and delivery schedule",
        owner: "Technical lead",
        priority: "high",
        dueDate: "Day 5",
      },
      {
        phase: "Review",
        task: "Run final compliance and contradiction check",
        owner: "Independent reviewer",
        priority: "high",
        dueDate: "48 hours before deadline",
      },
    ],
    proposalOutline: [
      {
        section: "Executive summary",
        guidance: "Lead with the issuer's SME enablement outcomes.",
        evidenceRequired: ["Relevant outcome metrics", "Comparable assignment"],
      },
      {
        section: "Technical methodology",
        guidance:
          "Map each delivery phase directly to the scope and evaluation criteria.",
        evidenceRequired: ["Delivery framework", "Quality plan", "Risk register"],
      },
    ],
    redFlags: [
      "The third comparable assignment is not yet supported.",
      "Do not claim project-lead availability until confirmed.",
    ],
    confidence: 87,
  },
  agentTrace: [
    {
      agent: "Tender Analyst",
      status: "completed",
      summary: "Structured 3 mandatory requirements and 1 contractual risk.",
    },
    {
      agent: "Qualification Agent",
      status: "completed",
      summary: "Issued a REVIEW recommendation with two evidence gaps.",
    },
    {
      agent: "Compliance Agent",
      status: "warning",
      summary: "Created the bid plan and flagged two items for human review.",
    },
  ],
  disclaimer:
    "This is sample data. Real analyses must be checked against the original tender before any bid decision or submission.",
};
