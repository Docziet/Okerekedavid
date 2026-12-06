import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  HelpCircle,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  ACADEMIC_SUBJECT_LIST,
  NIGERIAN_INSTITUTION_DIRECTORY,
} from "../../data/pathfinderData";
import type {
  PathfinderAssessmentState,
  PathfinderCatalog,
  SubjectAbility,
  TechCategory,
} from "../../types/pathfinder";

interface PathfinderAssessmentWizardProps {
  state: PathfinderAssessmentState;
  catalog: PathfinderCatalog;
  onChangeState: (next: PathfinderAssessmentState) => void;
  onComplete: () => void;
  onRestart: () => void;
  onDeleteData: () => void;
  onBackToLanding: () => void;
}

const TECH_CATEGORY_CARDS: Array<{
  id: TechCategory;
  title: string;
  blurb: string;
  codingLevel: string;
}> = [
  {
    id: "Software Development",
    title: "Software Development",
    blurb: "Frontend, Backend, Full-Stack & Mobile engineering — building interactive web and mobile products.",
    codingLevel: "Moderate to High Coding",
  },
  {
    id: "Artificial Intelligence and Data",
    title: "Artificial Intelligence & Data",
    blurb: "Data Analysis, AI Engineering, ML foundations & turning real-world numbers or text into decisions.",
    codingLevel: "Moderate to High Analysis",
  },
  {
    id: "Infrastructure and Security",
    title: "Infrastructure & Security",
    blurb: "Cybersecurity, Cloud Engineering, DevOps & keeping systems reliable, private, and defended.",
    codingLevel: "Light Scripting to Moderate",
  },
  {
    id: "Design and Product",
    title: "Design & Product",
    blurb: "UI/UX Design, Product Design & Product Management — shaping clarity, user flows, and product strategy.",
    codingLevel: "Minimal / No-Code Primary",
  },
  {
    id: "Other Technology Paths",
    title: "Other Technology Paths",
    blurb: "Technical Writing, QA Testing, Developer Relations, Digital Strategy & Educator tracks.",
    codingLevel: "Minimal to Light Technical",
  },
];

const ABILITY_OPTIONS: Array<{ value: SubjectAbility; label: string }> = [
  { value: "strong", label: "Strong" },
  { value: "average", label: "Average" },
  { value: "struggling", label: "Struggling" },
  { value: "not-taken", label: "Not taken" },
];

export default function PathfinderAssessmentWizard({
  state,
  catalog,
  onChangeState,
  onComplete,
  onRestart,
  onDeleteData,
  onBackToLanding,
}: PathfinderAssessmentWizardProps) {
  const isAcademic = state.pathway === "academic";
  const totalSteps = isAcademic ? 5 : 3;
  const [step, setStep] = useState(0);
  const [reviewOpen, setReviewOpen] = useState(false);

  const pathwayQuestions = useMemo(
    () => catalog.questions.filter((q) => q.enabled && q.pathway === state.pathway),
    [catalog.questions, state.pathway]
  );

  const stepLabels = isAcademic
    ? [
        "Background & Track",
        "Subject Strengths",
        "Interest Scenarios",
        "Personal Reflection",
        "Study Context",
      ]
    : ["Background & Pace", "Tech Domains", "Working Style"];

  const progressPercent = Math.round(((step + 1) / totalSteps) * 100);

  const updateState = (partial: Partial<PathfinderAssessmentState>) => {
    onChangeState({
      ...state,
      ...partial,
      updatedAt: new Date().toISOString(),
    });
  };

  const getSubjectRating = (subject: string) =>
    state.subjectRatings.find((r) => r.subject === subject);

  const setSubjectAbility = (subject: string, ability: SubjectAbility) => {
    const existing = getSubjectRating(subject);
    const others = state.subjectRatings.filter((r) => r.subject !== subject);
    updateState({
      subjectRatings: [
        ...others,
        {
          subject,
          ability,
          enjoyed: existing ? existing.enjoyed : false,
        },
      ],
    });
  };

  const toggleSubjectEnjoyed = (subject: string) => {
    const existing = getSubjectRating(subject);
    const others = state.subjectRatings.filter((r) => r.subject !== subject);
    updateState({
      subjectRatings: [
        ...others,
        {
          subject,
          ability: existing ? existing.ability : "average",
          enjoyed: !(existing?.enjoyed ?? false),
        },
      ],
    });
  };

  const toggleQuestionOption = (
    questionId: string,
    optionId: string,
    multiSelect?: boolean
  ) => {
    const current = state.questionResponses[questionId] || [];
    let next: string[];
    if (multiSelect) {
      next = current.includes(optionId)
        ? current.filter((id) => id !== optionId)
        : [...current, optionId];
    } else {
      next = current.includes(optionId) ? [] : [optionId];
    }
    updateState({
      questionResponses: {
        ...state.questionResponses,
        [questionId]: next,
      },
    });
  };

  const toggleTechCategory = (cat: TechCategory) => {
    const current = state.techInterestAreas || [];
    const next = current.includes(cat)
      ? current.filter((c) => c !== cat)
      : [...current, cat];
    updateState({ techInterestAreas: next });
  };

  const togglePreferredInstitution = (instId: string) => {
    const current = state.preferredInstitutions || [];
    const next = current.includes(instId)
      ? current.filter((id) => id !== instId)
      : [...current, instId];
    updateState({ preferredInstitutions: next });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      {/* Top Wizard Header & Utility Actions */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] dark:text-slate-300 hover:text-[#0B1120] dark:hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Change Pathway</span>
            </button>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">|</span>
            <span className="font-mono-nums text-xs font-semibold text-[#1D4ED8] dark:text-sky-400">
              {isAcademic ? "Pathway A · University Course" : "Pathway B · Tech Career"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setReviewOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:border-[#1D4ED8] cursor-pointer whitespace-nowrap"
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span>{reviewOpen ? "Hide Answers" : "Review Answers"}</span>
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:border-[#1D4ED8] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restart</span>
            </button>
            <button
              type="button"
              onClick={onDeleteData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Data</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono-nums">
            <span className="font-semibold text-[#0B1120] dark:text-white">
              Step {step + 1} of {totalSteps}: {stepLabels[step]}
            </span>
            <span className="text-[#475569] dark:text-slate-400">
              Autosaved locally · {progressPercent}%
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#0088FF] via-[#1D4ED8] to-[#7C3AED] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 pt-1">
            {stepLabels.map((lbl, idx) => (
              <button
                key={lbl}
                type="button"
                onClick={() => setStep(idx)}
                className={`text-left px-2.5 py-1.5 rounded-md text-[11px] font-medium border transition-colors cursor-pointer truncate ${
                  step === idx
                    ? "bg-[#1D4ED8]/10 border-[#1D4ED8] text-[#1D4ED8] dark:text-sky-300 font-semibold"
                    : idx < step
                      ? "bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-300"
                      : "border-transparent text-[#475569] dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50"
                }`}
              >
                {idx + 1}. {lbl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Collapsible Answer Review Drawer */}
      {reviewOpen && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-5 space-y-3 text-xs">
          <div className="font-display font-bold text-sm text-[#0B1120] dark:text-white">
            Current Session Snapshot (Saved Locally)
          </div>
          {isAcademic ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[#475569] dark:text-slate-300">
              <div>
                <strong className="text-[#0B1120] dark:text-white">Qualification:</strong>{" "}
                {state.academicProfile.qualificationTrack} · {state.academicProfile.educationLevel}
              </div>
              <div>
                <strong className="text-[#0B1120] dark:text-white">Subjects rated:</strong>{" "}
                {state.subjectRatings.length} subject(s)
              </div>
              <div>
                <strong className="text-[#0B1120] dark:text-white">Interest prompts answered:</strong>{" "}
                {Object.values(state.questionResponses).filter((v) => v.length > 0).length} /{" "}
                {pathwayQuestions.length}
              </div>
              <div>
                <strong className="text-[#0B1120] dark:text-white">Preferred institutions:</strong>{" "}
                {state.preferredInstitutions.length > 0
                  ? state.preferredInstitutions.join(", ").toUpperCase()
                  : "All Nigerian references"}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[#475569] dark:text-slate-300">
              <div>
                <strong className="text-[#0B1120] dark:text-white">Experience:</strong>{" "}
                {state.techBackground.existingTechExperience} ({state.techBackground.weeklyHoursAvailable}/week)
              </div>
              <div>
                <strong className="text-[#0B1120] dark:text-white">Selected domains:</strong>{" "}
                {state.techInterestAreas.length > 0
                  ? state.techInterestAreas.join(", ")
                  : "None selected yet"}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Step Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${state.pathway}-${step}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-6 sm:p-8 space-y-6"
        >
          {/* ================= PATHWAY A: ACADEMIC STEPS ================= */}
          {isAcademic && step === 0 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1120] dark:text-white">
                  Tell us where you are in your academic journey
                </h2>
                <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                  Whether you are writing WAEC, NECO, NABTEB, preparing for JAMB/UTME, applying via Direct Entry, or considering a transfer, we match guidance to your actual entry route.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <label className="space-y-1.5">
                  <span className="font-semibold text-[#0B1120] dark:text-white">
                    Qualification / Admission Track
                  </span>
                  <select
                    value={state.academicProfile.qualificationTrack}
                    onChange={(e) =>
                      updateState({
                        academicProfile: {
                          ...state.academicProfile,
                          qualificationTrack: e.target
                            .value as PathfinderAssessmentState["academicProfile"]["qualificationTrack"],
                        },
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-sm"
                  >
                    <option value="JAMB/UTME">JAMB / UTME + O&apos;Level</option>
                    <option value="WAEC">WAEC (WASSCE) Candidate / Holder</option>
                    <option value="NECO">NECO Candidate / Holder</option>
                    <option value="NABTEB">NABTEB Technical Track</option>
                    <option value="Direct Entry">Direct Entry (ND / HND / JUPEB / NCE / A-Level)</option>
                    <option value="University Transfer">University Course Switch / Transfer</option>
                    <option value="International / Other">International / Other Qualification</option>
                  </select>
                </label>

                <label className="space-y-1.5">
                  <span className="font-semibold text-[#0B1120] dark:text-white">
                    Current Education Stage
                  </span>
                  <input
                    type="text"
                    value={state.academicProfile.educationLevel}
                    onChange={(e) =>
                      updateState({
                        academicProfile: {
                          ...state.academicProfile,
                          educationLevel: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. SS3 Student, Gap Year, ND Graduate"
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-sm"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="font-semibold text-[#0B1120] dark:text-white">
                    Country
                  </span>
                  <input
                    type="text"
                    value={state.academicProfile.country}
                    onChange={(e) =>
                      updateState({
                        academicProfile: {
                          ...state.academicProfile,
                          country: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-sm"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="font-semibold text-[#0B1120] dark:text-white">
                    State / Region
                  </span>
                  <input
                    type="text"
                    value={state.academicProfile.stateOrRegion}
                    onChange={(e) =>
                      updateState({
                        academicProfile: {
                          ...state.academicProfile,
                          stateOrRegion: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. Ekiti, Lagos, Oyo, Enugu, Abuja"
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-sm"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="font-semibold text-[#0B1120] dark:text-white">
                    Target Institution Type
                  </span>
                  <select
                    value={state.academicProfile.preferredInstitutionType}
                    onChange={(e) =>
                      updateState({
                        academicProfile: {
                          ...state.academicProfile,
                          preferredInstitutionType: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-sm"
                  >
                    <option value="Federal University">Federal University</option>
                    <option value="State University">State University</option>
                    <option value="Private University">Private University</option>
                    <option value="Polytechnic / Monotechnic">Polytechnic / College of Education</option>
                    <option value="Open to Any Accredited Option">Open to Any Accredited Option</option>
                  </select>
                </label>

                <label className="space-y-1.5">
                  <span className="font-semibold text-[#0B1120] dark:text-white">
                    Intended Admission Year
                  </span>
                  <input
                    type="text"
                    value={state.academicProfile.intendedAdmissionYear}
                    onChange={(e) =>
                      updateState({
                        academicProfile: {
                          ...state.academicProfile,
                          intendedAdmissionYear: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-sm"
                  />
                </label>
              </div>

              <div className="space-y-2.5 pt-2">
                <div className="text-xs font-semibold text-[#0B1120] dark:text-white">
                  Universities you&apos;d like to compare first (optional — used for admission compatibility):
                </div>
                <div className="flex flex-wrap gap-2">
                  {NIGERIAN_INSTITUTION_DIRECTORY.map((inst) => {
                    const selected = state.preferredInstitutions.includes(inst.id);
                    return (
                      <button
                        key={inst.id}
                        type="button"
                        onClick={() => togglePreferredInstitution(inst.id)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                          selected
                            ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                            : "bg-[#F4F6FB] dark:bg-[#050914] border-slate-200 dark:border-slate-700 text-[#475569] dark:text-slate-300 hover:border-[#1D4ED8]"
                        }`}
                      >
                        {inst.shortName} · {inst.location}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {isAcademic && step === 1 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1120] dark:text-white">
                  Academic Strengths vs. What You Actually Enjoy
                </h2>
                <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                  Rate how you currently perform in key subjects separately from whether you enjoy studying them. Being strong in a subject never obligates you to pick it if another direction energises you more.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-sky-50/70 dark:bg-sky-950/20 border border-sky-200 dark:border-sky-900/60 flex items-start gap-2.5 text-xs text-sky-900 dark:text-sky-200">
                <HelpCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Why we ask this:</strong> Checking &ldquo;Enjoyed&rdquo; separates genuine curiosity from raw exam grades so you get balanced recommendations instead of narrow subject stereotypes.
                </span>
              </div>

              <div className="space-y-2.5">
                {ACADEMIC_SUBJECT_LIST.map((subject) => {
                  const rating = getSubjectRating(subject);
                  return (
                    <div
                      key={subject}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6FB]/70 dark:bg-[#050914] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="font-semibold text-sm text-[#0B1120] dark:text-white min-w-[175px]">
                        {subject}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex flex-wrap items-center gap-1">
                          {ABILITY_OPTIONS.map((opt) => {
                            const active = rating?.ability === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => setSubjectAbility(subject, opt.value)}
                                className={`px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                  active
                                    ? opt.value === "strong"
                                      ? "bg-emerald-700 border-emerald-700 text-white"
                                      : opt.value === "struggling"
                                        ? "bg-amber-600 border-amber-600 text-white"
                                        : "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                                    : "bg-white dark:bg-[#0B1222] border-slate-200 dark:border-slate-700 text-[#475569] dark:text-slate-300"
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleSubjectEnjoyed(subject)}
                          aria-pressed={Boolean(rating?.enjoyed)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            rating?.enjoyed
                              ? "bg-violet-700 border-violet-700 text-white"
                              : "bg-white dark:bg-[#0B1222] border-slate-200 dark:border-slate-700 text-[#475569] dark:text-slate-300"
                          }`}
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>{rating?.enjoyed ? "Enjoyed" : "Enjoy?"}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {isAcademic && step === 2 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1120] dark:text-white">
                  What kind of questions and environments pull you in?
                </h2>
                <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                  Choose the options that feel naturally interesting to you right now — no technical labels, no wrong answers.
                </p>
              </div>

              <div className="space-y-6">
                {pathwayQuestions.map((q) => {
                  const selectedIds = state.questionResponses[q.id] || [];
                  return (
                    <div
                      key={q.id}
                      className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6FB]/70 dark:bg-[#050914] space-y-3"
                    >
                      <div className="space-y-1">
                        <h3 className="font-display font-bold text-base text-[#0B1120] dark:text-white">
                          {q.prompt}
                        </h3>
                        {q.helperNote && (
                          <p className="text-xs text-[#475569] dark:text-slate-400">
                            {q.helperNote}{" "}
                            {q.multiSelect ? "(You can pick more than one.)" : "(Choose one best fit.)"}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {q.options.map((opt) => {
                          const active = selectedIds.includes(opt.id);
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                toggleQuestionOption(q.id, opt.id, q.multiSelect)
                              }
                              className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer space-y-1 ${
                                active
                                  ? "bg-[#1D4ED8]/10 border-[#1D4ED8] dark:bg-blue-950/40 dark:border-blue-400"
                                  : "bg-white dark:bg-[#0B1222] border-slate-200 dark:border-slate-800 hover:border-slate-400"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-xs font-semibold text-[#0B1120] dark:text-white leading-snug">
                                  {opt.label}
                                </span>
                                {active && (
                                  <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] dark:text-sky-400 shrink-0" />
                                )}
                              </div>
                              {opt.description && (
                                <p className="text-[11px] text-[#475569] dark:text-slate-400 leading-relaxed">
                                  {opt.description}
                                </p>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {isAcademic && step === 3 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1120] dark:text-white">
                  Personal Reflection (Ikigai Guide — Optional)
                </h2>
                <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                  Take a moment to put into words what matters to you. You can skip any prompt if you prefer.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Reflective Aid, Not a Diagnostic Test:</strong> This reflection helps our summary speak to your personal values; it never overrides academic rules or diagnoses a fixed personality type.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <label className="space-y-1.5">
                  <span className="font-semibold text-[#0B1120] dark:text-white">
                    What topics or activities make you lose track of time?
                  </span>
                  <textarea
                    rows={3}
                    value={state.ikigai.love}
                    onChange={(e) =>
                      updateState({ ikigai: { ...state.ikigai, love: e.target.value } })
                    }
                    placeholder="e.g. Explaining tough concepts to classmates, designing posters, investigating health symptoms..."
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-sm"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="font-semibold text-[#0B1120] dark:text-white">
                    What do friends, teachers, or family consistently trust you with?
                  </span>
                  <textarea
                    rows={3}
                    value={state.ikigai.goodAt}
                    onChange={(e) =>
                      updateState({ ikigai: { ...state.ikigai, goodAt: e.target.value } })
                    }
                    placeholder="e.g. Organising group events, fixing tech glitches, writing persuasive essays..."
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-sm"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="font-semibold text-[#0B1120] dark:text-white">
                    Which real-world problems in Nigeria or globally would you love to help solve?
                  </span>
                  <textarea
                    rows={3}
                    value={state.ikigai.problemsToSolve}
                    onChange={(e) =>
                      updateState({
                        ikigai: { ...state.ikigai, problemsToSolve: e.target.value },
                      })
                    }
                    placeholder="e.g. Affordable healthcare, reliable software for small businesses, equitable justice, food security..."
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-sm"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="font-semibold text-[#0B1120] dark:text-white">
                    What kind of future career rhythm or impact feels rewarding to sustain you?
                  </span>
                  <textarea
                    rows={3}
                    value={state.ikigai.sustainWork}
                    onChange={(e) =>
                      updateState({
                        ikigai: { ...state.ikigai, sustainWork: e.target.value },
                      })
                    }
                    placeholder="e.g. Remote-capable digital work, clinical service, academic research, running a firm..."
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-sm"
                  />
                </label>
              </div>
            </div>
          )}

          {isAcademic && step === 4 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1120] dark:text-white">
                  Practical Circumstances &amp; Support Planning
                </h2>
                <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                  Share any practical preferences so we can highlight affordable public universities and scholarship pathways.{" "}
                  <strong>Financial limitations will never eliminate an ambitious course you qualify for.</strong>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <label className="space-y-1.5">
                  <span className="font-semibold text-[#0B1120] dark:text-white">
                    Budget &amp; Funding Context
                  </span>
                  <select
                    value={state.circumstances.financialContext}
                    onChange={(e) =>
                      updateState({
                        circumstances: {
                          ...state.circumstances,
                          financialContext: e.target
                            .value as PathfinderAssessmentState["circumstances"]["financialContext"],
                        },
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-sm"
                  >
                    <option value="Prefer not to say">Prefer not to say</option>
                    <option value="Cost-conscious (prefer public / affordable tuition)">
                      Cost-conscious (prefer public / affordable tuition)
                    </option>
                    <option value="Requires scholarships or financial support">
                      Requires scholarships / student loan support (e.g. NELFUND)
                    </option>
                    <option value="Flexible budget">Flexible budget (federal, state, or private)</option>
                  </select>
                </label>

                <label className="space-y-1.5">
                  <span className="font-semibold text-[#0B1120] dark:text-white">
                    Willingness to Relocate for Study
                  </span>
                  <select
                    value={state.circumstances.willingToRelocate}
                    onChange={(e) =>
                      updateState({
                        circumstances: {
                          ...state.circumstances,
                          willingToRelocate: e.target
                            .value as PathfinderAssessmentState["circumstances"]["willingToRelocate"],
                        },
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-sm"
                  >
                    <option value="Yes">Yes — open to accredited schools across Nigeria</option>
                    <option value="Within region">Within my geopolitical zone</option>
                    <option value="Prefer nearby">Prefer close to my home state</option>
                  </select>
                </label>

                <label className="sm:col-span-2 flex items-center gap-2.5 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6FB]/70 dark:bg-[#050914] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.circumstances.scholarshipInterest}
                    onChange={(e) =>
                      updateState({
                        circumstances: {
                          ...state.circumstances,
                          scholarshipInterest: e.target.checked,
                        },
                      })
                    }
                    className="w-4 h-4 accent-[#1D4ED8]"
                  />
                  <span className="text-xs font-medium text-[#0B1120] dark:text-white">
                    Include scholarship, bursary, and NELFUND readiness pointers in my roadmap.
                  </span>
                </label>

                <label className="sm:col-span-2 space-y-1.5">
                  <span className="font-semibold text-[#0B1120] dark:text-white">
                    Any additional context for your adviser notes? (Optional)
                  </span>
                  <textarea
                    rows={2}
                    value={state.circumstances.accessibilityOrFamilyNote || ""}
                    onChange={(e) =>
                      updateState({
                        circumstances: {
                          ...state.circumstances,
                          accessibilityOrFamilyNote: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. Balancing part-time family work, awaiting second sitting..."
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-sm"
                  />
                </label>
              </div>
            </div>
          )}

          {/* ================= PATHWAY B: TECH CAREER STEPS ================= */}
          {!isAcademic && step === 0 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1120] dark:text-white">
                  Where are you starting your technology journey?
                </h2>
                <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                  You don&apos;t need prior coding experience to belong in tech. Your honest starting point helps us pace the roadmap realistically — with zero fake deadlines.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <label className="space-y-1.5">
                  <span className="font-semibold text-[#0B1120] dark:text-white">
                    Existing Tech Experience
                  </span>
                  <select
                    value={state.techBackground.existingTechExperience}
                    onChange={(e) =>
                      updateState({
                        techBackground: {
                          ...state.techBackground,
                          existingTechExperience: e.target
                            .value as PathfinderAssessmentState["techBackground"]["existingTechExperience"],
                        },
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-sm"
                  >
                    <option value="None yet">None yet — completely fresh</option>
                    <option value="Self-taught beginner">Self-taught beginner (watched tutorials / tried basics)</option>
                    <option value="Built small projects">Built small personal or bootcamp projects</option>
                    <option value="Junior / Related role">Already in a junior, support, or adjacent role</option>
                  </select>
                </label>

                <label className="space-y-1.5">
                  <span className="font-semibold text-[#0B1120] dark:text-white">
                    Have you tried programming before?
                  </span>
                  <select
                    value={state.techBackground.triedProgramming}
                    onChange={(e) =>
                      updateState({
                        techBackground: {
                          ...state.techBackground,
                          triedProgramming: e.target
                            .value as PathfinderAssessmentState["techBackground"]["triedProgramming"],
                        },
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-sm"
                  >
                    <option value="Not yet">Not yet</option>
                    <option value="Yes, enjoyed it">Yes — and I enjoyed solving logic puzzles</option>
                    <option value="Yes, found it challenging">Yes — I found heavy syntax challenging</option>
                  </select>
                </label>

                <label className="space-y-1.5">
                  <span className="font-semibold text-[#0B1120] dark:text-white">
                    Weekly Learning Time You Can Protect
                  </span>
                  <select
                    value={state.techBackground.weeklyHoursAvailable}
                    onChange={(e) =>
                      updateState({
                        techBackground: {
                          ...state.techBackground,
                          weeklyHoursAvailable: e.target
                            .value as PathfinderAssessmentState["techBackground"]["weeklyHoursAvailable"],
                        },
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-sm"
                  >
                    <option value="Under 5 hours">Under 5 hours / week (light steady pace)</option>
                    <option value="5–10 hours">5–10 hours / week</option>
                    <option value="10–20 hours">10–20 hours / week</option>
                    <option value="20+ hours">20+ hours / week (intensive)</option>
                  </select>
                </label>

                <label className="space-y-1.5">
                  <span className="font-semibold text-[#0B1120] dark:text-white">
                    Current Status / Education Background
                  </span>
                  <input
                    type="text"
                    value={state.techBackground.educationLevel}
                    onChange={(e) =>
                      updateState({
                        techBackground: {
                          ...state.techBackground,
                          educationLevel: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. SSCE Holder, Undergraduate, NYSC, Working Professional"
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-sm"
                  />
                </label>

                <label className="sm:col-span-2 space-y-1.5">
                  <span className="font-semibold text-[#0B1120] dark:text-white">
                    Academic or Work Background (Optional — helps surface transferable strengths)
                  </span>
                  <input
                    type="text"
                    value={state.techBackground.academicOrWorkBackground}
                    onChange={(e) =>
                      updateState({
                        techBackground: {
                          ...state.techBackground,
                          academicOrWorkBackground: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. Accounting, Mass Communication, Teaching, Retail Operations, Computer Science..."
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-sm"
                  />
                </label>
              </div>
            </div>
          )}

          {!isAcademic && step === 1 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1120] dark:text-white">
                  Which areas of technology spark your curiosity?
                </h2>
                <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                  Select one or more broad areas below (or skip if you aren&apos;t sure yet — the next step still surfaces strong cross-domain matches).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {TECH_CATEGORY_CARDS.map((card) => {
                  const selected = state.techInterestAreas.includes(card.id);
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => toggleTechCategory(card.id)}
                      className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
                        selected
                          ? "bg-[#1D4ED8]/10 border-[#1D4ED8] dark:bg-blue-950/40 dark:border-blue-400"
                          : "bg-[#F4F6FB]/70 dark:bg-[#050914] border-slate-200 dark:border-slate-800 hover:border-slate-400"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display font-bold text-sm text-[#0B1120] dark:text-white">
                          {card.title}
                        </h3>
                        {selected && (
                          <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] dark:text-sky-400 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-[#475569] dark:text-slate-300 leading-relaxed">
                        {card.blurb}
                      </p>
                      <div className="font-mono-nums text-[11px] font-semibold text-[#1D4ED8] dark:text-sky-400">
                        {card.codingLevel}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {!isAcademic && step === 2 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1120] dark:text-white">
                  How do you prefer to think, build, and work day-to-day?
                </h2>
                <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                  These scenarios match your authentic working style — including non-coding design, product, writing, and support paths when that fits better.
                </p>
              </div>

              <div className="space-y-6">
                {pathwayQuestions.map((q) => {
                  const selectedIds = state.questionResponses[q.id] || [];
                  return (
                    <div
                      key={q.id}
                      className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6FB]/70 dark:bg-[#050914] space-y-3"
                    >
                      <div className="space-y-1">
                        <h3 className="font-display font-bold text-base text-[#0B1120] dark:text-white">
                          {q.prompt}
                        </h3>
                        {q.helperNote && (
                          <p className="text-xs text-[#475569] dark:text-slate-400">
                            {q.helperNote}{" "}
                            {q.multiSelect ? "(Multi-select allowed)" : "(Choose best match)"}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {q.options.map((opt) => {
                          const active = selectedIds.includes(opt.id);
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                toggleQuestionOption(q.id, opt.id, q.multiSelect)
                              }
                              className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer space-y-1 ${
                                active
                                  ? "bg-[#1D4ED8]/10 border-[#1D4ED8] dark:bg-blue-950/40 dark:border-blue-400"
                                  : "bg-white dark:bg-[#0B1222] border-slate-200 dark:border-slate-800 hover:border-slate-400"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-xs font-semibold text-[#0B1120] dark:text-white leading-snug">
                                  {opt.label}
                                </span>
                                {active && (
                                  <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] dark:text-sky-400 shrink-0" />
                                )}
                              </div>
                              {opt.description && (
                                <p className="text-[11px] text-[#475569] dark:text-slate-400 leading-relaxed">
                                  {opt.description}
                                </p>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous Step</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              {step < totalSteps - 1 ? (
                <>
                  {((isAcademic && (step === 3 || step === 4)) || (!isAcademic && step === 1)) && (
                    <button
                      type="button"
                      onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
                      className="px-3.5 py-2.5 text-xs font-semibold text-[#475569] dark:text-slate-300 hover:text-[#0B1120] dark:hover:text-white cursor-pointer whitespace-nowrap"
                    >
                      Skip Optional Step
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onComplete}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#1D4ED8] to-[#7C3AED] hover:opacity-95 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Generate My Guidance Report</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
