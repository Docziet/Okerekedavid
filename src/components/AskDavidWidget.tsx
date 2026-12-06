import { useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Compass,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { EDUCATION, EXPERIENCES } from "../data/portfolioData";
import type {
  EditableProfileData,
  EducationItem,
  ExperienceItem,
  ProjectCaseStudy,
  ResearchItem,
} from "../types/portfolio";

type AssistantMode = "ask" | "discover" | "match";

interface AskDavidResponse {
  answer: string;
  matchedProjectIds: string[];
  matchedResearchIds?: string[];
  suggestedFollowUps: string[];
  aiUnavailable?: boolean;
  rateLimited?: boolean;
  error?: string;
}

interface AskDavidWidgetProps {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  profileData: EditableProfileData;
  publicProjects: ProjectCaseStudy[];
  publicResearch: ResearchItem[];
  experiences?: ExperienceItem[];
  education?: EducationItem[];
  onSelectProject: (project: ProjectCaseStudy) => void;
  onSelectResearch: (item: ResearchItem) => void;
}

const MODE_CONFIG: Record<
  AssistantMode,
  { label: string; placeholder: string; prompts: string[] }
> = {
  ask: {
    label: "Ask Questions",
    placeholder: "Ask about David's live apps, FUTA studies, teaching, or AI work...",
    prompts: [
      "Which of David's products are live right now?",
      "What is the difference between datamesolution.com and .ng?",
      "Summarize David's frontend teaching and B.Tech academic background.",
    ],
  },
  discover: {
    label: "Discover Projects",
    placeholder: "Describe a domain or stack (e.g., EdTech, FinTech, UX prototypes, Python)...",
    prompts: [
      "Show me EdTech or student-focused builds",
      "Which projects demonstrate UI/UX and Figma product design?",
      "What FinTech or SMB operations software has David built?",
    ],
  },
  match: {
    label: "Match Opportunity",
    placeholder: "Paste a job role, internship brief, or project requirement to match verified evidence...",
    prompts: [
      "Junior Frontend Engineer (React, TypeScript, Tailwind, UI/UX collaboration)",
      "Applied AI / EdTech Product Engineer working with LLMs and Python",
      "Technical Instructor & Digital Product Lead",
    ],
  },
};

export default function AskDavidWidget({
  open,
  onOpen,
  onClose,
  profileData,
  publicProjects,
  publicResearch,
  experiences = EXPERIENCES,
  education = EDUCATION,
  onSelectProject,
  onSelectResearch,
}: AskDavidWidgetProps) {
  const [mode, setMode] = useState<AssistantMode>("ask");
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<AskDavidResponse | null>(null);

  const submitQuery = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      const publicContext = {
        profile: {
          fullName: profileData.fullName,
          tagline: profileData.tagline,
          subheadline: profileData.subheadline,
          location: profileData.location,
          availability: profileData.availability,
        },
        projects: publicProjects.map((p) => ({
          id: p.id,
          title: p.title,
          subtitle: p.subtitle,
          category: p.category,
          status: p.status,
          summary: p.summary,
          technologies: p.technologies,
          liveUrl: p.liveUrl || "",
        })),
        research: publicResearch.map((r) => ({
          id: r.id,
          title: r.title,
          status: r.status,
          academicInstitution: r.academicInstitution,
          plainSummary: r.plainSummary,
        })),
        experiences: experiences.slice(0, 6).map((e) => ({
          role: e.role,
          organization: e.organization,
          period: e.period,
          summary: e.summary,
        })),
        education: education.map((ed) => ({
          degree: ed.degree,
          institution: ed.institution,
          period: ed.period,
          status: ed.status,
        })),
      };

      const resp = await fetch("/api/ai/public/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: clean,
          mode,
          publicContext,
        }),
      });

      const data = (await resp.json()) as AskDavidResponse;
      if (!resp.ok) {
        setErrorMsg(data.error || "Unable to complete your query right now.");
        return;
      }
      setResult(data);
    } catch {
      setErrorMsg("Network error reaching the portfolio assistant.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitQuery(question);
  };

  const matchedProjects = (result?.matchedProjectIds || [])
    .map((id) => publicProjects.find((p) => p.id === id))
    .filter((p): p is ProjectCaseStudy => Boolean(p));

  const matchedResearch = (result?.matchedResearchIds || [])
    .map((id) => publicResearch.find((r) => r.id === id))
    .filter((r): r is ResearchItem => Boolean(r));

  return (
    <>
      {/* Floating Public Trigger */}
      {!open && (
        <button
          type="button"
          onClick={onOpen}
          className="no-print fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#0C1018] dark:bg-[#1D4ED8] text-white text-xs font-semibold shadow-xl border border-white/10 hover:scale-[1.02] transition-transform cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-blue-400 dark:text-white" />
          <span>Ask David&apos;s AI</span>
        </button>
      )}

      {/* Drawer / Modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ask-david-title"
          >
            <motion.div
              className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F6F7FA] dark:bg-[#0B0F18] text-[#0C1018] dark:text-slate-100 shadow-2xl overflow-hidden"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4 p-5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C111B]">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono-nums font-semibold text-[#1D4ED8] dark:text-blue-400">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Grounded Portfolio Intelligence</span>
                  </div>
                  <h2
                    id="ask-david-title"
                    className="font-display text-lg font-bold text-[#0C1018] dark:text-white"
                  >
                    Ask David&apos;s AI
                  </h2>
                  <p className="text-xs text-[#475569] dark:text-slate-400">
                    Answers strictly from verified public projects, CVs, experience, and published research.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Ask David assistant"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 text-[#0C1018] dark:text-slate-200 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Mode Switcher */}
              <div className="px-5 pt-4 flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: "ask", icon: MessageSquare },
                    { id: "discover", icon: Compass },
                    { id: "match", icon: Target },
                  ] as const
                ).map(({ id, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setMode(id);
                      setErrorMsg(null);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      mode === id
                        ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                        : "bg-white dark:bg-[#0C111B] border-slate-200 dark:border-slate-800 text-[#475569] dark:text-slate-300"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{MODE_CONFIG[id].label}</span>
                  </button>
                ))}
              </div>

              {/* Scrollable Response & Suggestions Area */}
              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                {/* Suggested Starter Prompts */}
                {!result && !loading && (
                  <div className="space-y-2.5">
                    <div className="text-xs font-mono-nums text-[#475569] dark:text-slate-400">
                      Try a prompt:
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {MODE_CONFIG[mode].prompts.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => {
                            setQuestion(prompt);
                            void submitQuery(prompt);
                          }}
                          className="text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C111B] hover:border-[#1D4ED8] text-xs text-[#0C1018] dark:text-slate-200 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                        >
                          <span>{prompt}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {loading && (
                  <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C111B] flex items-center gap-3 text-xs text-[#475569] dark:text-slate-300">
                    <Loader2 className="w-4 h-4 animate-spin text-[#1D4ED8]" />
                    <span>Reviewing David&apos;s verified public portfolio records...</span>
                  </div>
                )}

                {errorMsg && (
                  <div className="p-4 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300">
                    {errorMsg}
                  </div>
                )}

                {result && !loading && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C111B] space-y-2">
                      {result.aiUnavailable && (
                        <div className="text-[11px] font-mono-nums text-amber-700 dark:text-amber-400 font-semibold">
                          Direct Verified Lookup Mode
                        </div>
                      )}
                      <p className="text-sm text-[#0C1018] dark:text-slate-100 leading-relaxed whitespace-pre-line">
                        {result.answer}
                      </p>
                    </div>

                    {matchedProjects.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-xs font-mono-nums text-[#475569] dark:text-slate-400">
                          Referenced Portfolio Projects
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {matchedProjects.map((proj) => (
                            <button
                              key={proj.id}
                              type="button"
                              onClick={() => {
                                onClose();
                                onSelectProject(proj);
                              }}
                              className="text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C111B] hover:border-[#1D4ED8] transition-colors cursor-pointer space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2 text-[11px] font-mono-nums">
                                <span className="text-[#475569] dark:text-slate-400">
                                  {proj.category}
                                </span>
                                <span className="font-semibold text-[#1D4ED8] dark:text-blue-400">
                                  {proj.status}
                                </span>
                              </div>
                              <div className="font-display font-bold text-sm text-[#0C1018] dark:text-white">
                                {proj.title}
                              </div>
                              <p className="text-[11px] text-[#475569] dark:text-slate-400 line-clamp-2">
                                {proj.subtitle}
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {matchedResearch.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-xs font-mono-nums text-[#475569] dark:text-slate-400">
                          Referenced Research
                        </div>
                        <div className="space-y-2">
                          {matchedResearch.map((resItem) => (
                            <button
                              key={resItem.id}
                              type="button"
                              onClick={() => {
                                onClose();
                                onSelectResearch(resItem);
                              }}
                              className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C111B] hover:border-[#1D4ED8] transition-colors cursor-pointer"
                            >
                              <div className="text-[11px] font-mono-nums text-[#1D4ED8] dark:text-blue-400">
                                {resItem.status} · {resItem.academicInstitution}
                              </div>
                              <div className="font-display font-bold text-sm text-[#0C1018] dark:text-white">
                                {resItem.title}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {result.suggestedFollowUps && result.suggestedFollowUps.length > 0 && (
                      <div className="space-y-2 pt-1">
                        <div className="text-[11px] font-mono-nums text-[#475569] dark:text-slate-400">
                          Follow-up questions:
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {result.suggestedFollowUps.map((q) => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => {
                                setQuestion(q);
                                void submitQuery(q);
                              }}
                              className="text-left px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C111B] hover:border-[#1D4ED8] text-xs text-[#475569] dark:text-slate-300 cursor-pointer"
                            >
                              {q}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Query Input Form */}
              <form
                onSubmit={handleSubmit}
                className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C111B] flex items-center gap-2.5"
              >
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={MODE_CONFIG[mode].placeholder}
                  maxLength={800}
                  className="flex-1 px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F6F7FA] dark:bg-[#06090F] text-[#0C1018] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
                />
                <button
                  type="submit"
                  disabled={loading || !question.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 rounded-xl cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Ask</span>
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
