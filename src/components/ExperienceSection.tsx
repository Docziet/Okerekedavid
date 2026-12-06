import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { Briefcase, Compass, GraduationCap } from "lucide-react";
import { EXPERIENCES, PROFILE } from "../data/portfolioData";
import type { EditableProfileData, ExperienceItem } from "../types/portfolio";
import type { AdminEditTarget } from "./admin/adminTypes";
import { CardAdminActions, SectionAdminBar } from "./InlineAdminBar";

type TrackFilter = "All" | ExperienceItem["track"];

interface ExperienceSectionProps {
  experiences?: ExperienceItem[];
  profileData?: EditableProfileData;
  isAdmin?: boolean;
  onOpenAdmin?: (target: AdminEditTarget) => void;
  onDeleteExperience?: (id: string) => Promise<void>;
}

const TRACKS: TrackFilter[] = [
  "All",
  "Professional",
  "Teaching & Mentorship",
  "Leadership & Volunteering",
];

function TrackIcon({ track }: { track: ExperienceItem["track"] }) {
  if (track === "Teaching & Mentorship") {
    return <GraduationCap className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400" />;
  }
  if (track === "Leadership & Volunteering") {
    return <Compass className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />;
  }
  return <Briefcase className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400" />;
}

export default function ExperienceSection({
  experiences = EXPERIENCES,
  profileData,
  isAdmin = false,
  onOpenAdmin,
  onDeleteExperience,
}: ExperienceSectionProps) {
  const [selectedTrack, setSelectedTrack] = useState<TrackFilter>("All");
  const spineContainerRef = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: spineContainerRef,
    offset: ["start 75%", "end 65%"],
  });
  const spineScaleY = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const teachingQuote =
    profileData?.faithQuotes?.teaching || PROFILE.faithQuotes.teaching;
  const leadershipQuote =
    profileData?.faithQuotes?.leadership || PROFILE.faithQuotes.leadership;

  const filtered =
    selectedTrack === "All"
      ? experiences
      : experiences.filter((item) => item.track === selectedTrack);

  return (
    <section
      id="experience"
      className="relative py-24 lg:py-28 border-b border-slate-200 dark:border-slate-800 bg-[#EFF3FA] dark:bg-[#060913] overflow-hidden"
    >
      <div className="max-w-[1240px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono-nums text-xs font-semibold tracking-wider text-[#1D4ED8] dark:text-blue-400 uppercase">
                05. Experience, Teaching &amp; Leadership
              </p>
              {isAdmin && onOpenAdmin && (
                <SectionAdminBar
                  label="Atelier: Experience"
                  onEdit={() => onOpenAdmin({ tab: "career", subTab: "experience" })}
                  onAdd={() => onOpenAdmin({ tab: "career", subTab: "experience" })}
                  addLabel="Manage Roles"
                />
              )}
            </div>
            <h2
              className="font-display text-xl md:text-[1.65rem] font-bold tracking-tight text-[#0B1120] dark:text-white leading-[1.2]"
              style={{ textWrap: "balance" }}
            >
              Engineering, instruction, entrepreneurship, and stewardship.
            </h2>
            <p className="text-xs md:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
              Verified timeline reconstructed from academic, technical, and leadership records—connecting
              hands-on software instruction with product operations.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter experience timeline"
            className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-800 w-fit shrink-0"
          >
            {TRACKS.map((track) => {
              const active = selectedTrack === track;
              return (
                <button
                  key={track}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedTrack(track)}
                  className={`relative px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? "text-[#0B1120] dark:text-white"
                      : "text-[#475569] dark:text-slate-400 hover:text-[#0B1120] dark:hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="experience-track-bg"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-white dark:bg-[#19243E] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{track}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Two-column architectural layout: Scroll-Drawn Spine + Sticky Ethos Aside */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div ref={spineContainerRef} className="lg:col-span-8 relative pl-7 space-y-6">
            {/* Static Spine Track */}
            <div
              aria-hidden="true"
              className="absolute left-[5px] top-3 bottom-3 w-[2px] rounded-full bg-slate-300/75 dark:bg-slate-800"
            />
            {/* Scroll-Drawn Cobalt Progress Beam */}
            <motion.div
              aria-hidden="true"
              style={
                shouldReduce
                  ? undefined
                  : { scaleY: spineScaleY, transformOrigin: "50% 0%" }
              }
              className="absolute left-[5px] top-3 bottom-3 w-[2px] rounded-full bg-gradient-to-b from-[#1D4ED8] via-[#0284C7] to-[#7C3AED] dark:from-blue-400 dark:via-sky-400 dark:to-violet-400"
            />

            {filtered.map((exp, idx) => (
              <motion.article
                key={exp.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.04, 0.2) }}
                className="relative p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] grid grid-cols-1 md:grid-cols-12 gap-4 hover:border-[#1D4ED8]/50 dark:hover:border-blue-500/50 transition-colors shadow-xs"
              >
                {/* Calibrated Timeline Node */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[27px] top-7 w-3 h-3 rounded-full bg-[#1D4ED8] dark:bg-blue-400 ring-4 ring-[#EFF3FA] dark:ring-[#060913]"
                />

                <div className="md:col-span-4 space-y-1.5">
                  <div className="font-mono-nums text-xs font-semibold text-[#1D4ED8] dark:text-blue-400">
                    {exp.period}
                  </div>
                  <div className="text-xs text-[#475569] dark:text-slate-400">
                    {exp.location}
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#475569] dark:text-slate-400 pt-1">
                    <TrackIcon track={exp.track} />
                    <span>{exp.track}</span>
                  </div>
                </div>

                <div className="md:col-span-8 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-[15.5px] font-bold text-[#0B1120] dark:text-white">
                        {exp.role}
                      </h3>
                      <p className="text-sm font-semibold text-[#475569] dark:text-slate-300">
                        {exp.organization}
                      </p>
                    </div>
                    {isAdmin && (
                      <CardAdminActions
                        itemName={exp.role}
                        onEdit={() =>
                          onOpenAdmin?.({ tab: "career", subTab: "experience", itemId: exp.id })
                        }
                        onDelete={
                          onDeleteExperience ? () => onDeleteExperience(exp.id) : undefined
                        }
                      />
                    )}
                  </div>
                  <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                    {exp.summary}
                  </p>
                  <ul className="space-y-1.5 text-sm text-[#475569] dark:text-slate-400 list-disc pl-4">
                    {exp.highlights.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            ))}
          </div>

          {/* Right Margin Column: Teaching & Servant Leadership Ethos */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-3 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="font-mono-nums text-xs font-semibold text-[#1D4ED8] dark:text-blue-400">
                  Teaching &amp; Mentorship Ethos
                </div>
                {isAdmin && onOpenAdmin && (
                  <CardAdminActions
                    onEdit={() => onOpenAdmin({ tab: "profile", subTab: "quotes" })}
                  />
                )}
              </div>
              <p className="font-display text-[13.5px] italic text-[#0B1120] dark:text-slate-100 leading-relaxed">
                &ldquo;{teachingQuote.text}&rdquo;
              </p>
              <p className="text-xs font-mono-nums text-[#475569] dark:text-slate-400">
                {teachingQuote.reference}
              </p>
              <p className="text-xs text-[#475569] dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-200 dark:border-slate-800">
                Across Brainbench (700+ users supported alongside the team, 7 UI/UX learners directly
                trained), Christ School, and Kinplus Technologies / 3MTT (50+ developers trained,
                170+ 3MTT students managed), teaching forces crystal-clear mental models of HTML,
                CSS, JavaScript, and UI/UX principles.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-3 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="font-mono-nums text-xs font-semibold text-[#1D4ED8] dark:text-blue-400">
                  Servant Leadership
                </div>
                {isAdmin && onOpenAdmin && (
                  <CardAdminActions
                    onEdit={() => onOpenAdmin({ tab: "profile", subTab: "quotes" })}
                  />
                )}
              </div>
              <p className="font-display text-[13.5px] italic text-[#0B1120] dark:text-slate-100 leading-relaxed">
                &ldquo;{leadershipQuote.text}&rdquo;
              </p>
              <p className="text-xs font-mono-nums text-[#475569] dark:text-slate-400">
                {leadershipQuote.reference}
              </p>
              <p className="text-xs text-[#475569] dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-200 dark:border-slate-800">
                Whether coordinating Datamesolution product operations, serving as WCCRM Ekiti
                Academic Coordinator, or supporting NYSC OBS Media broadcasts, leadership means
                taking ownership so others can succeed.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
