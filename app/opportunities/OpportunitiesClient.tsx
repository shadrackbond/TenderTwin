"use client";

import {
  ArrowRight,
  CalendarClock,
  FileSearch,
  Filter,
  Plus,
  Search,
  Target,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import PageHeader from "@/components/PageHeader";
import ScoreRing from "@/components/ScoreRing";
import StatusBadge from "@/components/StatusBadge";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { pipelineOpportunities } from "@/lib/demo-data";

type FilterName = "all" | "analyzed" | "attention" | "new";

export default function OpportunitiesClient({
  initialQuery,
}: {
  initialQuery: string;
}) {
  const { analyses } = useWorkspace();
  const [filter, setFilter] = useState<FilterName>("all");
  const [query, setQuery] = useState(initialQuery);

  const records = useMemo(() => {
    const analyzed = analyses.map((analysis) => ({
      id: analysis.analysisId,
      title: analysis.extraction.tenderTitle,
      issuer: analysis.extraction.issuer,
      reference: analysis.extraction.referenceNumber,
      deadline: analysis.extraction.deadline,
      sector: analysis.extraction.categories[0] || "Procurement",
      status:
        analysis.qualification.decision === "BID"
          ? "qualified"
          : analysis.qualification.decision === "NO_BID"
            ? "no-bid"
            : "review",
      score: analysis.opportunityScore,
      value: analysis.extraction.estimatedValue,
      source: "Gemini analysis",
      analyzed: true,
    }));
    return [
      ...analyzed,
      ...pipelineOpportunities.map((record) => ({ ...record, analyzed: false })),
    ];
  }, [analyses]);

  const visibleRecords = records.filter((record) => {
    const haystack = [record.title, record.issuer, record.reference, record.sector]
      .join(" ")
      .toLowerCase();
    const matchesQuery = haystack.includes(query.toLowerCase().trim());
    const matchesFilter =
      filter === "all" ||
      (filter === "analyzed" && record.analyzed) ||
      (filter === "attention" &&
        (record.status === "review" || record.status === "no-bid")) ||
      (filter === "new" && record.status === "new");
    return matchesQuery && matchesFilter;
  });

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Pipeline intelligence"
        title="Know which opportunities deserve your team."
        description="Track imported tenders, compare fit signals, and move from discovery to an evidence-backed bid decision."
        actions={
          <Link className="button primary" href="/analyze">
            <Plus size={15} />
            Analyze tender
          </Link>
        }
      />

      <section className="pipeline-summary">
        <article>
          <span>Total pipeline</span>
          <strong>{records.length}</strong>
          <small>Opportunities in view</small>
        </article>
        <article>
          <span>Analyzed</span>
          <strong>{records.filter((record) => record.analyzed).length}</strong>
          <small>With a verified agent trace</small>
        </article>
        <article>
          <span>Average fit</span>
          <strong>
            {Math.round(
              records.reduce((total, record) => total + (record.score || 0), 0) /
                Math.max(records.filter((record) => record.score !== null).length, 1),
            )}
            %
          </strong>
          <small>Across scored opportunities</small>
        </article>
        <article>
          <span>Needs attention</span>
          <strong>
            {
              records.filter(
                (record) => record.status === "review" || record.status === "no-bid",
              ).length
            }
          </strong>
          <small>Awaiting a human decision</small>
        </article>
      </section>

      <section className="panel pipeline-panel">
        <div className="pipeline-toolbar">
          <div className="local-search">
            <Search size={16} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by tender, issuer, sector, or reference"
              aria-label="Filter opportunities"
            />
          </div>
          <div className="filter-tabs" aria-label="Opportunity filters">
            {(["all", "analyzed", "attention", "new"] as FilterName[]).map(
              (option) => (
                <button
                  key={option}
                  className={filter === option ? "active" : ""}
                  onClick={() => setFilter(option)}
                >
                  {option === "all" ? <Filter size={13} /> : null}
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </button>
              ),
            )}
          </div>
        </div>

        <div className="pipeline-cards">
          {visibleRecords.map((record) => (
            <article className="pipeline-card" key={record.id}>
              <div className="pipeline-card-icon">
                {record.analyzed ? <FileSearch size={19} /> : <Target size={19} />}
              </div>
              <div className="pipeline-card-body">
                <div className="pipeline-card-heading">
                  <div>
                    <span>{record.sector}</span>
                    <h3>{record.title}</h3>
                    <p>
                      {record.issuer} · {record.reference}
                    </p>
                  </div>
                  {record.score !== null ? (
                    <ScoreRing score={record.score} size="small" />
                  ) : (
                    <div className="score-placeholder">Not scored</div>
                  )}
                </div>
                <div className="pipeline-meta">
                  <span>
                    <CalendarClock size={14} /> {record.deadline}
                  </span>
                  <span>{record.value}</span>
                  <span>Source: {record.source}</span>
                </div>
              </div>
              <div className="pipeline-card-actions">
                <StatusBadge value={record.status} />
                <Link
                  className="text-link"
                  href={record.analyzed ? "/opportunities/" + record.id : "/analyze"}
                >
                  {record.analyzed ? "Open brief" : "Analyze"}
                  <ArrowRight size={14} />
                </Link>
              </div>
            </article>
          ))}
          {visibleRecords.length === 0 && (
            <div className="empty-state">
              <Search size={24} />
              <h3>No opportunities match this view</h3>
              <p>Adjust the filter or clear your search to see the full pipeline.</p>
              <button className="button secondary" onClick={() => { setQuery(""); setFilter("all"); }}>
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
