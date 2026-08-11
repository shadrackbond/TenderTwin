"use client";

import {
  CheckCircle2,
  FileCheck2,
  FileClock,
  FileQuestion,
  FolderLock,
  Search,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";
import { ChangeEvent, useMemo, useRef, useState } from "react";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { useWorkspace } from "@/components/WorkspaceProvider";

function formatSize(bytes: number) {
  return bytes > 1024 * 1024
    ? (bytes / 1024 / 1024).toFixed(1) + " MB"
    : Math.max(1, Math.round(bytes / 1024)) + " KB";
}

export default function EvidencePage() {
  const { evidence, addEvidence } = useWorkspace();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [uploadedName, setUploadedName] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const categories = useMemo(
    () => ["All categories", ...Array.from(new Set(evidence.map((item) => item.category)))],
    [evidence],
  );
  const visibleEvidence = evidence.filter((item) => {
    const matchesQuery = item.name.toLowerCase().includes(query.toLowerCase().trim());
    const matchesCategory = category === "All categories" || item.category === category;
    return matchesQuery && matchesCategory;
  });

  function addFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    addEvidence({
      id: "ev-" + Date.now(),
      name: file.name,
      category: "Unclassified",
      status: "missing-review",
      updatedAt: new Intl.DateTimeFormat("en-GB", {
        day: "2-digit", month: "short", year: "numeric",
      }).format(new Date()),
      size: formatSize(file.size),
    });
    setUploadedName(file.name);
    event.target.value = "";
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Reusable organization memory"
        title="Keep bid evidence ready before the tender arrives."
        description="Maintain one trusted source for certificates, references, personnel records, and financial evidence used by your qualification agents."
        actions={
          <button className="button primary" onClick={() => inputRef.current?.click()}>
            <UploadCloud size={15} /> Upload evidence
          </button>
        }
      />

      <input ref={inputRef} className="visually-hidden" type="file" onChange={addFile} />

      <section className="evidence-stat-grid">
        <article><span className="metric-icon blue"><FolderLock size={19} /></span><div><small>Total records</small><strong>{evidence.length}</strong><p>Across {categories.length - 1} categories</p></div></article>
        <article><span className="metric-icon green"><CheckCircle2 size={19} /></span><div><small>Verified</small><strong>{evidence.filter((item) => item.status === "verified").length}</strong><p>Ready for reuse</p></div></article>
        <article><span className="metric-icon amber"><FileClock size={19} /></span><div><small>Expiring</small><strong>{evidence.filter((item) => item.status === "expiring").length}</strong><p>Review dates approaching</p></div></article>
        <article><span className="metric-icon red"><FileQuestion size={19} /></span><div><small>Needs review</small><strong>{evidence.filter((item) => item.status === "missing-review").length}</strong><p>Not used by agents yet</p></div></article>
      </section>

      <div className="evidence-layout">
        <section className="panel evidence-library">
          <div className="evidence-toolbar">
            <div className="local-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search evidence records" /></div>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {categories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
          <div className="evidence-table-wrap">
            <table className="evidence-table">
              <thead><tr><th>Document</th><th>Category</th><th>Status</th><th>Updated</th><th>Size</th></tr></thead>
              <tbody>
                {visibleEvidence.map((item) => (
                  <tr key={item.id}>
                    <td><span className="file-tile"><FileCheck2 size={17} /></span><div><strong>{item.name}</strong>{item.expiresAt && <small>Expiry: {item.expiresAt}</small>}</div></td>
                    <td>{item.category}</td>
                    <td><StatusBadge value={item.status} /></td>
                    <td>{item.updatedAt}</td>
                    <td>{item.size || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="evidence-sidebar">
          <button className="evidence-drop-card" onClick={() => inputRef.current?.click()}>
            <span><UploadCloud size={24} /></span>
            <strong>Add evidence</strong>
            <p>Upload a supporting record for future qualification and compliance checks.</p>
            <small>Document metadata stays in this browser workspace.</small>
          </button>
          {uploadedName && <div className="upload-success"><CheckCircle2 size={16} /><p><strong>Added to review queue</strong><span>{uploadedName}</span></p></div>}
          <section className="panel vault-note">
            <ShieldCheck size={20} />
            <div><strong>Evidence-first agents</strong><p>TenderTwin does not treat a capability as proven until supporting evidence is available.</p></div>
          </section>
        </aside>
      </div>
    </div>
  );
}
