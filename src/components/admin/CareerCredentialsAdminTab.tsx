import { useEffect, useState, type ChangeEvent } from "react";
import toast from "react-hot-toast";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { sanitizeSafeImageSrc } from "../../lib/urlSafety";
import type {
  AchievementItem,
  EducationItem,
  ExperienceItem,
  PortfolioEntryKind,
  SkillGroup,
  SkillItem,
  TestimonialItem,
} from "../../types/portfolio";
import { CARD_CLS, ConfirmDeleteButton, INPUT_CLS } from "./adminTypes";
import StringListEditor from "./StringListEditor";

type CareerSubTab =
  | "experience"
  | "skills"
  | "education"
  | "achievements"
  | "testimonials";

interface CareerCredentialsAdminTabProps {
  allExperiences: ExperienceItem[];
  allSkillGroups: SkillGroup[];
  allEducation: EducationItem[];
  allAchievements: AchievementItem[];
  allTestimonials: TestimonialItem[];
  busy: boolean;
  setBusy: (b: boolean) => void;
  getAdminIdToken: () => Promise<string>;
  onSaveEntry: <
    T extends { id: string; publishState?: "published" | "draft"; order?: number }
  >(
    kind: PortfolioEntryKind,
    item: T,
    order?: number
  ) => Promise<void>;
  onDeleteEntry: (kind: PortfolioEntryKind, itemId: string) => Promise<void>;
  onReorderEntries: <
    T extends { id: string; publishState?: "published" | "draft"; order?: number }
  >(
    kind: PortfolioEntryKind,
    ordered: T[]
  ) => Promise<void>;
  initialSubTab?: string;
  initialItemId?: string;
}

const emptyExperience = (): ExperienceItem => ({
  id: `exp-${Date.now()}`,
  organization: "",
  role: "",
  period: "2026 – Present",
  location: "Nigeria",
  track: "Professional",
  summary: "",
  highlights: [],
  publishState: "published",
});

const emptySkillGroup = (): SkillGroup => ({
  id: `skill-${Date.now()}`,
  category: "",
  subtitle: "",
  skills: [],
  publishState: "published",
});

const emptyEducation = (): EducationItem => ({
  id: `edu-${Date.now()}`,
  degree: "",
  institution: "",
  period: "2026",
  status: "In Progress",
  details: [],
  publishState: "published",
});

const emptyAchievement = (): AchievementItem => ({
  id: `ach-${Date.now()}`,
  title: "",
  period: "2026",
  detail: "",
  publishState: "published",
});

const emptyTestimonial = (): TestimonialItem => ({
  id: `test-${Date.now()}`,
  name: "",
  role: "",
  organization: "",
  avatar: "/dopics.jpg",
  quote: "",
  context: "Verified testimonial",
  publishState: "published",
});

export default function CareerCredentialsAdminTab({
  allExperiences,
  allSkillGroups,
  allEducation,
  allAchievements,
  allTestimonials,
  busy,
  setBusy,
  getAdminIdToken,
  onSaveEntry,
  onDeleteEntry,
  onReorderEntries,
  initialSubTab,
  initialItemId,
}: CareerCredentialsAdminTabProps) {
  const [subTab, setSubTab] = useState<CareerSubTab>("experience");

  const [editingExp, setEditingExp] = useState<ExperienceItem>(
    allExperiences[0] || emptyExperience()
  );
  const [editingSkillGroup, setEditingSkillGroup] = useState<SkillGroup>(
    allSkillGroups[0] || emptySkillGroup()
  );
  const [editingEdu, setEditingEdu] = useState<EducationItem>(
    allEducation[0] || emptyEducation()
  );
  const [editingAch, setEditingAch] = useState<AchievementItem>(
    allAchievements[0] || emptyAchievement()
  );
  const [editingTest, setEditingTest] = useState<TestimonialItem>(
    allTestimonials[0] || emptyTestimonial()
  );

  useEffect(() => {
    if (
      initialSubTab === "experience" ||
      initialSubTab === "skills" ||
      initialSubTab === "education" ||
      initialSubTab === "achievements" ||
      initialSubTab === "testimonials"
    ) {
      setSubTab(initialSubTab);
    }
    if (!initialItemId) return;
    const exp = allExperiences.find((i) => i.id === initialItemId);
    if (exp) {
      setSubTab("experience");
      setEditingExp({ ...exp });
      return;
    }
    const sg = allSkillGroups.find((i) => i.id === initialItemId);
    if (sg) {
      setSubTab("skills");
      setEditingSkillGroup({ ...sg });
      return;
    }
    const edu = allEducation.find((i) => i.id === initialItemId);
    if (edu) {
      setSubTab("education");
      setEditingEdu({ ...edu });
      return;
    }
    const ach = allAchievements.find((i) => i.id === initialItemId);
    if (ach) {
      setSubTab("achievements");
      setEditingAch({ ...ach });
      return;
    }
    const tst = allTestimonials.find((i) => i.id === initialItemId);
    if (tst) {
      setSubTab("testimonials");
      setEditingTest({ ...tst });
    }
  }, [
    initialSubTab,
    initialItemId,
    allExperiences,
    allSkillGroups,
    allEducation,
    allAchievements,
    allTestimonials,
  ]);

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setBusy(true);
      const token = await getAdminIdToken();
      const formData = new FormData();
      formData.append("image", file);
      const resp = await fetch("/api/media/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = (await resp.json()) as { url?: string; error?: string };
      if (!resp.ok || !data.url) throw new Error(data.error || "Upload failed.");
      setEditingTest((prev) => ({ ...prev, avatar: data.url! }));
      toast.success("Avatar uploaded. Click Save Testimonial to persist.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const handleReorder = async <
    T extends { id: string; publishState?: "published" | "draft"; order?: number }
  >(
    kind: PortfolioEntryKind,
    list: T[],
    idx: number,
    delta: -1 | 1
  ) => {
    const target = idx + delta;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    [next[idx], next[target]] = [next[target], next[idx]];
    try {
      setBusy(true);
      await onReorderEntries(kind, next);
      toast.success("Order updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Reorder failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5 text-xs">
      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: "experience", label: `Experience (${allExperiences.length})` },
            { id: "skills", label: `Skill Groups (${allSkillGroups.length})` },
            { id: "education", label: `Education (${allEducation.length})` },
            { id: "achievements", label: `Achievements (${allAchievements.length})` },
            { id: "testimonials", label: `Testimonials (${allTestimonials.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-3.5 py-2 rounded-lg border font-semibold cursor-pointer whitespace-nowrap ${
              subTab === t.id
                ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                : `${CARD_CLS} text-[#525866] dark:text-zinc-300`
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* EXPERIENCE */}
      {subTab === "experience" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`lg:col-span-5 ${CARD_CLS} p-4 space-y-3 h-fit`}>
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-sm">
                Experience Roles ({allExperiences.length})
              </h2>
              <button
                type="button"
                onClick={() => setEditingExp(emptyExperience())}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Role</span>
              </button>
            </div>
            <div className="space-y-1.5 max-h-[540px] overflow-y-auto">
              {allExperiences.map((item, idx) => (
                <div
                  key={item.id}
                  className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 ${
                    editingExp.id === item.id
                      ? "border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/20"
                      : "border-stone-200 dark:border-zinc-800"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setEditingExp({ ...item })}
                    className="text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <div className="font-semibold text-[#111315] dark:text-white truncate">
                      {item.organization}
                    </div>
                    <div className="text-[11px] text-[#525866] dark:text-zinc-400 truncate">
                      {item.role} · {item.publishState || "published"}
                    </div>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0 || busy}
                      onClick={() =>
                        void handleReorder("experience", allExperiences, idx, -1)
                      }
                      className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === allExperiences.length - 1 || busy}
                      onClick={() =>
                        void handleReorder("experience", allExperiences, idx, 1)
                      }
                      className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        const nextState =
                          (item.publishState || "published") === "published"
                            ? "draft"
                            : "published";
                        await onSaveEntry("experience", {
                          ...item,
                          publishState: nextState,
                        });
                        toast.success(`Set to ${nextState}.`);
                      }}
                      className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 cursor-pointer"
                    >
                      {(item.publishState || "published") === "published" ? (
                        <Eye className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <EyeOff className="w-3 h-3 text-amber-600" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`lg:col-span-7 ${CARD_CLS} p-6 space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200 dark:border-zinc-800">
              <h2 className="font-display font-bold text-base">
                {editingExp.organization
                  ? `Edit: ${editingExp.organization}`
                  : "Create Experience Role"}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    if (!editingExp.organization.trim() || !editingExp.role.trim()) {
                      toast.error("Organization and role are required.");
                      return;
                    }
                    try {
                      setBusy(true);
                      await onSaveEntry("experience", editingExp);
                      toast.success("Experience role saved.");
                    } catch (err) {
                      toast.error(err instanceof Error ? err.message : "Save failed.");
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Role</span>
                </button>
                <ConfirmDeleteButton
                  disabled={busy}
                  onConfirm={async () => {
                    await onDeleteEntry("experience", editingExp.id);
                    toast.success("Experience role deleted.");
                    setEditingExp(
                      allExperiences.find((e) => e.id !== editingExp.id) ||
                        emptyExperience()
                    );
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1">
                <span className="font-semibold">Organization</span>
                <input
                  type="text"
                  value={editingExp.organization}
                  onChange={(e) =>
                    setEditingExp({ ...editingExp, organization: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Role / Title</span>
                <input
                  type="text"
                  value={editingExp.role}
                  onChange={(e) =>
                    setEditingExp({ ...editingExp, role: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Period</span>
                <input
                  type="text"
                  value={editingExp.period}
                  onChange={(e) =>
                    setEditingExp({ ...editingExp, period: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Location</span>
                <input
                  type="text"
                  value={editingExp.location}
                  onChange={(e) =>
                    setEditingExp({ ...editingExp, location: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Experience Track</span>
                <select
                  value={editingExp.track}
                  onChange={(e) =>
                    setEditingExp({
                      ...editingExp,
                      track: e.target.value as ExperienceItem["track"],
                    })
                  }
                  className={INPUT_CLS}
                >
                  <option value="Professional">Professional</option>
                  <option value="Teaching & Mentorship">Teaching &amp; Mentorship</option>
                  <option value="Leadership & Volunteering">
                    Leadership &amp; Volunteering
                  </option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Visibility</span>
                <select
                  value={editingExp.publishState || "published"}
                  onChange={(e) =>
                    setEditingExp({
                      ...editingExp,
                      publishState: e.target.value as "published" | "draft",
                    })
                  }
                  className={INPUT_CLS}
                >
                  <option value="published">Published (Public)</option>
                  <option value="draft">Draft (Private Only)</option>
                </select>
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Summary</span>
                <textarea
                  rows={2}
                  value={editingExp.summary}
                  onChange={(e) =>
                    setEditingExp({ ...editingExp, summary: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
            </div>

            <StringListEditor
              label="Key Highlights / Achievements"
              items={editingExp.highlights || []}
              onChange={(highlights) =>
                setEditingExp({ ...editingExp, highlights })
              }
              placeholder="Add bullet point..."
            />
          </div>
        </div>
      )}

      {/* SKILL GROUPS & NESTED SKILLS */}
      {subTab === "skills" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`lg:col-span-4 ${CARD_CLS} p-4 space-y-3 h-fit`}>
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-sm">
                Skill Groups ({allSkillGroups.length})
              </h2>
              <button
                type="button"
                onClick={() => setEditingSkillGroup(emptySkillGroup())}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Group</span>
              </button>
            </div>
            <div className="space-y-1.5">
              {allSkillGroups.map((sg, idx) => (
                <div
                  key={sg.id}
                  className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 ${
                    editingSkillGroup.id === sg.id
                      ? "border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/20"
                      : "border-stone-200 dark:border-zinc-800"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setEditingSkillGroup({ ...sg })}
                    className="text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <div className="font-semibold text-[#111315] dark:text-white truncate">
                      {sg.category}
                    </div>
                    <div className="text-[11px] text-[#525866] dark:text-zinc-400">
                      {sg.skills.length} skills · {sg.publishState || "published"}
                    </div>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0 || busy}
                      onClick={() =>
                        void handleReorder("skill_group", allSkillGroups, idx, -1)
                      }
                      className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === allSkillGroups.length - 1 || busy}
                      onClick={() =>
                        void handleReorder("skill_group", allSkillGroups, idx, 1)
                      }
                      className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`lg:col-span-8 ${CARD_CLS} p-6 space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200 dark:border-zinc-800">
              <h2 className="font-display font-bold text-base">
                {editingSkillGroup.category
                  ? `Edit Group: ${editingSkillGroup.category}`
                  : "New Skill Group"}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    if (!editingSkillGroup.category.trim()) {
                      toast.error("Category name is required.");
                      return;
                    }
                    try {
                      setBusy(true);
                      await onSaveEntry("skill_group", editingSkillGroup);
                      toast.success("Skill group saved.");
                    } catch (err) {
                      toast.error(err instanceof Error ? err.message : "Save failed.");
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Group</span>
                </button>
                <ConfirmDeleteButton
                  disabled={busy}
                  onConfirm={async () => {
                    await onDeleteEntry("skill_group", editingSkillGroup.id);
                    toast.success("Skill group deleted.");
                    setEditingSkillGroup(
                      allSkillGroups.find((s) => s.id !== editingSkillGroup.id) ||
                        emptySkillGroup()
                    );
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Category Heading</span>
                <input
                  type="text"
                  value={editingSkillGroup.category}
                  onChange={(e) =>
                    setEditingSkillGroup({
                      ...editingSkillGroup,
                      category: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Visibility</span>
                <select
                  value={editingSkillGroup.publishState || "published"}
                  onChange={(e) =>
                    setEditingSkillGroup({
                      ...editingSkillGroup,
                      publishState: e.target.value as "published" | "draft",
                    })
                  }
                  className={INPUT_CLS}
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </label>
              <label className="space-y-1 sm:col-span-3">
                <span className="font-semibold">Subtitle</span>
                <input
                  type="text"
                  value={editingSkillGroup.subtitle}
                  onChange={(e) =>
                    setEditingSkillGroup({
                      ...editingSkillGroup,
                      subtitle: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
            </div>

            {/* Individual Skills inside Group */}
            <div className="pt-2 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">
                  Skills in This Group ({editingSkillGroup.skills.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setEditingSkillGroup({
                      ...editingSkillGroup,
                      skills: [
                        ...editingSkillGroup.skills,
                        {
                          name: "New Skill",
                          evidenceLevel: "Working Knowledge",
                          evidenceNote: "Describe real-world usage or proof.",
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Skill</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {editingSkillGroup.skills.map((sk, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#FAF8F5] dark:bg-[#0D1015] space-y-2"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={sk.name}
                        onChange={(e) => {
                          const next = [...editingSkillGroup.skills];
                          next[idx] = { ...sk, name: e.target.value };
                          setEditingSkillGroup({
                            ...editingSkillGroup,
                            skills: next,
                          });
                        }}
                        placeholder="Skill Name"
                        className={`sm:col-span-5 ${INPUT_CLS}`}
                      />
                      <select
                        value={sk.evidenceLevel}
                        onChange={(e) => {
                          const next = [...editingSkillGroup.skills];
                          next[idx] = {
                            ...sk,
                            evidenceLevel: e.target
                              .value as SkillItem["evidenceLevel"],
                          };
                          setEditingSkillGroup({
                            ...editingSkillGroup,
                            skills: next,
                          });
                        }}
                        className={`sm:col-span-5 ${INPUT_CLS}`}
                      >
                        <option value="Production & Applied">
                          Production &amp; Applied
                        </option>
                        <option value="Working Knowledge">Working Knowledge</option>
                        <option value="Active Study & Research">
                          Active Study &amp; Research
                        </option>
                      </select>
                      <div className="sm:col-span-2 flex items-center justify-end gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            const next = [...editingSkillGroup.skills];
                            [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                            setEditingSkillGroup({
                              ...editingSkillGroup,
                              skills: next,
                            });
                          }}
                          className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingSkillGroup({
                              ...editingSkillGroup,
                              skills: editingSkillGroup.skills.filter(
                                (_, i) => i !== idx
                              ),
                            })
                          }
                          className="p-1.5 rounded border border-red-200 text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={sk.evidenceNote}
                      onChange={(e) => {
                        const next = [...editingSkillGroup.skills];
                        next[idx] = { ...sk, evidenceNote: e.target.value };
                        setEditingSkillGroup({
                          ...editingSkillGroup,
                          skills: next,
                        });
                      }}
                      placeholder="Evidence Note"
                      className={INPUT_CLS}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDUCATION */}
      {subTab === "education" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`lg:col-span-4 ${CARD_CLS} p-4 space-y-3 h-fit`}>
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-sm">
                Education ({allEducation.length})
              </h2>
              <button
                type="button"
                onClick={() => setEditingEdu(emptyEducation())}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New</span>
              </button>
            </div>
            <div className="space-y-1.5">
              {allEducation.map((edu, idx) => (
                <div
                  key={edu.id}
                  className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 ${
                    editingEdu.id === edu.id
                      ? "border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/20"
                      : "border-stone-200 dark:border-zinc-800"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setEditingEdu({ ...edu })}
                    className="text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <div className="font-semibold text-[#111315] dark:text-white truncate">
                      {edu.degree}
                    </div>
                    <div className="text-[11px] text-[#525866] dark:text-zinc-400 truncate">
                      {edu.period}
                    </div>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0 || busy}
                      onClick={() =>
                        void handleReorder("education", allEducation, idx, -1)
                      }
                      className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`lg:col-span-8 ${CARD_CLS} p-6 space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200 dark:border-zinc-800">
              <h2 className="font-display font-bold text-base">
                {editingEdu.degree || "New Education Entry"}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    if (!editingEdu.degree.trim() || !editingEdu.institution.trim()) {
                      toast.error("Degree and institution are required.");
                      return;
                    }
                    try {
                      setBusy(true);
                      await onSaveEntry("education", editingEdu);
                      toast.success("Education saved.");
                    } catch (err) {
                      toast.error(err instanceof Error ? err.message : "Save failed.");
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Education</span>
                </button>
                <ConfirmDeleteButton
                  disabled={busy}
                  onConfirm={async () => {
                    await onDeleteEntry("education", editingEdu.id);
                    toast.success("Education entry deleted.");
                    setEditingEdu(
                      allEducation.find((e) => e.id !== editingEdu.id) ||
                        emptyEducation()
                    );
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Degree / Program</span>
                <input
                  type="text"
                  value={editingEdu.degree}
                  onChange={(e) =>
                    setEditingEdu({ ...editingEdu, degree: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Institution</span>
                <input
                  type="text"
                  value={editingEdu.institution}
                  onChange={(e) =>
                    setEditingEdu({ ...editingEdu, institution: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Period</span>
                <input
                  type="text"
                  value={editingEdu.period}
                  onChange={(e) =>
                    setEditingEdu({ ...editingEdu, period: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Visibility</span>
                <select
                  value={editingEdu.publishState || "published"}
                  onChange={(e) =>
                    setEditingEdu({
                      ...editingEdu,
                      publishState: e.target.value as "published" | "draft",
                    })
                  }
                  className={INPUT_CLS}
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Status / Distinction</span>
                <input
                  type="text"
                  value={editingEdu.status}
                  onChange={(e) =>
                    setEditingEdu({ ...editingEdu, status: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
            </div>

            <StringListEditor
              label="Academic Highlights & Thesis Notes"
              items={editingEdu.details || []}
              onChange={(details) => setEditingEdu({ ...editingEdu, details })}
            />
          </div>
        </div>
      )}

      {/* ACHIEVEMENTS */}
      {subTab === "achievements" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`lg:col-span-5 ${CARD_CLS} p-4 space-y-3 h-fit`}>
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-sm">
                Honours &amp; Awards ({allAchievements.length})
              </h2>
              <button
                type="button"
                onClick={() => setEditingAch(emptyAchievement())}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New</span>
              </button>
            </div>
            <div className="space-y-1.5">
              {allAchievements.map((ach, idx) => (
                <div
                  key={ach.id}
                  className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 ${
                    editingAch.id === ach.id
                      ? "border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/20"
                      : "border-stone-200 dark:border-zinc-800"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setEditingAch({ ...ach })}
                    className="text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <div className="font-semibold text-[#111315] dark:text-white truncate">
                      {ach.title}
                    </div>
                    <div className="text-[11px] text-[#525866] dark:text-zinc-400">
                      {ach.period} · {ach.publishState || "published"}
                    </div>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0 || busy}
                      onClick={() =>
                        void handleReorder("achievement", allAchievements, idx, -1)
                      }
                      className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === allAchievements.length - 1 || busy}
                      onClick={() =>
                        void handleReorder("achievement", allAchievements, idx, 1)
                      }
                      className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`lg:col-span-7 ${CARD_CLS} p-6 space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200 dark:border-zinc-800">
              <h2 className="font-display font-bold text-base">
                {editingAch.title || "New Achievement"}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    if (!editingAch.title.trim()) {
                      toast.error("Title is required.");
                      return;
                    }
                    try {
                      setBusy(true);
                      await onSaveEntry("achievement", editingAch);
                      toast.success("Achievement saved.");
                    } catch (err) {
                      toast.error(err instanceof Error ? err.message : "Save failed.");
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
                <ConfirmDeleteButton
                  disabled={busy}
                  onConfirm={async () => {
                    await onDeleteEntry("achievement", editingAch.id);
                    toast.success("Achievement deleted.");
                    setEditingAch(
                      allAchievements.find((a) => a.id !== editingAch.id) ||
                        emptyAchievement()
                    );
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Title</span>
                <input
                  type="text"
                  value={editingAch.title}
                  onChange={(e) =>
                    setEditingAch({ ...editingAch, title: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Period / Year</span>
                <input
                  type="text"
                  value={editingAch.period}
                  onChange={(e) =>
                    setEditingAch({ ...editingAch, period: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Visibility</span>
                <select
                  value={editingAch.publishState || "published"}
                  onChange={(e) =>
                    setEditingAch({
                      ...editingAch,
                      publishState: e.target.value as "published" | "draft",
                    })
                  }
                  className={INPUT_CLS}
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Details</span>
                <textarea
                  rows={3}
                  value={editingAch.detail}
                  onChange={(e) =>
                    setEditingAch({ ...editingAch, detail: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* TESTIMONIALS */}
      {subTab === "testimonials" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`lg:col-span-4 ${CARD_CLS} p-4 space-y-3 h-fit`}>
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-sm">
                Testimonials ({allTestimonials.length})
              </h2>
              <button
                type="button"
                onClick={() => setEditingTest(emptyTestimonial())}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New</span>
              </button>
            </div>
            <div className="space-y-1.5">
              {allTestimonials.map((t, idx) => (
                <div
                  key={t.id}
                  className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 ${
                    editingTest.id === t.id
                      ? "border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/20"
                      : "border-stone-200 dark:border-zinc-800"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setEditingTest({ ...t })}
                    className="text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <div className="font-semibold text-[#111315] dark:text-white truncate">
                      {t.name}
                    </div>
                    <div className="text-[11px] text-[#525866] dark:text-zinc-400 truncate">
                      {t.role} · {t.publishState || "published"}
                    </div>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0 || busy}
                      onClick={() =>
                        void handleReorder("testimonial", allTestimonials, idx, -1)
                      }
                      className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`lg:col-span-8 ${CARD_CLS} p-6 space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200 dark:border-zinc-800">
              <h2 className="font-display font-bold text-base">
                {editingTest.name || "New Testimonial"}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    if (!editingTest.name.trim() || !editingTest.quote.trim()) {
                      toast.error("Name and quote are required.");
                      return;
                    }
                    try {
                      setBusy(true);
                      await onSaveEntry("testimonial", editingTest);
                      toast.success("Testimonial saved.");
                    } catch (err) {
                      toast.error(err instanceof Error ? err.message : "Save failed.");
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
                <ConfirmDeleteButton
                  disabled={busy}
                  onConfirm={async () => {
                    await onDeleteEntry("testimonial", editingTest.id);
                    toast.success("Testimonial deleted.");
                    setEditingTest(
                      allTestimonials.find((t) => t.id !== editingTest.id) ||
                        emptyTestimonial()
                    );
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1">
                <span className="font-semibold">Person Name</span>
                <input
                  type="text"
                  value={editingTest.name}
                  onChange={(e) =>
                    setEditingTest({ ...editingTest, name: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Role / Relationship</span>
                <input
                  type="text"
                  value={editingTest.role}
                  onChange={(e) =>
                    setEditingTest({ ...editingTest, role: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Organization</span>
                <input
                  type="text"
                  value={editingTest.organization}
                  onChange={(e) =>
                    setEditingTest({
                      ...editingTest,
                      organization: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Visibility</span>
                <select
                  value={editingTest.publishState || "published"}
                  onChange={(e) =>
                    setEditingTest({
                      ...editingTest,
                      publishState: e.target.value as "published" | "draft",
                    })
                  }
                  className={INPUT_CLS}
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Attribution / Context Note</span>
                <input
                  type="text"
                  value={editingTest.context}
                  onChange={(e) =>
                    setEditingTest({ ...editingTest, context: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Quote</span>
                <textarea
                  rows={3}
                  value={editingTest.quote}
                  onChange={(e) =>
                    setEditingTest({ ...editingTest, quote: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
            </div>

            <div className="p-4 rounded-xl border border-dashed border-stone-300 dark:border-zinc-700 bg-[#FAF8F5] dark:bg-[#0D1015] flex flex-wrap items-center gap-4">
              {sanitizeSafeImageSrc(editingTest.avatar) && (
                <img
                  src={sanitizeSafeImageSrc(editingTest.avatar) || ""}
                  alt={editingTest.name || "Avatar preview"}
                  className="w-12 h-12 rounded-full object-cover border border-stone-200 dark:border-zinc-700"
                />
              )}
              <label className="inline-flex items-center gap-2 px-3.5 py-2 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Avatar</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
              </label>
              <input
                type="text"
                value={editingTest.avatar}
                onChange={(e) =>
                  setEditingTest({ ...editingTest, avatar: e.target.value })
                }
                placeholder="/avatars/... or https://..."
                className={`flex-1 min-w-[200px] ${INPUT_CLS}`}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
