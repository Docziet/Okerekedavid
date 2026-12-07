import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  Cpu,
  ExternalLink,
  FileText,
  GraduationCap,
  X,
} from "lucide-react";
import type { PortfolioInsight, ResearchItem } from "../types/portfolio";
import { getGoogleDrivePreviewUrl, sanitizeSafeHref } from "../lib/urlSafety";
import researchSystemsMesh from "../assets/images/research_systems_mesh_1796389901966.jpg";
import type { AdminEditTarget } from "./admin/adminTypes";
import { CardAdminActions, SectionAdminBar } from "./InlineAdminBar";
import CreativeBackground from "./CreativeBackground";
import { ResearchAgentDiagram } from "./InteractiveDiagrams";

interface ResearchSectionProps {
  researchItems: ResearchItem[];
  insights: PortfolioInsight[];
  selectedResearch: ResearchItem | null;
  onSelectResearch: (item: ResearchItem | null) => void;
  showResearch?: boolean;
  showInsights?: boolean;
  isAdmin?: boolean;
  onOpenAdmin?: (target: AdminEditTarget) => void;
  onDeleteResearch?: (id: string) => Promise<void>;
  onDeleteInsight?: (id: string) => Promise<void>;
}

export default function ResearchSection({
  researchItems,
  insights,
  selectedResearch,
  onSelectResearch,
  showResearch = true,
  showInsights = true,
  isAdmin = false,
  onOpenAdmin,
  onDeleteResearch,
  onDeleteInsight,
}: ResearchSectionProps) {
  const [showDrivePreview, setShowDrivePreview] = useState(false);
  const [meshFailed, setMeshFailed] = useState(false);

  useEffect(() => {
    setShowDrivePreview(false);
  }, [selectedResearch?.id]);

  useEffect(() => {
    if (!selectedResearch) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onSelectResearch(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedResearch, onSelectResearch]);

  const safeDriveHref = sanitizeSafeHref(selectedResearch?.driveUrl);
  const safeDrivePreview = getGoogleDrivePreviewUrl(selectedResearch?.driveUrl);

  return (
    <section
      id="research"
      className="relative py-24 lg:py-28 border-b border-slate-200 dark:border-slate-800 bg-[#FAFBFD] dark:bg-[#090F1E] overflow-hidden"
    >
      <CreativeBackground variant="paper-monograph" />

      <div className="relative max-w-[1240px] mx-auto px-6">
        {/* Research Monograph + Interactive Agentic Topology Spread */}
        {showResearch && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start mb-14">
              {/* Left Column: Academic Pedigree + Systems Artwork Plate */}
              <div className="lg:col-span-6 space-y-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="font-mono-nums text-xs font-semibold tracking-wider text-[#1D4ED8] dark:text-blue-400 uppercase">
                      04. Academic Research &amp; Architecture Lab
                    </p>
                    {isAdmin && onOpenAdmin && (
                      <SectionAdminBar
                        label="Admin: Research"
                        onEdit={() => onOpenAdmin({ tab: "research", subTab: "research" })}
                        onAdd={() =>
                          onOpenAdmin({ tab: "research", subTab: "research", itemId: "__new__" })
                        }
                        addLabel="Add Research"
                      />
                    )}
                  </div>
                  <h2
                    className="font-display text-xl md:text-[1.65rem] font-bold tracking-tight text-[#0B1120] dark:text-white leading-[1.2]"
                    style={{ textWrap: "balance" }}
                  >
                    Applied research bridging software systems, public health, and agentic AI.
                  </h2>
                  <p className="text-xs md:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                    Honest documentation of completed undergraduate engineering research, ongoing M.Tech
                    thesis work at FUTA, and manuscripts awaiting publication—separated cleanly from
                    draft research notes.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-mono-nums text-[#475569] dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5 text-[#0B1120] dark:text-slate-200 font-semibold">
                      <Cpu className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400" />
                      FUTA M.Tech IT &amp; B.Tech CS
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{researchItems.length} Documented Studies</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {researchItems.some((r) => Boolean(sanitizeSafeHref(r.driveUrl)))
                        ? "Google Drive Evidence Linked"
                        : "Abstracts & Findings Verified"}
                    </span>
                  </div>
                </div>

                {/* Tactile Systems Topology Artwork Strip */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-2.5 shadow-xs">
                  <div className="rounded-xl overflow-hidden border border-slate-200/80 dark:border-slate-800 aspect-[21/9] bg-[#050914] relative">
                    {!meshFailed ? (
                      <img
                        src={researchSystemsMesh}
                        alt="Multi-agent AI research network architecture visualization"
                        onError={() => setMeshFailed(true)}
                        className="w-full h-full object-cover object-center"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-4 text-center text-xs font-mono-nums text-slate-400">
                        Multi-Agent AI &amp; Predictive Systems Research Topology
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050914]/80 via-transparent to-transparent" />
                    <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between text-[10px] font-mono-nums text-slate-200">
                      <span>SPADE · FIPA-ACL · Predictive Systems Lab</span>
                      <span>FUTA · Postgrad &amp; B.Tech</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Interactive SVG Architecture Diagram */}
              <div className="lg:col-span-6">
                <ResearchAgentDiagram />
              </div>
            </div>

            {/* Numbered Academic Monograph Ledger */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
              {researchItems.map((item, idx) => {
                const cardDriveHref = sanitizeSafeHref(item.driveUrl);
                const docCode = `R-0${idx + 1}`;
                return (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.15) }}
                    onClick={() => onSelectResearch(item)}
                    className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-6 flex flex-col justify-between gap-5 cursor-pointer hover:border-[#1D4ED8]/60 dark:hover:border-blue-500/60 hover:-translate-y-0.5 transition-all duration-200 shadow-xs"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800/80 text-[11px] font-mono-nums text-[#475569] dark:text-slate-400">
                        <span className="inline-flex items-center gap-2">
                          <span className="font-bold text-[#1D4ED8] dark:text-blue-400">
                            {docCode}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {item.completionDate}
                            {item.courseCode ? ` · ${item.courseCode}` : ""}
                          </span>
                        </span>
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`font-semibold ${
                              item.status === "Research Completed"
                                ? "text-emerald-700 dark:text-emerald-400"
                                : item.status === "In Progress"
                                  ? "text-[#1D4ED8] dark:text-blue-400"
                                  : "text-amber-700 dark:text-amber-400"
                            }`}
                          >
                            {item.status}
                          </span>
                          {isAdmin && (
                            <CardAdminActions
                              itemName={item.title}
                              onEdit={() =>
                                onOpenAdmin?.({ tab: "research", subTab: "research", itemId: item.id })
                              }
                              onDelete={
                                onDeleteResearch ? () => onDeleteResearch(item.id) : undefined
                              }
                            />
                          )}
                        </div>
                      </div>

                      <div className="text-xs font-medium text-[#475569] dark:text-slate-400 space-y-0.5">
                        <div>{item.academicInstitution}</div>
                        {(item.classification || item.department || item.qualification) && (
                          <div className="text-[11px] text-[#1D4ED8] dark:text-blue-400">
                            {[item.classification, item.department || item.qualification]
                              .filter(Boolean)
                              .join(" · ")}
                          </div>
                        )}
                      </div>

                      <h3 className="font-display text-lg font-bold text-[#0B1120] dark:text-white group-hover:text-[#1D4ED8] dark:group-hover:text-blue-400 transition-colors leading-snug">
                        {item.title}
                      </h3>

                      <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                        {item.plainSummary}
                      </p>

                      {(item.authors || item.supervisor || item.lecturer || item.verificationTier) && (
                        <div className="text-[11px] text-[#475569] dark:text-slate-400 space-y-0.5 pt-1">
                          {item.authors && (
                            <div>
                              <span className="font-semibold text-[#0B1120] dark:text-slate-200">
                                Authors:
                              </span>{" "}
                              {item.authors}
                            </div>
                          )}
                          {item.supervisor && (
                            <div>
                              <span className="font-semibold text-[#0B1120] dark:text-slate-200">
                                Supervisor:
                              </span>{" "}
                              {item.supervisor}
                            </div>
                          )}
                          {item.lecturer && (
                            <div>
                              <span className="font-semibold text-[#0B1120] dark:text-slate-200">
                                Lecturer:
                              </span>{" "}
                              {item.lecturer}
                            </div>
                          )}
                          {item.verificationTier && (
                            <div className="font-mono-nums text-[10px] text-[#475569] dark:text-slate-400">
                              Verification: {item.verificationTier}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
                      <span className="text-[11px] font-mono-nums text-[#475569] dark:text-slate-400 truncate">
                        {(item.tools || []).slice(0, 2).join(" · ")}
                      </span>
                      <div className="flex items-center gap-3 shrink-0">
                        {cardDriveHref && (
                          <a
                            href={cardDriveHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
                          >
                            <span>Drive</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectResearch(item);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Read Details</span>
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </>
        )}

        {/* Broadsheet Horizontal Editorial Rows for Essays & Portfolio Notes */}
        {showInsights && insights.length > 0 && (
          <div className={showResearch ? "pt-12 border-t border-slate-200 dark:border-slate-800" : ""}>
            <div className="flex flex-wrap items-baseline justify-between gap-3 mb-8">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="font-display text-base font-bold text-[#0B1120] dark:text-white">
                  Engineering Essays &amp; Portfolio Notes
                </h3>
                {isAdmin && onOpenAdmin && (
                  <SectionAdminBar
                    label="Atelier: Notes"
                    onEdit={() => onOpenAdmin({ tab: "research", subTab: "insights" })}
                    onAdd={() =>
                      onOpenAdmin({ tab: "research", subTab: "insights", itemId: "__new__" })
                    }
                    addLabel="Add Note"
                  />
                )}
              </div>
              <span className="text-xs font-mono-nums text-[#475569] dark:text-slate-400">
                Owner-reviewed writing &amp; research reflections
              </span>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-[#0B1222]/60 rounded-2xl px-6">
              {insights.map((ins, i) => (
                <article
                  key={ins.id}
                  className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
                >
                  <div className="md:col-span-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono-nums">
                      <span className="font-semibold text-[#1D4ED8] dark:text-blue-400">
                        0{i + 1} · {ins.kind}
                      </span>
                      {isAdmin && (
                        <CardAdminActions
                          itemName={ins.title}
                          onEdit={() =>
                            onOpenAdmin?.({ tab: "research", subTab: "insights", itemId: ins.id })
                          }
                          onDelete={
                            onDeleteInsight ? () => onDeleteInsight(ins.id) : undefined
                          }
                        />
                      )}
                    </div>
                    <h4 className="font-display text-base font-bold text-[#0B1120] dark:text-white leading-snug">
                      {ins.title}
                    </h4>
                    <div className="text-[11px] font-mono-nums text-[#475569] dark:text-slate-400">
                      {(ins.tags || []).join(" · ")}
                    </div>
                  </div>

                  <div className="md:col-span-8 space-y-2">
                    <p className="text-xs font-semibold text-[#0B1120] dark:text-slate-200">
                      {ins.summary}
                    </p>
                    <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                      {ins.body}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Individual Research Detail Modal */}
      <AnimatePresence>
        {selectedResearch && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onSelectResearch(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="research-modal-title"
          >
            <motion.div
              className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F4F6FB] dark:bg-[#070D19] text-[#0B1120] dark:text-slate-100 shadow-2xl"
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 z-10 flex items-start justify-between gap-4 p-6 border-b border-slate-200 dark:border-slate-800 bg-[#F4F6FB]/95 dark:bg-[#070D19]/95 backdrop-blur-md">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono-nums text-[#475569] dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <GraduationCap className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400" />
                      {selectedResearch.academicInstitution}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedResearch.completionDate}</span>
                    {selectedResearch.courseCode && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{selectedResearch.courseCode}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#1D4ED8] dark:text-blue-400">
                      {selectedResearch.status}
                    </span>
                    {selectedResearch.verificationTier && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{selectedResearch.verificationTier}</span>
                      </>
                    )}
                  </div>
                  <h2
                    id="research-modal-title"
                    className="font-display text-base md:text-lg font-bold text-[#0B1120] dark:text-white leading-snug"
                  >
                    {selectedResearch.title}
                  </h2>
                  <p className="text-xs text-[#475569] dark:text-slate-400">
                    {[
                      selectedResearch.category,
                      selectedResearch.classification,
                      selectedResearch.department,
                      selectedResearch.qualification,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectResearch(null)}
                  aria-label="Close research details"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1629] text-[#0B1120] dark:text-slate-200 cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6 text-sm leading-relaxed">
                {(selectedResearch.authors ||
                  selectedResearch.supervisor ||
                  selectedResearch.lecturer ||
                  selectedResearch.myContribution) && (
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {selectedResearch.authors && (
                      <div>
                        <span className="block font-mono-nums text-[#475569] dark:text-slate-400 mb-0.5">
                          Author(s)
                        </span>
                        <span className="font-semibold text-[#0B1120] dark:text-white">
                          {selectedResearch.authors}
                        </span>
                      </div>
                    )}
                    {selectedResearch.supervisor && (
                      <div>
                        <span className="block font-mono-nums text-[#475569] dark:text-slate-400 mb-0.5">
                          Supervisor
                        </span>
                        <span className="font-semibold text-[#0B1120] dark:text-white">
                          {selectedResearch.supervisor}
                        </span>
                      </div>
                    )}
                    {selectedResearch.lecturer && (
                      <div>
                        <span className="block font-mono-nums text-[#475569] dark:text-slate-400 mb-0.5">
                          Course Lecturer
                        </span>
                        <span className="font-semibold text-[#0B1120] dark:text-white">
                          {selectedResearch.lecturer}
                        </span>
                      </div>
                    )}
                    {selectedResearch.myContribution && (
                      <div className="md:col-span-2">
                        <span className="block font-mono-nums text-[#475569] dark:text-slate-400 mb-0.5">
                          Confirmed Individual Contribution
                        </span>
                        <span className="text-[#0B1120] dark:text-slate-200">
                          {selectedResearch.myContribution}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-1.5">
                  <div className="font-mono-nums text-xs font-semibold text-[#1D4ED8] dark:text-blue-400">
                    Plain-Language Summary
                  </div>
                  <p className="text-[#475569] dark:text-slate-300">
                    {selectedResearch.plainSummary}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display font-semibold text-base text-[#0B1120] dark:text-white">
                    Academic Abstract
                  </h3>
                  <p className="text-[#475569] dark:text-slate-300">
                    {selectedResearch.abstract}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <h3 className="font-display font-semibold text-base text-[#0B1120] dark:text-white">
                      Research Problem
                    </h3>
                    <p className="text-[#475569] dark:text-slate-300">
                      {selectedResearch.researchProblem}
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display font-semibold text-base text-[#0B1120] dark:text-white">
                      Methodology &amp; Approach
                    </h3>
                    <p className="text-[#475569] dark:text-slate-300">
                      {selectedResearch.methodology}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <h3 className="font-display font-semibold text-base text-[#0B1120] dark:text-white">
                      Core Objectives
                    </h3>
                    <ul className="list-disc pl-5 space-y-1 text-[#475569] dark:text-slate-300">
                      {(selectedResearch.objectives || []).map((obj) => (
                        <li key={obj}>{obj}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display font-semibold text-base text-[#0B1120] dark:text-white">
                      Key Findings &amp; Status
                    </h3>
                    <ul className="list-disc pl-5 space-y-1 text-[#475569] dark:text-slate-300">
                      {(selectedResearch.keyFindings || []).map((kf) => (
                        <li key={kf}>{kf}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="block font-mono-nums text-[#475569] dark:text-slate-400 mb-1">
                      Tools &amp; Technical Methods
                    </span>
                    <span className="font-medium text-[#0B1120] dark:text-white">
                      {(selectedResearch.tools || []).join(" · ")}
                    </span>
                  </div>
                  <div>
                    <span className="block font-mono-nums text-[#475569] dark:text-slate-400 mb-1">
                      Contribution &amp; Impact
                    </span>
                    <span className="text-[#475569] dark:text-slate-300">
                      {selectedResearch.contribution}
                    </span>
                  </div>
                </div>

                {/* Embedded Google Drive Document Preview */}
                {showDrivePreview && safeDrivePreview && (
                  <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white">
                    <iframe
                      src={safeDrivePreview}
                      title={`${selectedResearch.title} document preview`}
                      className="w-full h-[460px]"
                      sandbox="allow-scripts allow-same-origin allow-popups"
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                  {safeDriveHref ? (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <a
                        href={safeDriveHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>View Document on Google Drive</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                      {safeDrivePreview && (
                        <button
                          type="button"
                          onClick={() => setShowDrivePreview((prev) => !prev)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg hover:border-[#1D4ED8] cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>
                            {showDrivePreview ? "Hide Embedded Preview" : "Preview Document Inline"}
                          </span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-[#475569] dark:text-slate-400">
                      {selectedResearch.missingFlag ||
                        "Google Drive document link pending attachment."}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectResearch(null)}
                    className="px-4 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
