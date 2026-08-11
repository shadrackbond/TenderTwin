"use client";

import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  ClipboardCheck,
  FileSearch,
  FolderLock,
  Gauge,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import ScoreRing from "@/components/ScoreRing";
import StatusBadge from "@/components/StatusBadge";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { pipelineOpportunities } from "@/lib/demo-data";

export default function DashboardPage() {
  const { activeAnalysis, analyses, evidence } = useWorkspace();
  const readyItems = activeAnalysis.compliance.complianceItems.filter(
    (item) => item.status === "ready",
  ).length;
  const complianceTotal = activeAnalysis.compliance.complianceItems.length;
  const readiness = complianceTotal
    ? Math.round((readyItems / complianceTotal) * 100)
    : 0;
  const verifiedEvidence = evidence.filter(
    (item) => item.status === "verified",
  ).length;

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Tuesday, 11 August 2026"
        title="Good afternoon, Shadrack."
        description="Here is what needs attention across your tender pipeline today."
        actions={
          <Link className="button primary" href="/analyze">
            <Plus size={15} />
            New tender analysis
          </Link>
        }
      />

      <section className="command-hero">
        <div className="command-hero-copy">
          <span className="eyebrow-chip">
            <Sparkles size={13} />
            Latest agent recommendation
          </span>
          <h3>{activeAnalysis.extraction.tenderTitle}</h3>
          <p>{activeAnalysis.compliance.executiveSummary}</p>
          <div className="hero-meta-row">
            <span>
              <CalendarClock size={14} />
              Closes {activeAnalysis.extraction.deadline}
            </span>
            <span>
              <Target size={14} />
              {activeAnalysis.extraction.issuer}
            </span>
          </div>
          <div className="hero-action-row">
            <Link
              className="button amber"
              href={"/opportunities/" + activeAnalysis.analysisId}
            >
              Open opportunity brief
              <ArrowRight size={15} />
            </Link>
            <Link className="button ghost-light" href="/compliance">
              Review compliance
            </Link>
          </div>
        </div>
        <div className="command-hero-score">
          <ScoreRing score={activeAnalysis.opportunityScore} />
          <StatusBadge value={activeAnalysis.qualification.decision} />
          <small>Evidence-backed fit score</small>
        </div>
      </section>

      <section className="metric-card-grid">
        <article className="metric-card">
          <span className="metric-icon green">
            <Target size={19} />
          </span>
          <div>
            <small>Analyzed opportunities</small>
            <strong>{String(analyses.length).padStart(2, "0")}</strong>
            <p>Including the sample workspace</p>
          </div>
        </article>
        <article className="metric-card">
          <span className="metric-icon amber">
            <ClipboardCheck size={19} />
          </span>
          <div>
            <small>Compliance readiness</small>
            <strong>{readiness}%</strong>
            <p>
              {readyItems} of {complianceTotal} requirements ready
            </p>
          </div>
        </article>
        <article className="metric-card">
          <span className="metric-icon blue">
            <FolderLock size={19} />
          </span>
          <div>
            <small>Verified evidence</small>
            <strong>{verifiedEvidence}</strong>
            <p>{evidence.length - verifiedEvidence} records need attention</p>
          </div>
        </article>
        <article className="metric-card">
          <span className="metric-icon red">
            <AlertTriangle size={19} />
          </span>
          <div>
            <small>Open red flags</small>
            <strong>{activeAnalysis.compliance.redFlags.length}</strong>
            <p>Human review required</p>
          </div>
        </article>
      </section>

      <div className="dashboard-grid">
        <section className="panel opportunity-panel">
          <div className="panel-header">
            <div>
              <span>Pipeline</span>
              <h3>Priority opportunities</h3>
            </div>
            <Link href="/opportunities">
              View all
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="opportunity-list">
            <Link
              className="opportunity-row"
              href={"/opportunities/" + activeAnalysis.analysisId}
            >
              <span className="opportunity-avatar">
                <FileSearch size={18} />
              </span>
              <div className="opportunity-main">
                <strong>{activeAnalysis.extraction.tenderTitle}</strong>
                <small>
                  {activeAnalysis.extraction.issuer} ·{" "}
                  {activeAnalysis.extraction.referenceNumber}
                </small>
              </div>
              <div className="opportunity-status">
                <StatusBadge value={activeAnalysis.qualification.decision} />
                <small>{activeAnalysis.opportunityScore}/100 fit</small>
              </div>
              <ChevronRight size={16} />
            </Link>

            {pipelineOpportunities.slice(0, 3).map((opportunity) => (
              <div className="opportunity-row" key={opportunity.id}>
                <span className="opportunity-avatar muted">
                  <Target size={18} />
                </span>
                <div className="opportunity-main">
                  <strong>{opportunity.title}</strong>
                  <small>
                    {opportunity.issuer} · closes {opportunity.deadline}
                  </small>
                </div>
                <div className="opportunity-status">
                  <StatusBadge value={opportunity.status} />
                  <small>
                    {opportunity.score
                      ? opportunity.score + "/100 fit"
                      : "Not analyzed"}
                  </small>
                </div>
                <Link
                  className="row-action"
                  href={
                    opportunity.score
                      ? "/opportunities/sample-analysis"
                      : "/analyze"
                  }
                  aria-label={"Open " + opportunity.title}
                >
                  <ChevronRight size={16} />
                </Link>
              </div>
            ))}
          </div>
        </section>

        <aside className="dashboard-side-stack">
          <section className="panel readiness-panel">
            <div className="panel-header compact">
              <div>
                <span>Readiness</span>
                <h3>Bid health</h3>
              </div>
              <Gauge size={18} />
            </div>
            <div className="readiness-visual">
              <div
                className="readiness-donut"
                style={
                  {
                    "--progress": readiness * 3.6 + "deg",
                  } as React.CSSProperties
                }
              >
                <span>{readiness}%</span>
              </div>
              <div>
                <strong>{readyItems} requirements ready</strong>
                <p>
                  {complianceTotal - readyItems} need evidence, clarification,
                  or action.
                </p>
              </div>
            </div>
            <Link className="panel-link" href="/compliance">
              Open compliance workspace
              <ArrowRight size={14} />
            </Link>
          </section>

          <section className="panel agents-summary">
            <div className="panel-header compact">
              <div>
                <span>Automation</span>
                <h3>Agent activity</h3>
              </div>
              <Activity size={18} />
            </div>
            <div className="agent-mini-list">
              {activeAnalysis.agentTrace.map((entry) => (
                <div key={entry.agent}>
                  <span
                    className={
                      "agent-state " +
                      (entry.status === "warning" ? "warning" : "")
                    }
                  >
                    {entry.status === "warning" ? (
                      <CircleDot size={13} />
                    ) : (
                      <CheckCircle2 size={13} />
                    )}
                  </span>
                  <p>
                    <strong>{entry.agent}</strong>
                    <small>{entry.summary}</small>
                  </p>
                </div>
              ))}
            </div>
            <Link className="panel-link" href="/agents">
              Inspect agent activity
              <ArrowRight size={14} />
            </Link>
          </section>
        </aside>
      </div>

      <section className="trust-strip">
        <span>
          <ShieldCheck size={20} />
        </span>
        <div>
          <strong>Human-controlled procurement intelligence</strong>
          <p>
            TenderTwin can extract, compare, plan, and flag. Legal declarations,
            pricing, approval, and submission always remain with your team.
          </p>
        </div>
        <Link href="/settings">
          Review guardrails
          <ArrowRight size={14} />
        </Link>
      </section>
    </div>
  );
}
