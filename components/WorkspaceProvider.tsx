"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { TenderAnalysis } from "@/lib/schemas";
import {
  defaultEvidence,
  sampleAnalysis,
  type EvidenceRecord,
} from "@/lib/demo-data";

export type OrganizationProfile = {
  name: string;
  sector: string;
  capabilities: string;
  certifications: string;
  regions: string;
  notes: string;
};

const defaultProfile: OrganizationProfile = {
  name: "ShamakX Technologies",
  sector: "Software engineering and cloud services",
  capabilities:
    "Backend systems, web platforms, cloud architecture, data analytics, AI integration",
  certifications: "",
  regions: "Kenya, East Africa",
  notes:
    "Engineering-led team focused on secure, maintainable digital platforms.",
};

type WorkspaceContextValue = {
  analyses: TenderAnalysis[];
  activeAnalysis: TenderAnalysis;
  activeAnalysisId: string;
  setActiveAnalysisId: (id: string) => void;
  getAnalysis: (id: string) => TenderAnalysis | undefined;
  saveAnalysis: (analysis: TenderAnalysis) => void;
  profile: OrganizationProfile;
  saveProfile: (profile: OrganizationProfile) => void;
  evidence: EvidenceRecord[];
  addEvidence: (record: EvidenceRecord) => void;
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [analyses, setAnalyses] = useState<TenderAnalysis[]>([sampleAnalysis]);
  const [activeAnalysisId, setActiveAnalysisIdState] = useState(
    sampleAnalysis.analysisId,
  );
  const [profile, setProfile] = useState<OrganizationProfile>(defaultProfile);
  const [evidence, setEvidence] = useState<EvidenceRecord[]>(defaultEvidence);

  useEffect(() => {
    try {
      const storedAnalyses = localStorage.getItem("tendertwin.analyses.v2");
      const storedProfile = localStorage.getItem("tendertwin.profile.v2");
      const storedEvidence = localStorage.getItem("tendertwin.evidence.v2");
      const storedActive = localStorage.getItem("tendertwin.active-analysis.v2");

      if (storedAnalyses) {
        const parsed = JSON.parse(storedAnalyses) as TenderAnalysis[];
        setAnalyses([
          ...parsed.filter(
            (analysis) => analysis.analysisId !== sampleAnalysis.analysisId,
          ),
          sampleAnalysis,
        ]);
      }
      if (storedProfile) setProfile(JSON.parse(storedProfile));
      if (storedEvidence) setEvidence(JSON.parse(storedEvidence));
      if (storedActive) setActiveAnalysisIdState(storedActive);
    } catch {
      // Invalid local state is ignored and the safe defaults remain available.
    }
  }, []);

  const setActiveAnalysisId = useCallback((id: string) => {
    setActiveAnalysisIdState(id);
    localStorage.setItem("tendertwin.active-analysis.v2", id);
  }, []);

  const saveAnalysis = useCallback(
    (analysis: TenderAnalysis) => {
      setAnalyses((current) => {
        const next = [
          analysis,
          ...current.filter(
            (item) =>
              item.analysisId !== analysis.analysisId &&
              item.analysisId !== sampleAnalysis.analysisId,
          ),
          sampleAnalysis,
        ];
        localStorage.setItem(
          "tendertwin.analyses.v2",
          JSON.stringify(
            next.filter(
              (item) => item.analysisId !== sampleAnalysis.analysisId,
            ),
          ),
        );
        return next;
      });
      setActiveAnalysisId(analysis.analysisId);
    },
    [setActiveAnalysisId],
  );

  const saveProfile = useCallback((nextProfile: OrganizationProfile) => {
    setProfile(nextProfile);
    localStorage.setItem(
      "tendertwin.profile.v2",
      JSON.stringify(nextProfile),
    );
  }, []);

  const addEvidence = useCallback((record: EvidenceRecord) => {
    setEvidence((current) => {
      const next = [record, ...current];
      localStorage.setItem("tendertwin.evidence.v2", JSON.stringify(next));
      return next;
    });
  }, []);

  const getAnalysis = useCallback(
    (id: string) => analyses.find((analysis) => analysis.analysisId === id),
    [analyses],
  );

  const activeAnalysis =
    analyses.find((analysis) => analysis.analysisId === activeAnalysisId) ??
    analyses[0] ??
    sampleAnalysis;

  const value = useMemo(
    () => ({
      analyses,
      activeAnalysis,
      activeAnalysisId,
      setActiveAnalysisId,
      getAnalysis,
      saveAnalysis,
      profile,
      saveProfile,
      evidence,
      addEvidence,
    }),
    [
      analyses,
      activeAnalysis,
      activeAnalysisId,
      setActiveAnalysisId,
      getAnalysis,
      saveAnalysis,
      profile,
      saveProfile,
      evidence,
      addEvidence,
    ],
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider.");
  }
  return context;
}
