"use client";

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Filter,
  Flag,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { useWorkspace } from "@/components/WorkspaceProvider";

type ComplianceFilter = "all" | "ready" | "needs-evidence" | "at-risk";

export default function CompliancePage() {
  const {
    analyses,
    activeAnalysis,
    activeAnalysisId,
    setActiveAnalysisId,
  } = useWorkspace();
  const [filter, setFilter] = useState<ComplianceFilter>("all");
  const items = activeAnalysis.compliance.complianceItems;
  const visibleItems = items.filter(
    (item) => filter === "all" || item.status === filter,
  );
  const count = (status: ComplianceFilter) =>
    status === "all"
      ? items.length
      : items.filter((item) => item.status === status).length;
  const ready = count("ready");
  const readiness = items.length ? Math.round((ready / items.length) * 100) : 0;

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Evidence control"
        title="Make every requirement accountable."
        description="See what is ready, what is unsupported, and exactly who must close each gap before submission."
        actions={
          <Link className="button secondary" href="/evidence">
            Open evidence vault <ArrowRight size={14} />
          </Link>
        }
      />

      <section className="compliance-context panel">
        <div>
          <span>Active opportunity</span>
          <select
            value={activeAnalysisId}
            onChange={(event) => setActiveAnalysisId(event.target.value)}
            aria-label="Select opportunity"
          >
            {analyses.map((analysis) => (
              <option key={analysis.analysisId} value={analysis.analysisId}>
                {analysis.extraction.tenderTitle}
              </option>
            ))}
          </select>
          <p>{activeAnalysis.extraction.referenceNumber} · {activeAnalysis.extraction.issuer}</p>
        </div>
        <div className="readiness-score">
          <div className="readiness-bar"><span style={{ width: readiness + "%" }} /></div>
          <strong>{readiness}% ready</strong>
          <small>{ready} of {items.length} mandatory items evidenced</small>
        </div>
      </section>

      <section className="compliance-stat-grid">
        <button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>
          <span className="metric-icon blue"><ClipboardCheck size={18} /></span>
          <span><small>All requirements</small><strong>{count("all")}</strong></span>
        </button>
        <button className={filter === "ready" ? "active" : ""} onClick={() => setFilter("ready")}>
          <span className="metric-icon green"><CheckCircle2 size={18} /></span>
          <span><small>Ready</small><strong>{count("ready")}</strong></span>
        </button>
        <button className={filter === "needs-evidence" ? "active" : ""} onClick={() => setFilter("needs-evidence")}>
          <span className="metric-icon amber"><AlertTriangle size={18} /></span>
          <span><small>Needs evidence</small><strong>{count("needs-evidence")}</strong></span>
        </button>
        <button className={filter === "at-risk" ? "active" : ""} onClick={() => setFilter("at-risk")}>
          <span className="metric-icon red"><Flag size={18} /></span>
          <span><small>At risk</small><strong>{count("at-risk")}</strong></span>
        </button>
      </section>

      <div className="compliance-layout">
        <section className="panel compliance-matrix">
          <div className="panel-header">
            <div><span>Live matrix</span><h3>Requirement coverage</h3></div>
            <div className="filter-indicator"><Filter size={13} /> {filter.replace("-", " ")}</div>
          </div>
          <div className="matrix-table-wrap">
            <table className="matrix-table">
              <thead>
                <tr><th>Requirement</th><th>Status</th><th>Owner</th><th>Evidence & next action</th></tr>
              </thead>
              <tbody>
                {visibleItems.map((item) => (
                  <tr key={item.requirementId}>
                    <td>
                      <small>{item.requirementId}</small>
                      <strong>{item.requirement}</strong>
                      <span>{item.sourceLocation}</span>
                    </td>
                    <td><StatusBadge value={item.status} /></td>
                    <td><span className="owner-chip"><UserRound size={13} /> {item.owner}</span></td>
                    <td><p>{item.evidence}</p><small>Next: {item.nextAction}</small></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="compliance-sidebar">
          <section className="panel red-flags-card">
            <div className="panel-header compact"><div><span>Human review gate</span><h3>Red flags</h3></div><Flag size={18} /></div>
            <div className="red-flag-list">
              {activeAnalysis.compliance.redFlags.map((flag) => (
                <article key={flag}><AlertTriangle size={15} /><p>{flag}</p></article>
              ))}
            </div>
          </section>
          <section className="panel urgent-card">
            <div className="panel-header compact"><div><span>Immediate work</span><h3>Priority actions</h3></div><ShieldCheck size={18} /></div>
            {activeAnalysis.compliance.actionPlan
              .filter((action) => action.priority === "urgent" || action.priority === "high")
              .slice(0, 4)
              .map((action) => (
                <article key={action.task}>
                  <StatusBadge value={action.priority} />
                  <strong>{action.task}</strong>
                  <small>{action.owner} · {action.dueDate}</small>
                </article>
              ))}
          </section>
        </aside>
      </div>
    </div>
  );
}
