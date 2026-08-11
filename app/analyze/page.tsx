"use client";

import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Building2,
  Check,
  FileSearch,
  FileText,
  FolderLock,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { useWorkspace } from "@/components/WorkspaceProvider";

const stages = [
  "Securing the document",
  "Extracting requirements",
  "Evaluating bid fit",
  "Building the compliance plan",
];

const agentSteps = [
  {
    title: "Tender Analyst",
    description:
      "Reads the complete PDF and structures deadlines, requirements, evaluation criteria, and risks.",
    icon: FileSearch,
  },
  {
    title: "Qualification Agent",
    description:
      "Compares the tender with your actual capabilities and treats absent evidence as a gap.",
    icon: Building2,
  },
  {
    title: "Compliance Agent",
    description:
      "Creates the requirement matrix, action plan, proposal structure, and human review gates.",
    icon: ShieldCheck,
  },
];

export default function AnalyzePage() {
  const router = useRouter();
  const { profile, saveAnalysis } = useWorkspace();
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState(0);
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!loading) return;
    const timer = window.setInterval(
      () => setStage((current) => Math.min(current + 1, stages.length - 1)),
      3500,
    );
    return () => window.clearInterval(timer);
  }, [loading]);

  function selectFile(nextFile: File | undefined) {
    setError("");
    if (!nextFile) return;
    if (nextFile.type !== "application/pdf") {
      setError("Please select a PDF tender document.");
      return;
    }
    if (nextFile.size > 15 * 1024 * 1024) {
      setError("The tender PDF must be smaller than 15 MB.");
      return;
    }
    setFile(nextFile);
  }

  async function submitAnalysis(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError("Attach a tender PDF before starting the analysis.");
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
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "The analysis could not be completed.");
      }
      saveAnalysis(payload.analysis);
      router.push("/opportunities/" + payload.analysis.analysisId);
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

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="New workflow"
        title="Turn a tender PDF into a bid decision."
        description="Gemini coordinates three specialized agents to extract the opportunity, test your fit, and prepare an accountable compliance plan."
      />

      <div className="analyze-layout">
        <form className="panel analyze-form" onSubmit={submitAnalysis}>
          <div className="form-section-heading">
            <span>01</span>
            <div>
              <h3>Tender document</h3>
              <p>Upload the complete official procurement document.</p>
            </div>
          </div>

          <div
            className={"file-drop-zone " + (dragging ? "dragging" : "")}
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
              aria-label="Select tender PDF"
              onChange={(event) => selectFile(event.target.files?.[0])}
            />
            {file ? (
              <div className="selected-document">
                <span className="document-type">PDF</span>
                <div>
                  <strong>{file.name}</strong>
                  <small>{(file.size / 1024 / 1024).toFixed(2)} MB</small>
                </div>
                <button
                  type="button"
                  aria-label="Remove selected document"
                  onClick={(event) => {
                    event.stopPropagation();
                    setFile(null);
                    if (fileInput.current) fileInput.current.value = "";
                  }}
                >
                  <X size={17} />
                </button>
              </div>
            ) : (
              <>
                <span className="drop-icon">
                  <UploadCloud size={26} />
                </span>
                <strong>Drop your tender PDF here</strong>
                <p>or click to choose a document</p>
                <small>PDF only · maximum 15 MB</small>
              </>
            )}
          </div>

          <div className="secure-note">
            <FolderLock size={16} />
            <p>
              The PDF is processed in memory and is not written to TenderTwin
              application storage.
            </p>
          </div>

          <div className="form-divider" />

          <div className="form-section-heading">
            <span>02</span>
            <div>
              <h3>Organization context</h3>
              <p>Only supplied evidence is treated as an organizational fact.</p>
            </div>
          </div>

          <div className="field-grid">
            <label>
              Organization name
              <input
                name="organizationName"
                required
                defaultValue={profile.name}
                placeholder="Legal or trading name"
              />
            </label>
            <label>
              Sector
              <input
                name="sector"
                required
                defaultValue={profile.sector}
                placeholder="Primary operating sector"
              />
            </label>
            <label className="full">
              Core capabilities
              <input
                name="capabilities"
                defaultValue={profile.capabilities}
                placeholder="Backend systems, cloud, data analytics"
              />
              <small>Separate capabilities with commas.</small>
            </label>
            <label>
              Certifications
              <input
                name="certifications"
                defaultValue={profile.certifications}
                placeholder="ISO 27001, AGPO"
              />
            </label>
            <label>
              Operating regions
              <input
                name="regions"
                defaultValue={profile.regions}
                placeholder="Kenya, East Africa"
              />
            </label>
            <label className="full">
              Evidence, experience, and constraints
              <textarea
                name="notes"
                rows={4}
                defaultValue={profile.notes}
                placeholder="Past projects, team capacity, financial limits, or existing evidence"
              />
            </label>
          </div>

          {error && (
            <div className="inline-error" role="alert">
              <AlertTriangle size={16} />
              <span>{error}</span>
            </div>
          )}

          <button className="button primary analyze-submit" disabled={loading}>
            {loading ? (
              <>
                <LoaderCircle className="spin" size={17} />
                {stages[stage]}
              </>
            ) : (
              <>
                <Sparkles size={16} />
                Start Gemini agent analysis
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>

        <aside className="analyze-sidebar">
          <section className="panel workflow-card">
            <span className="card-kicker">Agent workflow</span>
            <h3>One controlled execution</h3>
            <p>
              Each agent has a narrow responsibility and returns validated
              structured data to the next stage.
            </p>
            <div className="workflow-steps">
              {agentSteps.map(({ title, description, icon: Icon }, index) => (
                <article key={title}>
                  <span>
                    <Icon size={17} />
                  </span>
                  <div>
                    <small>Agent {String(index + 1).padStart(2, "0")}</small>
                    <strong>{title}</strong>
                    <p>{description}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="panel preflight-card">
            <span className="card-kicker">Before you run</span>
            <h3>Analysis checklist</h3>
            <ul>
              <li>
                <Check size={14} />
                Complete tender PDF
              </li>
              <li>
                <Check size={14} />
                Accurate organization capabilities
              </li>
              <li>
                <Check size={14} />
                Known certifications and experience
              </li>
              <li>
                <Check size={14} />
                Human reviewer available
              </li>
            </ul>
            <div className="guardrail-callout">
              <Bot size={17} />
              <p>
                TenderTwin never submits a bid, signs a declaration, or commits
                pricing on your behalf.
              </p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
