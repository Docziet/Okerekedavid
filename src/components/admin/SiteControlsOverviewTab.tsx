import { useEffect, useState, type ChangeEvent } from "react";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { DEFAULT_EDITABLE_PROFILE } from "../../data/portfolioData";
import { sanitizeSafeHref, sanitizeSafeImageSrc } from "../../lib/urlSafety";
import type { PortfolioBackupBundle } from "../../hooks/usePortfolioStore";
import type {
  CertificationItem,
  DiscrepancyItem,
  EditableProfileData,
  LeadershipImpactItem,
  PortfolioEntryKind,
  PortfolioInsight,
  PortfolioTombstone,
  ProjectCaseStudy,
  RecommendedProject,
  ResearchItem,
  SectionVisibilityConfig,
  VerificationTier,
} from "../../types/portfolio";
import { CARD_CLS, ConfirmDeleteButton, INPUT_CLS } from "./adminTypes";
import StringListEditor from "./StringListEditor";

interface SiteControlsOverviewTabProps {
  editableProfile: EditableProfileData;
  allProjects: ProjectCaseStudy[];
  allCompactCount: number;
  allLeadership?: LeadershipImpactItem[];
  allResearch: ResearchItem[];
  allCertifications: CertificationItem[];
  allInsights: PortfolioInsight[];
  allRoadmap: RecommendedProject[];
  allDiscrepancies: DiscrepancyItem[];
  dbTombstones: PortfolioTombstone[];
  busy: boolean;
  setBusy: (b: boolean) => void;
  onSaveProfile: (profile: EditableProfileData) => Promise<void>;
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
  onRestoreTombstone: (tombstoneId: string) => Promise<void>;
  onExportBackup: () => PortfolioBackupBundle;
  onImportBackup: (bundle: Partial<PortfolioBackupBundle>) => Promise<void>;
  initialSubTab?: string;
}

const SECTION_LABELS: Array<{ key: keyof SectionVisibilityConfig; label: string }> = [
  { key: "about", label: "About & Career Focus" },
  { key: "projects", label: "Projects & Case Studies" },
  { key: "leadership", label: "Leadership, Community & Impact" },
  { key: "research", label: "Academic Research" },
  { key: "insights", label: "Insights & Notes" },
  { key: "experience", label: "Experience & Testimonials" },
  { key: "skills", label: "Skills & Tech Stack" },
  { key: "education", label: "Education & Achievements" },
  { key: "certifications", label: "Visual Certifications" },
  { key: "strategy", label: "Verification & Roadmap" },
  { key: "pathfinder", label: "Pathfinder AI Spotlight" },
  { key: "contact", label: "Contact Section" },
];

const emptyRoadmap = (): RecommendedProject => ({
  id: `road-${Date.now()}`,
  title: "",
  priority: "Next Milestone",
  whyItMatters: "",
  skillsDemonstrated: [],
  careerTarget: "AI Engineering",
  publishState: "published",
});

const emptyAudit = (): DiscrepancyItem => ({
  id: `audit-${Date.now()}`,
  topic: "",
  tier: "Under Active Development",
  sourcesFound: "",
  currentDisplay: "",
  actionNeeded: "",
  publishState: "published",
});

export default function SiteControlsOverviewTab({
  editableProfile,
  allProjects,
  allCompactCount,
  allLeadership = [],
  allResearch,
  allCertifications,
  allInsights,
  allRoadmap,
  allDiscrepancies,
  dbTombstones,
  busy,
  setBusy,
  onSaveProfile,
  onSaveEntry,
  onDeleteEntry,
  onReorderEntries,
  onRestoreTombstone,
  onExportBackup,
  onImportBackup,
  initialSubTab,
}: SiteControlsOverviewTabProps) {
  const [strategyMode, setStrategyMode] = useState<"visibility" | "roadmap" | "audit" | "trash">("visibility");
  const [editingRoadmap, setEditingRoadmap] = useState<RecommendedProject>(
    allRoadmap[0] || emptyRoadmap()
  );
  const [editingAudit, setEditingAudit] = useState<DiscrepancyItem>(
    allDiscrepancies[0] || emptyAudit()
  );

  useEffect(() => {
    if (
      initialSubTab === "visibility" ||
      initialSubTab === "roadmap" ||
      initialSubTab === "audit" ||
      initialSubTab === "trash"
    ) {
      setStrategyMode(initialSubTab);
    }
  }, [initialSubTab]);

  const visibility: SectionVisibilityConfig = {
    ...DEFAULT_EDITABLE_PROFILE.sectionVisibility!,
    ...(editableProfile.sectionVisibility || {}),
  };

  const toggleSection = async (key: keyof SectionVisibilityConfig) => {
    try {
      setBusy(true);
      await onSaveProfile({
        ...editableProfile,
        sectionVisibility: {
          ...visibility,
          [key]: !visibility[key],
        },
      });
      toast.success(`Updated visibility for "${key}".`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update visibility.");
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadBackup = () => {
    const bundle = onExportBackup();
    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded JSON portfolio backup.");
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setBusy(true);
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<PortfolioBackupBundle>;
      if (!parsed || typeof parsed !== "object") {
        throw new Error("Invalid backup JSON format.");
      }
      await onImportBackup(parsed);
      toast.success("Restored portfolio items from JSON backup.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Import failed.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const projectsMissingScreenshots = allProjects.filter(
    (p) => !p.gallery || p.gallery.length === 0
  ).length;
  const researchMissingLinks = allResearch.filter(
    (r) => !sanitizeSafeHref(r.driveUrl)
  ).length;
  const certsMissingScans = allCertifications.filter(
    (c) => !sanitizeSafeImageSrc(c.imageUrl)
  ).length;

  return (
    <div className="space-y-6 text-xs">
      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        <div className={`${CARD_CLS} p-4`}>
          <div className="text-[#525866] dark:text-zinc-400">Projects</div>
          <div className="font-display text-2xl font-bold mt-1">
            {allProjects.length} + {allCompactCount}
          </div>
          <div className="text-[11px] text-[#525866] dark:text-zinc-400">
            Case studies + compact
          </div>
        </div>
        <div className={`${CARD_CLS} p-4`}>
          <div className="text-[#525866] dark:text-zinc-400">Leadership</div>
          <div className="font-display text-2xl font-bold text-[#1D4ED8] dark:text-blue-400 mt-1">
            {allLeadership.length}
          </div>
          <div className="text-[11px] text-[#525866] dark:text-zinc-400">
            Events &amp; Roles
          </div>
        </div>
        <div className={`${CARD_CLS} p-4`}>
          <div className="text-[#525866] dark:text-zinc-400">Missing Screens</div>
          <div className="font-display text-2xl font-bold text-amber-600 mt-1">
            {projectsMissingScreenshots}
          </div>
          <div className="text-[11px] text-[#525866] dark:text-zinc-400">
            Upload in Media Manager
          </div>
        </div>
        <div className={`${CARD_CLS} p-4`}>
          <div className="text-[#525866] dark:text-zinc-400">Research Drive</div>
          <div className="font-display text-2xl font-bold text-amber-600 mt-1">
            {researchMissingLinks}
          </div>
          <div className="text-[11px] text-[#525866] dark:text-zinc-400">
            of {allResearch.length} missing URL
          </div>
        </div>
        <div className={`${CARD_CLS} p-4`}>
          <div className="text-[#525866] dark:text-zinc-400">Certs Scans</div>
          <div className="font-display text-2xl font-bold text-amber-600 mt-1">
            {certsMissingScans}
          </div>
          <div className="text-[11px] text-[#525866] dark:text-zinc-400">
            of {allCertifications.length} missing scan
          </div>
        </div>
        <div className={`${CARD_CLS} p-4`}>
          <div className="text-[#525866] dark:text-zinc-400">Insights</div>
          <div className="font-display text-2xl font-bold mt-1">
            {allInsights.length}
          </div>
          <div className="text-[11px] text-[#525866] dark:text-zinc-400">
            {allInsights.filter((i) => i.publishState === "draft").length} Drafts
          </div>
        </div>
        <div className={`${CARD_CLS} p-4`}>
          <div className="text-[#525866] dark:text-zinc-400">Deleted Defaults</div>
          <div className="font-display text-2xl font-bold mt-1">
            {dbTombstones.length}
          </div>
          <div className="text-[11px] text-[#525866] dark:text-zinc-400">
            Restorable in Trash
          </div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "visibility", label: "Section Visibility & Backup" },
              { id: "roadmap", label: `Career Roadmap (${allRoadmap.length})` },
              { id: "audit", label: `Verification Audit (${allDiscrepancies.length})` },
              { id: "trash", label: `Deleted Defaults Trash (${dbTombstones.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setStrategyMode(t.id)}
              className={`px-3.5 py-2 rounded-lg border font-semibold cursor-pointer ${
                strategyMode === t.id
                  ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                  : `${CARD_CLS} text-[#525866] dark:text-zinc-300`
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {strategyMode === "visibility" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`lg:col-span-7 ${CARD_CLS} p-6 space-y-4`}>
            <div>
              <h2 className="font-display font-bold text-base">
                Public Page Section Visibility
              </h2>
              <p className="text-[#525866] dark:text-zinc-400 mt-0.5">
                Hide or show entire portfolio sections live without editing any code.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SECTION_LABELS.map((sec) => {
                const enabled = visibility[sec.key] !== false;
                return (
                  <button
                    key={sec.key}
                    type="button"
                    disabled={busy}
                    onClick={() => void toggleSection(sec.key)}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      enabled
                        ? "border-emerald-300 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20"
                        : "border-stone-200 dark:border-zinc-800 bg-[#FAF8F5] dark:bg-[#0D1015] opacity-75"
                    }`}
                  >
                    <span className="font-semibold text-[#111315] dark:text-white">
                      {sec.label}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono-nums text-[11px] font-semibold">
                      {enabled ? (
                        <>
                          <Eye className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700 dark:text-emerald-400">
                            Visible
                          </span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5 text-amber-600" />
                          <span className="text-amber-600">Hidden</span>
                        </>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={`lg:col-span-5 ${CARD_CLS} p-6 space-y-4`}>
            <h2 className="font-display font-bold text-base">
              JSON Backup &amp; Restore
            </h2>
            <p className="text-[#525866] dark:text-zinc-400 leading-relaxed">
              Export your complete portfolio (profile, projects, research, experience,
              skills, education, certifications, testimonials, roadmap) as a single JSON
              file or restore from an earlier snapshot.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Full Backup (.json)</span>
              </button>
              <label className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold border border-stone-300 dark:border-zinc-700 rounded-lg cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Import JSON Backup</span>
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={handleImportFile}
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {strategyMode === "roadmap" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`lg:col-span-5 ${CARD_CLS} p-4 space-y-3 h-fit`}>
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-sm">
                Roadmap Milestones ({allRoadmap.length})
              </h2>
              <button
                type="button"
                onClick={() => setEditingRoadmap(emptyRoadmap())}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New</span>
              </button>
            </div>
            <div className="space-y-1.5">
              {allRoadmap.map((r, idx) => (
                <div
                  key={r.id}
                  className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 ${
                    editingRoadmap.id === r.id
                      ? "border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/20"
                      : "border-stone-200 dark:border-zinc-800"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setEditingRoadmap({ ...r })}
                    className="text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <div className="font-semibold truncate">{r.title}</div>
                    <div className="text-[11px] text-[#525866] dark:text-zinc-400">
                      {r.priority} · {r.careerTarget}
                    </div>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0 || busy}
                      onClick={() => {
                        const next = [...allRoadmap];
                        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                        void onReorderEntries("roadmap", next);
                      }}
                      className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === allRoadmap.length - 1 || busy}
                      onClick={() => {
                        const next = [...allRoadmap];
                        [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                        void onReorderEntries("roadmap", next);
                      }}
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
                {editingRoadmap.title || "New Roadmap Milestone"}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    if (!editingRoadmap.title.trim()) {
                      toast.error("Title is required.");
                      return;
                    }
                    try {
                      setBusy(true);
                      await onSaveEntry("roadmap", editingRoadmap);
                      toast.success("Roadmap item saved.");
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
                    await onDeleteEntry("roadmap", editingRoadmap.id);
                    toast.success("Roadmap item deleted.");
                    setEditingRoadmap(
                      allRoadmap.find((r) => r.id !== editingRoadmap.id) ||
                        emptyRoadmap()
                    );
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Milestone Title</span>
                <input
                  type="text"
                  value={editingRoadmap.title}
                  onChange={(e) =>
                    setEditingRoadmap({ ...editingRoadmap, title: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Priority</span>
                <select
                  value={editingRoadmap.priority}
                  onChange={(e) =>
                    setEditingRoadmap({
                      ...editingRoadmap,
                      priority: e.target.value as RecommendedProject["priority"],
                    })
                  }
                  className={INPUT_CLS}
                >
                  <option value="Immediate Priority">Immediate Priority</option>
                  <option value="Next Milestone">Next Milestone</option>
                  <option value="Capstone">Capstone</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Career Target</span>
                <select
                  value={editingRoadmap.careerTarget}
                  onChange={(e) =>
                    setEditingRoadmap({
                      ...editingRoadmap,
                      careerTarget: e.target
                        .value as RecommendedProject["careerTarget"],
                    })
                  }
                  className={INPUT_CLS}
                >
                  <option value="Frontend Engineering">Frontend Engineering</option>
                  <option value="AI Engineering">AI Engineering</option>
                  <option value="Full-Stack Product">Full-Stack Product</option>
                </select>
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Why It Matters</span>
                <textarea
                  rows={3}
                  value={editingRoadmap.whyItMatters}
                  onChange={(e) =>
                    setEditingRoadmap({
                      ...editingRoadmap,
                      whyItMatters: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
            </div>
            <StringListEditor
              label="Skills Demonstrated"
              items={editingRoadmap.skillsDemonstrated || []}
              onChange={(skillsDemonstrated) =>
                setEditingRoadmap({ ...editingRoadmap, skillsDemonstrated })
              }
            />
          </div>
        </div>
      )}

      {strategyMode === "audit" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`lg:col-span-5 ${CARD_CLS} p-4 space-y-3 h-fit`}>
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-sm inline-flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Audit Records ({allDiscrepancies.length})</span>
              </h2>
              <button
                type="button"
                onClick={() => setEditingAudit(emptyAudit())}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New</span>
              </button>
            </div>
            <div className="space-y-1.5">
              {allDiscrepancies.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setEditingAudit({ ...a })}
                  className={`w-full text-left p-2.5 rounded-lg border cursor-pointer ${
                    editingAudit.id === a.id
                      ? "border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/20"
                      : "border-stone-200 dark:border-zinc-800"
                  }`}
                >
                  <div className="font-semibold truncate">{a.topic}</div>
                  <div className="text-[11px] text-[#525866] dark:text-zinc-400">
                    {a.tier}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className={`lg:col-span-7 ${CARD_CLS} p-6 space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200 dark:border-zinc-800">
              <h2 className="font-display font-bold text-base">
                {editingAudit.topic || "New Verification Audit Note"}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    if (!editingAudit.topic.trim()) {
                      toast.error("Topic is required.");
                      return;
                    }
                    try {
                      setBusy(true);
                      await onSaveEntry("audit", editingAudit);
                      toast.success("Audit item saved.");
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
                    await onDeleteEntry("audit", editingAudit.id);
                    toast.success("Audit item deleted.");
                    setEditingAudit(
                      allDiscrepancies.find((a) => a.id !== editingAudit.id) ||
                        emptyAudit()
                    );
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Topic</span>
                <input
                  type="text"
                  value={editingAudit.topic}
                  onChange={(e) =>
                    setEditingAudit({ ...editingAudit, topic: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Verification Tier</span>
                <select
                  value={editingAudit.tier}
                  onChange={(e) =>
                    setEditingAudit({
                      ...editingAudit,
                      tier: e.target.value as VerificationTier,
                    })
                  }
                  className={INPUT_CLS}
                >
                  <option value="User-Confirmed">User-Confirmed</option>
                  <option value="Independently Verified">Independently Verified</option>
                  <option value="Extracted from Research Document">
                    Extracted from Research Document
                  </option>
                  <option value="Under Active Development">
                    Under Active Development
                  </option>
                  <option value="Awaiting Evidence">Awaiting Evidence</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Visibility</span>
                <select
                  value={editingAudit.publishState || "published"}
                  onChange={(e) =>
                    setEditingAudit({
                      ...editingAudit,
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
                <span className="font-semibold">Sources Found</span>
                <textarea
                  rows={2}
                  value={editingAudit.sourcesFound}
                  onChange={(e) =>
                    setEditingAudit({ ...editingAudit, sourcesFound: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Current Display</span>
                <textarea
                  rows={2}
                  value={editingAudit.currentDisplay}
                  onChange={(e) =>
                    setEditingAudit({
                      ...editingAudit,
                      currentDisplay: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Action Needed</span>
                <textarea
                  rows={2}
                  value={editingAudit.actionNeeded}
                  onChange={(e) =>
                    setEditingAudit({
                      ...editingAudit,
                      actionNeeded: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {strategyMode === "trash" && (
        <div className={`${CARD_CLS} p-6 space-y-4`}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-base">
                Deleted Built-in Portfolio Items ({dbTombstones.length})
              </h2>
              <p className="text-[#525866] dark:text-zinc-400 mt-0.5">
                Any built-in default item you deleted is recorded here so it stays
                deleted across reloads. Restore any item in one click.
              </p>
            </div>
          </div>

          {dbTombstones.length === 0 ? (
            <div className="p-8 rounded-xl border border-dashed border-stone-200 dark:border-zinc-800 text-center text-[#525866] dark:text-zinc-400">
              <Trash2 className="w-6 h-6 mx-auto mb-2 opacity-50" />
              No built-in default items are currently in Trash.
            </div>
          ) : (
            <div className="divide-y divide-stone-200 dark:divide-zinc-800">
              {dbTombstones.map((t) => (
                <div
                  key={t.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-semibold text-[#111315] dark:text-white">
                      {t.targetId}
                    </div>
                    <div className="text-[11px] font-mono-nums text-[#525866] dark:text-zinc-400">
                      Kind: {t.entityKind}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      await onRestoreTombstone(t.id);
                      toast.success(`Restored "${t.targetId}".`);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore Default Item</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
