import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, BookOpen, CheckCircle2, Clock, Search } from "lucide-react";
import { COMPACT_PROJECTS } from "../data/portfolioData";
import type { CompactProject, ProjectCaseStudy } from "../types/portfolio";
import { sanitizeSafeHref } from "../lib/urlSafety";
import ProjectGallery, { type ProjectAccentTone } from "./ProjectGallery";
import CaseStudyModal from "./CaseStudyModal";
import type { AdminEditTarget } from "./admin/adminTypes";
import { CardAdminActions, SectionAdminBar } from "./InlineAdminBar";
import CreativeBackground from "./CreativeBackground";
import { TiltStage } from "./motion/MotionPrimitives";

type FilterOption =
  | "All Projects"
  | "Live Products"
  | "Under Development"
  | "Business Technology"
  | "UX/UI Prototypes"
  | "AI and Intelligent Applications"
  | "EdTech"
  | "FinTech"
  | "SaaS and Business Applications"
  | "Product Design";

const FILTERS: FilterOption[] = [
  "All Projects",
  "Live Products",
  "Under Development",
  "Business Technology",
  "UX/UI Prototypes",
  "AI and Intelligent Applications",
  "EdTech",
  "FinTech",
  "SaaS and Business Applications",
  "Product Design",
];

interface ProjectsSectionProps {
  projects: ProjectCaseStudy[];
  compactProjects?: CompactProject[];
  selectedProject: ProjectCaseStudy | null;
  onSelectProject: (project: ProjectCaseStudy | null) => void;
  isAdmin?: boolean;
  onOpenAdmin?: (target: AdminEditTarget) => void;
  onDeleteProject?: (projectId: string) => Promise<void>;
  onDeleteCompactProject?: (compactId: string) => Promise<void>;
}

export function getProjectAccentTone(project: ProjectCaseStudy): ProjectAccentTone {
  if (project.id === "bizmio" || project.mockupType === "bizmio") return "emerald";
  if (project.id === "datamesolution-finance" || project.mockupType === "finance") return "sky";
  if (project.id === "dwellingly" || project.mockupType === "dwellingly") return "slate";
  if (project.portfolioSection === "ux-prototype") return "amber";
  return "cobalt";
}

function matchesFilter(project: ProjectCaseStudy, filter: FilterOption): boolean {
  if (filter === "All Projects") return true;
  if (filter === "Live Products") {
    return project.status === "Live" || project.portfolioSection === "live";
  }
  if (filter === "Under Development") {
    return (
      project.portfolioSection === "under-development" ||
      project.status === "In Development"
    );
  }
  if (filter === "Business Technology") {
    return (
      project.portfolioSection === "business-infra" ||
      project.category === "Business Technology" ||
      Boolean(project.tags?.includes("Business Technology"))
    );
  }
  if (filter === "UX/UI Prototypes") {
    return (
      project.portfolioSection === "ux-prototype" ||
      project.category === "UX/UI Prototypes" ||
      Boolean(project.tags?.includes("UX/UI Prototypes"))
    );
  }
  return (
    project.category === filter || Boolean(project.tags?.includes(filter))
  );
}

function ProjectCard({
  project,
  index,
  onSelect,
  isAdmin,
  isSpotlight = false,
  onEditInAdmin,
  onDelete,
}: {
  project: ProjectCaseStudy;
  index: number;
  onSelect: (p: ProjectCaseStudy) => void;
  isAdmin?: boolean;
  isSpotlight?: boolean;
  onEditInAdmin?: () => void;
  onDelete?: () => Promise<void>;
}) {
  const safeLiveUrl =
    sanitizeSafeHref(project.liveUrl) ||
    sanitizeSafeHref(project.links?.[0]?.url);
  const safeSecondaryUrl = sanitizeSafeHref(project.secondaryUrl);
  const accentTone = getProjectAccentTone(project);

  const implementedCount = project.keyFeatures?.implemented?.length ?? 0;
  const developingCount = project.keyFeatures?.developing?.length ?? 0;

  const topBarToneClass =
    accentTone === "emerald"
      ? "from-emerald-500 via-teal-400 to-transparent"
      : accentTone === "sky"
        ? "from-sky-500 via-cyan-400 to-transparent"
        : accentTone === "amber"
          ? "from-amber-500 via-orange-400 to-transparent"
        : accentTone === "slate"
          ? "from-slate-500 via-[#0088FF] to-transparent"
          : "from-[#0088FF] via-[#7C3AED] to-transparent";

  const glowColor =
    accentTone === "emerald"
      ? "rgba(16, 185, 129, 0.14)"
      : accentTone === "sky"
        ? "rgba(56, 189, 248, 0.14)"
        : accentTone === "amber"
          ? "rgba(245, 158, 11, 0.12)"
          : "rgba(59, 130, 246, 0.14)";

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.42, delay: Math.min(index * 0.04, 0.16) }}
      className={isSpotlight ? "lg:col-span-2" : ""}
    >
      <TiltStage
        maxTilt={isSpotlight ? 2 : 3}
        glowColor={glowColor}
        className="h-full rounded-2xl"
      >
        <article
          onClick={() => onSelect(project)}
          className={`group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-6 cursor-pointer hover:border-[#1D4ED8]/60 dark:hover:border-blue-500/60 hover:shadow-xl transition-all duration-200 h-full ${
            isSpotlight
              ? "grid grid-cols-1 lg:grid-cols-12 gap-7 items-center"
              : "flex flex-col justify-between gap-5"
          }`}
        >
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r ${topBarToneClass} opacity-90`}
          />
          <div className={isSpotlight ? "lg:col-span-5 flex flex-col justify-between gap-4 h-full" : "space-y-4"}>
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-nums text-[#475569] dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <span>{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.year}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span
                    className={`font-semibold ${
                      project.status === "Live"
                        ? "text-emerald-700 dark:text-emerald-400"
                        : project.status === "In Development"
                          ? "text-[#1D4ED8] dark:text-blue-400"
                          : "text-amber-700 dark:text-amber-400"
                    }`}
                  >
                    {project.id === "dwellingly" ? "Live (Active Dev)" : project.status}
                  </span>
                  {isAdmin && (
                    <CardAdminActions
                      itemName={project.title}
                      onEdit={onEditInAdmin}
                      onDelete={onDelete}
                    />
                  )}
                </div>
              </div>

              <div>
                <h3
                  className={`font-display font-bold text-[#0B1120] dark:text-white group-hover:text-[#1D4ED8] dark:group-hover:text-blue-400 transition-colors ${
                    isSpotlight ? "text-lg md:text-xl" : "text-base"
                  }`}
                >
                  {project.title}
                </h3>
                <p className="text-sm font-medium text-[#475569] dark:text-slate-300 mt-1">
                  {project.subtitle}
                </p>
                <p className="text-[11px] font-mono-nums text-[#1D4ED8] dark:text-blue-400 mt-1.5">
                  Role: {project.role}
                </p>
                {project.disclaimerNote && (
                  <p className="text-[11px] font-medium text-amber-700 dark:text-amber-400 mt-1.5">
                    {project.disclaimerNote}
                  </p>
                )}
              </div>

              {!isSpotlight && (
                <ProjectGallery
                  gallery={project.gallery || []}
                  layoutStyle={project.layoutStyle || "hero-split"}
                  mockupType={project.mockupType}
                  projectTitle={project.title}
                  domainUrl={project.liveUrl || project.secondaryUrl || project.prototypeUrl}
                  accentTone={accentTone}
                  compact
                  isAdmin={isAdmin}
                />
              )}

              <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                {project.summary}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono-nums text-[#475569] dark:text-slate-400">
                {implementedCount > 0 && (
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{implementedCount} shipped modules</span>
                  </span>
                )}
                {developingCount > 0 && (
                  <span className="inline-flex items-center gap-1 text-[#1D4ED8] dark:text-blue-400">
                    <Clock className="w-3 h-3" />
                    <span>{developingCount} in progress</span>
                  </span>
                )}
              </div>
            </div>

            {isSpotlight && (
              <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#475569] dark:text-slate-400 truncate max-w-[55%]">
                  {(project.technologies || []).slice(0, 3).join(" · ")}
                </span>

                <div className="flex items-center gap-3 shrink-0">
                  {safeLiveUrl && (
                    <a
                      href={safeLiveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
                    >
                      <span>Visit Live</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(project);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D4ED8]/10 dark:bg-blue-500/15 text-xs font-semibold text-[#1D4ED8] dark:text-blue-300 hover:bg-[#1D4ED8]/20 cursor-pointer whitespace-nowrap"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Open Case Study</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {isSpotlight && (
            <div className="lg:col-span-7">
              <ProjectGallery
                gallery={project.gallery || []}
                layoutStyle={project.layoutStyle || "hero-split"}
                mockupType={project.mockupType}
                projectTitle={project.title}
                domainUrl={project.liveUrl || project.secondaryUrl || project.prototypeUrl}
                accentTone={accentTone}
                compact
                isAdmin={isAdmin}
              />
            </div>
          )}

          {!isSpotlight && (
            <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#475569] dark:text-slate-400 truncate max-w-[56%]">
                {(project.technologies || []).slice(0, 3).join(" · ")}
              </span>

              <div className="flex items-center gap-3 shrink-0">
                {safeSecondaryUrl && (
                  <a
                    href={safeSecondaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#475569] dark:text-slate-300 hover:text-[#0B1120] dark:hover:text-white whitespace-nowrap"
                  >
                    <span>.com</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
                {safeLiveUrl && (
                  <a
                    href={safeLiveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
                  >
                    <span>{safeSecondaryUrl ? "Visit .ng" : "Visit Live"}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(project);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Case Study</span>
                </button>
              </div>
            </div>
          )}
        </article>
      </TiltStage>
    </motion.div>
  );
}

export default function ProjectsSection({
  projects,
  compactProjects = COMPACT_PROJECTS,
  selectedProject,
  onSelectProject,
  isAdmin = false,
  onOpenAdmin,
  onDeleteProject,
  onDeleteCompactProject,
}: ProjectsSectionProps) {
  const [filter, setFilter] = useState<FilterOption>("All Projects");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      if (!matchesFilter(project, filter)) return false;
      if (!q) return true;
      const haystack = [
        project.title,
        project.subtitle,
        project.category,
        project.summary,
        project.status,
        ...(project.technologies || []),
        ...(project.tags || []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, filter, searchQuery]);

  const showGrouped = filter === "All Projects" && searchQuery.trim() === "";

  const liveAndInfra = useMemo(
    () =>
      filteredProjects.filter(
        (p) =>
          p.portfolioSection === "live" || p.portfolioSection === "business-infra"
      ),
    [filteredProjects]
  );

  const underDevelopment = useMemo(
    () =>
      filteredProjects.filter(
        (p) => p.portfolioSection === "under-development"
      ),
    [filteredProjects]
  );

  const uxPrototypes = useMemo(
    () =>
      filteredProjects.filter((p) => p.portfolioSection === "ux-prototype"),
    [filteredProjects]
  );

  return (
    <section
      id="projects"
      className="relative py-22 lg:py-28 border-b border-slate-200 dark:border-slate-800 bg-[#EAEFF7] dark:bg-[#050912] overflow-hidden"
    >
      <CreativeBackground variant="orbital-topo" />

      <div className="relative max-w-[1240px] mx-auto px-6">
        {/* Section Header + Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono-nums text-xs font-semibold tracking-wider text-[#1D4ED8] dark:text-blue-400">
                02. Selected Work &amp; Case Studies
              </p>
              {isAdmin && onOpenAdmin && (
                <SectionAdminBar
                  label="Atelier: Projects"
                  onEdit={() => onOpenAdmin({ tab: "projects", subTab: "case-studies" })}
                  onAdd={() => onOpenAdmin({ tab: "projects", subTab: "case-studies", itemId: "__new__" })}
                  addLabel="New Project"
                />
              )}
            </div>
            <h2
              className="font-display text-xl md:text-[1.7rem] font-bold tracking-tight text-[#0B1120] dark:text-white leading-tight"
              style={{ textWrap: "balance" }}
            >
              Live products, infrastructure evolution, and UX case studies.
            </h2>
            <p className="text-[13.5px] text-[#475569] dark:text-slate-300 leading-relaxed">
              Deployed platforms, active engineering builds, and Figma design explorations presented
              with distinct visual identities, multi-screen inspection, and architectural breakdowns.
            </p>
          </div>

          <div className="relative w-full lg:w-80 shrink-0">
            <Search className="w-4 h-4 text-[#475569] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects, AI, React, UX..."
              aria-label="Search portfolio projects"
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] text-[#0B1120] dark:text-white placeholder:text-[#475569] focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>
        </div>

        {/* Morphing Animated Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-wrap items-center gap-1.5 pb-8 mb-10 border-b border-slate-200/80 dark:border-slate-800/80"
        >
          {FILTERS.map((option) => {
            const active = filter === option;
            return (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(option)}
                className={`relative px-3 py-1.5 text-[11.5px] font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? "border-[#1D4ED8] text-white"
                    : "bg-white dark:bg-[#0B1222] border-slate-200 dark:border-slate-800 text-[#475569] dark:text-slate-300 hover:border-[#1D4ED8]/50"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="project-filter-bg"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-[#1D4ED8]"
                  />
                )}
                <span className="relative z-10">{option}</span>
              </button>
            );
          })}
        </div>

        {showGrouped ? (
          <div className="space-y-16 mb-16">
            {/* 1. Live Products & Business Technology */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
                <div>
                  <h3 className="font-display text-base font-bold text-[#0B1120] dark:text-white">
                    Live Products &amp; Business Infrastructure
                  </h3>
                  <p className="text-xs text-[#475569] dark:text-slate-400 mt-1">
                    Deployed web applications and real-world service platforms open for inspection.
                  </p>
                </div>
                <span className="font-mono-nums text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                  {liveAndInfra.length} Live Builds
                </span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {liveAndInfra.map((project, idx) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    index={idx}
                    onSelect={onSelectProject}
                    isAdmin={isAdmin}
                    isSpotlight={idx === 0}
                    onEditInAdmin={() =>
                      onOpenAdmin?.({ tab: "projects", subTab: "case-studies", itemId: project.id })
                    }
                    onDelete={
                      onDeleteProject ? () => onDeleteProject(project.id) : undefined
                    }
                  />
                ))}
              </div>
            </div>

            {/* 2. Products Under Development */}
            {underDevelopment.length > 0 && (
              <div className="pt-10 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0B1120] dark:text-white">
                      Products Under Development
                    </h3>
                    <p className="text-xs text-[#475569] dark:text-slate-400 mt-1">
                      Active engineering builds in EdTech and applied AI—labeled transparently as in progress.
                    </p>
                  </div>
                  <span className="font-mono-nums text-xs text-[#1D4ED8] dark:text-blue-400 font-semibold">
                    {underDevelopment.length} Active Builds
                  </span>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {underDevelopment.map((project, idx) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      index={idx}
                      onSelect={onSelectProject}
                      isAdmin={isAdmin}
                      isSpotlight={idx === 0 && underDevelopment.length % 2 === 1}
                      onEditInAdmin={() =>
                        onOpenAdmin?.({ tab: "projects", subTab: "case-studies", itemId: project.id })
                      }
                      onDelete={
                        onDeleteProject ? () => onDeleteProject(project.id) : undefined
                      }
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 3. Selected Product Design & UX Case Studies */}
            {uxPrototypes.length > 0 && (
              <div className="pt-10 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0B1120] dark:text-white">
                      Selected Product Design &amp; UX Case Studies
                    </h3>
                    <p className="text-xs text-[#475569] dark:text-slate-400 mt-1">
                      Independent UX/UI prototypes and landing page studies—clearly separated from live production software.
                    </p>
                  </div>
                  <span className="font-mono-nums text-xs text-amber-700 dark:text-amber-400 font-semibold">
                    {uxPrototypes.length} UX Prototypes
                  </span>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {uxPrototypes.map((project, idx) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      index={idx}
                      onSelect={onSelectProject}
                      isAdmin={isAdmin}
                      onEditInAdmin={() =>
                        onOpenAdmin?.({ tab: "projects", subTab: "case-studies", itemId: project.id })
                      }
                      onDelete={
                        onDeleteProject ? () => onDeleteProject(project.id) : undefined
                      }
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-16">
            {filteredProjects.map((project, idx) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={idx}
                onSelect={onSelectProject}
                isAdmin={isAdmin}
                onEditInAdmin={() =>
                  onOpenAdmin?.({ tab: "projects", subTab: "case-studies", itemId: project.id })
                }
                onDelete={
                  onDeleteProject ? () => onDeleteProject(project.id) : undefined
                }
              />
            ))}
          </div>
        ) : (
          <div className="p-10 mb-16 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] text-center space-y-2">
            <p className="font-display font-semibold text-[#0B1120] dark:text-white">
              No projects match &ldquo;{searchQuery || filter}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter("All Projects");
                setSearchQuery("");
              }}
              className="text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}

        {/* Compact Additional Ventures & Operations Index */}
        {compactProjects.length > 0 && (
          <div className="pt-10 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="font-display text-base font-bold text-[#0B1120] dark:text-white">
                  Additional Ventures, AI Prototypes &amp; Community Operations
                </h3>
                {isAdmin && onOpenAdmin && (
                  <SectionAdminBar
                    label="Atelier: Compact List"
                    onEdit={() => onOpenAdmin({ tab: "projects", subTab: "compact" })}
                    onAdd={() => onOpenAdmin({ tab: "projects", subTab: "compact" })}
                    addLabel="Add Compact Venture"
                  />
                )}
              </div>
              <span className="text-xs text-[#475569] dark:text-slate-400">
                Documented honestly with current stage
              </span>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] rounded-xl overflow-hidden">
              {compactProjects.map((item) => {
                const safeUrl = sanitizeSafeHref(item.url);
                return (
                  <div
                    key={item.id}
                    className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#F4F6FB]/70 dark:hover:bg-[#10192E]/70 transition-colors"
                  >
                    <div className="space-y-1 max-w-3xl">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono-nums text-[#475569] dark:text-slate-400">
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#1D4ED8] dark:text-blue-400">
                          {item.status}
                        </span>
                      </div>
                      <h4 className="font-display text-sm font-bold text-[#0B1120] dark:text-white">
                        {item.title}
                      </h4>
                      <p className="text-[13px] text-[#475569] dark:text-slate-300 leading-relaxed">
                        {item.description}
                      </p>
                      <p className="text-xs text-[#475569] dark:text-slate-400 pt-0.5">
                        {item.stackNote}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start md:self-center">
                      {isAdmin && (
                        <CardAdminActions
                          itemName={item.title}
                          onEdit={() =>
                            onOpenAdmin?.({ tab: "projects", subTab: "compact", itemId: item.id })
                          }
                          onDelete={
                            onDeleteCompactProject
                              ? () => onDeleteCompactProject(item.id)
                              : undefined
                          }
                        />
                      )}
                      {safeUrl && (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg hover:border-[#1D4ED8] dark:hover:border-blue-500 text-[#0B1120] dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>View Listing</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <CaseStudyModal
        project={selectedProject}
        onClose={() => onSelectProject(null)}
        isAdmin={isAdmin}
        onEditInAdmin={
          selectedProject && onOpenAdmin
            ? () =>
                onOpenAdmin({
                  tab: "projects",
                  subTab: "case-studies",
                  itemId: selectedProject.id,
                })
            : undefined
        }
      />
    </section>
  );
}
