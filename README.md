# TenderTwin

**Your autonomous bid team from tender discovery to submission-ready compliance.**

TenderTwin is a full-stack tender-analysis workspace, it uses Google Genkit and the Gemini API to turn an uploaded procurement PDF into:

- a structured tender brief;
- a transparent bid, review, or no-bid recommendation;
- an evidence-aware compliance matrix;
- a prioritized action plan;
- a proposal outline; and
- an inspectable activity log for the participating agents.

The professional multi-page MVP covers the full decision workspace: opportunity intake, analysis, qualification, compliance, reusable evidence, agent observability, and organization settings.

## Why this is agentic

TenderTwin is not a general-purpose chat interface. A coordinator runs a deterministic sequence of specialized Genkit flows:

1. **Tender Analyst** reads the PDF and extracts supported requirements, evaluation criteria, deadlines, and risks.
2. **Qualification Agent** compares those requirements with the organization's actual profile and evidence.
3. **Compliance Agent** builds the matrix, assigns next actions, identifies red flags, and prepares the proposal structure.
4. **Scoring service** calculates a transparent opportunity score from the validated outputs.

Each agent receives a narrow role, a typed input, and a validated output schema. The final result preserves gaps and uncertainty instead of hiding them behind fluent prose.

## Technology

- Next.js 16 and React 19
- TypeScript
- Google Genkit
- Gemini API through the official Google Generative AI Genkit plugin
- Gemini 3.6 Flash by default
- Zod-compatible Genkit schemas
- Docker
- Google Cloud Build and Cloud Run configuration

## Quick start

### Requirements

- Node.js 20 or newer
- npm
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey)

### 1. Install dependencies

~~~bash
npm install
~~~

### 2. Configure Gemini

~~~bash
cp .env.example .env.local
~~~

Edit .env.local:

~~~dotenv
GEMINI_API_KEY=your_real_api_key
GEMINI_MODEL=gemini-3.6-flash
MAX_TENDER_FILE_MB=15
~~~

The API key is used only by the server route. It is never placed in client-side code.

### 3. Start TenderTwin

~~~bash
npm run dev
~~~

Open http://localhost:3000.

### 4. Run checks

~~~bash
npm run typecheck
npm test
npm run build
~~~

## Using the application

1. Open **Analyze tender**.
2. Upload a PDF no larger than the configured limit.
3. Enter the organization name and sector.
4. Add capabilities, certifications, regions, and evidence as comma-separated values.
5. Start the agent analysis.
6. Review the dedicated opportunity brief, compliance matrix, action plan, and agent activity pages.
7. Verify every result against the original procurement document before making a bid decision.

The workspace includes one clearly disclosed sample analysis that works without an API key. Uploading a PDF always uses the live Gemini workflow.

## Workspace routes

| Route | Purpose |
| --- | --- |
| `/` | Command center with priority signals and pipeline health |
| `/analyze` | Secure PDF intake and Gemini multi-agent analysis |
| `/opportunities` | Searchable, filterable opportunity pipeline |
| `/opportunities/[id]` | Full tender brief, fit scores, risks, and action plan |
| `/compliance` | Requirement-to-evidence matrix with owners and red flags |
| `/evidence` | Reusable evidence inventory and review queue |
| `/agents` | Agent outputs, execution trace, and guardrails |
| `/settings` | Organization profile, Gemini status, and workspace controls |

Analysis outputs, the active opportunity, organization profile, and evidence metadata persist in browser storage for the hackathon prototype.

## API

### Health

~~~http
GET /api/health
~~~

Returns the service status, selected model, and whether Gemini is configured.

### Analyze a tender

~~~http
POST /api/analyze
Content-Type: multipart/form-data
~~~

Fields:

| Field | Required | Description |
| --- | --- | --- |
| tender | Yes | PDF tender document |
| organizationName | Yes | Legal or trading name |
| sector | Yes | Primary operating sector |
| capabilities | No | Comma-separated capabilities |
| certifications | No | Comma-separated certifications |
| regions | No | Comma-separated operating regions |
| notes | No | Evidence, project history, constraints, and other context |

## Opportunity score

The score is deterministic once the validated agent outputs are available:

\[
S = 0.30E + 0.25F + 0.20C + 0.15D + 0.10R
\]

Where:

- \(E\) is eligibility;
- \(F\) is technical fit;
- \(C\) is organizational capacity;
- \(D\) is deadline feasibility; and
- \(R\) is a risk-adjusted score.

The recommendation is still accompanied by evidence gaps and red flags. A score never replaces human review.

## Deploy to Google Cloud Run

The repository includes a production Dockerfile and Cloud Build configuration.

### Prepare Google Cloud

~~~bash
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com

gcloud artifacts repositories create tendertwin \
  --repository-format=docker \
  --location=us-central1

printf '%s' "$GEMINI_API_KEY" | \
  gcloud secrets create tendertwin-gemini-key --data-file=-
~~~

Grant the Cloud Run runtime service account access to the secret, then submit the build:

~~~bash
gcloud builds submit --config cloudbuild.yaml
~~~

For production, consider requiring authenticated access instead of using the provided public-demo flag.

## Security and responsible use

- Gemini credentials remain server-side.
- Only PDFs are accepted by the analysis endpoint.
- File size is limited before model invocation.
- Uploaded documents are processed in memory and are not written to application storage.
- Prompts instruct agents to treat tender content as untrusted data.
- Claims without supplied evidence remain gaps.
- Legal declarations, pricing, final approval, and submission remain human-controlled.

Before using real confidential tenders, review the Gemini API data terms that apply to your account and deployment.

## Project structure

~~~text
app/
  api/analyze/route.ts    Live tender-analysis endpoint
  api/health/route.ts     Readiness endpoint
  analyze/                 PDF intake workflow
  opportunities/           Pipeline and dynamic opportunity briefs
  compliance/              Requirement coverage workspace
  evidence/                Evidence inventory
  agents/                  Workflow observability
  settings/                Organization and model configuration
  globals.css              Complete responsive design system
  page.tsx                 Command center
components/
  WorkspaceShell.tsx      Persistent route-aware navigation shell
  WorkspaceProvider.tsx   Local prototype state and persistence
  PageHeader.tsx          Shared page heading
  ScoreRing.tsx           Opportunity score visualization
  StatusBadge.tsx         Shared workflow status component
lib/
  agents.ts               Multi-agent Genkit workflow
  genkit.ts               Gemini provider configuration
  schemas.ts              Typed input and output contracts
  scoring.ts              Deterministic opportunity scoring
docs/
  architecture.md         System and workflow diagrams
~~~

## Current MVP boundaries

- PDF input only
- One browser-local organization profile shared across analyses
- No application-owned login or shared server-side history
- No automated procurement-portal crawling
- No autonomous legal, pricing, or submission actions

These boundaries are deliberate: the hackathon version demonstrates a complete, safe analysis workflow before expanding into opportunity monitoring and collaborative bid management.

## License

Apache 2.0
