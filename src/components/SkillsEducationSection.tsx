import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  Maximize2,
  X,
} from "lucide-react";
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  EDUCATION,
  SKILL_GROUPS,
} from "../data/portfolioData";
import { sanitizeSafeHref, sanitizeSafeImageSrc } from "../lib/urlSafety";
import { isPdfAssetUrl } from "../utils/portfolioHelpers";
import type {
  AchievementItem,
  CertificationItem,
  EducationItem,
  SkillGroup,
} from "../types/portfolio";
import type { AdminEditTarget } from "./admin/adminTypes";
import { CardAdminActions, SectionAdminBar } from "./InlineAdminBar";
import CreativeBackground from "./CreativeBackground";
import { TiltStage } from "./motion/MotionPrimitives";
import { BRAND_TOKENS } from "../styles/brandTokens";

interface SkillsEducationSectionProps {
  skillGroups?: SkillGroup[];
  education?: EducationItem[];
  achievements?: AchievementItem[];
  certifications?: CertificationItem[];
  showSkills?: boolean;
  showEducation?: boolean;
  showCertifications?: boolean;
  isAdmin?: boolean;
  onOpenAdmin?: (target: AdminEditTarget) => void;
  onDeleteSkillGroup?: (id: string) => Promise<void>;
  onDeleteEducation?: (id: string) => Promise<void>;
  onDeleteAchievement?: (id: string) => Promise<void>;
  onDeleteCertification?: (id: string) => Promise<void>;
}

export default function SkillsEducationSection({
  skillGroups = SKILL_GROUPS,
  education = EDUCATION,
  achievements = ACHIEVEMENTS,
  certifications = CERTIFICATIONS,
  showSkills = true,
  showEducation = true,
  showCertifications = true,
  isAdmin = false,
  onOpenAdmin,
  onDeleteSkillGroup,
  onDeleteEducation,
  onDeleteAchievement,
  onDeleteCertification,
}: SkillsEducationSectionProps) {
  const [certFilter, setCertFilter] = useState<"All" | "Completed" | "In Progress">("All");
  const [activeSkillGroupId, setActiveSkillGroupId] = useState<string | null>(null);
  const [zoomCert, setZoomCert] = useState<CertificationItem | null>(null);

  useEffect(() => {
    if (!zoomCert) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomCert(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomCert]);

  const visibleCerts =
    certFilter === "All"
      ? certifications
      : certifications.filter((c) => c.status === certFilter);

  return (
    <section
      id="skills"
      className="relative py-24 lg:py-28 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#080E1C] overflow-hidden"
    >
      <CreativeBackground variant="neural-mesh" />

      <div className="relative max-w-[1240px] mx-auto px-6 space-y-20">
        {/* Part A: Interactive Evidence-Based Competency Matrix (Zero arbitrary percentages) */}
        {showSkills && (
          <div>
            <div className="space-y-3 max-w-2xl mb-10">
              <div className="flex flex-wrap items-center gap-3">
                <p className="font-mono-nums text-xs font-semibold tracking-wider text-[#1D4ED8] dark:text-blue-400 uppercase">
                  06. Skills &amp; Evidence-Based Proficiency
                </p>
                {isAdmin && onOpenAdmin && (
                  <SectionAdminBar
                    label="Atelier: Skills"
                    onEdit={() => onOpenAdmin({ tab: "career", subTab: "skills" })}
                    onAdd={() => onOpenAdmin({ tab: "career", subTab: "skills" })}
                    addLabel="Manage Skills"
                  />
                )}
              </div>
              <h2
                className="font-display text-xl md:text-[1.65rem] font-bold tracking-tight text-[#0B1120] dark:text-white leading-[1.2]"
                style={{ textWrap: "balance" }}
              >
                Capabilities grounded in shipped work, teaching, and active study.
              </h2>
              <p className="text-xs md:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                Rather than arbitrary skill percentages, every competency reflects verified
                application in production systems, classroom instruction, or ongoing postgraduate research.
              </p>
            </div>

            {/* Interactive Competency Domain Visualizer */}
            <div className="relative overflow-hidden mb-8 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F4F6FB]/80 dark:bg-[#0B1222]/90 backdrop-blur-sm shadow-xs">
              <div
                aria-hidden="true"
                className="absolute top-0 inset-x-0 h-[2px]"
                style={{ background: BRAND_TOKENS.gradients.accentUnderline }}
              />
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="inline-flex items-center gap-2 text-xs font-mono-nums font-semibold text-[#0B1120] dark:text-white">
                  <Layers className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400" />
                  <span>Connected Competency Matrix</span>
                  {activeSkillGroupId && (
                    <button
                      type="button"
                      onClick={() => setActiveSkillGroupId(null)}
                      className="ml-2 text-[11px] font-medium text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      Reset Focus
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono-nums text-[#475569] dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-600 dark:bg-emerald-400" />
                    Production &amp; Applied
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-[#1D4ED8] dark:bg-blue-400" />
                    Working Knowledge
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-amber-600 dark:bg-amber-400" />
                    Active Study &amp; Research
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {skillGroups.map((group) => {
                  const total = group.skills.length || 1;
                  const prodCount = group.skills.filter(
                    (s) => s.evidenceLevel === "Production & Applied"
                  ).length;
                  const workCount = group.skills.filter(
                    (s) => s.evidenceLevel === "Working Knowledge"
                  ).length;
                  const studyCount = group.skills.filter(
                    (s) => s.evidenceLevel === "Active Study & Research"
                  ).length;
                  const isSelected = activeSkillGroupId === group.id;

                  return (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() =>
                        setActiveSkillGroupId((prev) =>
                          prev === group.id ? null : group.id
                        )
                      }
                      className={`relative p-3.5 rounded-xl border text-left transition-colors cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? "border-[#1D4ED8] dark:border-blue-500 bg-white dark:bg-[#101C36]"
                          : "border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#0D1529]/80 hover:border-slate-300 dark:hover:border-slate-700"
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="active-skill-domain"
                          transition={{ type: "spring", stiffness: 360, damping: 32 }}
                          className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-[#1D4ED8]/25 dark:ring-blue-400/30"
                        />
                      )}
                      <div>
                        <div className="font-display text-xs font-bold text-[#0B1120] dark:text-white leading-snug">
                          {group.category}
                        </div>
                        <div className="mt-1 font-mono-nums text-[10px] text-[#475569] dark:text-slate-400">
                          {total} verified capabilities
                        </div>
                      </div>
                      <div className="mt-3 h-1.5 w-full rounded-full overflow-hidden bg-slate-200 dark:bg-slate-800 flex">
                        {prodCount > 0 && (
                          <div
                            style={{ width: `${(prodCount / total) * 100}%` }}
                            className="bg-emerald-600 dark:bg-emerald-400"
                          />
                        )}
                        {workCount > 0 && (
                          <div
                            style={{ width: `${(workCount / total) * 100}%` }}
                            className="bg-[#1D4ED8] dark:bg-blue-400"
                          />
                        )}
                        {studyCount > 0 && (
                          <div
                            style={{ width: `${(studyCount / total) * 100}%` }}
                            className="bg-amber-600 dark:bg-amber-400"
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {skillGroups.map((group, idx) => {
                const isHighlighted = activeSkillGroupId === group.id;
                const isDimmed = activeSkillGroupId !== null && !isHighlighted;
                return (
                  <motion.div
                    key={group.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.2) }}
                    className={`p-6 rounded-2xl border bg-white dark:bg-[#0B1222] space-y-5 transition-all shadow-xs ${
                      isHighlighted
                        ? "border-[#1D4ED8] dark:border-blue-500 ring-2 ring-[#1D4ED8]/15 dark:ring-blue-500/20"
                        : isDimmed
                          ? "border-slate-200 dark:border-slate-800 opacity-55"
                          : "border-slate-200 dark:border-slate-800 hover:border-[#1D4ED8]/45 dark:hover:border-blue-500/45"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="font-display text-[15.5px] font-bold text-[#0B1120] dark:text-white">
                          {group.category}
                        </h3>
                        {isAdmin && (
                          <CardAdminActions
                            itemName={group.category}
                            onEdit={() =>
                              onOpenAdmin?.({ tab: "career", subTab: "skills", itemId: group.id })
                            }
                            onDelete={
                              onDeleteSkillGroup ? () => onDeleteSkillGroup(group.id) : undefined
                            }
                          />
                        )}
                      </div>
                      <p className="text-xs text-[#475569] dark:text-slate-400 mt-1 leading-relaxed">
                        {group.subtitle}
                      </p>
                    </div>

                    <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80 border-t border-slate-200/80 dark:border-slate-800/80">
                      {group.skills.map((skill) => (
                        <div key={skill.name} className="py-3 space-y-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-sm font-semibold text-[#0B1120] dark:text-slate-100">
                              {skill.name}
                            </span>
                            <span
                              className={`font-mono-nums text-[11px] font-medium shrink-0 ${
                                skill.evidenceLevel === "Production & Applied"
                                  ? "text-emerald-700 dark:text-emerald-400"
                                  : skill.evidenceLevel === "Working Knowledge"
                                    ? "text-[#1D4ED8] dark:text-blue-400"
                                    : "text-amber-700 dark:text-amber-400"
                              }`}
                            >
                              {skill.evidenceLevel}
                            </span>
                          </div>
                          <p className="text-xs text-[#475569] dark:text-slate-400 leading-relaxed">
                            {skill.evidenceNote}
                          </p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Part B: Asymmetric FUTA Academic Monograph & Verified Honours */}
        {showEducation && (
          <div id="education" className={showSkills ? "pt-12 border-t border-slate-200 dark:border-slate-800" : ""}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-7 space-y-6">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="font-mono-nums text-xs font-semibold tracking-wider text-[#1D4ED8] dark:text-blue-400 uppercase">
                      Academic Background &amp; Credentials
                    </p>
                    {isAdmin && onOpenAdmin && (
                      <SectionAdminBar
                        label="Atelier: Education"
                        onEdit={() => onOpenAdmin({ tab: "career", subTab: "education" })}
                        onAdd={() => onOpenAdmin({ tab: "career", subTab: "education" })}
                        addLabel="Manage Degrees"
                      />
                    )}
                  </div>
                  <h2 className="font-display text-lg md:text-xl font-bold text-[#0B1120] dark:text-white">
                    Federal University of Technology, Akure (FUTA)
                  </h2>
                </div>

                <div className="space-y-5">
                  {education.map((edu) => (
                    <div
                      key={edu.id}
                      className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] space-y-3 shadow-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-nums text-[#475569] dark:text-slate-400">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#1D4ED8] dark:text-blue-400">
                          <GraduationCap className="w-4 h-4" />
                          <span>{edu.period}</span>
                        </span>
                        <div className="flex items-center gap-2.5">
                          <span>{edu.status}</span>
                          {isAdmin && (
                            <CardAdminActions
                              itemName={edu.degree}
                              onEdit={() =>
                                onOpenAdmin?.({ tab: "career", subTab: "education", itemId: edu.id })
                              }
                              onDelete={
                                onDeleteEducation ? () => onDeleteEducation(edu.id) : undefined
                              }
                            />
                          )}
                        </div>
                      </div>
                      <h3 className="font-display text-base font-bold text-[#0B1120] dark:text-white">
                        {edu.degree}
                      </h3>
                      <p className="text-sm font-medium text-[#475569] dark:text-slate-300">
                        {edu.institution}
                      </p>
                      <ul className="space-y-1.5 text-sm text-[#475569] dark:text-slate-300 list-disc pl-4 pt-1">
                        {edu.details.map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Honours & Scholarships Ledger */}
              <div className="lg:col-span-5 space-y-6">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="font-mono-nums text-xs font-semibold tracking-wider text-[#1D4ED8] dark:text-blue-400 uppercase">
                      Scholarships &amp; Recognition
                    </p>
                    {isAdmin && onOpenAdmin && (
                      <SectionAdminBar
                        label="Atelier: Awards"
                        onEdit={() => onOpenAdmin({ tab: "career", subTab: "achievements" })}
                        onAdd={() => onOpenAdmin({ tab: "career", subTab: "achievements" })}
                        addLabel="Manage Awards"
                      />
                    )}
                  </div>
                  <h2 className="font-display text-lg md:text-xl font-bold text-[#0B1120] dark:text-white">
                    Verified Achievements
                  </h2>
                </div>

                <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-[#0B1222] shadow-xs">
                  {achievements.map((ach) => (
                    <div key={ach.id || ach.title} className="p-4 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-[#0B1120] dark:text-white inline-flex items-center gap-2">
                          <Award className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400 shrink-0" />
                          <span>{ach.title}</span>
                        </h3>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono-nums text-[11px] text-[#475569] dark:text-slate-400">
                            {ach.period}
                          </span>
                          {isAdmin && ach.id && (
                            <CardAdminActions
                              itemName={ach.title}
                              onEdit={() =>
                                onOpenAdmin?.({ tab: "career", subTab: "achievements", itemId: ach.id })
                              }
                              onDelete={
                                onDeleteAchievement ? () => onDeleteAchievement(ach.id!) : undefined
                              }
                            />
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-[#475569] dark:text-slate-300 leading-relaxed pl-6">
                        {ach.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Part C: Tactile Visual Credentials Gallery */}
        {showCertifications && (
          <div className={showSkills || showEducation ? "pt-12 border-t border-slate-200 dark:border-slate-800" : ""}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <div className="flex flex-wrap items-center gap-3 mb-1">
                  <p className="font-mono-nums text-xs font-semibold tracking-wider text-[#1D4ED8] dark:text-blue-400 uppercase">
                    Visual Credentials &amp; Training Gallery
                  </p>
                  {isAdmin && onOpenAdmin && (
                    <SectionAdminBar
                      label="Atelier: Certs"
                      onEdit={() => onOpenAdmin({ tab: "certifications" })}
                      onAdd={() => onOpenAdmin({ tab: "certifications", itemId: "__new__" })}
                      addLabel="Add Cert"
                    />
                  )}
                </div>
                <h3 className="font-display text-lg font-bold text-[#0B1120] dark:text-white">
                  Certifications &amp; Technical Programs
                </h3>
              </div>

              <div
                role="tablist"
                aria-label="Filter certifications by completion status"
                className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-800 w-fit"
              >
                {(["All", "Completed", "In Progress"] as const).map((status) => {
                  const active = certFilter === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCertFilter(status)}
                      className={`relative px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? "text-[#0B1120] dark:text-white"
                          : "text-[#475569] dark:text-slate-400 hover:text-[#0B1120] dark:hover:text-white"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="cert-filter-bg"
                          transition={{ type: "spring", stiffness: 360, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-white dark:bg-[#19243E] shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{status}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleCerts.map((cert) => {
                const safeImg = sanitizeSafeImageSrc(cert.imageUrl);
                const isPdf = isPdfAssetUrl(safeImg);
                const safeCredential = sanitizeSafeHref(cert.credentialUrl);
                return (
                  <TiltStage key={cert.id} maxTilt={3} glowColor="rgba(29, 78, 216, 0.12)">
                    <article className="h-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] overflow-hidden flex flex-col justify-between shadow-xs hover:border-[#1D4ED8]/50 dark:hover:border-blue-500/50 transition-colors">
                      {safeImg && isPdf ? (
                        <button
                          type="button"
                          onClick={() => setZoomCert(cert)}
                          aria-label={`Open ${cert.title} PDF certificate`}
                          className="group relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-[#F4F7FF] via-white to-[#EEF2FF] dark:from-[#0C1426] dark:via-[#0B1222] dark:to-[#111A33] border-b border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between text-left cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono-nums text-[#475569] dark:text-slate-400 w-full">
                            <span className="truncate">{cert.issuer}</span>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-blue-500/15 dark:text-blue-300 font-semibold shrink-0">
                              <FileText className="w-3 h-3" />
                              PDF
                            </span>
                          </div>
                          <div className="space-y-1 pr-6">
                            <div className="text-[11px] font-mono-nums text-emerald-700 dark:text-emerald-400 font-semibold">
                              Verified Document Attached · {cert.year}
                            </div>
                            <div className="font-display text-base font-bold text-[#0B1120] dark:text-white leading-snug line-clamp-2">
                              {cert.title}
                            </div>
                          </div>
                          <div className="flex items-center justify-between w-full text-[11px] text-[#475569] dark:text-slate-400">
                            <span className="truncate">{cert.domain}</span>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#050914] text-white text-[11px] font-medium border border-white/10 group-hover:bg-[#1D4ED8] transition-colors shrink-0">
                              <Maximize2 className="w-3 h-3" />
                              <span>Preview PDF</span>
                            </span>
                          </div>
                        </button>
                      ) : safeImg ? (
                        <button
                          type="button"
                          onClick={() => setZoomCert(cert)}
                          aria-label={`Inspect ${cert.title} certificate`}
                          className="group relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-[#060913] border-b border-slate-200 dark:border-slate-800 cursor-pointer"
                        >
                          <img
                            src={safeImg}
                            alt={`${cert.title} certificate issued by ${cert.issuer}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                          />
                          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#050914]/85 text-white text-[11px] font-medium border border-white/10">
                            <Maximize2 className="w-3 h-3" />
                            <span>View Scan</span>
                          </span>
                        </button>
                      ) : (
                        <div className="aspect-[16/10] w-full bg-[#F4F6FB]/90 dark:bg-[#060913] bg-tech-dots border-b border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between">
                          <div className="flex items-center justify-between text-[11px] font-mono-nums text-[#475569] dark:text-slate-400">
                            <span>{cert.issuer}</span>
                            <span>{cert.year}</span>
                          </div>
                          <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-nums text-[#1D4ED8] dark:text-blue-400">
                              <ImageIcon className="w-3.5 h-3.5" />
                              <span>Verified Credential Record</span>
                            </div>
                            <div className="font-display text-base font-bold text-[#0B1120] dark:text-white leading-snug">
                              {cert.title}
                            </div>
                          </div>
                          <div className="text-[11px] text-[#475569] dark:text-slate-400">
                            {cert.status === "Completed"
                              ? "Verified credential record · scan preview pending upload"
                              : "Coursework currently in progress"}
                          </div>
                        </div>
                      )}

                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono-nums text-[#475569] dark:text-slate-400">
                            <span>{cert.domain}</span>
                            <span>{cert.year}</span>
                          </div>
                          <h4 className="font-display text-base font-bold text-[#0B1120] dark:text-white leading-snug">
                            {cert.title}
                          </h4>
                          <p className="text-xs font-medium text-[#475569] dark:text-slate-300">
                            {cert.issuer}
                          </p>
                          {cert.description && (
                            <p className="text-xs text-[#475569] dark:text-slate-400 leading-relaxed pt-1">
                              {cert.description}
                            </p>
                          )}
                        </div>

                        <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold">
                            {cert.status === "Completed" ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                                <span className="text-emerald-700 dark:text-emerald-400">
                                  Completed
                                </span>
                              </>
                            ) : (
                              <>
                                <Clock className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                                <span className="text-amber-700 dark:text-amber-400">
                                  In Progress
                                </span>
                              </>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {isAdmin && (
                              <CardAdminActions
                                itemName={cert.title}
                                onEdit={() =>
                                  onOpenAdmin?.({ tab: "certifications", itemId: cert.id })
                                }
                                onDelete={
                                  onDeleteCertification
                                    ? () => onDeleteCertification(cert.id)
                                    : undefined
                                }
                              />
                            )}
                            {safeCredential && (
                              <a
                                href={safeCredential}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline whitespace-nowrap"
                              >
                                <span>Verify</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  </TiltStage>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Certificate Image / PDF Lightbox Modal */}
      {zoomCert && sanitizeSafeImageSrc(zoomCert.imageUrl) && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-zoom-title"
          onClick={() => setZoomCert(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-black/75 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 p-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h4
                  id="cert-zoom-title"
                  className="font-display font-bold text-base text-[#0B1120] dark:text-white"
                >
                  {zoomCert.title}
                </h4>
                <p className="text-xs text-[#475569] dark:text-slate-400">
                  {zoomCert.issuer} · {zoomCert.year} · {zoomCert.status}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {isPdfAssetUrl(zoomCert.imageUrl) && (
                  <a
                    href={sanitizeSafeImageSrc(zoomCert.imageUrl) || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] transition-colors"
                  >
                    <span>Open Original PDF</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setZoomCert(null)}
                  aria-label="Close certificate preview"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="bg-slate-100 dark:bg-[#050914] p-4 flex flex-col items-center justify-center max-h-[78vh] overflow-auto gap-4">
              {isPdfAssetUrl(zoomCert.imageUrl) ? (
                <div className="w-full space-y-3">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-blue-500/15 dark:text-blue-300 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#0B1120] dark:text-white">
                          Official PDF Certificate Document
                        </p>
                        <p className="text-[11px] text-[#475569] dark:text-slate-400">
                          {zoomCert.description || `${zoomCert.issuer} · ${zoomCert.year}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={sanitizeSafeImageSrc(zoomCert.imageUrl) || "#"}
                        download
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-[#0B1120] dark:text-white hover:border-[#1D4ED8] transition-colors"
                      >
                        <span>Download PDF</span>
                      </a>
                      <a
                        href={sanitizeSafeImageSrc(zoomCert.imageUrl) || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] transition-colors"
                      >
                        <span>Open in New Tab</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                  <object
                    data={sanitizeSafeImageSrc(zoomCert.imageUrl) || ""}
                    type="application/pdf"
                    aria-label={`${zoomCert.title} PDF Document`}
                    className="w-full h-[56vh] rounded-xl border border-slate-200 dark:border-slate-800 bg-white"
                  >
                    <div className="h-[56vh] flex flex-col items-center justify-center p-6 text-center space-y-3">
                      <FileText className="w-10 h-10 text-[#1D4ED8]" />
                      <p className="text-sm font-medium text-[#0B1120] dark:text-white">
                        Inline PDF preview is unavailable in this browser.
                      </p>
                      <a
                        href={sanitizeSafeImageSrc(zoomCert.imageUrl) || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF]"
                      >
                        <span>Open Original PDF</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </object>
                </div>
              ) : (
                <img
                  src={sanitizeSafeImageSrc(zoomCert.imageUrl) || ""}
                  alt={zoomCert.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[70vh] w-auto object-contain rounded-lg"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
