import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Sparkles,
  AlertCircle,
  ExternalLink,
  Code2,
  Figma,
  Video,
} from "lucide-react";
import type { ProjectCaseStudy } from "../types/portfolio";
import { sanitizeSafeHref } from "../lib/urlSafety";
import { classifyVideoUrl } from "../utils/portfolioHelpers";
import ProjectGallery from "./ProjectGallery";
import { getProjectAccentTone } from "./ProjectsSection";
import { ProjectArchitectureDiagram } from "./InteractiveDiagrams";

interface CaseStudyModalProps {
  project: ProjectCaseStudy | null;
  onClose: () => void;
  isAdmin?: boolean;
  onEditInAdmin?: () => void;
}

type ModalTab = "story" | "architecture" | "decisions";

export default function CaseStudyModal({
  project,
  onClose,
  isAdmin = false,
  onEditInAdmin,
}: CaseStudyModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>("story");

  useEffect(() => {
    setActiveTab("story");
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [project, onClose]);

  const buildValidatedLinks = (p: ProjectCaseStudy) => {
    const collected: Array<{
      label: string;
      url: string;
      kind: "live" | "secondary" | "prototype" | "video" | "repo";
    }> = [];
    const seen = new Set<string>();

    const pushIfValid = (
      rawUrl: string | undefined,
      label: string,
      kind: "live" | "secondary" | "prototype" | "video" | "repo"
    ) => {
      const safe = sanitizeSafeHref(rawUrl);
      if (safe && !seen.has(safe)) {
        seen.add(safe);
        collected.push({ label, url: safe, kind });
      }
    };

    pushIfValid(
      p.liveUrl,
      p.secondaryUrl ? "Open New Platform (.ng)" : "Visit Live Product",
      "live"
    );
    pushIfValid(p.secondaryUrl, "Original Platform (.com)", "secondary");
    pushIfValid(p.prototypeUrl, "Interactive Prototype", "prototype");
    pushIfValid(p.videoUrl, "Walkthrough Video", "video");
    pushIfValid(p.repoUrl, "Source Repository", "repo");

    for (const link of p.links || []) {
      pushIfValid(link.url, link.label, "live");
    }

    return collected;
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-[#050914]/75 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
        >
          <motion.div
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F4F6FB] dark:bg-[#070D19] text-[#0B1120] dark:text-slate-100 shadow-2xl"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sticky Editorial Reader Header */}
            <div className="sticky top-0 z-20 flex items-start justify-between gap-4 p-6 border-b border-slate-200 dark:border-slate-800 bg-[#F4F6FB]/95 dark:bg-[#070D19]/95 backdrop-blur-md">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono-nums text-[#475569] dark:text-slate-400">
                  <span className="font-semibold text-[#1D4ED8] dark:text-blue-400">
                    {project.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-semibold ${
                      project.status === "Live"
                        ? "text-emerald-700 dark:text-emerald-400"
                        : project.status === "In Development"
                          ? "text-[#1D4ED8] dark:text-blue-400"
                          : "text-amber-700 dark:text-amber-400"
                    }`}
                  >
                    {project.id === "dwellingly"
                      ? "Live (Active Development)"
                      : project.status}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{project.year}</span>
                  {project.verificationTier && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{project.verificationTier}</span>
                    </>
                  )}
                </div>
                <h2
                  id="case-study-title"
                  className="font-display text-lg md:text-xl font-bold tracking-tight text-[#0B1120] dark:text-white"
                >
                  {project.title}
                </h2>
                <p className="text-sm text-[#475569] dark:text-slate-300">
                  {project.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1629] text-[#0B1120] dark:text-slate-200 hover:border-[#1D4ED8] dark:hover:border-blue-400 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              {/* Disclaimer / Visual Identity Notices when applicable */}
              {(project.disclaimerNote || project.visualIdentityNote) && (
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] text-xs space-y-1.5">
                  {project.disclaimerNote && (
                    <p className="font-semibold text-amber-800 dark:text-amber-300">
                      {project.disclaimerNote}
                    </p>
                  )}
                  {project.visualIdentityNote && (
                    <p className="text-[#475569] dark:text-slate-300">
                      <span className="font-semibold text-[#0B1120] dark:text-white">
                        Visual Direction:
                      </span>{" "}
                      {project.visualIdentityNote}
                    </p>
                  )}
                </div>
              )}

              {/* Dynamic Gallery or Architectural Mockup */}
              <ProjectGallery
                gallery={project.gallery || []}
                layoutStyle={project.layoutStyle || "hero-split"}
                mockupType={project.mockupType}
                projectTitle={project.title}
                domainUrl={project.liveUrl || project.secondaryUrl || project.prototypeUrl}
                accentTone={getProjectAccentTone(project)}
                isAdmin={isAdmin}
              />

              {/* Inline Video Demonstration Player (when attached) */}
              {(() => {
                const videoSource = classifyVideoUrl(project.videoUrl);
                if (!videoSource) return null;
                if (videoSource.kind === "native") {
                  return (
                    <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#050914]">
                      <div className="px-4 py-2 border-b border-slate-800 flex items-center justify-between text-xs font-mono-nums text-sky-300">
                        <span className="inline-flex items-center gap-1.5">
                          <Video className="w-3.5 h-3.5" />
                          <span>Video Walkthrough Demonstration</span>
                        </span>
                      </div>
                      <video
                        src={videoSource.src}
                        controls
                        playsInline
                        preload="metadata"
                        className="w-full max-h-[400px]"
                      />
                    </div>
                  );
                }
                if (videoSource.kind === "iframe") {
                  return (
                    <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#050914]">
                      <div className="px-4 py-2 border-b border-slate-800 flex items-center justify-between text-xs font-mono-nums text-sky-300">
                        <span className="inline-flex items-center gap-1.5">
                          <Video className="w-3.5 h-3.5" />
                          <span>Video Walkthrough Demonstration</span>
                        </span>
                      </div>
                      <div className="aspect-video w-full">
                        <iframe
                          src={videoSource.src}
                          title={`${project.title} walkthrough video`}
                          className="w-full h-full"
                          allow="autoplay; fullscreen; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    </div>
                  );
                }
                return null;
              })()}

              {/* Role & Technologies Metadata Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4 border-y border-slate-200 dark:border-slate-800 text-xs">
                <div>
                  <span className="block font-mono-nums text-[#475569] dark:text-slate-400 mb-1">
                    Specific Role
                  </span>
                  <span className="font-semibold text-[#0B1120] dark:text-white">
                    {project.role}
                  </span>
                </div>
                <div>
                  <span className="block font-mono-nums text-[#475569] dark:text-slate-400 mb-1">
                    Technologies &amp; Stack
                  </span>
                  <span className="text-[#0B1120] dark:text-slate-200 leading-relaxed">
                    {(project.technologies || []).join(" · ")}
                  </span>
                </div>
              </div>

              {/* Morphing Segmented Case Study Navigation Tabs */}
              <div
                role="tablist"
                aria-label="Case study detail chapters"
                className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-[#0E1629] border border-slate-200 dark:border-slate-800 w-fit"
              >
                {(
                  [
                    { id: "story", label: "01. Overview & Problem" },
                    {
                      id: "architecture",
                      label: project.uxDetails
                        ? "02. Architecture & UX Flow"
                        : "02. Architecture & Feature Status",
                    },
                    { id: "decisions", label: "03. Tradeoffs & Lessons" },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? "text-[#0B1120] dark:text-white"
                          : "text-[#475569] dark:text-slate-400 hover:text-[#0B1120] dark:hover:text-white"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="case-study-tab-bg"
                          transition={{ type: "spring", stiffness: 360, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-white dark:bg-[#19243E] shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Animated Chapter Content */}
              <AnimatePresence mode="wait">
                {activeTab === "story" && (
                  <motion.div
                    key="story"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6 text-[13px] leading-relaxed"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-2">
                        <h3 className="font-display font-semibold text-sm text-[#0B1120] dark:text-white">
                          Project Overview
                        </h3>
                        <p className="text-[#475569] dark:text-slate-300">
                          {project.overview}
                        </p>
                      </div>

                      <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-2">
                        <h3 className="font-display font-semibold text-sm text-[#0B1120] dark:text-white">
                          Problem Statement
                        </h3>
                        <p className="text-[#475569] dark:text-slate-300">
                          {project.problemStatement}
                        </p>
                      </div>

                      <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-2">
                        <h3 className="font-display font-semibold text-sm text-[#0B1120] dark:text-white">
                          Target Audience
                        </h3>
                        <p className="text-[#475569] dark:text-slate-300">
                          {project.targetUsers}
                        </p>
                      </div>

                      <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-2">
                        <h3 className="font-display font-semibold text-sm text-[#0B1120] dark:text-white">
                          Motivation &amp; Origin
                        </h3>
                        <p className="text-[#475569] dark:text-slate-300">
                          {project.motivation}
                        </p>
                      </div>
                    </div>

                    {((project.objectives && project.objectives.length > 0) ||
                      project.researchDiscovery) && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800">
                        {project.objectives && project.objectives.length > 0 && (
                          <div className="space-y-2">
                            <h3 className="font-display font-semibold text-sm text-[#0B1120] dark:text-white">
                              Core Objectives
                            </h3>
                            <ul className="list-disc pl-4 space-y-1.5 text-[#475569] dark:text-slate-300">
                              {project.objectives.map((obj) => (
                                <li key={obj}>{obj}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {project.researchDiscovery && (
                          <div className="space-y-2">
                            <h3 className="font-display font-semibold text-sm text-[#0B1120] dark:text-white">
                              Research &amp; Discovery
                            </h3>
                            <p className="text-[#475569] dark:text-slate-300">
                              {project.researchDiscovery}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === "architecture" && (
                  <motion.div
                    key="architecture"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6 text-[13px] leading-relaxed"
                  >
                    {/* Visual 3-Layer System Flow Blueprint */}
                    <ProjectArchitectureDiagram mockupType={project.mockupType} />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-2">
                        <h3 className="font-display font-semibold text-sm text-[#0B1120] dark:text-white">
                          Design &amp; Product Approach
                        </h3>
                        <p className="text-[#475569] dark:text-slate-300">
                          {project.designApproach}
                        </p>
                      </div>

                      {(project.architecture || project.technicalImplementation) && (
                        <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-2">
                          <h3 className="font-display font-semibold text-sm text-[#0B1120] dark:text-white">
                            System Architecture &amp; Technical Implementation
                          </h3>
                          <p className="text-[#475569] dark:text-slate-300">
                            {[project.architecture, project.technicalImplementation]
                              .filter(Boolean)
                              .join(" ")}
                          </p>
                        </div>
                      )}
                    </div>

                    {project.designDecisions && project.designDecisions.length > 0 && (
                      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-2">
                        <h4 className="font-display font-semibold text-sm text-[#0B1120] dark:text-white">
                          Design Decisions
                        </h4>
                        <ul className="list-disc pl-4 space-y-1 text-xs text-[#475569] dark:text-slate-300">
                          {project.designDecisions.map((dec) => (
                            <li key={dec}>{dec}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Structured UX Case Study Details if UX/UI Prototype */}
                    {project.uxDetails && (
                      <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-4">
                        <h4 className="font-display font-semibold text-sm text-[#1D4ED8] dark:text-blue-400">
                          UX Research, Flow &amp; Responsive Decisions
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          <div className="space-y-1">
                            <div className="font-semibold text-[#0B1120] dark:text-white">
                              Design Challenge
                            </div>
                            <p className="text-[#475569] dark:text-slate-300">
                              {project.uxDetails.designChallenge}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <div className="font-semibold text-[#0B1120] dark:text-white">
                              User Journey &amp; Flow
                            </div>
                            <p className="text-[#475569] dark:text-slate-300">
                              {project.uxDetails.userJourney}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <div className="font-semibold text-[#0B1120] dark:text-white">
                              Design Objectives
                            </div>
                            <ul className="list-disc pl-4 space-y-1 text-[#475569] dark:text-slate-300">
                              {project.uxDetails.designObjectives.map((obj) => (
                                <li key={obj}>{obj}</li>
                              ))}
                            </ul>
                          </div>
                          <div className="space-y-1">
                            <div className="font-semibold text-[#0B1120] dark:text-white">
                              Wireframes &amp; Desktop/Mobile Strategy
                            </div>
                            <p className="text-[#475569] dark:text-slate-300">
                              {project.uxDetails.wireframesNote}{" "}
                              {project.uxDetails.desktopMobileNote}
                            </p>
                          </div>
                        </div>
                        {project.uxDetails.designDecisions.length > 0 && (
                          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs space-y-1">
                            <div className="font-semibold text-[#0B1120] dark:text-white">
                              Key Design Decisions
                            </div>
                            <ul className="list-disc pl-4 space-y-1 text-[#475569] dark:text-slate-300">
                              {project.uxDetails.designDecisions.map((dec) => (
                                <li key={dec}>{dec}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-2.5">
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Implemented / Verified</span>
                        </div>
                        <ul className="space-y-2 text-xs text-[#475569] dark:text-slate-300 list-disc pl-4">
                          {(project.keyFeatures?.implemented || []).map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-2.5">
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-blue-400">
                          <Clock className="w-4 h-4" />
                          <span>In Active Development</span>
                        </div>
                        <ul className="space-y-2 text-xs text-[#475569] dark:text-slate-300 list-disc pl-4">
                          {(project.keyFeatures?.developing || []).map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-2.5">
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                          <Sparkles className="w-4 h-4" />
                          <span>Planned Roadmap</span>
                        </div>
                        <ul className="space-y-2 text-xs text-[#475569] dark:text-slate-300 list-disc pl-4">
                          {(project.keyFeatures?.planned || []).map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "decisions" && (
                  <motion.div
                    key="decisions"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6 text-[13px] leading-relaxed"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-2">
                        <h3 className="font-display font-semibold text-sm text-[#0B1120] dark:text-white">
                          Challenges Encountered
                        </h3>
                        <ul className="space-y-2 text-[#475569] dark:text-slate-300 list-disc pl-4">
                          {(project.challenges || []).map((c) => (
                            <li key={c}>{c}</li>
                          ))}
                        </ul>
                      </div>

                      {project.solutions && project.solutions.length > 0 ? (
                        <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-2">
                          <h3 className="font-display font-semibold text-sm text-emerald-700 dark:text-emerald-400">
                            Engineering &amp; Product Solutions
                          </h3>
                          <ul className="space-y-2 text-[#475569] dark:text-slate-300 list-disc pl-4">
                            {project.solutions.map((s) => (
                              <li key={s}>{s}</li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-2">
                          <h3 className="font-display font-semibold text-sm text-[#0B1120] dark:text-white">
                            Key Decisions &amp; Trade-offs
                          </h3>
                          <ul className="space-y-2 text-[#475569] dark:text-slate-300 list-disc pl-4">
                            {(project.tradeoffs || []).map((t) => (
                              <li key={t}>{t}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {project.solutions && project.solutions.length > 0 && (
                        <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-2">
                          <h3 className="font-display font-semibold text-sm text-[#0B1120] dark:text-white">
                            Key Decisions &amp; Trade-offs
                          </h3>
                          <ul className="space-y-2 text-[#475569] dark:text-slate-300 list-disc pl-4">
                            {(project.tradeoffs || []).map((t) => (
                              <li key={t}>{t}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {project.outcomes && project.outcomes.length > 0 && (
                        <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-2">
                          <h3 className="font-display font-semibold text-sm text-[#1D4ED8] dark:text-blue-400">
                            Verified Outcomes
                          </h3>
                          <ul className="space-y-2 text-[#475569] dark:text-slate-300 list-disc pl-4">
                            {project.outcomes.map((o) => (
                              <li key={o}>{o}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-2">
                        <h3 className="font-display font-semibold text-sm text-[#0B1120] dark:text-white">
                          What I Learned
                        </h3>
                        <ul className="space-y-2 text-[#475569] dark:text-slate-300 list-disc pl-4">
                          {(project.lessonsLearned || []).map((l) => (
                            <li key={l}>{l}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-2">
                        <h3 className="font-display font-semibold text-sm text-[#0B1120] dark:text-white">
                          Future Improvements
                        </h3>
                        <ul className="space-y-2 text-[#475569] dark:text-slate-300 list-disc pl-4">
                          {(project.futureImprovements || []).map((f) => (
                            <li key={f}>{f}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {project.additionalResources && project.additionalResources.length > 0 && (
                      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                        <h3 className="font-display font-semibold text-sm text-[#0B1120] dark:text-white">
                          Additional Resources
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {project.additionalResources.map((res) => {
                            const href = sanitizeSafeHref(res.url);
                            if (!href) return null;
                            return (
                              <a
                                key={res.url}
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] hover:border-[#1D4ED8]"
                              >
                                <span>{res.label}</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Verification Checklist Notice */}
              {project.missingVerificationItems &&
                project.missingVerificationItems.length > 0 && (
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] text-xs space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 font-semibold text-[#475569] dark:text-slate-300">
                      <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      <span>Portfolio Verification Status</span>
                    </div>
                    <ul className="list-disc pl-5 text-[#475569] dark:text-slate-400 space-y-0.5">
                      {project.missingVerificationItems.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

              {/* Footer Links Row */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                <span className="text-xs text-[#475569] dark:text-slate-400">
                  {project.gallery && project.gallery.length > 0
                    ? "Verified product screenshots attached."
                    : "Visual preview above is an architectural mockup until live screenshots are uploaded."}
                </span>

                <div className="flex flex-wrap items-center gap-2.5">
                  {buildValidatedLinks(project).map((link) => (
                    <a
                      key={`${link.kind}-${link.url}`}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                        link.kind === "live"
                          ? "text-white bg-[#1D4ED8] hover:bg-[#1E40AF]"
                          : "text-[#0B1120] dark:text-slate-100 border border-slate-300 dark:border-slate-700 hover:border-[#1D4ED8]"
                      }`}
                    >
                      {link.kind === "prototype" ? (
                        <Figma className="w-3.5 h-3.5" />
                      ) : link.kind === "video" ? (
                        <Video className="w-3.5 h-3.5" />
                      ) : link.kind === "repo" ? (
                        <Code2 className="w-3.5 h-3.5" />
                      ) : (
                        <ExternalLink className="w-3.5 h-3.5" />
                      )}
                      <span>{link.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ))}
                  {isAdmin && onEditInAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onEditInAdmin();
                      }}
                      className="px-4 py-2 text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 border border-blue-200 dark:border-blue-900 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors cursor-pointer"
                    >
                      Edit in Admin
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
