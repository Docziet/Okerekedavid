import { useEffect, useMemo, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Columns,
  Compass,
  Copy,
  ExternalLink,
  Loader2,
  MapPin,
  MessageSquare,
  Printer,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
} from "lucide-react";
import { NIGERIAN_INSTITUTION_DIRECTORY } from "../../data/pathfinderData";
import { sanitizeSafeHref } from "../../lib/urlSafety";
import type {
  PathfinderAiEnrichment,
  PathfinderAnalyticsEvent,
  PathfinderAssessmentState,
  PathfinderCatalog,
  PathfinderResultReport,
} from "../../types/pathfinder";
import type { PathfinderSubroute } from "./PathfinderHub";

interface PathfinderResultsDashboardProps {
  state: PathfinderAssessmentState;
  report: PathfinderResultReport;
  catalog: PathfinderCatalog;
  initialFocusTab?: "results" | "roadmap";
  onNavigateSubroute: (sub: PathfinderSubroute) => void;
  onEditAssessment: () => void;
  onRestart: () => void;
  onDeleteData: () => void;
  onRecordEvent: (
    event: Omit<PathfinderAnalyticsEvent, "id" | "createdAt">
  ) => Promise<void>;
}

interface FollowupChatMessage {
  role: "user" | "assistant";
  text: string;
  verifiedFacts?: string[];
  reasonedGuidance?: string[];
  needsConfirmation?: string[];
  suggestedFollowUps?: string[];
  aiUnavailable?: boolean;
}

export default function PathfinderResultsDashboard({
  state,
  report,
  catalog,
  initialFocusTab = "results",
  onNavigateSubroute,
  onEditAssessment,
  onRestart,
  onDeleteData,
  onRecordEvent,
}: PathfinderResultsDashboardProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    report.recommendations[0]?.id || null
  );
  const [compareIds, setCompareIds] = useState<string[]>(() =>
    report.recommendations.slice(0, 2).map((r) => r.id)
  );
  const [selectedInstitutionId, setSelectedInstitutionId] = useState<string>(
    state.preferredInstitutions[0] || "all"
  );

  // AI Report Enrichment
  const [enrichment, setEnrichment] = useState<PathfinderAiEnrichment | null>(
    null
  );
  const [enrichLoading, setEnrichLoading] = useState(false);

  // Attached Pathfinder AI Follow-up Mentor
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<FollowupChatMessage[]>([]);

  // Feedback
  const [feedbackRating, setFeedbackRating] = useState<number>(0);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [feedbackSent, setFeedbackSent] = useState(false);

  const isAcademic = report.pathway === "academic";

  const buildServerPayload = () => ({
    pathway: report.pathway,
    assessmentSummary: {
      dominantThemes: report.dominantInterestThemes.map((t) => t.themeLabel),
      identifiedStrengths: report.identifiedStrengths,
      enjoyedTopics: report.enjoyedTopics,
      contradictionNotices: report.contradictionNotices,
      qualificationTrack: isAcademic
        ? state.academicProfile.qualificationTrack
        : undefined,
      weeklyHours: !isAcademic
        ? state.techBackground.weeklyHoursAvailable
        : undefined,
    },
    recommendations: report.recommendations.map((r) => ({
      rank: r.rank,
      title: r.title,
      subtitle: r.subtitle,
      matchCategory: r.matchCategory,
      whyItMatches: r.whyItMatches,
      requirementsOrFoundations: r.requirementsOrFoundations,
      potentialChallenges: r.potentialChallenges,
      verificationStatus: r.verificationStatus,
    })),
    approvedSources: catalog.knowledgeSources.slice(0, 8),
  });

  useEffect(() => {
    let active = true;
    const fetchEnrichment = async () => {
      try {
        setEnrichLoading(true);
        const resp = await fetch("/api/ai/pathfinder/guide", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "enrich-report",
            ...buildServerPayload(),
          }),
        });
        if (!resp.ok) return;
        const data = (await resp.json()) as PathfinderAiEnrichment;
        if (active) {
          setEnrichment(data);
        }
      } catch {
        // Non-fatal: deterministic report still stands completely on its own
      } finally {
        if (active) setEnrichLoading(false);
      }
    };
    void fetchEnrichment();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [report.sessionId, report.generatedAt]);

  const compareItems = useMemo(
    () => report.recommendations.filter((r) => compareIds.includes(r.id)),
    [report.recommendations, compareIds]
  );

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) {
        toast("You can compare up to 3 options side by side.");
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleCopySummary = async () => {
    const lines = [
      `PATHFINDER AI — ${isAcademic ? "ACADEMIC COURSE" : "TECH CAREER"} GUIDANCE SUMMARY`,
      `Generated: ${new Date(report.generatedAt).toLocaleDateString()}`,
      "",
      "Dominant Interest Themes:",
      ...report.dominantInterestThemes.map(
        (t) => `- ${t.themeLabel} (${t.strengthLevel}): ${t.summary}`
      ),
      "",
      "Top Recommendations:",
      ...report.recommendations.map(
        (r) =>
          `${r.rank}. ${r.title} (${r.matchCategory}) — ${r.whyItMatches[0] || ""}`
      ),
      "",
      "Next Action Phases:",
      ...report.roadmap.map(
        (p) => `Phase ${p.phaseNumber}: ${p.title} — ${p.focusSummary}`
      ),
      "",
      `Disclaimer: ${report.disclaimer}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      toast.success("Copied Pathfinder summary to clipboard.");
      void onRecordEvent({
        pathway: report.pathway,
        eventType: "report_exported",
        recommendedIds: report.recommendations.map((r) => r.id),
        topDomain: report.recommendations[0]?.subtitle || "",
      });
    } catch {
      toast.error("Unable to access clipboard automatically.");
    }
  };

  const handlePrintPdf = () => {
    void onRecordEvent({
      pathway: report.pathway,
      eventType: "report_exported",
      recommendedIds: report.recommendations.map((r) => r.id),
      topDomain: report.recommendations[0]?.subtitle || "",
    });
    window.print();
  };

  const submitChatQuestion = async (rawQuestion: string) => {
    const q = rawQuestion.trim();
    if (!q || chatLoading) return;
    setChatInput("");
    const nextUserMsg: FollowupChatMessage = { role: "user", text: q };
    setChatHistory((prev) => [...prev, nextUserMsg]);
    setChatLoading(true);

    try {
      const resp = await fetch("/api/ai/pathfinder/guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "followup",
          question: q,
          history: chatHistory.map((m) => ({ role: m.role, text: m.text })),
          ...buildServerPayload(),
        }),
      });
      const data = (await resp.json()) as {
        answer?: string;
        verifiedFacts?: string[];
        reasonedGuidance?: string[];
        needsConfirmation?: string[];
        suggestedFollowUps?: string[];
        aiUnavailable?: boolean;
        error?: string;
      };
      if (!resp.ok) {
        throw new Error(data.error || "Unable to reach Pathfinder AI mentor.");
      }
      setChatHistory((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            data.answer ||
            "Here is grounded guidance based on your structured Pathfinder results.",
          verifiedFacts: data.verifiedFacts || [],
          reasonedGuidance: data.reasonedGuidance || [],
          needsConfirmation: data.needsConfirmation || [],
          suggestedFollowUps: data.suggestedFollowUps || [],
          aiUnavailable: data.aiUnavailable,
        },
      ]);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit follow-up."
      );
    } finally {
      setChatLoading(false);
    }
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitChatQuestion(chatInput);
  };

  const handleFeedbackSubmit = async () => {
    if (feedbackRating === 0) {
      toast.error("Please select a star rating first.");
      return;
    }
    try {
      await onRecordEvent({
        pathway: report.pathway,
        eventType: "feedback",
        recommendedIds: report.recommendations.map((r) => r.id),
        topDomain: report.recommendations[0]?.subtitle || "",
        rating: feedbackRating,
        comment: feedbackComment.trim().slice(0, 320),
      });
      setFeedbackSent(true);
      toast.success("Thank you for sharing feedback — zero personal answers were stored.");
    } catch {
      toast.error("Feedback saved locally; analytics sync is currently offline.");
      setFeedbackSent(true);
    }
  };

  const starterPrompts = isAcademic
    ? [
        `Compare ${report.recommendations[0]?.title || "my top match"} vs ${report.recommendations[1]?.title || "my second match"}`,
        "What should I confirm on JAMB IBASS before registering?",
        "What if I struggle with Physics or Mathematics right now?",
      ]
    : [
        `What beginner project should I build first for ${report.recommendations[0]?.title || "my top path"}?`,
        "Which tech careers avoid heavy coding?",
        `How should I structure ${state.techBackground.weeklyHoursAvailable} per week without burning out?`,
      ];

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 print-only-report">
      {/* Top Action & Route Switcher Strip */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateSubroute("results")}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              initialFocusTab === "results"
                ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                : "border-slate-200 dark:border-slate-700 text-[#475569] dark:text-slate-300"
            }`}
          >
            Ranked Recommendations ({report.recommendations.length})
          </button>
          <button
            type="button"
            onClick={() => onNavigateSubroute("roadmap")}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              initialFocusTab === "roadmap"
                ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                : "border-slate-200 dark:border-slate-700 text-[#475569] dark:text-slate-300"
            }`}
          >
            Learning Roadmap &amp; Mentor AI
          </button>
          <button
            type="button"
            onClick={onEditAssessment}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-[#475569] dark:text-slate-300 hover:border-[#1D4ED8] cursor-pointer whitespace-nowrap shrink-0"
          >
            Edit Answers
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-[#1D4ED8] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Summary</span>
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B1120] dark:bg-slate-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Save / Print PDF</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart</span>
          </button>
          <button
            type="button"
            onClick={onDeleteData}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-200 dark:border-red-900/60 text-xs font-semibold text-red-700 dark:text-red-400 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete My Assessment Data</span>
          </button>
        </div>
      </div>

      {/* Report Overview Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 font-mono-nums text-xs font-semibold text-[#1D4ED8] dark:text-sky-400">
            <Compass className="w-4 h-4 shrink-0" />
            <span>
              {isAcademic
                ? "Academic Course Guidance Report"
                : "Technology Career Guidance Report"}
            </span>
            <span aria-hidden="true" className="text-slate-400">·</span>
            <span className="text-[#475569] dark:text-slate-400">
              {new Date(report.generatedAt).toLocaleDateString()}
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1120] dark:text-white leading-tight">
            {report.recommendations[0]
              ? `Top Direction: ${report.recommendations[0].title}`
              : "Your Personal Pathfinder Profile"}
          </h1>

          <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed max-w-[75ch]">
            {enrichment?.personalizedWelcome ||
              "Below is your transparent shortlist computed directly from your abilities, genuine enjoyments, scenarios, and documented field prerequisites."}
          </p>
        </div>

        {/* Dominant Interest Themes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {report.dominantInterestThemes.map((theme) => (
            <div
              key={theme.themeLabel}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6FB]/70 dark:bg-[#050914] space-y-1.5"
            >
              <div className="font-mono-nums text-[11px] font-semibold text-[#1D4ED8] dark:text-sky-400">
                {theme.strengthLevel} Interest Theme
              </div>
              <div className="font-display font-bold text-sm text-[#0B1120] dark:text-white">
                {theme.themeLabel}
              </div>
              <p className="text-xs text-[#475569] dark:text-slate-300 leading-relaxed">
                {theme.summary}
              </p>
            </div>
          ))}
        </div>

        {/* Strengths, Enjoyed, Development */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs">
          <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/15 space-y-1.5">
            <div className="font-semibold text-emerald-800 dark:text-emerald-300">
              Highlighted Strengths
            </div>
            <p className="text-[#475569] dark:text-slate-300 leading-relaxed">
              {report.identifiedStrengths.length > 0
                ? report.identifiedStrengths.join(" · ")
                : "Curious & structured exploration — add subject ratings to pinpoint specific strengths"}
            </p>
          </div>
          <div className="p-4 rounded-xl border border-violet-200 dark:border-violet-900/50 bg-violet-50/40 dark:bg-violet-950/15 space-y-1.5">
            <div className="font-semibold text-violet-800 dark:text-violet-300">
              Topics You Enjoy
            </div>
            <p className="text-[#475569] dark:text-slate-300 leading-relaxed">
              {report.enjoyedTopics.length > 0
                ? report.enjoyedTopics.join(" · ")
                : report.dominantInterestThemes[0]?.themeLabel || "Measured via scenarios"}
            </p>
          </div>
          <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/15 space-y-1.5">
            <div className="font-semibold text-amber-800 dark:text-amber-300">
              Areas to Strengthen
            </div>
            <ul className="space-y-1 text-[#475569] dark:text-slate-300">
              {report.developmentAreas.slice(0, 2).map((d) => (
                <li key={d}>• {d}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Transparency Notices: Contradictions, Incomplete Sections, Circumstances */}
        {(report.contradictionNotices.length > 0 ||
          report.uncertaintyNotice ||
          report.circumstanceSupportNotes.length > 0) && (
          <div className="space-y-2.5">
            {report.contradictionNotices.map((msg) => (
              <div
                key={msg}
                className="p-3.5 rounded-xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/60 dark:bg-sky-950/20 text-xs text-sky-900 dark:text-sky-200 flex items-start gap-2.5"
              >
                <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Nuance Observed:</strong> {msg}
                </span>
              </div>
            ))}
            {report.circumstanceSupportNotes.map((msg) => (
              <div
                key={msg}
                className="p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/20 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2.5"
              >
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Access &amp; Funding Note:</strong> {msg}
                </span>
              </div>
            ))}
            {report.uncertaintyNotice && (
              <div className="p-3.5 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Incomplete Assessment Notice:</strong> {report.uncertaintyNotice}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Evidence Separation Block: Verified Facts vs Reasoned Guidance vs Needs Confirmation */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-display font-bold text-base text-[#0B1120] dark:text-white">
            <ShieldCheck className="w-4 h-4 text-[#1D4ED8] dark:text-sky-400" />
            <span>Evidence &amp; Transparency Breakdown</span>
          </div>
          {enrichLoading && (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#475569] dark:text-slate-400">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Refining narrative guidance...</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-[#F4F6FB]/70 dark:bg-[#050914] space-y-2">
            <div className="font-mono-nums font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide text-[11px]">
              Verified Reference Facts
            </div>
            <ul className="space-y-1.5 text-[#475569] dark:text-slate-300 leading-relaxed">
              {(enrichment?.verifiedFacts && enrichment.verifiedFacts.length > 0
                ? enrichment.verifiedFacts
                : report.recommendations[0]?.supportingEvidence || []
              ).map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl border border-blue-200 dark:border-blue-900/50 bg-[#F4F6FB]/70 dark:bg-[#050914] space-y-2">
            <div className="font-mono-nums font-bold text-[#1D4ED8] dark:text-sky-400 uppercase tracking-wide text-[11px]">
              Reasoned Recommendations
            </div>
            <ul className="space-y-1.5 text-[#475569] dark:text-slate-300 leading-relaxed">
              {(enrichment?.reasonedRecommendations &&
              enrichment.reasonedRecommendations.length > 0
                ? enrichment.reasonedRecommendations
                : report.recommendations[0]?.whyItMatches || []
              ).map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-[#F4F6FB]/70 dark:bg-[#050914] space-y-2">
            <div className="font-mono-nums font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wide text-[11px]">
              Needs Official Confirmation
            </div>
            <ul className="space-y-1.5 text-[#475569] dark:text-slate-300 leading-relaxed">
              {(enrichment?.needsConfirmation && enrichment.needsConfirmation.length > 0
                ? enrichment.needsConfirmation
                : [
                    "Verify current-year cut-offs, single-sitting O'Level rules, and Direct Entry quotas on official university portals or JAMB IBASS.",
                  ]
              ).map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* SECTION A: RANKED RECOMMENDATIONS + COMPARISON + ADMISSION COMPATIBILITY */}
      {initialFocusTab === "results" && (
        <div className="space-y-8">
          {/* Ranked Recommendation Cards */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-[#0B1120] dark:text-white">
                Ranked Matches (Top {report.recommendations.length})
              </h2>
              <span className="text-xs text-[#475569] dark:text-slate-400">
                Select &ldquo;Compare&rdquo; on up to 3 options to inspect trade-offs side by side.
              </span>
            </div>

            {report.recommendations.map((rec) => {
              const isExpanded = expandedId === rec.id;
              const isCompared = compareIds.includes(rec.id);
              return (
                <div
                  key={rec.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] overflow-hidden"
                >
                  <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 font-mono-nums text-xs">
                        <span className="font-bold text-[#1D4ED8] dark:text-sky-400">
                          Rank #{rec.rank}
                        </span>
                        <span aria-hidden="true" className="text-slate-400">·</span>
                        <span
                          className={`font-semibold ${
                            rec.matchCategory === "Strong alignment"
                              ? "text-emerald-700 dark:text-emerald-400"
                              : rec.matchCategory === "Worth exploring"
                                ? "text-[#1D4ED8] dark:text-sky-400"
                                : "text-violet-700 dark:text-violet-300"
                          }`}
                        >
                          {rec.matchCategory}
                        </span>
                        <span aria-hidden="true" className="text-slate-400">·</span>
                        <span className="text-[#475569] dark:text-slate-400">
                          {rec.subtitle}
                        </span>
                      </div>

                      <h3 className="font-display text-xl font-bold text-[#0B1120] dark:text-white">
                        {rec.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                        {rec.whyItMatches[0]}
                      </p>
                    </div>

                    <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleCompare(rec.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          isCompared
                            ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                            : "border-slate-200 dark:border-slate-700 text-[#475569] dark:text-slate-300 hover:border-[#1D4ED8]"
                        }`}
                      >
                        <Columns className="w-3.5 h-3.5" />
                        <span>{isCompared ? "In Compare" : "Compare"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : rec.id)
                        }
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-[#1D4ED8] cursor-pointer whitespace-nowrap"
                      >
                        <span>{isExpanded ? "Collapse" : "Full Breakdown"}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-slate-200 dark:border-slate-800 bg-[#F4F6FB]/50 dark:bg-[#050914]/60 space-y-5 text-xs">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <h4 className="font-display font-bold text-sm text-[#0B1120] dark:text-white">
                            Why It Fits &amp; Evidence
                          </h4>
                          <ul className="space-y-1.5 text-[#475569] dark:text-slate-300">
                            {rec.whyItMatches.map((line) => (
                              <li key={line} className="flex items-start gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{line}</span>
                              </li>
                            ))}
                            {rec.supportingEvidence.map((ev) => (
                              <li key={ev} className="text-[#475569] dark:text-slate-400">
                                • {ev}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-2">
                          <h4 className="font-display font-bold text-sm text-[#0B1120] dark:text-white">
                            {isAcademic
                              ? "Academic Requirements & Foundations"
                              : "Foundational Knowledge & Core Skills"}
                          </h4>
                          <ul className="space-y-1.5 text-[#475569] dark:text-slate-300">
                            {rec.requirementsOrFoundations.map((req) => (
                              <li key={req}>• {req}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <div className="space-y-1.5">
                          <h4 className="font-display font-bold text-sm text-[#0B1120] dark:text-white">
                            Potential Challenges
                          </h4>
                          <ul className="space-y-1 text-[#475569] dark:text-slate-300">
                            {rec.potentialChallenges.map((c) => (
                              <li key={c}>• {c}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-1.5">
                          <h4 className="font-display font-bold text-sm text-[#0B1120] dark:text-white">
                            {isAcademic ? "Career Opportunities" : "Beginner Starter Projects"}
                          </h4>
                          <ul className="space-y-1 text-[#475569] dark:text-slate-300">
                            {(isAcademic
                              ? rec.opportunitiesOrProgression
                              : rec.beginnerProjects || rec.opportunitiesOrProgression
                            ).map((item) => (
                              <li key={item}>• {item}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-1.5">
                          <h4 className="font-display font-bold text-sm text-[#0B1120] dark:text-white">
                            Related Paths &amp; Next Action
                          </h4>
                          <p className="text-[#475569] dark:text-slate-300">
                            <strong>Alternatives:</strong>{" "}
                            {rec.relatedAlternatives.join(", ")}
                          </p>
                          <p className="text-[#1D4ED8] dark:text-sky-400 font-semibold pt-1">
                            Next step: {rec.nextAction}
                          </p>
                        </div>
                      </div>

                      {rec.sources.length > 0 && (
                        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
                          <span className="font-mono-nums text-[11px] font-semibold text-[#475569] dark:text-slate-400">
                            Sources &amp; Official References:
                          </span>
                          {rec.sources.map((src) => {
                            const href = sanitizeSafeHref(src.url);
                            return href ? (
                              <a
                                key={src.title}
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D4ED8] dark:text-sky-400 hover:underline"
                              >
                                <span>
                                  {src.publisher} ({src.lastVerified})
                                </span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            ) : (
                              <span key={src.title} className="text-[11px]">
                                {src.title}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Side-by-Side Comparison Matrix */}
          {compareItems.length >= 2 && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-[#0B1120] dark:text-white">
                  Side-by-Side Comparison ({compareItems.length}/3)
                </h2>
                <span className="text-xs text-[#475569] dark:text-slate-400">
                  Toggle Compare buttons above to swap options
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <th className="py-3 pr-4 font-semibold text-[#475569] dark:text-slate-400 w-44">
                        Dimension
                      </th>
                      {compareItems.map((item) => (
                        <th
                          key={item.id}
                          className="py-3 px-3 font-display font-bold text-sm text-[#0B1120] dark:text-white"
                        >
                          #{item.rank} {item.title}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    <tr>
                      <td className="py-3 pr-4 font-semibold">Alignment Level</td>
                      {compareItems.map((item) => (
                        <td key={item.id} className="py-3 px-3 font-semibold text-[#1D4ED8] dark:text-sky-400">
                          {item.matchCategory}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">
                        {isAcademic ? "Requirements" : "Core Tools & Skills"}
                      </td>
                      {compareItems.map((item) => (
                        <td key={item.id} className="py-3 px-3 text-[#475569] dark:text-slate-300">
                          {isAcademic
                            ? item.requirementsOrFoundations[0]
                            : (item.typicalTools || item.requirementsOrFoundations).slice(0, 4).join(", ")}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">
                        {isAcademic ? "Challenges" : "Learning Curve"}
                      </td>
                      {compareItems.map((item) => (
                        <td key={item.id} className="py-3 px-3 text-[#475569] dark:text-slate-300">
                          {item.learningCurve || item.potentialChallenges[0]}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">
                        {isAcademic ? "Career Outcomes" : "First Starter Project"}
                      </td>
                      {compareItems.map((item) => (
                        <td key={item.id} className="py-3 px-3 text-[#475569] dark:text-slate-300">
                          {isAcademic
                            ? item.opportunitiesOrProgression.slice(0, 3).join(", ")
                            : item.beginnerProjects?.[0] || item.nextAction}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Nigerian Admission Compatibility & Institution Selector (Academic Pathway) */}
          {isAcademic && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 font-mono-nums text-xs font-semibold text-[#1D4ED8] dark:text-sky-400">
                    <Building2 className="w-4 h-4" />
                    <span>Nigerian University Admission Compatibility</span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#0B1120] dark:text-white mt-0.5">
                    Institution-Level Subject &amp; O&apos;Level Reference
                  </h2>
                </div>

                <label className="flex items-center gap-2 text-xs font-semibold">
                  <span>Filter University:</span>
                  <select
                    value={selectedInstitutionId}
                    onChange={(e) => setSelectedInstitutionId(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914]"
                  >
                    <option value="all">All Listed Universities</option>
                    {NIGERIAN_INSTITUTION_DIRECTORY.map((inst) => (
                      <option key={inst.id} value={inst.id}>
                        {inst.shortName} — {inst.location}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {report.recommendations.slice(0, 3).map((rec) => {
                  const course = rec.academicCourseRef;
                  if (!course) return null;
                  const notes =
                    selectedInstitutionId === "all"
                      ? course.institutionRequirements
                      : course.institutionRequirements.filter(
                          (n) => n.institutionId === selectedInstitutionId
                        );
                  return (
                    <div
                      key={rec.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6FB]/70 dark:bg-[#050914] space-y-3"
                    >
                      <div className="font-display font-bold text-sm text-[#0B1120] dark:text-white">
                        {course.name}
                      </div>
                      {notes.length > 0 ? (
                        notes.map((n) => (
                          <div
                            key={`${course.id}-${n.institutionId}`}
                            className="p-3 rounded-lg bg-white dark:bg-[#0B1222] border border-slate-200 dark:border-slate-800 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-[#1D4ED8]" />
                                {n.institutionName}
                              </span>
                              <span
                                className={`font-mono-nums text-[10px] font-semibold ${
                                  n.verificationStatus === "verified-reference"
                                    ? "text-emerald-700 dark:text-emerald-400"
                                    : "text-amber-600 dark:text-amber-400"
                                }`}
                              >
                                {n.verificationStatus === "verified-reference"
                                  ? "Verified Reference"
                                  : "Confirm on Portal"}
                              </span>
                            </div>
                            <p className="text-[#475569] dark:text-slate-300">
                              <strong>UTME:</strong> {n.jambCombo}
                            </p>
                            <p className="text-[#475569] dark:text-slate-300">
                              <strong>O&apos;Level:</strong> {n.oLevelRequirements}
                            </p>
                            <p className="text-[#475569] dark:text-slate-400">
                              <strong>Direct Entry:</strong> {n.directEntryNote}
                            </p>
                            <a
                              href={sanitizeSafeHref(n.sourceUrl) || "https://ibass.jamb.gov.ng/"}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] dark:text-sky-400 hover:underline pt-0.5"
                            >
                              <span>{n.sourceLabel}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        ))
                      ) : (
                        <div className="p-3 rounded-lg bg-white dark:bg-[#0B1222] border border-slate-200 dark:border-slate-800 space-y-1.5 text-[#475569] dark:text-slate-300">
                          <p>
                            <strong>General JAMB Combo:</strong> {course.jambSubjects.join(" · ")}
                          </p>
                          <p>
                            <strong>O&apos;Level Baseline:</strong> {course.oLevelCredits.join(" · ")}
                          </p>
                          <a
                            href="https://ibass.jamb.gov.ng/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] dark:text-sky-400 hover:underline"
                          >
                            <span>Check this university directly on JAMB IBASS</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SECTION B: PHASED LEARNING ROADMAP, RESOURCES, QUESTIONS & ATTACHED AI MENTOR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Cols: Adaptive Roadmap + Resources + Reflection Prompts */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-6 space-y-5">
            <div>
              <div className="font-mono-nums text-xs font-semibold text-[#1D4ED8] dark:text-sky-400">
                Action Plan for {report.recommendations[0]?.title || "Your Top Path"}
              </div>
              <h2 className="font-display text-xl font-bold text-[#0B1120] dark:text-white mt-0.5">
                Phased Learning &amp; Preparation Roadmap
              </h2>
              <p className="text-xs text-[#475569] dark:text-slate-300 mt-1">
                {enrichment?.roadmapNote ||
                  "Sequenced realistically around mastery and genuine projects — zero arbitrary speed guarantees."}
              </p>
            </div>

            <div className="space-y-4">
              {report.roadmap.map((phase) => (
                <div
                  key={phase.phaseNumber}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6FB]/70 dark:bg-[#050914] space-y-2.5 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono-nums font-bold text-[#1D4ED8] dark:text-sky-400">
                      Phase 0{phase.phaseNumber}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">·</span>
                    <h3 className="font-display font-bold text-sm text-[#0B1120] dark:text-white">
                      {phase.title}
                    </h3>
                  </div>
                  <p className="text-[#475569] dark:text-slate-300 leading-relaxed">
                    {phase.focusSummary}
                  </p>
                  <ul className="space-y-1 text-[#0B1120] dark:text-slate-200">
                    {phase.milestones.map((m) => (
                      <li key={m} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                  {phase.practiceActivities.length > 0 && (
                    <div className="pt-1 text-[11px] text-[#475569] dark:text-slate-400">
                      <strong>Practice:</strong> {phase.practiceActivities.join(" ")}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Learning Resources & Discussion Prompts */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-6 space-y-5 text-xs">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 font-display font-bold text-base text-[#0B1120] dark:text-white">
                <BookOpen className="w-4 h-4 text-[#1D4ED8] dark:text-sky-400" />
                <span>Curated Resources &amp; Official Portals</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {report.recommendedResources.map((res) => {
                  const href = sanitizeSafeHref(res.url);
                  return (
                    <div
                      key={res.id}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6FB]/70 dark:bg-[#050914] space-y-1.5"
                    >
                      <div className="font-mono-nums text-[10px] font-semibold text-[#1D4ED8] dark:text-sky-400">
                        {res.format} · {res.skillLevel}
                      </div>
                      <div className="font-display font-bold text-sm text-[#0B1120] dark:text-white">
                        {res.title}
                      </div>
                      <p className="text-[#475569] dark:text-slate-300 leading-relaxed">
                        {res.summary}
                      </p>
                      {href && (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] dark:text-sky-400 hover:underline pt-0.5"
                        >
                          <span>{res.provider}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="font-display font-bold text-sm text-[#0B1120] dark:text-white">
                Questions to Discuss with a Mentor, Parent, or Counsellor
              </div>
              <ul className="space-y-1.5 text-[#475569] dark:text-slate-300">
                {report.discussionQuestions.map((dq) => (
                  <li key={dq}>• {dq}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Attached Pathfinder AI Follow-Up Assistant + Feedback */}
        <div className="no-print lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] overflow-hidden flex flex-col">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 space-y-1 bg-[#F4F6FB]/70 dark:bg-[#070D19]">
              <div className="inline-flex items-center gap-1.5 font-mono-nums text-xs font-semibold text-[#1D4ED8] dark:text-sky-400">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Attached Guidance Assistant</span>
              </div>
              <h2 className="font-display text-lg font-bold text-[#0B1120] dark:text-white">
                Ask Pathfinder AI About Your Results
              </h2>
              <p className="text-xs text-[#475569] dark:text-slate-400">
                Scoped strictly to your assessment shortlist, Nigerian admission portals, and verified skill foundations.
              </p>
            </div>

            <div className="p-5 space-y-4 max-h-[430px] overflow-y-auto">
              {chatHistory.length === 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-mono-nums text-[#475569] dark:text-slate-400">
                    Suggested questions for your report:
                  </div>
                  {starterPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void submitChatQuestion(prompt)}
                      className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#1D4ED8] text-xs text-[#0B1120] dark:text-slate-200 transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {chatHistory.map((msg, idx) => (
                <div
                  key={`${msg.role}-${idx}`}
                  className={`p-3.5 rounded-xl text-xs space-y-2 ${
                    msg.role === "user"
                      ? "bg-[#1D4ED8] text-white ml-6"
                      : "bg-[#F4F6FB] dark:bg-[#050914] border border-slate-200 dark:border-slate-800 text-[#0B1120] dark:text-slate-200 mr-2"
                  }`}
                >
                  <p className="leading-relaxed whitespace-pre-line">{msg.text}</p>
                  {msg.role === "assistant" &&
                    msg.needsConfirmation &&
                    msg.needsConfirmation.length > 0 && (
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] text-amber-700 dark:text-amber-300">
                        <strong>Verify directly:</strong> {msg.needsConfirmation[0]}
                      </div>
                    )}
                </div>
              ))}

              {chatLoading && (
                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-2 text-xs text-[#475569] dark:text-slate-400">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1D4ED8]" />
                  <span>Reviewing your assessment context...</span>
                </div>
              )}
            </div>

            <form
              onSubmit={handleChatSubmit}
              className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask a follow-up question..."
                maxLength={600}
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914]"
              />
              <button
                type="submit"
                disabled={chatLoading || !chatInput.trim()}
                aria-label="Ask Pathfinder AI"
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>

          {/* Anonymous Experience Feedback */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-5 space-y-3 text-xs">
            <div className="font-display font-bold text-sm text-[#0B1120] dark:text-white">
              Was this guidance helpful? (Optional)
            </div>
            {feedbackSent ? (
              <p className="text-emerald-700 dark:text-emerald-400 font-medium">
                Feedback recorded. Thank you for helping David improve Pathfinder AI!
              </p>
            ) : (
              <>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFeedbackRating(star)}
                      aria-label={`Rate ${star} out of 5`}
                      className={`p-1.5 rounded border cursor-pointer transition-colors ${
                        feedbackRating >= star
                          ? "border-amber-400 text-amber-500 bg-amber-50 dark:bg-amber-950/30"
                          : "border-slate-200 dark:border-slate-800 text-slate-400"
                      }`}
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  placeholder="Optional comment on clarity or missing courses/roles..."
                  maxLength={320}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914]"
                />
                <button
                  type="button"
                  onClick={() => void handleFeedbackSubmit()}
                  className="px-4 py-2 rounded-lg bg-[#0B1120] dark:bg-slate-800 text-white font-semibold cursor-pointer"
                >
                  Submit Feedback
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mandatory Ethics & Guidance Disclaimer Footer */}
      <footer className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-5 space-y-2 text-xs text-[#475569] dark:text-slate-400">
        <p>
          <strong className="text-[#0B1120] dark:text-white">How Scoring Works:</strong>{" "}
          {report.scoringDisclosure}
        </p>
        <p>
          <strong className="text-[#0B1120] dark:text-white">Guidance Notice:</strong>{" "}
          {report.disclaimer}
        </p>
      </footer>
    </div>
  );
}
