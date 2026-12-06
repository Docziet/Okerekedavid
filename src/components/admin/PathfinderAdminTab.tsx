import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  BarChart3,
  BookOpen,
  Compass,
  Cpu,
  ExternalLink,
  GraduationCap,
  HelpCircle,
  Link2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { sanitizeSafeHref } from "../../lib/urlSafety";
import type {
  AcademicCourse,
  AssessmentQuestion,
  KnowledgeSource,
  LearningResource,
  PathfinderAnalyticsEvent,
  PathfinderCatalog,
  SourceCurrencyStatus,
  TechCareerPath,
  TechCategory,
} from "../../types/pathfinder";
import { CARD_CLS, INPUT_CLS } from "./adminTypes";
import StringListEditor from "./StringListEditor";

interface PathfinderAdminTabProps {
  catalog: PathfinderCatalog;
  events: PathfinderAnalyticsEvent[];
  busy: boolean;
  setBusy: (b: boolean) => void;
  onSaveCatalog: (nextCatalog: PathfinderCatalog) => Promise<void>;
}

type PathfinderCmsSubTab =
  | "analytics"
  | "careers"
  | "courses"
  | "questions"
  | "sources"
  | "resources";

const emptyCareer = (): TechCareerPath => ({
  id: `career-${Date.now()}`,
  title: "",
  category: "Software Development",
  description: "",
  whatItInvolves: "",
  riasec: { R: 50, I: 75, A: 50, S: 45, E: 50, C: 65 },
  traitWeights: { logical: 80, problemSolving: 85, collaboration: 70 },
  foundationalKnowledge: [],
  importantSkills: [],
  typicalTools: [],
  beginnerProjects: [],
  learningCurve: "Moderate ramp-up",
  learningDifficultyNote: "",
  careerProgression: [],
  relatedRoles: [],
  mathIntensity: "moderate",
  codingIntensity: "moderate",
  sourceIds: ["src-onet"],
  enabled: true,
});

const emptyCourse = (): AcademicCourse => ({
  id: `course-${Date.now()}`,
  name: "",
  faculty: "Computing & Information Sciences",
  description: "",
  whatItInvolves: "",
  riasec: { R: 45, I: 80, A: 40, S: 45, E: 45, C: 70 },
  coreSubjects: ["English Language", "Mathematics"],
  supportingSubjects: [],
  jambSubjects: ["English Language"],
  oLevelCredits: ["English Language", "Mathematics"],
  directEntrySummary: "",
  relatedCourses: [],
  careerOpportunities: [],
  potentialChallenges: [],
  institutionRequirements: [],
  sourceIds: ["src-jamb-ibass", "src-nuc-ccmas"],
  verificationStatus: "verified-reference",
  lastVerified: new Date().toISOString().slice(0, 10),
  enabled: true,
});

const emptySource = (): KnowledgeSource => ({
  id: `src-${Date.now()}`,
  title: "",
  publisher: "",
  url: "https://",
  category: "Academic Admissions",
  countryOrInstitution: "Nigeria",
  relevantInfo: "",
  lastVerified: new Date().toISOString().slice(0, 10),
  status: "current",
});

const emptyResource = (): LearningResource => ({
  id: `res-${Date.now()}`,
  title: "",
  provider: "",
  url: "https://",
  format: "Course",
  skillLevel: "Beginner",
  relatedCareerOrCourseIds: [],
  summary: "",
});

export default function PathfinderAdminTab({
  catalog,
  events,
  busy,
  setBusy,
  onSaveCatalog,
}: PathfinderAdminTabProps) {
  const [subTab, setSubTab] = useState<PathfinderCmsSubTab>("analytics");

  const [editingCareer, setEditingCareer] = useState<TechCareerPath>(
    catalog.careers[0] || emptyCareer()
  );
  const [editingCourse, setEditingCourse] = useState<AcademicCourse>(
    catalog.courses[0] || emptyCourse()
  );
  const [editingQuestion, setEditingQuestion] = useState<AssessmentQuestion>(
    catalog.questions[0]
  );
  const [editingSource, setEditingSource] = useState<KnowledgeSource>(
    catalog.knowledgeSources[0] || emptySource()
  );
  const [editingResource, setEditingResource] = useState<LearningResource>(
    catalog.learningResources[0] || emptyResource()
  );

  const analyticsSummary = useMemo(() => {
    const started = events.filter((e) => e.eventType === "started").length;
    const completed = events.filter((e) => e.eventType === "completed").length;
    const exported = events.filter((e) => e.eventType === "report_exported").length;
    const ratings = events.filter(
      (e) => e.eventType === "feedback" && typeof e.rating === "number"
    );
    const avgRating =
      ratings.length > 0
        ? (
            ratings.reduce((acc, r) => acc + (r.rating || 0), 0) / ratings.length
          ).toFixed(1)
        : "—";

    const domainCounts: Record<string, number> = {};
    for (const ev of events) {
      if (ev.topDomain) {
        domainCounts[ev.topDomain] = (domainCounts[ev.topDomain] || 0) + 1;
      }
    }
    const topDomains = Object.entries(domainCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return {
      started,
      completed,
      exported,
      avgRating,
      feedbackCount: ratings.length,
      topDomains,
      recentFeedback: ratings.slice(0, 8),
    };
  }, [events]);

  const persistCatalog = async (next: PathfinderCatalog, msg: string) => {
    try {
      setBusy(true);
      await onSaveCatalog({
        ...next,
        updatedAt: new Date().toISOString(),
      });
      toast.success(msg);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save catalog.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5 text-xs">
      {/* Header */}
      <div className={`${CARD_CLS} p-5 flex flex-wrap items-center justify-between gap-4`}>
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono-nums text-xs font-semibold text-[#1D4ED8] dark:text-sky-400">
            <Compass className="w-4 h-4" />
            <span>Pathfinder AI Content &amp; Sources Manager</span>
          </div>
          <h2 className="font-display font-bold text-lg text-[#111315] dark:text-white mt-0.5">
            Courses, Tech Paths, Assessment Prompts &amp; Official Knowledge Sources
          </h2>
          <p className="text-[#525866] dark:text-zinc-400 mt-0.5">
            Update academic prerequisites, JAMB IBASS links, tech starter projects, and review privacy-safe guidance metrics live.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "analytics", label: `Analytics (${events.length})`, icon: BarChart3 },
              { id: "careers", label: `Tech Careers (${catalog.careers.length})`, icon: Cpu },
              { id: "courses", label: `Courses (${catalog.courses.length})`, icon: GraduationCap },
              { id: "questions", label: `Questions (${catalog.questions.length})`, icon: HelpCircle },
              { id: "sources", label: `Sources (${catalog.knowledgeSources.length})`, icon: Link2 },
              { id: "resources", label: `Resources (${catalog.learningResources.length})`, icon: BookOpen },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold cursor-pointer whitespace-nowrap ${
                subTab === id
                  ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                  : "bg-[#FAF8F5] dark:bg-[#0D1015] border-stone-200 dark:border-zinc-800 text-[#525866] dark:text-zinc-300"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* SUBTAB 1: PRIVACY-SAFE ANALYTICS */}
      {subTab === "analytics" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className={`${CARD_CLS} p-4`}>
              <div className="text-[#525866] dark:text-zinc-400">Started</div>
              <div className="font-display text-2xl font-bold mt-1">
                {analyticsSummary.started}
              </div>
              <div className="text-[11px] text-[#525866] dark:text-zinc-400">
                Anonymous starts
              </div>
            </div>
            <div className={`${CARD_CLS} p-4`}>
              <div className="text-[#525866] dark:text-zinc-400">Completed</div>
              <div className="font-display text-2xl font-bold text-[#1D4ED8] dark:text-sky-400 mt-1">
                {analyticsSummary.completed}
              </div>
              <div className="text-[11px] text-[#525866] dark:text-zinc-400">
                Generated reports
              </div>
            </div>
            <div className={`${CARD_CLS} p-4`}>
              <div className="text-[#525866] dark:text-zinc-400">Exports / PDFs</div>
              <div className="font-display text-2xl font-bold mt-1">
                {analyticsSummary.exported}
              </div>
              <div className="text-[11px] text-[#525866] dark:text-zinc-400">
                Copied or printed
              </div>
            </div>
            <div className={`${CARD_CLS} p-4`}>
              <div className="text-[#525866] dark:text-zinc-400">Avg. Rating</div>
              <div className="font-display text-2xl font-bold text-emerald-600 mt-1">
                {analyticsSummary.avgRating} / 5
              </div>
              <div className="text-[11px] text-[#525866] dark:text-zinc-400">
                {analyticsSummary.feedbackCount} ratings
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className={`${CARD_CLS} p-5 space-y-3`}>
              <h3 className="font-display font-bold text-sm">
                Most Recommended Domains (Privacy-Safe Aggregates)
              </h3>
              {analyticsSummary.topDomains.length === 0 ? (
                <p className="text-[#525866] dark:text-zinc-400">
                  No aggregated Pathfinder events recorded yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {analyticsSummary.topDomains.map(([domain, count]) => (
                    <div
                      key={domain}
                      className="p-2.5 rounded-lg border border-stone-200 dark:border-zinc-800 flex items-center justify-between gap-2"
                    >
                      <span className="font-medium truncate">{domain}</span>
                      <span className="font-mono-nums font-bold text-[#1D4ED8] dark:text-sky-400">
                        {count}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={`${CARD_CLS} p-5 space-y-3`}>
              <h3 className="font-display font-bold text-sm">
                Recent Anonymous User Feedback
              </h3>
              {analyticsSummary.recentFeedback.length === 0 ? (
                <p className="text-[#525866] dark:text-zinc-400">
                  No visitor feedback submitted yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {analyticsSummary.recentFeedback.map((fb) => (
                    <div
                      key={fb.id}
                      className="p-3 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FAF8F5] dark:bg-[#0D1015] space-y-1"
                    >
                      <div className="flex items-center justify-between font-mono-nums text-[11px]">
                        <span className="font-bold text-amber-600">
                          Rating: {fb.rating}/5 ({fb.pathway})
                        </span>
                        <span className="text-[#525866] dark:text-zinc-400">
                          {fb.createdAt?.slice(0, 10) || ""}
                        </span>
                      </div>
                      {fb.comment && (
                        <p className="text-[#525866] dark:text-zinc-300">{fb.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: TECH CAREERS CMS */}
      {subTab === "careers" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className={`lg:col-span-4 ${CARD_CLS} p-4 space-y-2.5 max-h-[640px] overflow-y-auto`}>
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-sm">
                Tech Careers ({catalog.careers.length})
              </span>
              <button
                type="button"
                onClick={() => setEditingCareer(emptyCareer())}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
            {catalog.careers.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setEditingCareer({ ...c })}
                className={`w-full text-left p-2.5 rounded-lg border cursor-pointer ${
                  editingCareer.id === c.id
                    ? "border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/20"
                    : "border-stone-200 dark:border-zinc-800"
                }`}
              >
                <div className="font-semibold truncate">{c.title}</div>
                <div className="text-[11px] text-[#525866] dark:text-zinc-400">
                  {c.category} {c.enabled === false ? "· Disabled" : ""}
                </div>
              </button>
            ))}
          </div>

          <div className={`lg:col-span-8 ${CARD_CLS} p-5 space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200 dark:border-zinc-800">
              <h3 className="font-display font-bold text-base">
                {editingCareer.title || "New Tech Career Path"}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    if (!editingCareer.title.trim()) {
                      toast.error("Career title is required.");
                      return;
                    }
                    const exists = catalog.careers.some(
                      (c) => c.id === editingCareer.id
                    );
                    const nextCareers = exists
                      ? catalog.careers.map((c) =>
                          c.id === editingCareer.id ? editingCareer : c
                        )
                      : [...catalog.careers, editingCareer];
                    void persistCatalog(
                      { ...catalog, careers: nextCareers },
                      `Saved tech career "${editingCareer.title}".`
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Career</span>
                </button>
                <button
                  type="button"
                  disabled={busy || catalog.careers.length <= 1}
                  onClick={() => {
                    const nextCareers = catalog.careers.filter(
                      (c) => c.id !== editingCareer.id
                    );
                    void persistCatalog(
                      { ...catalog, careers: nextCareers },
                      "Removed tech career."
                    );
                    setEditingCareer(nextCareers[0] || emptyCareer());
                  }}
                  className="p-2 rounded-lg border border-red-200 text-red-600 disabled:opacity-40 cursor-pointer"
                  aria-label="Delete tech career"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="space-y-1">
                <span className="font-semibold">Role Title</span>
                <input
                  type="text"
                  value={editingCareer.title}
                  onChange={(e) =>
                    setEditingCareer({ ...editingCareer, title: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Category</span>
                <select
                  value={editingCareer.category}
                  onChange={(e) =>
                    setEditingCareer({
                      ...editingCareer,
                      category: e.target.value as TechCategory,
                    })
                  }
                  className={INPUT_CLS}
                >
                  <option value="Software Development">Software Development</option>
                  <option value="Artificial Intelligence and Data">
                    Artificial Intelligence and Data
                  </option>
                  <option value="Infrastructure and Security">
                    Infrastructure and Security
                  </option>
                  <option value="Design and Product">Design and Product</option>
                  <option value="Other Technology Paths">Other Technology Paths</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Learning Curve</span>
                <select
                  value={editingCareer.learningCurve}
                  onChange={(e) =>
                    setEditingCareer({
                      ...editingCareer,
                      learningCurve: e.target
                        .value as TechCareerPath["learningCurve"],
                    })
                  }
                  className={INPUT_CLS}
                >
                  <option value="Accessible entry">Accessible entry</option>
                  <option value="Moderate ramp-up">Moderate ramp-up</option>
                  <option value="Deep technical commitment">
                    Deep technical commitment
                  </option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Status</span>
                <select
                  value={editingCareer.enabled === false ? "disabled" : "enabled"}
                  onChange={(e) =>
                    setEditingCareer({
                      ...editingCareer,
                      enabled: e.target.value === "enabled",
                    })
                  }
                  className={INPUT_CLS}
                >
                  <option value="enabled">Active in Pathfinder</option>
                  <option value="disabled">Hidden / Disabled</option>
                </select>
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Description</span>
                <textarea
                  rows={2}
                  value={editingCareer.description}
                  onChange={(e) =>
                    setEditingCareer({
                      ...editingCareer,
                      description: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Honest Difficulty Note</span>
                <input
                  type="text"
                  value={editingCareer.learningDifficultyNote}
                  onChange={(e) =>
                    setEditingCareer({
                      ...editingCareer,
                      learningDifficultyNote: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
            </div>

            <StringListEditor
              label="Typical Tools"
              items={editingCareer.typicalTools}
              onChange={(typicalTools) =>
                setEditingCareer({ ...editingCareer, typicalTools })
              }
            />
            <StringListEditor
              label="Beginner Starter Projects"
              items={editingCareer.beginnerProjects}
              onChange={(beginnerProjects) =>
                setEditingCareer({ ...editingCareer, beginnerProjects })
              }
            />
          </div>
        </div>
      )}

      {/* SUBTAB 3: ACADEMIC COURSES CMS */}
      {subTab === "courses" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className={`lg:col-span-4 ${CARD_CLS} p-4 space-y-2.5 max-h-[640px] overflow-y-auto`}>
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-sm">
                Courses ({catalog.courses.length})
              </span>
              <button
                type="button"
                onClick={() => setEditingCourse(emptyCourse())}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
            {catalog.courses.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setEditingCourse({ ...c })}
                className={`w-full text-left p-2.5 rounded-lg border cursor-pointer ${
                  editingCourse.id === c.id
                    ? "border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/20"
                    : "border-stone-200 dark:border-zinc-800"
                }`}
              >
                <div className="font-semibold truncate">{c.name}</div>
                <div className="text-[11px] text-[#525866] dark:text-zinc-400">
                  {c.faculty}
                </div>
              </button>
            ))}
          </div>

          <div className={`lg:col-span-8 ${CARD_CLS} p-5 space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200 dark:border-zinc-800">
              <h3 className="font-display font-bold text-base">
                {editingCourse.name || "New Academic Course"}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    if (!editingCourse.name.trim()) {
                      toast.error("Course name is required.");
                      return;
                    }
                    const exists = catalog.courses.some(
                      (c) => c.id === editingCourse.id
                    );
                    const nextCourses = exists
                      ? catalog.courses.map((c) =>
                          c.id === editingCourse.id ? editingCourse : c
                        )
                      : [...catalog.courses, editingCourse];
                    void persistCatalog(
                      { ...catalog, courses: nextCourses },
                      `Saved academic course "${editingCourse.name}".`
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Course</span>
                </button>
                <button
                  type="button"
                  disabled={busy || catalog.courses.length <= 1}
                  onClick={() => {
                    const nextCourses = catalog.courses.filter(
                      (c) => c.id !== editingCourse.id
                    );
                    void persistCatalog(
                      { ...catalog, courses: nextCourses },
                      "Removed academic course."
                    );
                    setEditingCourse(nextCourses[0] || emptyCourse());
                  }}
                  className="p-2 rounded-lg border border-red-200 text-red-600 disabled:opacity-40 cursor-pointer"
                  aria-label="Delete course"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="space-y-1">
                <span className="font-semibold">Course Name</span>
                <input
                  type="text"
                  value={editingCourse.name}
                  onChange={(e) =>
                    setEditingCourse({ ...editingCourse, name: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Faculty</span>
                <input
                  type="text"
                  value={editingCourse.faculty}
                  onChange={(e) =>
                    setEditingCourse({ ...editingCourse, faculty: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Description</span>
                <textarea
                  rows={2}
                  value={editingCourse.description}
                  onChange={(e) =>
                    setEditingCourse({
                      ...editingCourse,
                      description: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Direct Entry Summary</span>
                <input
                  type="text"
                  value={editingCourse.directEntrySummary}
                  onChange={(e) =>
                    setEditingCourse({
                      ...editingCourse,
                      directEntrySummary: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
            </div>

            <StringListEditor
              label="Core Required School Subjects"
              items={editingCourse.coreSubjects}
              onChange={(coreSubjects) =>
                setEditingCourse({ ...editingCourse, coreSubjects })
              }
            />
            <StringListEditor
              label="JAMB UTME Subjects"
              items={editingCourse.jambSubjects}
              onChange={(jambSubjects) =>
                setEditingCourse({ ...editingCourse, jambSubjects })
              }
            />
          </div>
        </div>
      )}

      {/* SUBTAB 4: ASSESSMENT QUESTIONS CMS */}
      {subTab === "questions" && editingQuestion && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className={`lg:col-span-4 ${CARD_CLS} p-4 space-y-2`}>
            <div className="font-display font-bold text-sm">
              Assessment Prompts ({catalog.questions.length})
            </div>
            {catalog.questions.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => setEditingQuestion({ ...q })}
                className={`w-full text-left p-2.5 rounded-lg border cursor-pointer ${
                  editingQuestion.id === q.id
                    ? "border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/20"
                    : "border-stone-200 dark:border-zinc-800"
                }`}
              >
                <div className="font-semibold line-clamp-2">{q.prompt}</div>
                <div className="text-[11px] text-[#525866] dark:text-zinc-400">
                  {q.pathway} · {q.enabled ? "Active" : "Disabled"}
                </div>
              </button>
            ))}
          </div>

          <div className={`lg:col-span-8 ${CARD_CLS} p-5 space-y-4`}>
            <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-zinc-800">
              <h3 className="font-display font-bold text-base">
                Edit Question Prompt
              </h3>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  const nextQuestions = catalog.questions.map((q) =>
                    q.id === editingQuestion.id ? editingQuestion : q
                  );
                  void persistCatalog(
                    { ...catalog, questions: nextQuestions },
                    "Saved assessment prompt."
                  );
                }}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Question</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Question Text</span>
                <input
                  type="text"
                  value={editingQuestion.prompt}
                  onChange={(e) =>
                    setEditingQuestion({
                      ...editingQuestion,
                      prompt: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Helper Note (Why we ask this)</span>
                <input
                  type="text"
                  value={editingQuestion.helperNote || ""}
                  onChange={(e) =>
                    setEditingQuestion({
                      ...editingQuestion,
                      helperNote: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="flex items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  checked={editingQuestion.enabled}
                  onChange={(e) =>
                    setEditingQuestion({
                      ...editingQuestion,
                      enabled: e.target.checked,
                    })
                  }
                  className="accent-[#1D4ED8]"
                />
                <span>Enabled in Live Assessment</span>
              </label>
              <label className="flex items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  checked={Boolean(editingQuestion.multiSelect)}
                  onChange={(e) =>
                    setEditingQuestion({
                      ...editingQuestion,
                      multiSelect: e.target.checked,
                    })
                  }
                  className="accent-[#1D4ED8]"
                />
                <span>Allow Multiple Selections</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 5: OFFICIAL KNOWLEDGE SOURCES */}
      {subTab === "sources" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className={`lg:col-span-5 ${CARD_CLS} p-4 space-y-2.5`}>
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-sm">
                Approved Sources ({catalog.knowledgeSources.length})
              </span>
              <button
                type="button"
                onClick={() => setEditingSource(emptySource())}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Source</span>
              </button>
            </div>
            {catalog.knowledgeSources.map((src) => {
              const safeUrl = sanitizeSafeHref(src.url);
              return (
                <div
                  key={src.id}
                  className={`p-3 rounded-lg border space-y-1 ${
                    editingSource.id === src.id
                      ? "border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/20"
                      : "border-stone-200 dark:border-zinc-800"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setEditingSource({ ...src })}
                    className="w-full text-left font-semibold cursor-pointer"
                  >
                    {src.title}
                  </button>
                  <div className="flex items-center justify-between text-[11px] text-[#525866] dark:text-zinc-400">
                    <span>
                      {src.publisher} · {src.status}
                    </span>
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline"
                      >
                        <span>Visit</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className={`lg:col-span-7 ${CARD_CLS} p-5 space-y-4`}>
            <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-zinc-800">
              <h3 className="font-display font-bold text-base">
                {editingSource.title || "New Knowledge Source"}
              </h3>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (!editingSource.title.trim()) {
                    toast.error("Source title is required.");
                    return;
                  }
                  const exists = catalog.knowledgeSources.some(
                    (s) => s.id === editingSource.id
                  );
                  const nextSources = exists
                    ? catalog.knowledgeSources.map((s) =>
                        s.id === editingSource.id ? editingSource : s
                      )
                    : [...catalog.knowledgeSources, editingSource];
                  void persistCatalog(
                    { ...catalog, knowledgeSources: nextSources },
                    "Saved approved source."
                  );
                }}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Source</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Source Title</span>
                <input
                  type="text"
                  value={editingSource.title}
                  onChange={(e) =>
                    setEditingSource({ ...editingSource, title: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Publisher / Institution</span>
                <input
                  type="text"
                  value={editingSource.publisher}
                  onChange={(e) =>
                    setEditingSource({
                      ...editingSource,
                      publisher: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Official URL</span>
                <input
                  type="url"
                  value={editingSource.url}
                  onChange={(e) =>
                    setEditingSource({ ...editingSource, url: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Verification Status</span>
                <select
                  value={editingSource.status}
                  onChange={(e) =>
                    setEditingSource({
                      ...editingSource,
                      status: e.target.value as SourceCurrencyStatus,
                    })
                  }
                  className={INPUT_CLS}
                >
                  <option value="current">Current / Verified</option>
                  <option value="needs-review">Needs Review</option>
                  <option value="outdated">Outdated</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Last Verified Date</span>
                <input
                  type="text"
                  value={editingSource.lastVerified}
                  onChange={(e) =>
                    setEditingSource({
                      ...editingSource,
                      lastVerified: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Relevant Information Covered</span>
                <textarea
                  rows={2}
                  value={editingSource.relevantInfo}
                  onChange={(e) =>
                    setEditingSource({
                      ...editingSource,
                      relevantInfo: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 6: LEARNING RESOURCES */}
      {subTab === "resources" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className={`lg:col-span-5 ${CARD_CLS} p-4 space-y-2.5`}>
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-sm">
                Learning Resources ({catalog.learningResources.length})
              </span>
              <button
                type="button"
                onClick={() => setEditingResource(emptyResource())}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
            {catalog.learningResources.map((res) => (
              <button
                key={res.id}
                type="button"
                onClick={() => setEditingResource({ ...res })}
                className={`w-full text-left p-2.5 rounded-lg border cursor-pointer ${
                  editingResource.id === res.id
                    ? "border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/20"
                    : "border-stone-200 dark:border-zinc-800"
                }`}
              >
                <div className="font-semibold truncate">{res.title}</div>
                <div className="text-[11px] text-[#525866] dark:text-zinc-400">
                  {res.provider} · {res.format}
                </div>
              </button>
            ))}
          </div>

          <div className={`lg:col-span-7 ${CARD_CLS} p-5 space-y-4`}>
            <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-zinc-800">
              <h3 className="font-display font-bold text-base">
                {editingResource.title || "New Learning Resource"}
              </h3>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (!editingResource.title.trim()) {
                    toast.error("Resource title is required.");
                    return;
                  }
                  const exists = catalog.learningResources.some(
                    (r) => r.id === editingResource.id
                  );
                  const nextRes = exists
                    ? catalog.learningResources.map((r) =>
                        r.id === editingResource.id ? editingResource : r
                      )
                    : [...catalog.learningResources, editingResource];
                  void persistCatalog(
                    { ...catalog, learningResources: nextRes },
                    "Saved learning resource."
                  );
                }}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#1D4ED8] text-white font-semibold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Resource</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Title</span>
                <input
                  type="text"
                  value={editingResource.title}
                  onChange={(e) =>
                    setEditingResource({
                      ...editingResource,
                      title: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Provider</span>
                <input
                  type="text"
                  value={editingResource.provider}
                  onChange={(e) =>
                    setEditingResource({
                      ...editingResource,
                      provider: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">URL</span>
                <input
                  type="url"
                  value={editingResource.url}
                  onChange={(e) =>
                    setEditingResource({
                      ...editingResource,
                      url: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Summary</span>
                <textarea
                  rows={2}
                  value={editingResource.summary}
                  onChange={(e) =>
                    setEditingResource({
                      ...editingResource,
                      summary: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
