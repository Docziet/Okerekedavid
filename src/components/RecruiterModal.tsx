import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  Briefcase,
  FileText,
  GraduationCap,
  Mail,
  Phone,
  X,
} from "lucide-react";
import { EDUCATION, EXPERIENCES, PROFILE } from "../data/portfolioData";
import type {
  EditableProfileData,
  EducationItem,
  ExperienceItem,
  ProjectCaseStudy,
} from "../types/portfolio";
import { sanitizeSafeHref } from "../lib/urlSafety";

interface RecruiterModalProps {
  open: boolean;
  onClose: () => void;
  profileData: EditableProfileData;
  publicProjects: ProjectCaseStudy[];
  experiences?: ExperienceItem[];
  education?: EducationItem[];
  onOpenCV: () => void;
  onOpenProject: (project: ProjectCaseStudy) => void;
}

function formatPortfolioName(rawName: string | undefined): string {
  const trimmed = (rawName || "").trim();
  if (
    !trimmed ||
    trimmed === "Okereke David C." ||
    trimmed === "Okereke David"
  ) {
    return "Okereke David Chidozie";
  }
  return trimmed;
}

export default function RecruiterModal({
  open,
  onClose,
  profileData,
  publicProjects,
  experiences = EXPERIENCES,
  education = EDUCATION,
  onOpenCV,
  onOpenProject,
}: RecruiterModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const liveProducts = publicProjects.filter((p) => p.status === "Live");
  const displayName =
    profileData.shortName?.trim() || formatPortfolioName(profileData.fullName);
  const tracks =
    profileData.careerTracks && profileData.careerTracks.length > 0
      ? profileData.careerTracks
      : PROFILE.careerTracks;
  const email = profileData.email || PROFILE.email;
  const phone = profileData.phone || PROFILE.phone;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-black/70 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="recruiter-view-title"
        >
          <motion.div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F6F7FA] dark:bg-[#0B0F18] text-[#0C1018] dark:text-slate-100 shadow-2xl"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 p-6 border-b border-slate-200 dark:border-slate-800 bg-[#F6F7FA]/95 dark:bg-[#0B0F18]/95 backdrop-blur-md">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-mono-nums font-semibold text-[#1D4ED8] dark:text-blue-400">
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Recruiter &amp; Hiring Manager Brief</span>
                </div>
                <h2
                  id="recruiter-view-title"
                  className="font-display text-base font-bold text-[#0C1018] dark:text-white"
                >
                  {displayName}
                </h2>
                <p className="text-xs text-[#475569] dark:text-slate-400">
                  {profileData.location} · {profileData.availability}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close recruiter view"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111826] cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 text-sm">
              {/* Role Positioning */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {tracks.map((track) => (
                  <div
                    key={track.id || track.label}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C111B] space-y-1"
                  >
                    <div className="font-mono-nums text-[11px] font-semibold text-[#1D4ED8] dark:text-blue-400">
                      {track.label}
                    </div>
                    <div className="font-display font-bold text-[#0C1018] dark:text-white">
                      {track.title}
                    </div>
                    <p className="text-xs text-[#475569] dark:text-slate-300 leading-relaxed">
                      {track.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Verified Live Products */}
              <div className="space-y-3">
                <h3 className="font-display font-bold text-sm text-[#0C1018] dark:text-white">
                  Live Deployed Products ({liveProducts.length})
                </h3>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C111B] overflow-hidden">
                  {liveProducts.map((p) => {
                    const safeUrl = sanitizeSafeHref(p.liveUrl);
                    return (
                      <div
                        key={p.id}
                        className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-[#0C1018] dark:text-white">
                            {p.title}{" "}
                            <span className="text-xs font-normal text-[#475569] dark:text-slate-400">
                              · {p.category}
                            </span>
                          </div>
                          <p className="text-xs text-[#475569] dark:text-slate-300 truncate">
                            {p.subtitle}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0 text-xs">
                          {safeUrl && (
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                            >
                              <span>Live</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenProject(p);
                            }}
                            className="font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer"
                          >
                            Case Study
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Top Experience & Education */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C111B] space-y-2.5">
                  <div className="font-display font-bold text-sm text-[#0C1018] dark:text-white">
                    Recent Experience &amp; Teaching
                  </div>
                  <ul className="space-y-2 text-xs text-[#475569] dark:text-slate-300">
                    {experiences.slice(0, 3).map((exp) => (
                      <li key={exp.id}>
                        <div className="font-semibold text-[#0C1018] dark:text-white">
                          {exp.role}
                        </div>
                        <div>
                          {exp.organization} · {exp.period}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C111B] space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 font-display font-bold text-sm text-[#0C1018] dark:text-white">
                    <GraduationCap className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400" />
                    <span>Education &amp; Scholarships</span>
                  </div>
                  <ul className="space-y-2 text-xs text-[#475569] dark:text-slate-300">
                    {education.map((edu) => (
                      <li key={edu.id}>
                        <div className="font-semibold text-[#0C1018] dark:text-white">
                          {edu.degree}
                        </div>
                        <div>
                          {edu.institution} · {edu.status}
                        </div>
                      </li>
                    ))}
                    <li className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium pt-1">
                      <Award className="w-3.5 h-3.5" />
                      <span>MTN Foundation ICT Scholar &amp; Federal Govt. Scholar</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Direct Contact + CV Action */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-4 text-xs text-[#475569] dark:text-slate-300">
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center gap-1.5 hover:text-[#1D4ED8]"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>{email}</span>
                  </a>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{phone}</span>
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenCV();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Open Visual &amp; ATS CV</span>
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
