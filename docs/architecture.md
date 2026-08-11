# TenderTwin architecture

## System context

~~~mermaid
flowchart LR
    U["Bid team"] --> W["Multi-page Next.js workspace"]
    W --> A["Tender analysis API"]
    A --> G["Google Genkit"]
    G --> M["Gemini API"]
    A --> S["Deterministic scoring"]
    A --> W
~~~

The browser never receives the Gemini API key. The server route validates the upload, converts the PDF into a multimodal model input, and invokes the orchestrated flow.

## Workspace architecture

~~~mermaid
flowchart TD
    SH["Route-aware workspace shell"] --> CC["Command center"]
    SH --> AN["Analyze tender"]
    SH --> OP["Opportunities + brief"]
    SH --> CO["Compliance + evidence"]
    SH --> OB["Agents + settings"]
~~~

Each navigation tab is a real Next.js route. A client-side workspace provider shares the current analysis, organization profile, and evidence metadata between pages and persists prototype state in browser storage. The sample analysis remains available as a safe first-run experience; live PDF analyses are added to the same pipeline after the server workflow returns.

## Agent workflow

~~~mermaid
flowchart TD
    P["Tender PDF + organization profile"] --> T["Tender Analyst"]
    T --> Q["Qualification Agent"]
    Q --> C["Compliance Agent"]
    C --> S["Opportunity score"]
    S --> R["Opportunity brief"]
    R --> H["Human review"]
~~~

### Tender Analyst

- Reads the complete PDF through Gemini document understanding.
- Extracts mandatory requirements and evaluation criteria.
- Captures source locations where visible.
- Identifies risks and clarification questions.

### Qualification Agent

- Compares the tender against organization-supplied facts.
- Treats absent evidence as a gap.
- Produces separate eligibility, fit, capacity, and deadline scores.
- Returns BID, REVIEW, or NO_BID.

### Compliance Agent

- Converts requirements into evidence-aware checks.
- Creates an action plan and proposal outline.
- Flags unsupported claims and ambiguous conditions.
- Assigns work to roles rather than inventing named staff.

## Trust boundaries

~~~mermaid
flowchart LR
    B["Browser"] -->|"PDF + profile"| API["Server API"]
    API -->|"Inline document"| GEM["Gemini"]
    GEM -->|"Validated output"| API
    API -->|"Structured analysis"| B
~~~

- GEMINI_API_KEY is a server-only environment variable.
- The API rejects unsupported file types and oversized uploads.
- Tender content is explicitly treated as untrusted input.
- Output schemas constrain every agent result.
- The uploaded PDF is not written to application storage.
- Human approval is required for legal, financial, and submission decisions.
- Browser storage contains prototype analysis outputs and evidence metadata; it is not a multi-user system of record.

## Deployment

The production container is stateless and suitable for Cloud Run. Secrets should be injected from Google Secret Manager. Cloud Run can scale the Next.js service to zero between demo sessions.

For a later multi-user release:

- store organization profiles and workflow state in Firestore;
- store source evidence in Cloud Storage;
- use Cloud Tasks or Pub/Sub for long-running analysis;
- add Google Identity Platform or organization SSO;
- add immutable audit events and retention controls; and
- replace inline PDFs with the Gemini Files API for larger or reusable documents.
