import { useEffect, useState, type ChangeEvent } from "react";
import toast from "react-hot-toast";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Copy,
  Eye,
  EyeOff,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { sanitizeSafeHref } from "../../lib/urlSafety";
import { createDuplicateProjectDraft } from "../../utils/portfolioHelpers";
import type {
  CompactProject,
  GalleryLayoutStyle,
  PortfolioSection,
  ProjectCaseStudy,
  ProjectCategory,
  ProjectStatus,
  VerificationTier,
  VisualMockupType,
} from "../../types/portfolio";
import CaseStudyModal from "../CaseStudyModal";
import { CARD_CLS, ConfirmDeleteButton, INPUT_CLS } from "./adminTypes";
import StringListEditor from "./StringListEditor";

export const emptyNewProject = (): ProjectCaseStudy => ({
  id: `project-${Date.now()}`,
  title: "",
  subtitle: "",
  portfolioSection: "under-development",
  category: "Software Development",
  tags: [],
  status: "In Development",
  publishState: "draft",
  featured: false,
  year: "2026",
  role: "Developer & Product Designer",
  summary: "",
  liveUrl: "",
  secondaryUrl: "",
  prototypeUrl: "",
  videoUrl: "",
  repoUrl: "",
  mockupType: "skillpath",
  isConceptualMockup: true,
  layoutStyle: "hero-split",
  gallery: [],
  technologies: [],
  visualIdentityNote: "",
  disclaimerNote: "",
  verificationTier: "User-Confirmed",
  links: [],
  overview: "",
  problemStatement: "",
  objectives: [],
  researchDiscovery: "",
  targetUsers: "",
  motivation: "",
  designApproach: "",
  designDecisions: [],
  technicalImplementation: "",
  architecture: "",
  keyFeatures: { implemented: [], developing: [], planned: [] },
  challenges: [],
  solutions: [],
  outcomes: [],
  tradeoffs: [],
  lessonsLearned: [],
  futureImprovements: [],
  additionalResources: [],
  missingVerificationItems: [],
});

const emptyNewCompact = (): CompactProject => ({
  id: `compact-${Date.now()}`,
  title: "",
  category: "Product Exploration",
  status: "In Development",
  description: "",
  stackNote: "",
  url: "",
  publishState: "published",
});

interface ProjectsAdminTabProps {
  allProjects: ProjectCaseStudy[];
  allCompactProjects: CompactProject[];
  busy: boolean;
  setBusy: (b: boolean) => void;
  getAdminIdToken?: () => Promise<string>;
  onSaveProject: (project: ProjectCaseStudy) => Promise<void>;
  onReorderProjects?: (ordered: ProjectCaseStudy[]) => Promise<void>;
  onDeleteProject: (projectId: string) => Promise<void>;
  onSaveCompactProject: (item: CompactProject, order?: number) => Promise<void>;
  onDeleteCompactProject: (itemId: string) => Promise<void>;
  onReorderCompactProjects: (ordered: CompactProject[]) => Promise<void>;
  initialItemId?: string;
  initialSubTab?: string;
}

type CaseStudyEditorSection = "basics" | "narrative" | "features" | "ux";

export default function ProjectsAdminTab({
  allProjects,
  allCompactProjects,
  busy,
  setBusy,
  getAdminIdToken,
  onSaveProject,
  onReorderProjects,
  onDeleteProject,
  onSaveCompactProject,
  onDeleteCompactProject,
  onReorderCompactProjects,
  initialItemId,
  initialSubTab,
}: ProjectsAdminTabProps) {
  const [mode, setMode] = useState<"case-studies" | "compact">("case-studies");
  const [searchQuery, setSearchQuery] = useState("");
  const [editorSection, setEditorSection] =
    useState<CaseStudyEditorSection>("basics");
  const [previewOpen, setPreviewOpen] = useState(false);

  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    allProjects[0]?.id || ""
  );
  const [editingProject, setEditingProject] = useState<ProjectCaseStudy>(
    allProjects[0] || emptyNewProject()
  );

  const [editingCompact, setEditingCompact] = useState<CompactProject>(
    allCompactProjects[0] || emptyNewCompact()
  );

  useEffect(() => {
    if (initialSubTab === "compact") {
      setMode("compact");
    } else if (initialSubTab === "case-studies") {
      setMode("case-studies");
    }
    if (initialItemId === "__new__") {
      if (initialSubTab === "compact") {
        setMode("compact");
        setEditingCompact(emptyNewCompact());
      } else {
        setMode("case-studies");
        setSelectedProjectId("");
        setEditingProject(emptyNewProject());
      }
      return;
    }
    if (initialItemId) {
      const foundFull = allProjects.find((p) => p.id === initialItemId);
      if (foundFull) {
        setMode("case-studies");
        setSelectedProjectId(foundFull.id);
        setEditingProject({ ...foundFull });
        return;
      }
      const foundCompact = allCompactProjects.find((c) => c.id === initialItemId);
      if (foundCompact) {
        setMode("compact");
        setEditingCompact({ ...foundCompact });
      }
    }
  }, [initialItemId, initialSubTab, allProjects, allCompactProjects]);

  const filteredProjects = allProjects.filter((p) =>
    `${p.title} ${p.category} ${p.status} ${p.portfolioSection}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  const handleSaveProjectForm = async () => {
    if (!editingProject.title.trim() || !editingProject.summary.trim()) {
      toast.error("Project title and summary are required.");
      return;
    }
    try {
      setBusy(true);
      const links: { label: string; url: string }[] = [];
      if (sanitizeSafeHref(editingProject.liveUrl)) {
        links.push({
          label: editingProject.secondaryUrl
            ? "Visit .ng Platform"
            : "Visit Live Product",
          url: editingProject.liveUrl!.trim(),
        });
      }
      if (sanitizeSafeHref(editingProject.secondaryUrl)) {
        links.push({
          label: "Original Platform (.com)",
          url: editingProject.secondaryUrl!.trim(),
        });
      }
      if (sanitizeSafeHref(editingProject.prototypeUrl)) {
        links.push({
          label: "View Prototype",
          url: editingProject.prototypeUrl!.trim(),
        });
      }
      if (sanitizeSafeHref(editingProject.repoUrl)) {
        links.push({
          label: "GitHub Repository",
          url: editingProject.repoUrl!.trim(),
        });
      }
      await onSaveProject({ ...editingProject, links });
      setSelectedProjectId(editingProject.id);
      toast.success(
        `Saved "${editingProject.title}" (${editingProject.publishState}).`
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleDuplicateProject = () => {
    const nextId = `${editingProject.id}-copy-${Date.now().toString().slice(-4)}`;
    const copy = createDuplicateProjectDraft(
      editingProject,
      nextId,
      allProjects.length
    );
    setSelectedProjectId("");
    setEditingProject(copy);
    toast.success("Cloned into new draft project. Click Save Project to store.");
  };

  const handleVideoFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !getAdminIdToken) return;
    try {
      setBusy(true);
      const token = await getAdminIdToken();
      const fd = new FormData();
      fd.append("video", file);
      const resp = await fetch("/api/media/upload-video", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = (await resp.json()) as { url?: string; error?: string };
      if (!resp.ok || !data.url) {
        throw new Error(data.error || "Video upload failed.");
      }
      setEditingProject((prev) => ({ ...prev, videoUrl: data.url }));
      toast.success("Walkthrough video uploaded! Click Save Project to store.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Video upload error.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const handlePromoteCompact = async (compact: CompactProject) => {
    const promoted: ProjectCaseStudy = {
      ...emptyNewProject(),
      id: compact.id.startsWith("compact-") ? `project-${Date.now()}` : compact.id,
      title: compact.title,
      subtitle: compact.category,
      portfolioSection: compact.status === "Live" ? "live" : "under-development",
      category: "Software Development",
      status: compact.status,
      publishState: compact.publishState || "published",
      summary: compact.description,
      overview: compact.description,
      liveUrl: compact.url || "",
      technologies: compact.stackNote
        .split(/[·,]/)
        .map((s) => s.trim())
        .filter(Boolean),
    };
    setMode("case-studies");
    setSelectedProjectId("");
    setEditingProject(promoted);
    toast.success("Loaded into Full Case Study editor. Fill details & Save Project!");
  };

  return (
    <div className="space-y-5 text-xs">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode("case-studies")}
            className={`px-3.5 py-2 rounded-lg border font-semibold cursor-pointer ${
              mode === "case-studies"
                ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                : `${CARD_CLS} text-[#525866] dark:text-zinc-300`
            }`}
          >
            Full Case Studies ({allProjects.length})
          </button>
          <button
            type="button"
            onClick={() => setMode("compact")}
            className={`px-3.5 py-2 rounded-lg border font-semibold cursor-pointer ${
              mode === "compact"
                ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                : `${CARD_CLS} text-[#525866] dark:text-zinc-300`
            }`}
          >
            Compact &amp; Additional Builds ({allCompactProjects.length})
          </button>
        </div>
      </div>

      {mode === "case-studies" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Selector Sidebar */}
          <div className={`lg:col-span-4 ${CARD_CLS} p-4 space-y-3 h-fit`}>
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-sm">
                Case Studies ({filteredProjects.length})
              </h2>
              <button
                type="button"
                onClick={() => {
                  setSelectedProjectId("");
                  setEditingProject(emptyNewProject());
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New</span>
              </button>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#525866] absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter projects..."
                className={`${INPUT_CLS} pl-8`}
              />
            </div>

            <div className="space-y-1.5 max-h-[560px] overflow-y-auto">
              {filteredProjects.map((p, idx) => (
                <div
                  key={p.id}
                  className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 transition-colors ${
                    editingProject.id === p.id
                      ? "border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/20"
                      : "border-stone-200 dark:border-zinc-800 hover:border-stone-300"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProjectId(p.id);
                      setEditingProject({ ...p });
                    }}
                    className="flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#111315] dark:text-white truncate">
                        {p.title || "Untitled"}
                      </span>
                      <span
                        className={`font-mono-nums text-[10px] shrink-0 ${
                          p.publishState === "draft"
                            ? "text-amber-600"
                            : "text-emerald-700 dark:text-emerald-400"
                        }`}
                      >
                        {p.publishState}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#525866] dark:text-zinc-400 truncate">
                      {p.status} · {(p.gallery || []).length} screens
                    </div>
                  </button>

                  {!searchQuery && onReorderProjects && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0 || busy}
                        onClick={async () => {
                          const next = [...allProjects];
                          [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                          try {
                            setBusy(true);
                            await onReorderProjects(next);
                            toast.success("Updated project display order.");
                          } catch (err) {
                            toast.error(err instanceof Error ? err.message : "Reorder failed.");
                          } finally {
                            setBusy(false);
                          }
                        }}
                        title="Move project up"
                        className="p-1 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === allProjects.length - 1 || busy}
                        onClick={async () => {
                          const next = [...allProjects];
                          [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                          try {
                            setBusy(true);
                            await onReorderProjects(next);
                            toast.success("Updated project display order.");
                          } catch (err) {
                            toast.error(err instanceof Error ? err.message : "Reorder failed.");
                          } finally {
                            setBusy(false);
                          }
                        }}
                        title="Move project down"
                        className="p-1 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Editor Panel */}
          <div className={`lg:col-span-8 ${CARD_CLS} p-6 space-y-5`}>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-zinc-800">
              <div>
                <h2 className="font-display font-bold text-base">
                  {selectedProjectId === editingProject.id && selectedProjectId
                    ? `Edit: ${editingProject.title}`
                    : "Create New Project Case Study"}
                </h2>
                <span className="text-[11px] font-mono-nums text-[#525866] dark:text-zinc-400">
                  ID: {editingProject.id}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 font-semibold border border-stone-200 dark:border-zinc-700 rounded-lg cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleDuplicateProject}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 font-semibold border border-stone-200 dark:border-zinc-700 rounded-lg cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Duplicate</span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSaveProjectForm}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Project</span>
                </button>
                <ConfirmDeleteButton
                  disabled={busy}
                  onConfirm={async () => {
                    try {
                      setBusy(true);
                      await onDeleteProject(editingProject.id);
                      toast.success("Project permanently deleted.");
                      const next =
                        allProjects.find((p) => p.id !== editingProject.id) ||
                        emptyNewProject();
                      setSelectedProjectId(next.id);
                      setEditingProject(next);
                    } catch (err) {
                      toast.error(
                        err instanceof Error ? err.message : "Delete failed."
                      );
                    } finally {
                      setBusy(false);
                    }
                  }}
                />
              </div>
            </div>

            {/* Case Study Form Tabs */}
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "basics", label: "1. Basics, Status & URLs" },
                  { id: "narrative", label: "2. Story & Problem Statement" },
                  { id: "features", label: "3. Features, Challenges & Tradeoffs" },
                  { id: "ux", label: "4. UX Process Details" },
                ] as const
              ).map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setEditorSection(sec.id)}
                  className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                    editorSection === sec.id
                      ? "bg-[#111315] dark:bg-white text-white dark:text-[#111315] border-transparent"
                      : "bg-[#FAF8F5] dark:bg-[#0D1015] border-stone-200 dark:border-zinc-800"
                  }`}
                >
                  {sec.label}
                </button>
              ))}
            </div>

            {editorSection === "basics" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="space-y-1">
                    <span className="font-semibold">Title</span>
                    <input
                      type="text"
                      value={editingProject.title}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, title: e.target.value })
                      }
                      className={INPUT_CLS}
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">Subtitle</span>
                    <input
                      type="text"
                      value={editingProject.subtitle}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          subtitle: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-semibold">Portfolio Section</span>
                    <select
                      value={editingProject.portfolioSection}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          portfolioSection: e.target.value as PortfolioSection,
                        })
                      }
                      className={INPUT_CLS}
                    >
                      <option value="live">Live Products</option>
                      <option value="business-infra">Business Technology &amp; Infra</option>
                      <option value="under-development">Under Development</option>
                      <option value="ux-prototype">UX/UI Prototypes</option>
                      <option value="concept">Concept</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="font-semibold">Category</span>
                    <select
                      value={editingProject.category}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          category: e.target.value as ProjectCategory,
                        })
                      }
                      className={INPUT_CLS}
                    >
                      <option value="AI and Intelligent Applications">
                        AI and Intelligent Applications
                      </option>
                      <option value="Software Development">Software Development</option>
                      <option value="EdTech">EdTech</option>
                      <option value="FinTech">FinTech</option>
                      <option value="SaaS and Business Applications">
                        SaaS and Business Applications
                      </option>
                      <option value="Product Design">Product Design</option>
                      <option value="UX/UI Prototypes">UX/UI Prototypes</option>
                      <option value="Business Technology">Business Technology</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="font-semibold">Project Status</span>
                    <select
                      value={editingProject.status}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          status: e.target.value as ProjectStatus,
                        })
                      }
                      className={INPUT_CLS}
                    >
                      <option value="Live">Live</option>
                      <option value="In Development">In Development</option>
                      <option value="Prototype">Prototype</option>
                      <option value="Research Completed">Research Completed</option>
                      <option value="Concept">Concept</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="font-semibold">Publish State</span>
                    <select
                      value={editingProject.publishState}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          publishState: e.target.value as "published" | "draft",
                        })
                      }
                      className={INPUT_CLS}
                    >
                      <option value="published">Published (Visible on Site)</option>
                      <option value="draft">Draft (Private Only)</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="font-semibold">Year / Period</span>
                    <input
                      type="text"
                      value={editingProject.year}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, year: e.target.value })
                      }
                      className={INPUT_CLS}
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-semibold">Role</span>
                    <input
                      type="text"
                      value={editingProject.role}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, role: e.target.value })
                      }
                      className={INPUT_CLS}
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-semibold">Live URL</span>
                    <input
                      type="url"
                      value={editingProject.liveUrl || ""}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, liveUrl: e.target.value })
                      }
                      placeholder="https://..."
                      className={INPUT_CLS}
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-semibold">Secondary URL</span>
                    <input
                      type="url"
                      value={editingProject.secondaryUrl || ""}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          secondaryUrl: e.target.value,
                        })
                      }
                      placeholder="https://..."
                      className={INPUT_CLS}
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-semibold">GitHub Repository URL</span>
                    <input
                      type="url"
                      value={editingProject.repoUrl || ""}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, repoUrl: e.target.value })
                      }
                      placeholder="https://github.com/Docziet/..."
                      className={INPUT_CLS}
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-semibold">Figma Prototype URL</span>
                    <input
                      type="url"
                      value={editingProject.prototypeUrl || ""}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          prototypeUrl: e.target.value,
                        })
                      }
                      placeholder="https://www.figma.com/..."
                      className={INPUT_CLS}
                    />
                  </label>

                  <div className="space-y-1 sm:col-span-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">Video Walkthrough / Demo URL</span>
                      {getAdminIdToken && (
                        <label className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded cursor-pointer">
                          <Upload className="w-3 h-3" />
                          <span>Upload Video File (.mp4/.webm)</span>
                          <input
                            type="file"
                            accept="video/mp4,video/webm,video/quicktime"
                            className="hidden"
                            onChange={handleVideoFileUpload}
                          />
                        </label>
                      )}
                    </div>
                    <input
                      type="text"
                      value={editingProject.videoUrl || ""}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, videoUrl: e.target.value })
                      }
                      placeholder="/uploads/... or https://youtube.com/... / Loom / Vimeo"
                      className={INPUT_CLS}
                    />
                  </div>

                  <label className="space-y-1">
                    <span className="font-semibold">Gallery Layout Style</span>
                    <select
                      value={editingProject.layoutStyle}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          layoutStyle: e.target.value as GalleryLayoutStyle,
                        })
                      }
                      className={INPUT_CLS}
                    >
                      <option value="hero-split">Hero Showcase + Thumbnails</option>
                      <option value="laptop-mobile">Desktop + Mobile Pair</option>
                      <option value="before-after">Before &amp; After Comparison</option>
                      <option value="editorial-gallery">Editorial Multi-Screen Grid</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="font-semibold">Mockup Style (Fallback)</span>
                    <select
                      value={editingProject.mockupType}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          mockupType: e.target.value as VisualMockupType,
                        })
                      }
                      className={INPUT_CLS}
                    >
                      <option value="jambyte">Jambyte</option>
                      <option value="datamesolution-evolution">Datamesolution Evolution</option>
                      <option value="finance">Finance</option>
                      <option value="bizmio">BizMIO</option>
                      <option value="dwellingly">Dwellingly</option>
                      <option value="mentorgrid">MentorGrid</option>
                      <option value="skillpath">SkillPath</option>
                      <option value="actionai">ActionAI</option>
                      <option value="ux-dreamfund">UX DreamFund</option>
                      <option value="ux-brainbench">UX Brainbench</option>
                      <option value="ux-airbnb">UX Airbnb</option>
                      <option value="ux-piggyvest">UX PiggyVest</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="font-semibold">Verification Tier</span>
                    <select
                      value={editingProject.verificationTier || "User-Confirmed"}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          verificationTier: e.target.value as VerificationTier,
                        })
                      }
                      className={INPUT_CLS}
                    >
                      <option value="User-Confirmed">User-Confirmed</option>
                      <option value="Independently Verified">Independently Verified</option>
                      <option value="Under Active Development">Under Active Development</option>
                      <option value="Awaiting Evidence">Awaiting Evidence</option>
                      <option value="Extracted from Research Document">
                        Extracted from Research Document
                      </option>
                    </select>
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-1">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProject.featured)}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          featured: e.target.checked,
                        })
                      }
                    />
                    <span className="font-semibold">Featured on Homepage</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProject.isConceptualMockup)}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          isConceptualMockup: e.target.checked,
                        })
                      }
                    />
                    <span className="font-semibold">Mark Fallback Preview as Conceptual</span>
                  </label>
                </div>

                <StringListEditor
                  label="Technologies Stack"
                  items={editingProject.technologies || []}
                  onChange={(technologies) =>
                    setEditingProject({ ...editingProject, technologies })
                  }
                  placeholder="e.g. React, TypeScript, FastAPI"
                />

                <StringListEditor
                  label="Tags"
                  items={editingProject.tags || []}
                  onChange={(tags) => setEditingProject({ ...editingProject, tags })}
                  placeholder="e.g. EdTech, AI Tutor"
                />
              </div>
            )}

            {editorSection === "narrative" && (
              <div className="space-y-4">
                <label className="block space-y-1">
                  <span className="font-semibold">Card Summary (1–2 sentences)</span>
                  <textarea
                    rows={2}
                    value={editingProject.summary}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, summary: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-semibold">Case Study Overview</span>
                  <textarea
                    rows={3}
                    value={editingProject.overview}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, overview: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1">
                    <span className="font-semibold">Problem Statement</span>
                    <textarea
                      rows={3}
                      value={editingProject.problemStatement}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          problemStatement: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="font-semibold">Design &amp; Engineering Approach</span>
                    <textarea
                      rows={3}
                      value={editingProject.designApproach}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          designApproach: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="font-semibold">Target Users</span>
                    <textarea
                      rows={2}
                      value={editingProject.targetUsers}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          targetUsers: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="font-semibold">Motivation / Why Built</span>
                    <textarea
                      rows={2}
                      value={editingProject.motivation}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          motivation: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1">
                    <span className="font-semibold">Visual Identity Note (Optional)</span>
                    <textarea
                      rows={2}
                      value={editingProject.visualIdentityNote || ""}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          visualIdentityNote: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="font-semibold">Disclaimer / Verification Note (Optional)</span>
                    <textarea
                      rows={2}
                      value={editingProject.disclaimerNote || ""}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          disclaimerNote: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="font-semibold">Research &amp; Discovery Notes (Optional)</span>
                  <textarea
                    rows={2}
                    value={editingProject.researchDiscovery || ""}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        researchDiscovery: e.target.value,
                      })
                    }
                    className={INPUT_CLS}
                  />
                </label>

                <StringListEditor
                  label="Core Objectives"
                  items={editingProject.objectives || []}
                  onChange={(objectives) =>
                    setEditingProject({ ...editingProject, objectives })
                  }
                  placeholder="e.g. Support dual Naira bank settlement & Paystack checkout"
                />
              </div>
            )}

            {editorSection === "features" && (
              <div className="space-y-5">
                <StringListEditor
                  label="Implemented Features"
                  items={editingProject.keyFeatures?.implemented || []}
                  onChange={(implemented) =>
                    setEditingProject({
                      ...editingProject,
                      keyFeatures: {
                        ...(editingProject.keyFeatures || {
                          implemented: [],
                          developing: [],
                          planned: [],
                        }),
                        implemented,
                      },
                    })
                  }
                />
                <StringListEditor
                  label="In Development Features"
                  items={editingProject.keyFeatures?.developing || []}
                  onChange={(developing) =>
                    setEditingProject({
                      ...editingProject,
                      keyFeatures: {
                        ...(editingProject.keyFeatures || {
                          implemented: [],
                          developing: [],
                          planned: [],
                        }),
                        developing,
                      },
                    })
                  }
                />
                <StringListEditor
                  label="Planned Features"
                  items={editingProject.keyFeatures?.planned || []}
                  onChange={(planned) =>
                    setEditingProject({
                      ...editingProject,
                      keyFeatures: {
                        ...(editingProject.keyFeatures || {
                          implemented: [],
                          developing: [],
                          planned: [],
                        }),
                        planned,
                      },
                    })
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1">
                    <span className="font-semibold">System Architecture Overview</span>
                    <textarea
                      rows={2}
                      value={editingProject.architecture || ""}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          architecture: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="font-semibold">Technical Implementation Notes</span>
                    <textarea
                      rows={2}
                      value={editingProject.technicalImplementation || ""}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          technicalImplementation: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </label>
                </div>

                <StringListEditor
                  label="Key Design Decisions"
                  items={editingProject.designDecisions || []}
                  onChange={(designDecisions) =>
                    setEditingProject({ ...editingProject, designDecisions })
                  }
                />
                <StringListEditor
                  label="Solutions Implemented"
                  items={editingProject.solutions || []}
                  onChange={(solutions) =>
                    setEditingProject({ ...editingProject, solutions })
                  }
                />
                <StringListEditor
                  label="Measured Outcomes & Impact"
                  items={editingProject.outcomes || []}
                  onChange={(outcomes) =>
                    setEditingProject({ ...editingProject, outcomes })
                  }
                />
                <StringListEditor
                  label="Engineering & Product Challenges"
                  items={editingProject.challenges || []}
                  onChange={(challenges) =>
                    setEditingProject({ ...editingProject, challenges })
                  }
                />
                <StringListEditor
                  label="Architecture & Design Tradeoffs"
                  items={editingProject.tradeoffs || []}
                  onChange={(tradeoffs) =>
                    setEditingProject({ ...editingProject, tradeoffs })
                  }
                />
                <StringListEditor
                  label="Lessons Learned"
                  items={editingProject.lessonsLearned || []}
                  onChange={(lessonsLearned) =>
                    setEditingProject({ ...editingProject, lessonsLearned })
                  }
                />
                <StringListEditor
                  label="Future Improvements"
                  items={editingProject.futureImprovements || []}
                  onChange={(futureImprovements) =>
                    setEditingProject({ ...editingProject, futureImprovements })
                  }
                />
                <StringListEditor
                  label="Missing Verification / Evidence Items"
                  items={editingProject.missingVerificationItems || []}
                  onChange={(missingVerificationItems) =>
                    setEditingProject({
                      ...editingProject,
                      missingVerificationItems,
                    })
                  }
                />

                {/* Additional Resources Links */}
                <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-zinc-800">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Additional Resource Links (Docs / Slides / Demos)</span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProject({
                          ...editingProject,
                          additionalResources: [
                            ...(editingProject.additionalResources || []),
                            { label: "", url: "" },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 font-semibold border border-stone-200 dark:border-zinc-700 rounded cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Resource</span>
                    </button>
                  </div>
                  {(editingProject.additionalResources || []).map((res, rIdx) => (
                    <div key={rIdx} className="grid grid-cols-1 sm:grid-cols-[1fr_1.4fr_auto] gap-2">
                      <input
                        type="text"
                        value={res.label}
                        onChange={(e) => {
                          const next = [...(editingProject.additionalResources || [])];
                          next[rIdx] = { ...res, label: e.target.value };
                          setEditingProject({ ...editingProject, additionalResources: next });
                        }}
                        placeholder="Label (e.g. Architecture Diagram)"
                        className={INPUT_CLS}
                      />
                      <input
                        type="url"
                        value={res.url}
                        onChange={(e) => {
                          const next = [...(editingProject.additionalResources || [])];
                          next[rIdx] = { ...res, url: e.target.value };
                          setEditingProject({ ...editingProject, additionalResources: next });
                        }}
                        placeholder="https://..."
                        className={INPUT_CLS}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = (editingProject.additionalResources || []).filter(
                            (_, i) => i !== rIdx
                          );
                          setEditingProject({ ...editingProject, additionalResources: next });
                        }}
                        className="px-2.5 py-1.5 text-red-600 border border-red-200 dark:border-red-900/50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {editorSection === "ux" && (
              <div className="space-y-4">
                {!editingProject.uxDetails ? (
                  <div className="p-6 rounded-xl border border-dashed border-stone-300 dark:border-zinc-700 text-center space-y-3">
                    <p className="text-[#525866] dark:text-zinc-400">
                      This project does not have a dedicated UX Design Case Study breakdown enabled yet.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProject({
                          ...editingProject,
                          uxDetails: {
                            designChallenge: "",
                            designObjectives: [],
                            userJourney: "",
                            wireframesNote: "",
                            desktopMobileNote: "",
                            designDecisions: [],
                          },
                        })
                      }
                      className="px-4 py-2 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
                    >
                      Enable UX Design Breakdown
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProject({ ...editingProject, uxDetails: undefined })
                        }
                        className="px-3 py-1.5 text-red-600 border border-red-200 dark:border-red-900/50 rounded-lg cursor-pointer"
                      >
                        Remove UX Breakdown
                      </button>
                    </div>
                    <label className="block space-y-1">
                      <span className="font-semibold">Design Challenge</span>
                      <textarea
                        rows={2}
                        value={editingProject.uxDetails.designChallenge}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            uxDetails: {
                              ...editingProject.uxDetails!,
                              designChallenge: e.target.value,
                            },
                          })
                        }
                        className={INPUT_CLS}
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold">User Journey</span>
                      <textarea
                        rows={2}
                        value={editingProject.uxDetails.userJourney}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            uxDetails: {
                              ...editingProject.uxDetails!,
                              userJourney: e.target.value,
                            },
                          })
                        }
                        className={INPUT_CLS}
                      />
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="block space-y-1">
                        <span className="font-semibold">Wireframes Note</span>
                        <textarea
                          rows={2}
                          value={editingProject.uxDetails.wireframesNote}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              uxDetails: {
                                ...editingProject.uxDetails!,
                                wireframesNote: e.target.value,
                              },
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="font-semibold">Desktop vs Mobile Strategy</span>
                        <textarea
                          rows={2}
                          value={editingProject.uxDetails.desktopMobileNote}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              uxDetails: {
                                ...editingProject.uxDetails!,
                                desktopMobileNote: e.target.value,
                              },
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </label>
                    </div>
                    <StringListEditor
                      label="Design Objectives"
                      items={editingProject.uxDetails.designObjectives || []}
                      onChange={(designObjectives) =>
                        setEditingProject({
                          ...editingProject,
                          uxDetails: { ...editingProject.uxDetails!, designObjectives },
                        })
                      }
                    />
                    <StringListEditor
                      label="Key Design Decisions"
                      items={editingProject.uxDetails.designDecisions || []}
                      onChange={(designDecisions) =>
                        setEditingProject({
                          ...editingProject,
                          uxDetails: { ...editingProject.uxDetails!, designDecisions },
                        })
                      }
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* COMPACT & ADDITIONAL BUILDS MANAGER */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`lg:col-span-5 ${CARD_CLS} p-4 space-y-3 h-fit`}>
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-sm">
                Compact Projects ({allCompactProjects.length})
              </h2>
              <button
                type="button"
                onClick={() => setEditingCompact(emptyNewCompact())}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New</span>
              </button>
            </div>

            <div className="space-y-2">
              {allCompactProjects.map((item, idx) => (
                <div
                  key={item.id}
                  className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 ${
                    editingCompact.id === item.id
                      ? "border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/20"
                      : "border-stone-200 dark:border-zinc-800"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setEditingCompact({ ...item })}
                    className="text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <div className="font-semibold text-[#111315] dark:text-white truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[#525866] dark:text-zinc-400 truncate">
                      {item.status} · {item.publishState || "published"}
                    </div>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0 || busy}
                      onClick={() => {
                        const next = [...allCompactProjects];
                        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                        void onReorderCompactProjects(next);
                      }}
                      className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === allCompactProjects.length - 1 || busy}
                      onClick={() => {
                        const next = [...allCompactProjects];
                        [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                        void onReorderCompactProjects(next);
                      }}
                      className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      title="Toggle Published / Draft"
                      onClick={async () => {
                        const nextState =
                          (item.publishState || "published") === "published"
                            ? "draft"
                            : "published";
                        await onSaveCompactProject({ ...item, publishState: nextState });
                        toast.success(`Set "${item.title}" to ${nextState}.`);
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
                {editingCompact.title ? `Edit: ${editingCompact.title}` : "New Compact Initiative"}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busy || !editingCompact.title.trim()}
                  onClick={() => handlePromoteCompact(editingCompact)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold border border-[#1D4ED8] text-[#1D4ED8] dark:text-blue-400 rounded-lg cursor-pointer"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Promote to Full Case Study</span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    if (!editingCompact.title.trim()) {
                      toast.error("Title is required.");
                      return;
                    }
                    try {
                      setBusy(true);
                      await onSaveCompactProject(editingCompact);
                      toast.success(`Saved "${editingCompact.title}".`);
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
                    await onDeleteCompactProject(editingCompact.id);
                    toast.success("Compact project deleted.");
                    setEditingCompact(
                      allCompactProjects.find((c) => c.id !== editingCompact.id) ||
                        emptyNewCompact()
                    );
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1">
                <span className="font-semibold">Title</span>
                <input
                  type="text"
                  value={editingCompact.title}
                  onChange={(e) =>
                    setEditingCompact({ ...editingCompact, title: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Category / Domain Tag</span>
                <input
                  type="text"
                  value={editingCompact.category}
                  onChange={(e) =>
                    setEditingCompact({ ...editingCompact, category: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Status</span>
                <select
                  value={editingCompact.status}
                  onChange={(e) =>
                    setEditingCompact({
                      ...editingCompact,
                      status: e.target.value as ProjectStatus,
                    })
                  }
                  className={INPUT_CLS}
                >
                  <option value="Live">Live</option>
                  <option value="In Development">In Development</option>
                  <option value="Prototype">Prototype</option>
                  <option value="Concept">Concept</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Visibility</span>
                <select
                  value={editingCompact.publishState || "published"}
                  onChange={(e) =>
                    setEditingCompact({
                      ...editingCompact,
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
                <span className="font-semibold">Stack / Notes</span>
                <input
                  type="text"
                  value={editingCompact.stackNote}
                  onChange={(e) =>
                    setEditingCompact({ ...editingCompact, stackNote: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Optional External URL</span>
                <input
                  type="url"
                  value={editingCompact.url || ""}
                  onChange={(e) =>
                    setEditingCompact({ ...editingCompact, url: e.target.value })
                  }
                  placeholder="https://..."
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Description</span>
                <textarea
                  rows={3}
                  value={editingCompact.description}
                  onChange={(e) =>
                    setEditingCompact({
                      ...editingCompact,
                      description: e.target.value,
                    })
                  }
                  className={INPUT_CLS}
                />
              </label>
            </div>
          </div>
        </div>
      )}

      <CaseStudyModal
        project={previewOpen ? editingProject : null}
        onClose={() => setPreviewOpen(false)}
      />
    </div>
  );
}
