"use client";

import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Check,
  CircleHelp,
  ClipboardCheck,
  FileWarning,
  Landmark,
  ListChecks,
  ShieldAlert,
  Target,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import PageHeader from "@/components/PageHeader";
import ScoreRing from "@/components/ScoreRing";
import StatusBadge from "@/components/StatusBadge";
import { useWorkspace } from "@/components/WorkspaceProvider";

export default function OpportunityDetailPage() {
  const params = useParams<{ id: string }>();
  const { getAnalysis, setActiveAnalysisId } = useWorkspace();
  const analysis = getAnalysis(params.id);

  useEffect(() => {
    if (analysis) setActiveAnalysisId(analysis.analysisId);
  }, [analysis, setActiveAnalysisId]);

  if (!analysis) {
    return (
      <div className="page-stack">
        <div className="empty-state large">
          <FileWarning size={30} />
          <h2>Opportunity brief not found</h2>
          <p>This analysis is not available in the current browser workspace.</p>
          <Link className="button primary" href="/opportunities">
            <ArrowLeft size={15} /> Back to opportunities
          </Link>
        </div>
      </div>
    );
  }

  const { extraction, qualification, compliance } = analysis;

  return (
    <div className="page-stack">
      <Link className="back-link" href="/opportunities">
        <ArrowLeft size={14} /> All opportunities
      </Link>
      <PageHeader
        eyebrow={extraction.referenceNumber}
        title={extraction.tenderTitle}
        description={extraction.summary}
        actions={
          <Link className="button primary" href="/compliance">
            <ClipboardCheck size={15} /> Open compliance matrix
          </Link>
        }
      />

      <section className="brief-hero">
        <div className="brief-score-block">
          <ScoreRing score={analysis.opportunityScore} />
          <div>
            <span>Agent recommendation</span>
            <StatusBadge value={qualification.decision} />
            <p>{qualification.reasons[0]}</p>
          </div>
        </div>
        <div className="brief-facts">
          <article><Landmark size={17} /><span>Issuer<strong>{extraction.issuer}</strong></span></article>
          <article><CalendarClock size={17} /><span>Deadline<strong>{extraction.deadline}</strong></span></article>
          <article><Target size={17} /><span>Estimated value<strong>{extraction.estimatedValue}</strong></span></article>
          <article><ListChecks size={17} /><span>Submission<strong>{extraction.submissionMethod}</strong></span></article>
        </div>
      </section>

      <section className="fit-grid">
        {[
          ["Eligibility", qualification.eligibilityScore],
          ["Technical fit", qualification.technicalFitScore],
          ["Team capacity", qualification.capacityScore],
          ["Deadline feasibility", qualification.deadlineFeasibilityScore],
        ].map(([label, score]) => (
          <article className="panel fit-card" key={String(label)}>
            <div><span>{label}</span><strong>{score}%</strong></div>
            <div className="fit-bar"><span style={{ width: score + "%" }} /></div>
          </article>
        ))}
      </section>

      <div className="brief-grid">
        <section className="panel requirements-section">
          <div className="panel-header">
            <div><span>Traceable extraction</span><h3>Mandatory requirements</h3></div>
            <small>{extraction.mandatoryRequirements.length} identified</small>
          </div>
          <div className="requirements-table">
            {extraction.mandatoryRequirements.map((requirement) => {
              const item = compliance.complianceItems.find(
                (entry) => entry.requirementId === requirement.id,
              );
              return (
                <article key={requirement.id}>
                  <span className="requirement-id">{requirement.id}</span>
                  <div>
                    <strong>{requirement.title}</strong>
                    <p>{requirement.description}</p>
                    <small>{requirement.sourceLocation}</small>
                  </div>
                  <StatusBadge value={item?.status || "needs-evidence"} />
                </article>
              );
            })}
          </div>
        </section>

        <aside className="brief-side-stack">
          <section className="panel insight-card strengths">
            <div className="panel-header compact"><div><span>Why it fits</span><h3>Strengths</h3></div><Check size={18} /></div>
            <ul>{qualification.strengths.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section className="panel insight-card gaps">
            <div className="panel-header compact"><div><span>Before committing</span><h3>Evidence gaps</h3></div><AlertTriangle size={18} /></div>
            <ul>{qualification.gaps.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
        </aside>
      </div>

      <div className="brief-grid equal">
        <section className="panel">
          <div className="panel-header"><div><span>Scoring model</span><h3>Evaluation criteria</h3></div><Target size={18} /></div>
          <div className="criteria-list">
            {extraction.evaluationCriteria.map((criterion) => (
              <article key={criterion.criterion}>
                <strong>{criterion.weight}</strong>
                <div><span>{criterion.criterion}</span><p>{criterion.details}</p></div>
              </article>
            ))}
          </div>
        </section>
        <section className="panel">
          <div className="panel-header"><div><span>Contract intelligence</span><h3>Risks and clarifications</h3></div><ShieldAlert size={18} /></div>
          <div className="risk-list">
            {extraction.risks.map((risk) => (
              <article key={risk.title}>
                <StatusBadge value={risk.severity + " risk"} />
                <div><strong>{risk.title}</strong><p>{risk.detail}</p><small>{risk.sourceLocation}</small></div>
              </article>
            ))}
          </div>
          <div className="clarification-box">
            <strong><CircleHelp size={15} /> Suggested clarifications</strong>
            <ol>{extraction.clarificationQuestions.map((question) => <li key={question}>{question}</li>)}</ol>
          </div>
        </section>
      </div>

      <section className="panel action-plan-section">
        <div className="panel-header">
          <div><span>Execution plan</span><h3>Recommended next actions</h3></div>
          <Users size={18} />
        </div>
        <div className="action-plan-grid">
          {compliance.actionPlan.map((item, index) => (
            <article key={item.phase + item.task}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <div><small>{item.phase} · {item.dueDate}</small><strong>{item.task}</strong><p>Owner: {item.owner}</p></div>
              <StatusBadge value={item.priority} />
            </article>
          ))}
        </div>
        <Link className="text-link align-right" href="/compliance">
          Manage owners and evidence <ArrowRight size={14} />
        </Link>
      </section>

      <p className="analysis-disclaimer">{analysis.disclaimer}</p>
    </div>
  );
}
