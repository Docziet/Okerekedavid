import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Cpu,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { DEFAULT_PATHFINDER_CATALOG, PATHFINDER_MANDATORY_DISCLAIMER } from "../../data/pathfinderData";
import {
  createInitialAssessmentState,
  generatePathfinderReport,
} from "../../utils/pathfinderEngine";
import type {
  PathfinderAnalyticsEvent,
  PathfinderAssessmentState,
  PathfinderCatalog,
  PathfinderPathway,
} from "../../types/pathfinder";
import PathfinderAssessmentWizard from "./PathfinderAssessmentWizard";
import PathfinderResultsDashboard from "./PathfinderResultsDashboard";

export type PathfinderSubroute =
  | "landing"
  | "academic"
  | "technology"
  | "assessment"
  | "results"
  | "roadmap";

interface PathfinderHubProps {
  catalog?: PathfinderCatalog;
  subroute: PathfinderSubroute;
  onNavigateSubroute: (subroute: PathfinderSubroute) => void;
  onRecordEvent: (
    event: Omit<PathfinderAnalyticsEvent, "id" | "createdAt">
  ) => Promise<void>;
  onBackToPortfolio: () => void;
}

const STORAGE_KEY = "okereke_pathfinder_session_v1";

function loadSavedSession(): PathfinderAssessmentState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PathfinderAssessmentState;
    if (!parsed || typeof parsed !== "object" || !parsed.pathway) return null;
    return parsed;
  } catch {
    return null;
  }
}

export default function PathfinderHub({
  catalog = DEFAULT_PATHFINDER_CATALOG,
  subroute,
  onNavigateSubroute,
  onRecordEvent,
  onBackToPortfolio,
}: PathfinderHubProps) {
  const [sessionState, setSessionState] = useState<PathfinderAssessmentState>(
    () => loadSavedSession() || createInitialAssessmentState("academic")
  );
  const [hasSavedSession, setHasSavedSession] = useState<boolean>(() =>
    Boolean(loadSavedSession())
  );

  // Sync pathway if user visits /pathfinder/academic or /pathfinder/technology directly
  useEffect(() => {
    if (subroute === "academic" || subroute === "technology") {
      setSessionState((prev) => {
        if (prev.pathway === subroute && !prev.completed) return prev;
        if (prev.pathway === subroute) {
          return { ...prev, completed: false };
        }
        return createInitialAssessmentState(subroute);
      });
    }
  }, [subroute]);

  const persistSession = (next: PathfinderAssessmentState) => {
    setSessionState(next);
    setHasSavedSession(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleStartPathway = (pathway: PathfinderPathway) => {
    const fresh = createInitialAssessmentState(pathway);
    persistSession(fresh);
    void onRecordEvent({
      pathway,
      eventType: "started",
      recommendedIds: [],
      topDomain: pathway === "academic" ? "Academic Discovery" : "Tech Discovery",
    });
    onNavigateSubroute(pathway);
  };

  const handleCompleteAssessment = () => {
    const completedState: PathfinderAssessmentState = {
      ...sessionState,
      completed: true,
      updatedAt: new Date().toISOString(),
    };
    persistSession(completedState);
    const computed = generatePathfinderReport(completedState, catalog);
    void onRecordEvent({
      pathway: completedState.pathway,
      eventType: "completed",
      recommendedIds: computed.recommendations.map((r) => r.id),
      topDomain: computed.recommendations[0]?.subtitle || "",
    });
    onNavigateSubroute("results");
  };

  const handleRestartAssessment = () => {
    const fresh = createInitialAssessmentState(sessionState.pathway);
    persistSession(fresh);
    onNavigateSubroute(sessionState.pathway);
    toast.success("Started a fresh assessment session.");
  };

  const handleDeleteAssessmentData = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage removal errors
    }
    const fresh = createInitialAssessmentState("academic");
    setSessionState(fresh);
    setHasSavedSession(false);
    onNavigateSubroute("landing");
    toast.success("Your local Pathfinder assessment data has been permanently deleted.");
  };

  const report = useMemo(() => {
    if (subroute !== "results" && subroute !== "roadmap") return null;
    return generatePathfinderReport(sessionState, catalog);
  }, [subroute, sessionState, catalog]);

  const showWizard =
    subroute === "academic" ||
    subroute === "technology" ||
    subroute === "assessment";

  const showResults =
    (subroute === "results" || subroute === "roadmap") && report !== null;

  return (
    <section className="min-h-[85vh] bg-[#F4F6FB] dark:bg-[#050914] pb-16">
      {/* Compact Pathfinder Top Subheader */}
      <div className="no-print border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#080E1D]/90 backdrop-blur-md">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="inline-flex items-center gap-1.5 font-semibold text-[#475569] dark:text-slate-300 hover:text-[#0B1120] dark:hover:text-white cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>My Portfolio</span>
            </button>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              /
            </span>
            <button
              type="button"
              onClick={() => onNavigateSubroute("landing")}
              className="inline-flex items-center gap-1.5 font-display font-bold text-[#0B1120] dark:text-white cursor-pointer truncate"
            >
              <Compass className="w-4 h-4 text-[#1D4ED8] dark:text-sky-400 shrink-0" />
              <span>Pathfinder AI</span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {hasSavedSession && subroute === "landing" && (
              <button
                type="button"
                onClick={() =>
                  onNavigateSubroute(
                    sessionState.completed ? "results" : sessionState.pathway
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D4ED8]/10 text-[#1D4ED8] dark:text-sky-300 font-semibold cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {sessionState.completed ? "View Last Report" : "Resume Session"}
                </span>
              </button>
            )}
            {hasSavedSession && (
              <button
                type="button"
                onClick={handleDeleteAssessmentData}
                aria-label="Delete My Assessment Data"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-400 font-medium cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Delete My Data</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* VIEW 1: DEDICATED LANDING PAGE */}
      {subroute === "landing" && (
        <div className="space-y-12">
          <div className="relative overflow-hidden bg-[#050914] text-white border-b border-slate-800 py-14 sm:py-20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-tech-grid opacity-30"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_75%_15%,rgba(0,136,255,0.22),transparent_65%),radial-gradient(ellipse_45%_45%_at_15%_85%,rgba(124,58,237,0.18),transparent_60%)]"
            />

            <div className="relative max-w-[1160px] mx-auto px-4 sm:px-6 space-y-10">
              <div className="max-w-3xl space-y-4">
                <div className="inline-flex items-center gap-2 font-mono-nums text-xs font-semibold text-sky-400">
                  <Compass className="w-4 h-4" />
                  <span>Pathfinder AI · Decision-Support Guidance</span>
                </div>
                <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight leading-[1.08] text-white">
                  You don&apos;t have to figure out your future alone.
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-[65ch]">
                  Most students are pushed into university courses or tech buzzwords based on exam scores or pressure alone. Pathfinder AI combines your genuine curiosity, subject abilities, working style, and Nigerian admissions data into clear, honest options you can verify.
                </p>
              </div>

              <div className="space-y-4">
                <div className="font-display text-lg sm:text-xl font-bold text-white">
                  What would you like help discovering?
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Pathway A Card */}
                  <div className="rounded-2xl border border-white/15 bg-white/[0.04] hover:border-sky-400/60 transition-colors p-6 sm:p-7 flex flex-col justify-between gap-6">
                    <div className="space-y-3">
                      <div className="inline-flex items-center gap-2 font-mono-nums text-xs font-semibold text-sky-400">
                        <GraduationCap className="w-4 h-4" />
                        <span>Pathway A · University Course Discovery</span>
                      </div>
                      <h2 className="font-display text-2xl font-bold text-white">
                        Choose My University Course
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        Supports WAEC, NECO, NABTEB, JAMB/UTME, Direct Entry, and course transfers. Separates subject grades from enjoyment and compares admission rules across Nigerian institutions.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleStartPathway("academic")}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#1D4ED8] hover:bg-blue-600 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <span>Start Academic Course Guide</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Pathway B Card */}
                  <div className="rounded-2xl border border-white/15 bg-white/[0.04] hover:border-violet-400/60 transition-colors p-6 sm:p-7 flex flex-col justify-between gap-6">
                    <div className="space-y-3">
                      <div className="inline-flex items-center gap-2 font-mono-nums text-xs font-semibold text-violet-300">
                        <Cpu className="w-4 h-4" />
                        <span>Pathway B · Technology Career Discovery</span>
                      </div>
                      <h2 className="font-display text-2xl font-bold text-white">
                        Discover My Tech Career
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        Explores Software Engineering, AI &amp; Data, Infrastructure &amp; Security, UI/UX &amp; Product Design, and non-coding roles — complete with honest learning curves and starter projects.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleStartPathway("technology")}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-violet-700 hover:bg-violet-600 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <span>Start Tech Career Guide</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3-Step Clear Explainer + Ethics Note */}
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-6 space-y-2">
                <div className="font-mono-nums text-xs font-bold text-[#1D4ED8] dark:text-sky-400">
                  Step 01 · Plain-Language Assessment
                </div>
                <h3 className="font-display font-bold text-base text-[#0B1120] dark:text-white">
                  Honest Signals, Zero Jargon
                </h3>
                <p className="text-xs text-[#475569] dark:text-slate-300 leading-relaxed">
                  Rate subject confidence separately from enjoyment, respond to everyday problem scenarios, and keep all personal answers stored privately in your browser.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-6 space-y-2">
                <div className="font-mono-nums text-xs font-bold text-[#1D4ED8] dark:text-sky-400">
                  Step 02 · Structured Comparison
                </div>
                <h3 className="font-display font-bold text-base text-[#0B1120] dark:text-white">
                  Compare Up to 3 Matches
                </h3>
                <p className="text-xs text-[#475569] dark:text-slate-300 leading-relaxed">
                  See why each option fits, what foundational challenges to prepare for, and filter official Nigerian university admission notes with direct JAMB IBASS links.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-6 space-y-2">
                <div className="font-mono-nums text-xs font-bold text-[#1D4ED8] dark:text-sky-400">
                  Step 03 · Phased Action Roadmap
                </div>
                <h3 className="font-display font-bold text-base text-[#0B1120] dark:text-white">
                  Realistic Next Steps &amp; Mentor Chat
                </h3>
                <p className="text-xs text-[#475569] dark:text-slate-300 leading-relaxed">
                  Follow a paced learning roadmap, export a printable PDF to share with mentors or parents, and ask follow-up questions to the attached Pathfinder AI assistant.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-5 flex items-start gap-3 text-xs text-[#475569] dark:text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-[#0B1120] dark:text-white">
                  Privacy &amp; Guidance Promise:
                </strong>{" "}
                {PATHFINDER_MANDATORY_DISCLAIMER} Your assessment answers live locally in your browser and can be erased in one click anytime.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: GUIDED ASSESSMENT WIZARD */}
      {showWizard && (
        <PathfinderAssessmentWizard
          state={sessionState}
          catalog={catalog}
          onChangeState={persistSession}
          onComplete={handleCompleteAssessment}
          onRestart={handleRestartAssessment}
          onDeleteData={handleDeleteAssessmentData}
          onBackToLanding={() => onNavigateSubroute("landing")}
        />
      )}

      {/* VIEW 3: RESULTS & ROADMAP DASHBOARD */}
      {showResults && report && (
        <PathfinderResultsDashboard
          state={sessionState}
          report={report}
          catalog={catalog}
          initialFocusTab={subroute === "roadmap" ? "roadmap" : "results"}
          onNavigateSubroute={onNavigateSubroute}
          onEditAssessment={() => onNavigateSubroute(sessionState.pathway)}
          onRestart={handleRestartAssessment}
          onDeleteData={handleDeleteAssessmentData}
          onRecordEvent={onRecordEvent}
        />
      )}
    </section>
  );
}
