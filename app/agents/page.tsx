"use client";

import {
  Activity,
  Bot,
  CheckCircle2,
  CircleDot,
  FileSearch,
  GitBranch,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { useWorkspace } from "@/components/WorkspaceProvider";

const agentMeta = [
  { name: "Tender Analyst", icon: FileSearch, duty: "Extraction and source traceability" },
  { name: "Qualification Agent", icon: GitBranch, duty: "Fit scoring and bid recommendation" },
  { name: "Compliance Agent", icon: ShieldCheck, duty: "Evidence matrix and action planning" },
];

export default function AgentsPage() {
  const { activeAnalysis } = useWorkspace();
  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Workflow observability"
        title="See what every agent did—and where a human must decide."
        description="TenderTwin uses a bounded multi-agent workflow with structured outputs, source locations, and explicit review gates."
      />

      <section className="agent-overview">
        <div className="agent-overview-copy">
          <span><Sparkles size={14} /> Latest workflow</span>
          <h3>{activeAnalysis.extraction.tenderTitle}</h3>
          <p>Three specialized agents completed a controlled analysis using {activeAnalysis.model}.</p>
          <div><StatusBadge value="completed" /><small>Confidence {activeAnalysis.compliance.confidence}%</small></div>
        </div>
        <div className="workflow-architecture">
          <span className="coordinator-node"><Bot size={20} /><strong>Coordinator</strong><small>Validates handoffs</small></span>
          <div className="agent-node-row">
            {agentMeta.map(({ name, icon: Icon }) => <span key={name}><Icon size={17} /><small>{name.replace(" Agent", "")}</small></span>)}
          </div>
        </div>
      </section>

      <section className="agent-card-grid">
        {agentMeta.map(({ name, icon: Icon, duty }, index) => {
          const trace = activeAnalysis.agentTrace.find((item) => item.agent === name);
          return (
            <article className="panel agent-detail-card" key={name}>
              <div className="agent-card-top"><span><Icon size={19} /></span><StatusBadge value={trace?.status || "completed"} /></div>
              <small>Agent {String(index + 1).padStart(2, "0")}</small>
              <h3>{name}</h3>
              <p>{duty}</p>
              <div className="agent-output"><strong>Latest output</strong><p>{trace?.summary || "Workflow step completed."}</p></div>
            </article>
          );
        })}
      </section>

      <div className="agents-layout">
        <section className="panel activity-timeline">
          <div className="panel-header"><div><span>Execution trace</span><h3>Latest run activity</h3></div><Activity size={18} /></div>
          {activeAnalysis.agentTrace.map((entry, index) => (
            <article key={entry.agent}>
              <span className={entry.status === "warning" ? "warning" : ""}>
                {entry.status === "warning" ? <CircleDot size={15} /> : <CheckCircle2 size={15} />}
              </span>
              <div><small>Step {index + 1} · {entry.status}</small><strong>{entry.agent}</strong><p>{entry.summary}</p></div>
            </article>
          ))}
        </section>
        <aside className="panel guardrails-panel">
          <div className="panel-header compact"><div><span>Safety contract</span><h3>Active guardrails</h3></div><ShieldCheck size={18} /></div>
          {[
            "No unsupported capability claims",
            "Missing evidence becomes an explicit gap",
            "Page or section sources retained",
            "Final bid decision remains with a human",
          ].map((item) => <p key={item}><CheckCircle2 size={15} /> {item}</p>)}
          <div className="model-stamp"><Bot size={17} /><span><small>Model execution</small><strong>{activeAnalysis.model}</strong></span></div>
        </aside>
      </div>
    </div>
  );
}
