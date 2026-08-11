"use client";

import {
  Bot,
  Check,
  Cloud,
  Database,
  KeyRound,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import { useWorkspace, type OrganizationProfile } from "@/components/WorkspaceProvider";

type HealthStatus = {
  status?: string;
  geminiConfigured?: boolean;
  model?: string;
};

export default function SettingsPage() {
  const { profile, saveProfile } = useWorkspace();
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [saved, setSaved] = useState(false);
  const [controls, setControls] = useState({
    humanApproval: true,
    groundedClaims: true,
    localRetention: true,
  });

  useEffect(() => {
    fetch("/api/health")
      .then((response) => response.json())
      .then(setHealth)
      .catch(() => setHealth({ status: "unavailable", geminiConfigured: false }));
  }, []);

  function submitProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const nextProfile: OrganizationProfile = {
      name: String(data.get("name") || ""),
      sector: String(data.get("sector") || ""),
      capabilities: String(data.get("capabilities") || ""),
      certifications: String(data.get("certifications") || ""),
      regions: String(data.get("regions") || ""),
      notes: String(data.get("notes") || ""),
    };
    saveProfile(nextProfile);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Workspace administration"
        title="Configure the context your agents can trust."
        description="Manage organization facts, Gemini connectivity, and the guardrails applied to every analysis."
      />

      <div className="settings-layout">
        <form className="panel settings-form" onSubmit={submitProfile}>
          <div className="panel-header">
            <div><span>Agent context</span><h3>Organization profile</h3></div><UserRound size={18} />
          </div>
          <p className="section-intro">These facts are supplied to the qualification agent. Keep claims specific and evidence-backed.</p>
          <div className="field-grid">
            <label>Organization name<input name="name" required defaultValue={profile.name} /></label>
            <label>Primary sector<input name="sector" required defaultValue={profile.sector} /></label>
            <label className="full">Core capabilities<textarea name="capabilities" rows={3} defaultValue={profile.capabilities} /><small>Separate capabilities with commas.</small></label>
            <label>Certifications<input name="certifications" defaultValue={profile.certifications} /></label>
            <label>Operating regions<input name="regions" defaultValue={profile.regions} /></label>
            <label className="full">Experience and constraints<textarea name="notes" rows={5} defaultValue={profile.notes} /></label>
          </div>
          <button className="button primary" type="submit">
            {saved ? <Check size={16} /> : <Save size={16} />}
            {saved ? "Profile saved" : "Save organization profile"}
          </button>
        </form>

        <aside className="settings-sidebar">
          <section className="panel connection-card">
            <div className="panel-header compact"><div><span>AI connection</span><h3>Gemini API</h3></div><Bot size={18} /></div>
            <div className={"connection-status " + (health?.geminiConfigured ? "connected" : "needs-key")}>
              <span>{health?.geminiConfigured ? <Cloud size={19} /> : <KeyRound size={19} />}</span>
              <div>
                <strong>{health === null ? "Checking connection…" : health.geminiConfigured ? "API key configured" : "API key required"}</strong>
                <small>{health?.model || "Gemini model unavailable"}</small>
              </div>
            </div>
            <p>Set <code>GEMINI_API_KEY</code> in <code>.env.local</code>, then restart the application. Keys are never entered in the browser.</p>
          </section>

          <section className="panel control-card">
            <div className="panel-header compact"><div><span>Workflow policy</span><h3>Guardrails</h3></div><ShieldCheck size={18} /></div>
            {[
              ["humanApproval", "Human approval", "Require a person to own the final bid decision."],
              ["groundedClaims", "Evidence-grounded claims", "Treat unsupported capability claims as gaps."],
              ["localRetention", "Local workspace retention", "Keep analysis state in this browser only."],
            ].map(([key, label, description]) => (
              <label className="toggle-row" key={key}>
                <span><strong>{label}</strong><small>{description}</small></span>
                <input
                  type="checkbox"
                  checked={controls[key as keyof typeof controls]}
                  onChange={(event) => setControls((current) => ({ ...current, [key]: event.target.checked }))}
                />
                <i />
              </label>
            ))}
          </section>

          <section className="panel storage-card">
            <Database size={18} />
            <div><strong>Browser workspace</strong><p>Profiles, analysis outputs, and evidence metadata are stored in local browser storage for this prototype.</p></div>
          </section>
        </aside>
      </div>
    </div>
  );
}
