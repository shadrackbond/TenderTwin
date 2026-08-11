import type { TenderAnalysis } from "./schemas";

export type OpportunityRecord = {
  id: string;
  title: string;
  issuer: string;
  reference: string;
  deadline: string;
  sector: string;
  status: "new" | "review" | "qualified" | "no-bid";
  score: number | null;
  value: string;
  source: string;
};

export type EvidenceRecord = {
  id: string;
  name: string;
  category: string;
  status: "verified" | "expiring" | "missing-review";
  updatedAt: string;
  expiresAt?: string;
  size?: string;
};

export const sampleAnalysis: TenderAnalysis = {
  analysisId: "sample-analysis",
  createdAt: "2026-08-11T12:00:00.000Z",
  model: "Sample workspace",
  opportunityScore: 82,
  extraction: {
    tenderTitle: "Digital Services Framework for SME Enablement",
    issuer: "East Africa Enterprise Growth Programme",
    referenceNumber: "EAEGP/ICT/2026/014",
    summary:
      "A two-year framework for designing, delivering, and supporting digital business services for small and medium-sized enterprises across East Africa.",
    deadline: "29 August 2026, 11:00 EAT",
    submissionMethod: "Electronic submission through the procurement portal",
    estimatedValue: "KES 48,000,000 framework ceiling",
    currency: "KES",
    categories: [
      "Software development",
      "Training",
      "Technical support",
      "Cloud services",
    ],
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
        title: "Current tax compliance",
        description: "Attach a tax compliance certificate valid at closing.",
        sourceLocation: "Section 3.2, page 13",
        evidenceNeeded: "Tax compliance certificate",
        mandatory: true,
      },
      {
        id: "REQ-03",
        title: "Three similar assignments",
        description:
          "Demonstrate at least three comparable projects completed in the last five years.",
        sourceLocation: "Section 4.2, page 18",
        evidenceNeeded: "Contracts, LPOs, or completion certificates",
        mandatory: true,
      },
      {
        id: "REQ-04",
        title: "Technical implementation plan",
        description: "Submit an approach, work plan, and delivery schedule.",
        sourceLocation: "Section 5.1, page 21",
        evidenceNeeded: "Technical proposal and delivery schedule",
        mandatory: true,
      },
      {
        id: "REQ-05",
        title: "Key personnel availability",
        description:
          "Provide signed availability declarations for the project manager and solution architect.",
        sourceLocation: "Section 5.4, page 25",
        evidenceNeeded: "Signed CVs and availability declarations",
        mandatory: true,
      },
    ],
    evaluationCriteria: [
      {
        criterion: "Relevant experience",
        weight: "25%",
        details: "Comparable digital transformation assignments.",
      },
      {
        criterion: "Technical methodology",
        weight: "35%",
        details: "Approach, work plan, quality, and risk management.",
      },
      {
        criterion: "Key personnel",
        weight: "20%",
        details: "Qualifications and availability of proposed staff.",
      },
      {
        criterion: "Financial proposal",
        weight: "20%",
        details: "Evaluated cost for technically qualified bids.",
      },
    ],
    risks: [
      {
        title: "Short clarification window",
        severity: "medium",
        detail: "Clarification questions close seven days before submission.",
        sourceLocation: "Tender data sheet, page 7",
      },
      {
        title: "Data residency commitment",
        severity: "high",
        detail: "Production data must remain in an approved regional location.",
        sourceLocation: "Clause 8.4, page 31",
      },
      {
        title: "Performance security",
        severity: "medium",
        detail: "The successful bidder must provide 10% performance security.",
        sourceLocation: "Clause 10.2, page 37",
      },
    ],
    clarificationQuestions: [
      "Can consortium experience count toward the three-assignment threshold?",
      "Which cloud regions are currently approved by the programme?",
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
      "The approved cloud-region list has not been confirmed.",
    ],
    reasons: [
      "The opportunity is strategically and technically aligned.",
      "Two mandatory evidence gaps prevent an unconditional BID recommendation.",
    ],
    recommendedActions: [
      "Confirm the third reference project within 24 hours.",
      "Secure written availability from the proposed project lead.",
      "Submit a clarification question about approved cloud regions.",
    ],
  },
  compliance: {
    executiveSummary:
      "The opportunity is a strong technical match, but the team should resolve two evidence gaps and one infrastructure clarification before committing bid resources.",
    complianceItems: [
      {
        requirementId: "REQ-01",
        requirement: "Certificate of incorporation",
        status: "ready",
        owner: "Operations lead",
        evidence: "Current certificate in the evidence vault",
        nextAction: "Validate legibility and company-name consistency",
        sourceLocation: "Section 3.1, page 12",
      },
      {
        requirementId: "REQ-02",
        requirement: "Current tax compliance",
        status: "ready",
        owner: "Finance lead",
        evidence: "Certificate valid through December 2026",
        nextAction: "Include in mandatory-document bundle",
        sourceLocation: "Section 3.2, page 13",
      },
      {
        requirementId: "REQ-03",
        requirement: "Three similar assignments",
        status: "needs-evidence",
        owner: "Bid lead",
        evidence: "Two comparable assignments identified",
        nextAction: "Add a third contract or completion certificate",
        sourceLocation: "Section 4.2, page 18",
      },
      {
        requirementId: "REQ-04",
        requirement: "Technical implementation plan",
        status: "at-risk",
        owner: "Technical lead",
        evidence: "Delivery methodology exists; milestone schedule is missing",
        nextAction: "Prepare the work breakdown and milestone plan",
        sourceLocation: "Section 5.1, page 21",
      },
      {
        requirementId: "REQ-05",
        requirement: "Key personnel availability",
        status: "needs-evidence",
        owner: "People lead",
        evidence: "CVs available; declarations unsigned",
        nextAction: "Obtain signed availability declarations",
        sourceLocation: "Section 5.4, page 25",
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
        phase: "Clarify",
        task: "Confirm acceptable Google Cloud regions",
        owner: "Solution architect",
        priority: "urgent",
        dueDate: "Before clarification closes",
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
      {
        section: "Team and governance",
        guidance:
          "Show decision rights, availability, escalation paths, and delivery accountability.",
        evidenceRequired: ["Signed CVs", "Availability letters", "Role matrix"],
      },
    ],
    redFlags: [
      "The third comparable assignment is not yet supported.",
      "Do not claim project-lead availability until confirmed.",
      "Do not commit to a production region before clarification.",
    ],
    confidence: 87,
  },
  agentTrace: [
    {
      agent: "Tender Analyst",
      status: "completed",
      summary: "Structured 5 mandatory requirements and 3 contractual risks.",
    },
    {
      agent: "Qualification Agent",
      status: "completed",
      summary: "Issued a REVIEW recommendation with three evidence gaps.",
    },
    {
      agent: "Compliance Agent",
      status: "warning",
      summary: "Created the bid plan and flagged three items for human review.",
    },
  ],
  disclaimer:
    "This is sample data. Verify every analysis against the original tender before any bid decision or submission.",
};

export const pipelineOpportunities: OpportunityRecord[] = [
  {
    id: "pipeline-solar",
    title: "Solar Mini-Grid Systems for Five Training Centres",
    issuer: "Rift Valley Energy Access Agency",
    reference: "RVEA/EPC/SMG/041/2026",
    deadline: "4 September 2026",
    sector: "Energy & engineering",
    status: "new",
    score: null,
    value: "Value not stated",
    source: "Manual import",
  },
  {
    id: "pipeline-devices",
    title: "Supply of 600 Rugged Learning Tablets",
    issuer: "Kenya Digital Learning Network",
    reference: "KDLN/GDS/ITT/073/2026",
    deadline: "1 September 2026",
    sector: "Technology supply",
    status: "new",
    score: null,
    value: "Open international tender",
    source: "Tender inbox",
  },
  {
    id: "pipeline-evaluation",
    title: "Youth Pathways Programme Impact Evaluation",
    issuer: "Africa Futures and Youth Lab",
    reference: "AFYL/CONS/RFP/018/2026",
    deadline: "30 August 2026",
    sector: "Research & consulting",
    status: "review",
    score: 68,
    value: "USD 145,000 ceiling",
    source: "Opportunity scout",
  },
];

export const defaultEvidence: EvidenceRecord[] = [
  {
    id: "ev-1",
    name: "Certificate of Incorporation.pdf",
    category: "Corporate",
    status: "verified",
    updatedAt: "08 Aug 2026",
    size: "1.4 MB",
  },
  {
    id: "ev-2",
    name: "Tax Compliance Certificate.pdf",
    category: "Compliance",
    status: "verified",
    updatedAt: "01 Aug 2026",
    expiresAt: "18 Dec 2026",
    size: "620 KB",
  },
  {
    id: "ev-3",
    name: "Cloud Platform Completion Certificate.pdf",
    category: "Past performance",
    status: "verified",
    updatedAt: "27 Jul 2026",
    size: "2.1 MB",
  },
  {
    id: "ev-4",
    name: "Solution Architect CV.pdf",
    category: "Personnel",
    status: "expiring",
    updatedAt: "14 Jun 2026",
    expiresAt: "Review requested",
    size: "780 KB",
  },
  {
    id: "ev-5",
    name: "Audited Financial Statements FY2025.pdf",
    category: "Financial",
    status: "missing-review",
    updatedAt: "10 Aug 2026",
    size: "4.8 MB",
  },
];
