import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DISCREPANCIES_AUDIT, RECOMMENDED_ROADMAP } from "../data/portfolioData";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { DiscrepancyItem, RecommendedProject } from "../types/portfolio";
import type { AdminEditTarget } from "./admin/adminTypes";
import { CardAdminActions, SectionAdminBar } from "./InlineAdminBar";

type StrategyTab = "roadmap" | "verification" | "maintenance";

interface StrategyRoadmapSectionProps {
  roadmap?: RecommendedProject[];
  discrepancies?: DiscrepancyItem[];
  isAdmin?: boolean;
  onOpenAdmin?: (target: AdminEditTarget) => void;
  onDeleteRoadmap?: (id: string) => Promise<void>;
  onDeleteDiscrepancy?: (id: string) => Promise<void>;
}

export default function StrategyRoadmapSection({
  roadmap = RECOMMENDED_ROADMAP,
  discrepancies = DISCREPANCIES_AUDIT,
  isAdmin = false,
  onOpenAdmin,
  onDeleteRoadmap,
  onDeleteDiscrepancy,
}: StrategyRoadmapSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<StrategyTab>("roadmap");

  return (
    <section
      id="strategy"
      className="py-16 border-b border-slate-200 dark:border-slate-800 bg-[#EAEFF7] dark:bg-[#060A14]"
    >
      <div className="max-w-[1240px] mx-auto px-6">
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-6 md:p-8 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-3">
                <p className="font-mono-nums text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 uppercase tracking-wider">
                  07. Career Strategy, Document Verification &amp; Build Roadmap
                </p>
                {isAdmin && onOpenAdmin && (
                  <SectionAdminBar
                    label="Atelier: Strategy"
                    onEdit={() => onOpenAdmin({ tab: "overview", subTab: "roadmap" })}
                    onAdd={() => onOpenAdmin({ tab: "overview", subTab: "audit" })}
                    addLabel="Facts Audit"
                  />
                )}
              </div>
              <h2 className="font-display text-lg font-bold text-[#0B1120] dark:text-white">
                Transparent audit of source documents &amp; next competitive milestones.
              </h2>
              <p className="text-sm text-[#475569] dark:text-slate-300">
                Inspect recommended high-leverage projects for Frontend &amp; AI roles, cross-CV
                discrepancies flagged for confirmation, and instructions for updating this site.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-[#0B1120] dark:text-white hover:border-[#1D4ED8] dark:hover:border-blue-400 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-center"
            >
              <span>{expanded ? "Hide Strategy Notes" : "Inspect Roadmap & Audit"}</span>
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-6"
              >
                <div
                  role="tablist"
                  aria-label="Strategy and verification audit tabs"
                  className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 w-fit"
                >
                  {(
                    [
                      { id: "roadmap", label: "Recommended Next Builds" },
                      { id: "verification", label: `CV Facts Audit (${discrepancies.length} Items)` },
                      { id: "maintenance", label: "Update & Deploy Guide" },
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
                        className={`relative px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? "text-[#0B1120] dark:text-white"
                            : "text-[#475569] dark:text-slate-400 hover:text-[#0B1120] dark:hover:text-white"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="strategy-tab-bg"
                            transition={{ type: "spring", stiffness: 360, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-white dark:bg-[#19243E] shadow-xs"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {activeTab === "roadmap" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {roadmap.map((rec) => (
                      <div
                        key={rec.id || rec.title}
                        className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6FB]/70 dark:bg-[#070D19] space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono-nums">
                          <span className="font-semibold text-[#1D4ED8] dark:text-blue-400">
                            {rec.careerTarget}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-[#475569] dark:text-slate-400">{rec.priority}</span>
                            {isAdmin && rec.id && (
                              <CardAdminActions
                                itemName={rec.title}
                                onEdit={() =>
                                  onOpenAdmin?.({ tab: "overview", subTab: "roadmap", itemId: rec.id })
                                }
                                onDelete={
                                  onDeleteRoadmap ? () => onDeleteRoadmap(rec.id!) : undefined
                                }
                              />
                            )}
                          </div>
                        </div>
                        <h3 className="font-display text-sm font-bold text-[#0B1120] dark:text-white">
                          {rec.title}
                        </h3>
                        <p className="text-xs text-[#475569] dark:text-slate-300 leading-relaxed">
                          {rec.whyItMatters}
                        </p>
                        <p className="font-mono-nums text-[11px] text-[#475569] dark:text-slate-400 pt-1">
                          {rec.skillsDemonstrated.join(" · ")}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === "verification" && (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6FB]/60 dark:bg-[#070D19]">
                    {discrepancies.map((item) => (
                      <div key={item.id || item.topic} className="p-4 grid grid-cols-1 md:grid-cols-12 gap-3 text-xs items-start">
                        <div className="md:col-span-3 font-bold text-[#0B1120] dark:text-white">
                          {item.topic}
                        </div>
                        <div className="md:col-span-4 text-[#475569] dark:text-slate-400">
                          <strong className="text-[#0B1120] dark:text-slate-200">Sources:</strong>{" "}
                          {item.sourcesFound}
                        </div>
                        <div className="md:col-span-5 text-[#475569] dark:text-slate-300 flex flex-col gap-2">
                          <div>
                            <strong className="text-[#1D4ED8] dark:text-blue-400">Action:</strong>{" "}
                            {item.actionNeeded}
                          </div>
                          {isAdmin && item.id && (
                            <div>
                              <CardAdminActions
                                itemName={item.topic}
                                onEdit={() =>
                                  onOpenAdmin?.({ tab: "overview", subTab: "audit", itemId: item.id })
                                }
                                onDelete={
                                  onDeleteDiscrepancy ? () => onDeleteDiscrepancy(item.id!) : undefined
                                }
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === "maintenance" && (
                  <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6FB]/70 dark:bg-[#070D19] space-y-3 text-xs text-[#475569] dark:text-slate-300 leading-relaxed">
                    <p>
                      <strong className="text-[#0B1120] dark:text-white">Single Data File &amp; CMS:</strong>{" "}
                      All portfolio sections, case studies, skills, certifications, and both Visual &amp;
                      ATS CV outputs read from{" "}
                      <code className="font-mono-nums px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                        src/data/portfolioData.ts
                      </code>{" "}
                      combined with live Firestore updates via David&apos;s Workspace.
                    </p>
                    <p>
                      <strong className="text-[#0B1120] dark:text-white">Adding Real Screenshots:</strong>{" "}
                      Upload verified product screenshots inside the Media Manager or place assets under{" "}
                      <code className="font-mono-nums px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                        public/assets/
                      </code>{" "}
                      so they render inside the framed device previews.
                    </p>
                    <p>
                      <strong className="text-[#0B1120] dark:text-white">Building &amp; Deploying:</strong>{" "}
                      Run{" "}
                      <code className="font-mono-nums px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                        npm run build
                      </code>{" "}
                      to output production assets into{" "}
                      <code className="font-mono-nums px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                        dist/
                      </code>
                      .
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
