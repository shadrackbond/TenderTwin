"use client";

import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  ClipboardCheck,
  Clock3,
  FileSearch,
  FileText,
  FolderLock,
  Gauge,
  LayoutDashboard,
  ListChecks,
  LoaderCircle,
  Menu,
  Radar,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  X,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { sampleAnalysis } from "@/lib/sample-analysis";
import type { TenderAnalysis } from "@/lib/schemas";

export type WorkspaceView =
  | "command"
  | "analyze"
  | "brief"
  | "compliance"
  | "evidence"
  | "plan"
  | "agents";

type EvidenceVaultEntry = {
  collected: boolean;
  fileName: string;
  note: string;
  updatedAt?: string;
};

type HealthStatus = {
  geminiConfigured: boolean;
  model: string;
};

type SavedSession = {
  analysis: TenderAnalysis | null;
  evidenceVault: Record<string, EvidenceVaultEntry>;
  isDemo: boolean;
};

const sessionKey = "tendertwin.session.v1";

const navItems: Array<{
  label: string;
  icon: LucideIcon;
  href: string;
  view: WorkspaceView;
}> = [
  { label: "Command center", icon: LayoutDashboard, href: "/", view: "command" },
  { label: "Analyze tender", icon: FileSearch, href: "/analyze", view: "analyze" },
  { label: "Opportunity brief", icon: Radar, href: "/brief", view: "brief" },
  {
    label: "Compliance",
    icon: ClipboardCheck,
    href: "/compliance",
    view: "compliance",
  },
  { label: "Evidence vault", icon: FolderLock, href: "/evidence", view: "evidence" },
  { label: "Action plan", icon: ListChecks, href: "/plan", view: "plan" },
  { label: "Agent activity", icon: Bot, href: "/agents", view: "agents" },
];

const resultNav = navItems.filter((item) =>
  ["brief", "compliance", "evidence", "plan", "agents"].includes(item.view),
);

const analysisStages = [
  "Securing document",
  "Extracting requirements",
  "Evaluating bid fit",
  "Building compliance plan",
];

const viewTitles: Record<WorkspaceView, string> = {
  command: "Command center",
  analyze: "Analyze tender",
  brief: "Opportunity brief",
  compliance: "Compliance",
  evidence: "Evidence vault",
  plan: "Action plan",
  agents: "Agent activity",
};

const emptyCopy: Record<
  Exclude<WorkspaceView, "command" | "analyze">,
  { label: string; title: string; body: string }
> = {
  brief: {
    label: "Opportunity brief",
    title: "Your evidence-backed opportunity brief will appear here.",
    body: "Run a live tender analysis or load the sample workspace to review the complete brief.",
  },
  compliance: {
    label: "Compliance matrix",
    title: "Your mapped compliance checks will appear here.",
    body: "TenderTwin converts mandatory requirements into status, owner, evidence, source, and next-action rows.",
  },
  evidence: {
    label: "Evidence vault",
    title: "Your requirement evidence tracker will appear here.",
    body: "After analysis, each requirement gets a session vault slot for filenames, reviewer notes, and collection status.",
  },
  plan: {
    label: "Action plan",
    title: "Your bid execution plan will appear here.",
    body: "The compliance agent prioritizes owners, due dates, and review gates from the tender requirements.",
  },
  agents: {
    label: "Agent activity",
    title: "Your agent activity log will appear here.",
    body: "Each agent step shows its validated output summary and review status.",
  },
};

function scoreTone(score: number) {
  if (score >= 80) return "strong";
  if (score >= 60) return "review";
  return "weak";
}

function statusLabel(status: string) {
  return status
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function isTenderAnalysis(value: unknown): value is TenderAnalysis {
  if (!value || typeof value !== "object") return false;
  const analysis = value as Partial<TenderAnalysis>;
  return Boolean(
    analysis.extraction &&
      analysis.qualification &&
      analysis.compliance &&
      Array.isArray(analysis.agentTrace) &&
      typeof analysis.opportunityScore === "number",
  );
}

function isAnalysisPayload(value: unknown): value is { analysis: TenderAnalysis } {
  if (!value || typeof value !== "object") return false;
  return isTenderAnalysis((value as { analysis?: unknown }).analysis);
}

function readStoredSession(): SavedSession {
  if (typeof window === "undefined") {
    return { analysis: null, evidenceVault: {}, isDemo: false };
  }

  const rawSession = window.sessionStorage.getItem(sessionKey);
  if (!rawSession) {
    return { analysis: null, evidenceVault: {}, isDemo: false };
  }

  try {
    const parsed = JSON.parse(rawSession) as Partial<SavedSession>;
    return {
      analysis: isTenderAnalysis(parsed.analysis) ? parsed.analysis : null,
      evidenceVault:
        parsed.evidenceVault && typeof parsed.evidenceVault === "object"
          ? parsed.evidenceVault
          : {},
      isDemo: Boolean(parsed.isDemo),
    };
  } catch {
    return { analysis: null, evidenceVault: {}, isDemo: false };
  }
}

function persistSession(
  analysis: TenderAnalysis | null,
  isDemo: boolean,
  evidenceVault: Record<string, EvidenceVaultEntry>,
) {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(
    sessionKey,
    JSON.stringify({ analysis, evidenceVault, isDemo }),
  );
}

function seedEvidenceVault(
  analysis: TenderAnalysis | null,
  currentVault: Record<string, EvidenceVaultEntry>,
) {
  if (!analysis) return {};

  const nextVault: Record<string, EvidenceVaultEntry> = {};
  for (const item of analysis.compliance.complianceItems) {
    nextVault[item.requirementId] = currentVault[item.requirementId] ?? {
      collected: item.status === "ready",
      fileName: "",
      note: "",
    };
  }
  return nextVault;
}

export default function TenderTwinWorkspace({ view }: { view: WorkspaceView }) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [analysis, setAnalysis] = useState<TenderAnalysis | null>(null);
  const [evidenceVault, setEvidenceVault] = useState<Record<string, EvidenceVaultEntry>>(
    {},
  );
  const [isDemo, setIsDemo] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState(0);
  const [error, setError] = useState("");
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const stored = readStoredSession();
    const seededVault = seedEvidenceVault(stored.analysis, stored.evidenceVault);
    setAnalysis(stored.analysis);
    setEvidenceVault(seededVault);
    setIsDemo(stored.isDemo);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    persistSession(analysis, isDemo, evidenceVault);
  }, [analysis, evidenceVault, hydrated, isDemo]);

  useEffect(() => {
    let active = true;
    fetch("/api/health")
      .then((response) => response.json())
      .then((payload) => {
        if (!active) return;
        setHealth({
          geminiConfigured: Boolean(payload.geminiConfigured),
          model: String(payload.model || "Gemini"),
        });
      })
      .catch(() => {
        if (active) setHealth(null);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!loading) return;
    const timer = window.setInterval(
      () => setStage((current) => Math.min(current + 1, analysisStages.length - 1)),
      3500,
    );
    return () => window.clearInterval(timer);
  }, [loading]);

  const completeItems = useMemo(
    () =>
      analysis?.compliance.complianceItems.filter((item) => item.status === "ready")
        .length ?? 0,
    [analysis],
  );

  const evidenceStats = useMemo(() => {
    const items = analysis?.compliance.complianceItems ?? [];
    const collected = items.filter(
      (item) => evidenceVault[item.requirementId]?.collected ?? item.status === "ready",
    ).length;
    return {
      total: items.length,
      collected,
      outstanding: Math.max(0, items.length - collected),
    };
  }, [analysis, evidenceVault]);

  function selectFile(nextFile: File | undefined) {
    setError("");
    if (!nextFile) return;
    if (nextFile.type !== "application/pdf") {
      setError("Please choose a PDF tender document.");
      return;
    }
    if (nextFile.size > 15 * 1024 * 1024) {
      setError("The PDF must be smaller than 15 MB.");
      return;
    }
    setFile(nextFile);
  }

  function loadSample() {
    const nextVault = seedEvidenceVault(sampleAnalysis, evidenceVault);
    setAnalysis(sampleAnalysis);
    setEvidenceVault(nextVault);
    setIsDemo(true);
    setError("");
    persistSession(sampleAnalysis, true, nextVault);
    router.push("/brief");
  }

  function updateEvidenceVault(
    requirementId: string,
    patch: Partial<EvidenceVaultEntry>,
  ) {
    setEvidenceVault((current) => {
      const existing = current[requirementId] ?? {
        collected: false,
        fileName: "",
        note: "",
      };
      const nextVault = {
        ...current,
        [requirementId]: {
          ...existing,
          ...patch,
          updatedAt: new Date().toISOString(),
        },
      };
      persistSession(analysis, isDemo, nextVault);
      return nextVault;
    });
  }

  async function submitAnalysis(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError("Attach a tender PDF before starting the analysis.");
      return;
    }
    if (health && !health.geminiConfigured) {
      setError(
        "Live Gemini analysis needs GEMINI_API_KEY. Use the sample analysis until the server is configured.",
      );
      return;
    }

    setLoading(true);
    setStage(0);
    setError("");
    const formData = new FormData(event.currentTarget);
    formData.set("tender", file);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });
      const payload: unknown = await response.json().catch(() => ({}));
      if (!response.ok) {
        const message =
          payload && typeof payload === "object" && "error" in payload
            ? String(payload.error)
            : "The analysis could not be completed.";
        throw new Error(message);
      }
      if (!isAnalysisPayload(payload)) {
        throw new Error("The analysis response was incomplete.");
      }

      const nextVault = seedEvidenceVault(payload.analysis, {});
      setAnalysis(payload.analysis);
      setEvidenceVault(nextVault);
      setIsDemo(false);
      persistSession(payload.analysis, false, nextVault);
      router.push("/brief");
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The analysis could not be completed.",
      );
    } finally {
      setLoading(false);
      setStage(0);
    }
  }

  function renderCommandPage() {
    return (
      <>
        <section className="hero-card">
          <div className="hero-copy">
            <span className="eyebrow">
              <Sparkles size={14} />
              Autonomous bid preparation
            </span>
            <h2>Turn a tender into an execution plan.</h2>
            <p>
              TenderTwin reads the document, tests your eligibility, maps every
              requirement, and tells your team what to do next.
            </p>
            <div className="hero-actions">
              <Link className="primary-button" href="/analyze">
                Analyze a tender
                <ArrowRight size={17} />
              </Link>
              <button className="text-button" onClick={loadSample}>
                Explore sample analysis
              </button>
            </div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="agent-core">
              <Bot size={30} />
              <span>Coordinator</span>
            </div>
            <div className="agent-pill agent-pill-one">
              <FileSearch size={15} /> Analyst
            </div>
            <div className="agent-pill agent-pill-two">
              <Gauge size={15} /> Qualifier
            </div>
            <div className="agent-pill agent-pill-three">
              <ListChecks size={15} /> Compliance
            </div>
          </div>
        </section>

        <section className="metric-grid" aria-label="Workspace summary">
          <article className="metric-card">
            <div className="metric-icon amber">
              <Radar size={20} />
            </div>
            <div>
              <span>Opportunities reviewed</span>
              <strong>{analysis ? "01" : "00"}</strong>
            </div>
            <small>This workspace</small>
          </article>
          <article className="metric-card">
            <div className="metric-icon green">
              <ClipboardCheck size={20} />
            </div>
            <div>
              <span>Requirements mapped</span>
              <strong>{analysis?.compliance.complianceItems.length ?? 0}</strong>
            </div>
            <small>{completeItems} evidence-ready</small>
          </article>
          <article className="metric-card">
            <div className="metric-icon blue">
              <Bot size={20} />
            </div>
            <div>
              <span>Agents coordinated</span>
              <strong>{analysis?.agentTrace.length ?? 3}</strong>
            </div>
            <small>One controlled workflow</small>
          </article>
        </section>

        <section className="workspace-card-grid" aria-label="Workspace pages">
          {resultNav.map(({ label, icon: Icon, href }) => (
            <Link className="workspace-link-card" href={href} key={href}>
              <Icon size={19} />
              <strong>{label}</strong>
              <span>{analysis ? "Open latest analysis" : "Load sample or analyze first"}</span>
            </Link>
          ))}
        </section>
      </>
    );
  }

  function renderAnalyzePage() {
    return (
      <section className="section-block route-section">
        <div className="section-heading">
          <div>
            <span className="section-number">01</span>
            <p>New analysis</p>
            <h2>Give the agents their brief</h2>
          </div>
          <p className="section-description">
            Your PDF is sent directly to Gemini for this analysis and is not written
            to TenderTwin&apos;s local storage.
          </p>
        </div>

        <form className="analysis-form" onSubmit={submitAnalysis}>
          <div className="upload-panel">
            <div className="panel-heading">
              <div className="panel-icon">
                <FileText size={19} />
              </div>
              <div>
                <h3>Tender document</h3>
                <p>Upload the official procurement PDF.</p>
              </div>
            </div>

            <div
              className={"drop-zone " + (dragging ? "dragging" : "")}
              onDragEnter={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragOver={(event) => event.preventDefault()}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                selectFile(event.dataTransfer.files[0]);
              }}
            >
              <input
                ref={fileInput}
                type="file"
                accept="application/pdf,.pdf"
                onChange={(event) => selectFile(event.target.files?.[0])}
                aria-label="Tender PDF"
              />
              {file ? (
                <div className="selected-file">
                  <div className="file-type">PDF</div>
                  <div>
                    <strong>{file.name}</strong>
                    <span>{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                  </div>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      setFile(null);
                      if (fileInput.current) fileInput.current.value = "";
                    }}
                    aria-label="Remove selected file"
                  >
                    <X size={18} />
                  </button>
                </div>
              ) : (
                <>
                  <div className="upload-icon">
                    <UploadCloud size={27} />
                  </div>
                  <strong>Drop your tender here</strong>
                  <span>or click to choose a PDF</span>
                  <small>PDF only - Maximum 15 MB</small>
                </>
              )}
            </div>

            <div className="privacy-note">
              <FolderLock size={17} />
              <p>
                <strong>Private by design.</strong> The API key stays on the server;
                documents are not exposed to the browser after upload. Evidence vault
                attachments are tracked in this browser session.
              </p>
            </div>
          </div>

          <div className="profile-panel">
            <div className="panel-heading">
              <div className="panel-icon">
                <Building2 size={19} />
              </div>
              <div>
                <h3>Organization profile</h3>
                <p>Gemini uses this context to assess bid fit.</p>
              </div>
            </div>

            <div className="form-grid">
              <label>
                Organization name
                <input
                  name="organizationName"
                  required
                  placeholder="e.g. ShamakX Technologies"
                />
              </label>
              <label>
                Sector
                <input
                  name="sector"
                  required
                  placeholder="e.g. Software & engineering"
                />
              </label>
              <label className="full-field">
                Core capabilities
                <input
                  name="capabilities"
                  placeholder="Backend systems, cloud, data analytics"
                />
                <small>Separate items with commas.</small>
              </label>
              <label>
                Certifications
                <input name="certifications" placeholder="ISO 27001, AGPO" />
              </label>
              <label>
                Operating regions
                <input name="regions" placeholder="Kenya, East Africa" />
              </label>
              <label className="full-field">
                Additional evidence or constraints
                <textarea
                  name="notes"
                  rows={3}
                  placeholder="Past projects, team size, financial limits, or evidence already available..."
                />
              </label>
            </div>

            {error && (
              <div className="error-message" role="alert">
                <AlertTriangle size={17} />
                <span>{error}</span>
              </div>
            )}

            <button className="analyze-button" type="submit" disabled={loading}>
              {loading ? (
                <>
                  <LoaderCircle className="spin" size={18} />
                  {analysisStages[stage]}
                </>
              ) : (
                <>
                  <Sparkles size={17} />
                  Start agent analysis
                </>
              )}
            </button>
            <p className="form-footnote">
              Every recommendation includes evidence gaps and human review checkpoints.
            </p>
          </div>
        </form>
      </section>
    );
  }

  function renderEmptyResult() {
    const copy = emptyCopy[view as Exclude<WorkspaceView, "command" | "analyze">];

    return (
      <section className="empty-results route-section">
        <div className="empty-illustration">
          <FileSearch size={29} />
        </div>
        <div>
          <span>{copy.label}</span>
          <h2>{copy.title}</h2>
          <p>{copy.body}</p>
        </div>
        <div className="empty-actions">
          <button className="secondary-button" onClick={loadSample}>
            View sample
            <ArrowRight size={16} />
          </button>
          <Link className="secondary-button" href="/analyze">
            Analyze tender
            <FileSearch size={16} />
          </Link>
        </div>
      </section>
    );
  }

  function renderResultHeader() {
    if (!analysis) return null;

    return (
      <>
        <div className="section-heading result-heading">
          <div>
            <span className="section-number">02</span>
            <p>{isDemo ? "Sample opportunity" : "Analysis complete"}</p>
            <h2>{analysis.extraction.tenderTitle}</h2>
          </div>
          <div
            className={
              "decision-badge " +
              analysis.qualification.decision.toLowerCase().replace("_", "-")
            }
          >
            <CircleDot size={15} />
            {analysis.qualification.decision.replace("_", " ")}
          </div>
        </div>

        {isDemo && (
          <div className="demo-banner">
            <Sparkles size={16} />
            You are viewing safe sample data. Upload a PDF to run a real Gemini
            analysis.
          </div>
        )}

        <div className="result-summary">
          <div
            className={"score-ring " + scoreTone(analysis.opportunityScore)}
            style={
              {
                "--score": analysis.opportunityScore * 3.6 + "deg",
              } as React.CSSProperties
            }
          >
            <div>
              <strong>{analysis.opportunityScore}</strong>
              <span>/100</span>
            </div>
          </div>
          <div className="summary-copy">
            <span>Opportunity score</span>
            <h3>{analysis.compliance.executiveSummary}</h3>
            <div className="tender-meta">
              <span>
                <Building2 size={15} /> {analysis.extraction.issuer}
              </span>
              <span>
                <Clock3 size={15} /> {analysis.extraction.deadline}
              </span>
              <span>
                <FileText size={15} />{" "}
                {analysis.extraction.referenceNumber || "Reference not stated"}
              </span>
            </div>
          </div>
        </div>

        <nav className="result-page-nav" aria-label="Analysis pages">
          {resultNav.map(({ label, href, view: itemView }) => (
            <Link
              className={itemView === view ? "active" : ""}
              href={href}
              key={href}
            >
              {label}
            </Link>
          ))}
        </nav>
      </>
    );
  }

  function renderBriefPanel() {
    if (!analysis) return null;

    return (
      <div className="tab-panel overview-grid">
        <article className="result-card brief-card">
          <div className="card-title">
            <h3>What the tender needs</h3>
            <span>{analysis.extraction.categories.length} categories</span>
          </div>
          <p>{analysis.extraction.summary}</p>
          <div className="category-list">
            {analysis.extraction.categories.map((category) => (
              <span key={category}>{category}</span>
            ))}
          </div>
          <dl className="fact-list">
            <div>
              <dt>Submission</dt>
              <dd>{analysis.extraction.submissionMethod}</dd>
            </div>
            <div>
              <dt>Estimated value</dt>
              <dd>{analysis.extraction.estimatedValue}</dd>
            </div>
            <div>
              <dt>Requirements</dt>
              <dd>{analysis.extraction.mandatoryRequirements.length} mandatory</dd>
            </div>
          </dl>
        </article>

        <article className="result-card">
          <div className="card-title">
            <h3>Bid-fit breakdown</h3>
            <Gauge size={18} />
          </div>
          {[
            ["Eligibility", analysis.qualification.eligibilityScore],
            ["Technical fit", analysis.qualification.technicalFitScore],
            ["Capacity", analysis.qualification.capacityScore],
            ["Deadline feasibility", analysis.qualification.deadlineFeasibilityScore],
          ].map(([label, score]) => (
            <div className="score-row" key={String(label)}>
              <div>
                <span>{label}</span>
                <strong>{score}/100</strong>
              </div>
              <div className="score-bar">
                <span style={{ width: score + "%" }} />
              </div>
            </div>
          ))}
        </article>

        <article className="result-card">
          <div className="card-title">
            <h3>Why this decision</h3>
            <ShieldCheck size={18} />
          </div>
          <ul className="insight-list strengths">
            {analysis.qualification.strengths.map((item) => (
              <li key={item}>
                <CheckCircle2 size={17} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="result-card">
          <div className="card-title">
            <h3>Gaps to close</h3>
            <AlertTriangle size={18} />
          </div>
          <ul className="insight-list gaps">
            {analysis.qualification.gaps.length ? (
              analysis.qualification.gaps.map((item) => (
                <li key={item}>
                  <AlertTriangle size={17} />
                  <span>{item}</span>
                </li>
              ))
            ) : (
              <li>
                <CheckCircle2 size={17} />
                <span>No material gaps were identified.</span>
              </li>
            )}
          </ul>
        </article>

        <article className="result-card wide-card">
          <div className="card-title">
            <h3>Mandatory requirements</h3>
            <ListChecks size={18} />
          </div>
          <div className="requirement-list">
            {analysis.extraction.mandatoryRequirements.map((requirement) => (
              <div key={requirement.id}>
                <strong>{requirement.title}</strong>
                <p>{requirement.description}</p>
                <span>
                  {requirement.evidenceNeeded} - {requirement.sourceLocation}
                </span>
              </div>
            ))}
          </div>
        </article>

        <article className="result-card wide-card">
          <div className="card-title">
            <h3>Evaluation focus</h3>
            <Gauge size={18} />
          </div>
          <div className="criteria-list">
            {analysis.extraction.evaluationCriteria.map((criterion) => (
              <div key={criterion.criterion}>
                <strong>{criterion.criterion}</strong>
                <span>{criterion.weight}</span>
                <p>{criterion.details}</p>
              </div>
            ))}
          </div>
        </article>
      </div>
    );
  }

  function renderCompliancePanel() {
    if (!analysis) return null;

    return (
      <div className="tab-panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Requirement</th>
                <th>Status</th>
                <th>Owner</th>
                <th>Evidence</th>
                <th>Next action</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {analysis.compliance.complianceItems.map((item) => (
                <tr key={item.requirementId}>
                  <td>
                    <strong>{item.requirement}</strong>
                    <small>{item.requirementId}</small>
                  </td>
                  <td>
                    <span className={"status-pill " + item.status}>
                      {item.status === "ready" ? (
                        <Check size={13} />
                      ) : (
                        <AlertTriangle size={13} />
                      )}
                      {statusLabel(item.status)}
                    </span>
                  </td>
                  <td>{item.owner}</td>
                  <td>{item.evidence}</td>
                  <td>{item.nextAction}</td>
                  <td>{item.sourceLocation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  function renderEvidencePanel() {
    if (!analysis) return null;

    return (
      <div className="tab-panel evidence-panel">
        <div className="vault-summary">
          <article>
            <span>Total slots</span>
            <strong>{evidenceStats.total}</strong>
          </article>
          <article>
            <span>Collected</span>
            <strong>{evidenceStats.collected}</strong>
          </article>
          <article>
            <span>Outstanding</span>
            <strong>{evidenceStats.outstanding}</strong>
          </article>
        </div>

        <div className="evidence-list">
          {analysis.compliance.complianceItems.map((item) => {
            const requirement = analysis.extraction.mandatoryRequirements.find(
              (candidate) => candidate.id === item.requirementId,
            );
            const vaultEntry = evidenceVault[item.requirementId] ?? {
              collected: item.status === "ready",
              fileName: "",
              note: "",
            };

            return (
              <article key={item.requirementId} className="evidence-item">
                <div className="evidence-item-main">
                  <div className="evidence-topline">
                    <span className={"status-pill " + item.status}>
                      {item.status === "ready" ? (
                        <Check size={13} />
                      ) : (
                        <AlertTriangle size={13} />
                      )}
                      {statusLabel(item.status)}
                    </span>
                    <span>{item.sourceLocation}</span>
                  </div>
                  <h3>{item.requirement}</h3>
                  <dl className="evidence-facts">
                    <div>
                      <dt>Required evidence</dt>
                      <dd>{requirement?.evidenceNeeded || item.evidence}</dd>
                    </div>
                    <div>
                      <dt>Current evidence</dt>
                      <dd>{item.evidence}</dd>
                    </div>
                    <div>
                      <dt>Owner</dt>
                      <dd>{item.owner}</dd>
                    </div>
                  </dl>
                  <textarea
                    value={vaultEntry.note}
                    onChange={(event) =>
                      updateEvidenceVault(item.requirementId, {
                        note: event.target.value,
                      })
                    }
                    rows={2}
                    aria-label={"Reviewer note for " + item.requirement}
                    placeholder="Reviewer note, location, expiry, or evidence constraint"
                  />
                </div>
                <div className="evidence-actions">
                  <input
                    id={"evidence-file-" + item.requirementId}
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                    onChange={(event) => {
                      const nextFile = event.currentTarget.files?.[0];
                      if (!nextFile) return;
                      updateEvidenceVault(item.requirementId, {
                        collected: true,
                        fileName: nextFile.name,
                      });
                    }}
                  />
                  <label htmlFor={"evidence-file-" + item.requirementId}>
                    <UploadCloud size={14} />
                    Attach file
                  </label>
                  <button
                    type="button"
                    className={vaultEntry.collected ? "collected" : ""}
                    onClick={() =>
                      updateEvidenceVault(item.requirementId, {
                        collected: !vaultEntry.collected,
                      })
                    }
                  >
                    {vaultEntry.collected ? (
                      <>
                        <CheckCircle2 size={14} />
                        Collected
                      </>
                    ) : (
                      <>
                        <CircleDot size={14} />
                        Mark collected
                      </>
                    )}
                  </button>
                  {vaultEntry.fileName && (
                    <div className="attached-file">
                      <FileText size={14} />
                      <span>{vaultEntry.fileName}</span>
                      <button
                        type="button"
                        aria-label={"Remove evidence file for " + item.requirement}
                        onClick={() =>
                          updateEvidenceVault(item.requirementId, {
                            fileName: "",
                            collected: false,
                          })
                        }
                      >
                        <XCircle size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  function renderPlanPanel() {
    if (!analysis) return null;

    return (
      <div className="tab-panel plan-grid">
        <div className="timeline">
          {analysis.compliance.actionPlan.map((item, index) => (
            <article key={item.phase + item.task}>
              <div className="timeline-marker">{index + 1}</div>
              <div>
                <div className="timeline-heading">
                  <span>{item.phase}</span>
                  <span className={"priority " + item.priority}>
                    {item.priority}
                  </span>
                </div>
                <h3>{item.task}</h3>
                <p>
                  {item.owner} - {item.dueDate}
                </p>
              </div>
            </article>
          ))}
        </div>
        <article className="result-card red-flag-card">
          <div className="card-title">
            <h3>Human review gates</h3>
            <ShieldCheck size={18} />
          </div>
          {analysis.compliance.redFlags.length ? (
            <ul className="insight-list gaps">
              {analysis.compliance.redFlags.map((flag) => (
                <li key={flag}>
                  <AlertTriangle size={17} />
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty-state">
              <CheckCircle2 size={23} />
              No critical red flags were found.
            </div>
          )}
        </article>
      </div>
    );
  }

  function renderAgentsPanel() {
    if (!analysis) return null;

    return (
      <div className="tab-panel agent-log">
        {analysis.agentTrace.map((entry, index) => (
          <article key={entry.agent}>
            <div
              className={
                "agent-log-icon " + (entry.status === "warning" ? "warning" : "")
              }
            >
              {entry.status === "warning" ? (
                <AlertTriangle size={18} />
              ) : (
                <CheckCircle2 size={18} />
              )}
            </div>
            <div>
              <span>Agent {String(index + 1).padStart(2, "0")}</span>
              <h3>{entry.agent}</h3>
              <p>{entry.summary}</p>
            </div>
            <span className="completed-label">
              {entry.status === "warning" ? "Review" : "Complete"}
            </span>
          </article>
        ))}
        <div className="model-note">
          <Bot size={16} />
          Analysis generated with {analysis.model}
        </div>
      </div>
    );
  }

  function renderResultPage() {
    if (!analysis) return renderEmptyResult();

    return (
      <section className="section-block results-section route-section">
        {renderResultHeader()}
        {view === "brief" && renderBriefPanel()}
        {view === "compliance" && renderCompliancePanel()}
        {view === "evidence" && renderEvidencePanel()}
        {view === "plan" && renderPlanPanel()}
        {view === "agents" && renderAgentsPanel()}
        <div className="disclaimer">
          <ShieldCheck size={17} />
          <p>{analysis.disclaimer}</p>
        </div>
      </section>
    );
  }

  function renderContent() {
    if (view === "command") return renderCommandPage();
    if (view === "analyze") return renderAnalyzePage();
    return renderResultPage();
  }

  return (
    <div className="app-shell">
      <button
        className="mobile-menu"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open navigation"
      >
        <Menu size={21} />
      </button>

      {sidebarOpen && (
        <button
          className="sidebar-scrim"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={"sidebar " + (sidebarOpen ? "sidebar-open" : "")}>
        <div className="brand-row">
          <div className="brand-mark" aria-hidden="true">
            <span />
            <span />
          </div>
          <div>
            <div className="brand-name">TenderTwin</div>
            <div className="brand-tagline">Bid intelligence</div>
          </div>
          <button
            className="close-sidebar"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={19} />
          </button>
        </div>

        <p className="nav-eyebrow">Workspace</p>
        <nav aria-label="Primary navigation">
          {navItems.map(({ label, icon: Icon, href, view: itemView }) => (
            <Link
              key={href}
              className={"nav-item " + (itemView === view ? "active" : "")}
              href={href}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-spacer" />
        <div className="trust-card">
          <ShieldCheck size={19} />
          <div>
            <strong>Human-controlled</strong>
            <p>AI prepares. You approve.</p>
          </div>
        </div>
        <div className="sidebar-profile">
          <div className="avatar">SM</div>
          <div>
            <strong>Demo workspace</strong>
            <span>Procurement team</span>
          </div>
          <ChevronRight size={17} />
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="topbar-kicker">Tender operations</p>
            <h1>{viewTitles[view]}</h1>
          </div>
          <div className="status-cluster">
            <span className="system-status">
              <span
                className={
                  "status-dot " +
                  (health && !health.geminiConfigured ? "status-dot-warning" : "")
                }
              />
              {health
                ? health.geminiConfigured
                  ? "Gemini workflow ready"
                  : "Gemini key needed"
                : "Checking Gemini"}
            </span>
            <button className="avatar avatar-button" aria-label="Open profile">
              SM
            </button>
          </div>
        </header>

        {renderContent()}

        <footer>
          <div className="footer-brand">
            <div className="brand-mark small" aria-hidden="true">
              <span />
              <span />
            </div>
            TenderTwin
          </div>
          <p>Autonomous preparation. Accountable decisions.</p>
          <span>Built for the All Things Agentic Hackathon</span>
        </footer>
      </main>
    </div>
  );
}
