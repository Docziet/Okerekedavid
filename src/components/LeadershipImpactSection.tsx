import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  ExternalLink,
  Image as ImageIcon,
  MapPin,
  Presentation,
  Sparkles,
  Users,
  Video,
  X,
} from "lucide-react";
import { LEADERSHIP_IMPACT_ITEMS } from "../data/portfolioData";
import type { LeadershipCategory, LeadershipImpactItem } from "../types/portfolio";
import { sanitizeSafeHref, sanitizeSafeImageSrc } from "../lib/urlSafety";
import {
  LEADERSHIP_CATEGORIES,
  classifyVideoUrl,
  filterLeadershipEntries,
} from "../utils/portfolioHelpers";
import type { AdminEditTarget } from "./admin/adminTypes";
import { CardAdminActions, SectionAdminBar } from "./InlineAdminBar";
import CreativeBackground from "./CreativeBackground";
import AnimatedCounter from "./AnimatedCounter";
import { TiltStage } from "./motion/MotionPrimitives";

interface LeadershipImpactSectionProps {
  items?: LeadershipImpactItem[];
  isAdmin?: boolean;
  onOpenAdmin?: (target: AdminEditTarget) => void;
  onDeleteItem?: (id: string) => Promise<void>;
}

export default function LeadershipImpactSection({
  items = LEADERSHIP_IMPACT_ITEMS,
  isAdmin = false,
  onOpenAdmin,
  onDeleteItem,
}: LeadershipImpactSectionProps) {
  const [category, setCategory] = useState<"All" | LeadershipCategory>("All");
  const [selectedItem, setSelectedItem] = useState<LeadershipImpactItem | null>(null);
  const [activeMediaIdx, setActiveMediaIdx] = useState(0);

  const filtered = useMemo(
    () => filterLeadershipEntries(items, category),
    [items, category]
  );

  const spotlightItem = useMemo(() => {
    if (filtered.length === 0) return null;
    return filtered.find((entry) => entry.featured) || filtered[0];
  }, [filtered]);

  const remainingItems = useMemo(() => {
    if (!spotlightItem) return filtered;
    return filtered.filter((entry) => entry.id !== spotlightItem.id);
  }, [filtered, spotlightItem]);

  useEffect(() => {
    setActiveMediaIdx(0);
  }, [selectedItem?.id]);

  useEffect(() => {
    if (!selectedItem) return;
    const validImgs = (selectedItem.media || []).filter((m) =>
      Boolean(sanitizeSafeImageSrc(m.url))
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedItem(null);
      if (validImgs.length > 1) {
        if (e.key === "ArrowRight") {
          setActiveMediaIdx((prev) => (prev + 1) % validImgs.length);
        }
        if (e.key === "ArrowLeft") {
          setActiveMediaIdx((prev) => (prev - 1 + validImgs.length) % validImgs.length);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedItem]);

  const roleHighlightClass = (roleType: LeadershipImpactItem["roleType"]) => {
    switch (roleType) {
      case "Instructor":
      case "Facilitator":
        return "text-sky-300";
      case "Coordinator":
      case "Organiser":
      case "Team Lead":
        return "text-emerald-300";
      case "Speaker":
        return "text-violet-300";
      default:
        return "text-amber-300";
    }
  };

  return (
    <section
      id="leadership"
      className="relative py-24 lg:py-28 border-b border-slate-800/90 bg-[#060B18] text-slate-100 overflow-hidden"
    >
      <CreativeBackground variant="cinema-aurora" />

      <div className="relative max-w-[1240px] mx-auto px-6">
        {/* Editorial Cinema Header Spread */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-10">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono-nums text-xs font-semibold tracking-wider text-sky-400 uppercase">
                03. Leadership, Community &amp; Impact Journal
              </p>
              {isAdmin && onOpenAdmin && (
                <SectionAdminBar
                  label="Atelier: Leadership"
                  onEdit={() => onOpenAdmin({ tab: "leadership" })}
                  onAdd={() => onOpenAdmin({ tab: "leadership", itemId: "__new__" })}
                  addLabel="Add Event"
                />
              )}
            </div>
            <h2
              className="font-display text-xl md:text-[1.65rem] font-bold tracking-tight text-white leading-[1.2]"
              style={{ textWrap: "balance" }}
            >
              Teaching software craft, stewarding student teams, and building community capacity.
            </h2>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed max-w-[66ch]">
              Verified contributions across technology education, 3MTT cohort instruction, World
              Bank-supported digital skills workshops, executive student stewardship, and technical
              media volunteering—each attributed accurately with exact role type.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-3 gap-3 p-4 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm">
            <div className="space-y-0.5">
              <div className="font-display font-mono-nums text-lg md:text-xl font-bold text-white">
                <AnimatedCounter value="800+" />
              </div>
              <div className="text-[11px] text-slate-300 leading-snug">
                Learners &amp; Devs Trained
              </div>
            </div>
            <div className="space-y-0.5 border-l border-white/10 pl-3">
              <div className="font-display font-mono-nums text-lg md:text-xl font-bold text-sky-300">
                <AnimatedCounter value="7+ yrs" />
              </div>
              <div className="text-[11px] text-slate-300 leading-snug">
                Community &amp; ICT Service
              </div>
            </div>
            <div className="space-y-0.5 border-l border-white/10 pl-3">
              <div className="font-display font-mono-nums text-lg md:text-xl font-bold text-emerald-300">
                <AnimatedCounter value={String(items.length)} />
              </div>
              <div className="text-[11px] text-slate-300 leading-snug">
                Verified Records
              </div>
            </div>
          </div>
        </div>

        {/* Morphing Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter leadership and community impact records"
          className="flex flex-wrap items-center gap-1.5 pb-7 mb-10 border-b border-white/10"
        >
          {LEADERSHIP_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={`relative px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? "text-white"
                    : "text-slate-300 hover:text-white bg-white/[0.03] border border-white/10 hover:border-blue-400/40"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="leadership-filter-bg"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-blue-600 border border-blue-400/60"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Featured Spotlight Entry (breaks uniform grid rhythm) */}
        {spotlightItem && (
          <div className="mb-10">
            {(() => {
              const validMedia = (spotlightItem.media || []).filter((m) =>
                Boolean(sanitizeSafeImageSrc(m.url))
              );
              const coverImg = validMedia[0]
                ? sanitizeSafeImageSrc(validMedia[0].url)
                : null;
              const hasVideo = Boolean(classifyVideoUrl(spotlightItem.videoUrl));
              const safePresentation = sanitizeSafeHref(spotlightItem.presentationUrl);
              const safeExternal = sanitizeSafeHref(spotlightItem.externalUrl);

              return (
                <TiltStage maxTilt={2.5} glowColor="rgba(56, 189, 248, 0.14)">
                  <article
                    onClick={() => setSelectedItem(spotlightItem)}
                    className="group rounded-2xl border border-white/15 bg-gradient-to-br from-[#0C172E]/95 via-[#091224]/95 to-[#0D1128]/95 hover:border-sky-400/60 transition-all duration-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 cursor-pointer shadow-xl"
                  >
                    {/* Left Visual Stage */}
                    <div className="lg:col-span-5 relative border-b lg:border-b-0 lg:border-r border-white/10 bg-[#050914] min-h-[240px] flex flex-col justify-between overflow-hidden">
                      {coverImg ? (
                        <>
                          <img
                            src={coverImg}
                            alt={validMedia[0].altText || spotlightItem.title}
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#060B18]/90 via-[#060B18]/35 to-transparent" />
                        </>
                      ) : (
                        <div className="absolute inset-0 bg-tech-grid opacity-55" />
                      )}

                      <div className="relative z-10 p-5 flex items-center justify-between gap-2 text-[11px] font-mono-nums">
                        <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Flagship Spotlight · {spotlightItem.category}</span>
                        </span>
                        <span className="text-slate-300 shrink-0">{spotlightItem.period}</span>
                      </div>

                      {!coverImg && (
                        <div className="relative z-10 px-5 py-4 space-y-3">
                          <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-2.5">
                            <div className="flex items-center justify-between text-[10.5px] font-mono-nums text-sky-300">
                              <span>PROGRAM RECORD</span>
                              <span className="text-emerald-300">{spotlightItem.roleType}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2.5 text-[11px]">
                              <div className="p-2.5 rounded-lg bg-[#091224] border border-white/10">
                                <div className="font-mono-nums text-sm font-bold text-white">100+</div>
                                <div className="text-[10.5px] text-slate-400">Devs &amp; 3MTT Fellows</div>
                              </div>
                              <div className="p-2.5 rounded-lg bg-[#091224] border border-white/10">
                                <div className="font-mono-nums text-sm font-bold text-sky-300">On-Site</div>
                                <div className="text-[10.5px] text-slate-400">Live Code Reviews</div>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] font-mono-nums text-slate-300">
                              <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10">HTML5 &amp; CSS3</span>
                              <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10">JavaScript</span>
                              <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10">UI/UX Workflows</span>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="relative z-10 p-5 space-y-2 mt-auto">
                        {!coverImg && (
                          <div className="inline-flex items-center gap-2 text-xs font-mono-nums text-sky-300">
                            <Users className="w-4 h-4" />
                            <span>Verified Instructional &amp; Field Record</span>
                          </div>
                        )}
                        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-nums text-slate-300">
                          {validMedia.length > 0 && (
                            <span>
                              {validMedia.length} field photo{validMedia.length > 1 ? "s" : ""}
                            </span>
                          )}
                          {hasVideo && (
                            <span className="inline-flex items-center gap-1 text-sky-300">
                              <Video className="w-3.5 h-3.5" />
                              <span>Video Clip</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right Editorial Copy */}
                    <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-between gap-5">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-nums">
                          <span className={`font-bold uppercase tracking-wider ${roleHighlightClass(spotlightItem.roleType)}`}>
                            Role: {spotlightItem.roleType}
                          </span>
                          {isAdmin && (
                            <CardAdminActions
                              itemName={spotlightItem.title}
                              onEdit={() =>
                                onOpenAdmin?.({ tab: "leadership", itemId: spotlightItem.id })
                              }
                              onDelete={
                                onDeleteItem ? () => onDeleteItem(spotlightItem.id) : undefined
                              }
                            />
                          )}
                        </div>

                        <div>
                          <h3 className="font-display text-lg md:text-xl font-bold text-white group-hover:text-sky-300 transition-colors leading-snug">
                            {spotlightItem.title}
                          </h3>
                          <p className="text-xs font-semibold text-blue-300 mt-1">
                            {spotlightItem.organization} ·{" "}
                            <span className="text-slate-400 font-normal">{spotlightItem.location}</span>
                          </p>
                        </div>

                        <p className="text-sm text-slate-200 leading-relaxed">
                          {spotlightItem.shortDescription}
                        </p>

                        <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 leading-relaxed">
                          <span className="font-semibold text-white">Contribution &amp; Impact: </span>
                          {spotlightItem.contribution}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <span className="font-mono-nums text-[11px] text-emerald-300 font-medium">
                          {spotlightItem.impactNote || spotlightItem.category}
                        </span>
                        <div className="flex items-center gap-3 shrink-0">
                          {(safePresentation || safeExternal) && (
                            <a
                              href={safePresentation || safeExternal || "#"}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
                              aria-label="Open external program reference"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedItem(spotlightItem);
                            }}
                            className="inline-flex items-center gap-1.5 font-semibold text-sky-400 hover:text-sky-300 cursor-pointer whitespace-nowrap"
                          >
                            <span>
                              {validMedia.length > 0 || hasVideo ? "Open Media & Details" : "Inspect Record"}
                            </span>
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </TiltStage>
              );
            })()}
          </div>
        )}

        {/* Asymmetric Editorial Journal Grid for Remaining Entries */}
        {remainingItems.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {remainingItems.map((item, idx) => {
              const validMedia = (item.media || []).filter((m) =>
                Boolean(sanitizeSafeImageSrc(m.url))
              );
              const coverImg = validMedia[0]
                ? sanitizeSafeImageSrc(validMedia[0].url)
                : null;
              const hasVideo = Boolean(classifyVideoUrl(item.videoUrl));
              const safePresentation = sanitizeSafeHref(item.presentationUrl);
              const safeExternal = sanitizeSafeHref(item.externalUrl);

              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.38, delay: Math.min(idx * 0.04, 0.16) }}
                  onClick={() => setSelectedItem(item)}
                  className="group rounded-2xl border border-white/10 bg-[#0B1426]/90 hover:border-blue-400/60 hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    {coverImg ? (
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#050914] border-b border-white/10">
                        <img
                          src={coverImg}
                          alt={validMedia[0].altText || item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#060B18]/85 via-transparent to-transparent" />
                        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-mono-nums text-slate-200">
                          <span>{validMedia.length} photo{validMedia.length > 1 ? "s" : ""}</span>
                          {hasVideo && (
                            <span className="inline-flex items-center gap-1 text-sky-300">
                              <Video className="w-3 h-3" />
                              <span>Video Clip</span>
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="px-5 py-3.5 border-b border-white/10 bg-gradient-to-r from-blue-950/60 via-[#0D182E] to-indigo-950/40 flex items-center justify-between gap-2 text-[11px] font-mono-nums">
                        <span className="inline-flex items-center gap-1.5 text-slate-300 min-w-0">
                          <Users className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                          <span>{item.category}</span>
                        </span>
                        {item.featured && (
                          <span className="inline-flex items-center gap-1 text-amber-300 font-semibold shrink-0">
                            <Sparkles className="w-3 h-3" />
                            <span>Featured</span>
                          </span>
                        )}
                      </div>
                    )}

                    <div className="p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-nums">
                        <span className={`font-bold uppercase tracking-wider ${roleHighlightClass(item.roleType)}`}>
                          Role: {item.roleType}
                        </span>
                        <div className="flex items-center gap-2 text-slate-400">
                          <span>{item.period}</span>
                          {isAdmin && (
                            <CardAdminActions
                              itemName={item.title}
                              onEdit={() =>
                                onOpenAdmin?.({ tab: "leadership", itemId: item.id })
                              }
                              onDelete={
                                onDeleteItem ? () => onDeleteItem(item.id) : undefined
                              }
                            />
                          )}
                        </div>
                      </div>

                      <div>
                        <h3 className="font-display text-[15px] font-bold text-white group-hover:text-sky-300 transition-colors leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-xs font-semibold text-blue-300 mt-1">
                          {item.organization}
                        </p>
                        <p className="inline-flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span>{item.location}</span>
                        </p>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">
                        {item.shortDescription}
                      </p>

                      <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-slate-300 leading-relaxed">
                        <span className="font-semibold text-white">Contribution &amp; Impact: </span>
                        {item.contribution}
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                    <span className="font-mono-nums text-[11px] text-emerald-300 font-medium flex-1 min-w-[160px] leading-snug">
                      {item.impactNote || item.category}
                    </span>

                    <div className="flex items-center gap-3 shrink-0">
                      {(safePresentation || safeExternal) && (
                        <a
                          href={safePresentation || safeExternal || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
                          aria-label="Open external program reference"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedItem(item);
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-sky-400 hover:text-sky-300 cursor-pointer whitespace-nowrap"
                      >
                        <span>
                          {validMedia.length > 0 || hasVideo ? "Photos & Details" : "Inspect Record"}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Leadership & Event Detail / Photo / Video Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-black/75 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedItem(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="leadership-modal-title"
          >
            <motion.div
              className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700 bg-[#0B1220] text-slate-100 shadow-2xl"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 z-10 flex items-start justify-between gap-4 p-6 border-b border-slate-800 bg-[#0B1220]/95 backdrop-blur-md">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono-nums text-slate-400">
                    <span className={`font-bold uppercase ${roleHighlightClass(selectedItem.roleType)}`}>
                      Role: {selectedItem.roleType}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedItem.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {selectedItem.period}
                    </span>
                  </div>
                  <h3
                    id="leadership-modal-title"
                    className="font-display text-base md:text-lg font-bold text-white"
                  >
                    {selectedItem.title}
                  </h3>
                  <p className="text-xs text-blue-300">
                    {selectedItem.organization} · {selectedItem.location}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  aria-label="Close leadership record"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-700 bg-[#111A2E] text-slate-200 hover:border-slate-500 cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6 text-sm leading-relaxed">
                {/* Multi-Photo Gallery with Arrow Controls */}
                {(() => {
                  const imgs = (selectedItem.media || []).filter((m) =>
                    Boolean(sanitizeSafeImageSrc(m.url))
                  );
                  if (imgs.length === 0) {
                    return (
                      <div className="p-4 rounded-xl border border-dashed border-slate-700 bg-[#070D19] flex items-center justify-between gap-3 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-2">
                          <ImageIcon className="w-4 h-4 text-sky-400 shrink-0" />
                          <span>
                            Event gallery photos will appear here once attached.
                          </span>
                        </span>
                        {isAdmin && onOpenAdmin && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedItem(null);
                              onOpenAdmin({ tab: "leadership", itemId: selectedItem.id });
                            }}
                            className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold shrink-0 cursor-pointer"
                          >
                            Upload Media
                          </button>
                        )}
                      </div>
                    );
                  }
                  const current = imgs[Math.min(activeMediaIdx, imgs.length - 1)];
                  const currentSrc = sanitizeSafeImageSrc(current.url) || "";
                  return (
                    <div className="space-y-3">
                      <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-[#050914]">
                        <img
                          src={currentSrc}
                          alt={current.altText || selectedItem.title}
                          referrerPolicy="no-referrer"
                          className="w-full max-h-[380px] object-contain mx-auto"
                        />
                        {imgs.length > 1 && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setActiveMediaIdx((prev) => (prev - 1 + imgs.length) % imgs.length)
                              }
                              aria-label="Previous photo"
                              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/65 border border-white/15 text-white inline-flex items-center justify-center hover:bg-black/85 cursor-pointer"
                            >
                              <ArrowLeft className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setActiveMediaIdx((prev) => (prev + 1) % imgs.length)
                              }
                              aria-label="Next photo"
                              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/65 border border-white/15 text-white inline-flex items-center justify-center hover:bg-black/85 cursor-pointer"
                            >
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {current.caption && (
                          <div className="px-4 py-2.5 border-t border-slate-800 text-xs text-slate-300">
                            {current.caption}
                          </div>
                        )}
                      </div>
                      {imgs.length > 1 && (
                        <div className="flex flex-wrap gap-2">
                          {imgs.map((m, i) => {
                            const thumbSrc = sanitizeSafeImageSrc(m.url) || "";
                            return (
                              <button
                                key={m.id || i}
                                type="button"
                                onClick={() => setActiveMediaIdx(i)}
                                className={`w-16 h-12 rounded-lg overflow-hidden border cursor-pointer ${
                                  i === activeMediaIdx
                                    ? "border-sky-400 ring-2 ring-sky-400/30"
                                    : "border-slate-700 opacity-70 hover:opacity-100"
                                }`}
                              >
                                <img
                                  src={thumbSrc}
                                  alt={m.altText || `Event photo ${i + 1}`}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Video Player if attached */}
                {(() => {
                  const vid = classifyVideoUrl(selectedItem.videoUrl);
                  if (!vid) return null;
                  if (vid.kind === "native") {
                    return (
                      <div className="rounded-xl overflow-hidden border border-slate-800 bg-black space-y-2">
                        <video
                          src={vid.src}
                          controls
                          playsInline
                          preload="metadata"
                          className="w-full max-h-[360px]"
                        />
                      </div>
                    );
                  }
                  if (vid.kind === "iframe") {
                    return (
                      <div className="rounded-xl overflow-hidden border border-slate-800 bg-black aspect-video">
                        <iframe
                          src={vid.src}
                          title={`${selectedItem.title} video`}
                          className="w-full h-full"
                          allow="autoplay; fullscreen; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    );
                  }
                  return null;
                })()}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-[13px]">
                  <div className="p-4 rounded-xl border border-slate-800 bg-[#070D19] space-y-1.5">
                    <div className="font-mono-nums text-xs font-semibold text-sky-400">
                      Overview
                    </div>
                    <p className="text-slate-300">{selectedItem.shortDescription}</p>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-800 bg-[#070D19] space-y-1.5">
                    <div className="font-mono-nums text-xs font-semibold text-emerald-400">
                      Verified Contribution &amp; Impact
                    </div>
                    <p className="text-slate-300">{selectedItem.contribution}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {sanitizeSafeHref(selectedItem.presentationUrl) && (
                      <a
                        href={sanitizeSafeHref(selectedItem.presentationUrl) || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white"
                      >
                        <Presentation className="w-3.5 h-3.5" />
                        <span>View Presentation</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {sanitizeSafeHref(selectedItem.externalUrl) && (
                      <a
                        href={sanitizeSafeHref(selectedItem.externalUrl) || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-700 hover:border-blue-400 text-slate-200"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Program Reference</span>
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {isAdmin && onOpenAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedItem(null);
                          onOpenAdmin({ tab: "leadership", itemId: selectedItem.id });
                        }}
                        className="px-4 py-2 text-xs font-semibold text-sky-300 border border-blue-800 rounded-lg hover:bg-blue-950/40 cursor-pointer"
                      >
                        Edit in Admin
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedItem(null)}
                      className="px-4 py-2 text-xs font-semibold border border-slate-700 rounded-lg hover:bg-slate-800 cursor-pointer"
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
    </section>
  );
}
