import { useEffect, useState, type ChangeEvent } from "react";
import toast from "react-hot-toast";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  Database,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  ImagePlus,
  Inbox,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Save,
  Search,
  Sparkles,
  Star,
  Trash2,
  Upload,
  UserCheck,
  Users,
} from "lucide-react";
import type { User } from "firebase/auth";
import { sanitizeSafeImageSrc } from "../lib/urlSafety";
import { isPdfAssetUrl } from "../utils/portfolioHelpers";
import { uploadPortfolioMedia } from "../utils/mediaUploadClient";
import { DEFAULT_PATHFINDER_CATALOG } from "../data/pathfinderData";
import type { PortfolioBackupBundle } from "../hooks/usePortfolioStore";
import type {
  AchievementItem,
  CertificationItem,
  CompactProject,
  ContactMessageItem,
  ContactMessageStatus,
  DiscrepancyItem,
  EditableProfileData,
  EducationItem,
  ExperienceItem,
  LeadershipImpactItem,
  PortfolioEntryKind,
  PortfolioInsight,
  PortfolioTombstone,
  ProjectCaseStudy,
  ProjectCategory,
  ProjectMediaItem,
  RecommendedProject,
  ResearchItem,
  SkillGroup,
  TestimonialItem,
  VerificationTier,
} from "../types/portfolio";
import type {
  PathfinderAnalyticsEvent,
  PathfinderCatalog,
} from "../types/pathfinder";
import {
  CARD_CLS,
  ConfirmDeleteButton,
  INPUT_CLS,
  type AdminEditTarget,
  type AdminTab,
} from "./admin/adminTypes";
import StringListEditor from "./admin/StringListEditor";
import ProfileHeroAdminTab from "./admin/ProfileHeroAdminTab";
import ProjectsAdminTab, { emptyNewProject } from "./admin/ProjectsAdminTab";
import LeadershipAdminTab from "./admin/LeadershipAdminTab";
import CareerCredentialsAdminTab from "./admin/CareerCredentialsAdminTab";
import SiteControlsOverviewTab from "./admin/SiteControlsOverviewTab";
import MessagesInboxTab from "./admin/MessagesInboxTab";
import PathfinderAdminTab from "./admin/PathfinderAdminTab";

type AdminAiTask =
  | "project-writer"
  | "profile-assistant"
  | "research-parser"
  | "portfolio-reviewer"
  | "career-positioning"
  | "content-writer"
  | "onboarding";

interface AdminAiResponse {
  headline: string;
  markdownResponse: string;
  structuredDraft?: {
    title?: string;
    subtitle?: string;
    category?: string;
    summary?: string;
    overview?: string;
    problemStatement?: string;
    designApproach?: string;
    role?: string;
    technologies?: string[];
    linkedinCopy?: string;
    seoDescription?: string;
  };
  checklist?: Array<{ priority?: string; item?: string; action?: string }>;
  clarifyingQuestions?: string[];
}

interface ImageAnalysisResult {
  screenshotType: string;
  suggestedCaption: string;
  suggestedAltText: string;
  suggestedProjectId?: string;
  suggestedGallerySlot: string;
  confidenceNote: string;
}

export interface AdminStudioProps {
  user: User | null;
  isAdmin: boolean;
  firestoreOnline: boolean;
  allProjects: ProjectCaseStudy[];
  allCompactProjects: CompactProject[];
  allLeadership?: LeadershipImpactItem[];
  allResearch: ResearchItem[];
  allCertifications: CertificationItem[];
  allInsights: PortfolioInsight[];
  allExperiences: ExperienceItem[];
  allSkillGroups: SkillGroup[];
  allEducation: EducationItem[];
  allAchievements: AchievementItem[];
  allTestimonials: TestimonialItem[];
  allRoadmap: RecommendedProject[];
  allDiscrepancies: DiscrepancyItem[];
  dbTombstones: PortfolioTombstone[];
  dbMessages: ContactMessageItem[];
  dbPathfinderEvents?: PathfinderAnalyticsEvent[];
  pathfinderCatalog?: PathfinderCatalog;
  editableProfile: EditableProfileData;
  initialEditTarget?: AdminEditTarget | null;
  onSignIn: () => Promise<unknown>;
  onSignOut: () => Promise<void>;
  getAdminIdToken: () => Promise<string>;
  onSaveProject: (project: ProjectCaseStudy) => Promise<void>;
  onReorderProjects?: (ordered: ProjectCaseStudy[]) => Promise<void>;
  onDeleteProject: (projectId: string) => Promise<void>;
  onSaveResearch: (item: ResearchItem) => Promise<void>;
  onDeleteResearch: (researchId: string) => Promise<void>;
  onSaveCertification: (cert: CertificationItem) => Promise<void>;
  onDeleteCertification: (certId: string) => Promise<void>;
  onSaveProfile: (profile: EditableProfileData) => Promise<void>;
  onSavePathfinderCatalog?: (catalog: PathfinderCatalog) => Promise<void>;
  onSubmitTestMessage: (input: {
    senderName: string;
    senderEmail: string;
    subject?: string;
    message: string;
    emailForwardStatus: "sent" | "failed" | "skipped";
    emailForwardError?: string;
  }) => Promise<string>;
  onUpdateMessage: (
    messageId: string,
    status: ContactMessageStatus,
    adminNotes?: string
  ) => Promise<void>;
  onDeleteMessage: (messageId: string) => Promise<void>;
  onSaveInsight: (insight: PortfolioInsight) => Promise<void>;
  onDeleteInsight: (insightId: string) => Promise<void>;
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
  onSeedCatalog: () => Promise<void>;
  onExportBackup: () => PortfolioBackupBundle;
  onImportBackup: (bundle: Partial<PortfolioBackupBundle>) => Promise<void>;
  onBackToPortfolio: () => void;
}

const emptyNewResearch = (): ResearchItem => ({
  id: `research-${Date.now()}`,
  title: "",
  category: "Applied AI & Systems",
  classification: "Academic Research",
  academicInstitution: "Federal University of Technology, Akure (FUTA)",
  department: "",
  qualification: "",
  courseCode: "",
  authors: "Okereke David Chidozie",
  supervisor: "",
  lecturer: "",
  myContribution: "",
  completionDate: "2026",
  status: "Draft",
  publishState: "draft",
  isPrivate: true,
  verificationTier: "Extracted from Research Document",
  abstract: "",
  plainSummary: "",
  researchProblem: "",
  objectives: [],
  methodology: "",
  tools: [],
  keyFindings: [],
  contribution: "",
  driveUrl: "",
  missingFlag: "",
});

const emptyNewCertification = (): CertificationItem => ({
  id: `cert-${Date.now()}`,
  title: "",
  issuer: "",
  year: "2026",
  status: "Completed",
  domain: "Software & Web",
  publishState: "published",
  imageUrl: "",
  credentialUrl: "",
  description: "",
});

const emptyNewInsight = (): PortfolioInsight => ({
  id: `insight-${Date.now()}`,
  title: "",
  kind: "Article",
  publishState: "draft",
  summary: "",
  body: "",
  tags: [],
});

const SIDEBAR_ITEMS: Array<{
  id: AdminTab;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: "overview", label: "Overview & Visibility", icon: LayoutDashboard },
  { id: "messages", label: "Messages Inbox", icon: Inbox },
  { id: "profile", label: "Hero, Bio & Links", icon: UserCheck },
  { id: "projects", label: "Projects & Case Studies", icon: FolderKanban },
  { id: "leadership", label: "Leadership & Events", icon: Users },
  { id: "media", label: "Media & Screenshots", icon: ImageIcon },
  { id: "research", label: "Research & Insights", icon: BookOpen },
  { id: "career", label: "Experience, Skills & Awards", icon: Briefcase },
  { id: "certifications", label: "Certifications", icon: Award },
  { id: "pathfinder", label: "Pathfinder AI", icon: Compass },
  { id: "ai-assistant", label: "AI Portfolio Assistant", icon: Sparkles },
];

export default function AdminStudio({
  user,
  isAdmin,
  firestoreOnline,
  allProjects,
  allCompactProjects,
  allLeadership = [],
  allResearch,
  allCertifications,
  allInsights,
  allExperiences,
  allSkillGroups,
  allEducation,
  allAchievements,
  allTestimonials,
  allRoadmap,
  allDiscrepancies,
  dbTombstones,
  dbMessages,
  dbPathfinderEvents = [],
  pathfinderCatalog = DEFAULT_PATHFINDER_CATALOG,
  editableProfile,
  initialEditTarget,
  onSignIn,
  onSignOut,
  getAdminIdToken,
  onSaveProject,
  onReorderProjects,
  onDeleteProject,
  onSaveResearch,
  onDeleteResearch,
  onSaveCertification,
  onDeleteCertification,
  onSaveProfile,
  onSavePathfinderCatalog,
  onSubmitTestMessage,
  onUpdateMessage,
  onDeleteMessage,
  onSaveInsight,
  onDeleteInsight,
  onSaveEntry,
  onDeleteEntry,
  onReorderEntries,
  onRestoreTombstone,
  onSeedCatalog,
  onExportBackup,
  onImportBackup,
  onBackToPortfolio,
}: AdminStudioProps) {
  const [tab, setTab] = useState<AdminTab>(initialEditTarget?.tab || "overview");
  const [profileSubTabOverride, setProfileSubTabOverride] = useState<string | undefined>(
    initialEditTarget?.tab === "profile" ? initialEditTarget.subTab : undefined
  );
  const [busy, setBusy] = useState(false);
  const unreadMessagesCount = dbMessages.filter((m) => m.status === "new").length;

  // Media manager state
  const [mediaProjectId, setMediaProjectId] = useState<string>(
    allProjects[0]?.id || ""
  );
  const [externalImageUrl, setExternalImageUrl] = useState("");
  const [newMediaKind, setNewMediaKind] =
    useState<ProjectMediaItem["kind"]>("desktop");
  const [newMediaCaption, setNewMediaCaption] = useState("");
  const [newMediaAlt, setNewMediaAlt] = useState("");
  const [pendingUploadUrl, setPendingUploadUrl] = useState<string | null>(null);
  const [imageAnalysis, setImageAnalysis] =
    useState<ImageAnalysisResult | null>(null);
  const [analyzingImage, setAnalyzingImage] = useState(false);
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);

  // Certifications editing state
  const [certSearch, setCertSearch] = useState("");
  const [editingCert, setEditingCert] = useState<CertificationItem>(
    allCertifications[0] || emptyNewCertification()
  );

  // Research & Insights editing state
  const [researchMode, setResearchMode] = useState<"research" | "insights">(
    "research"
  );
  const [editingResearch, setEditingResearch] = useState<ResearchItem>(
    allResearch[0] || emptyNewResearch()
  );
  const [editingInsight, setEditingInsight] = useState<PortfolioInsight>(
    allInsights[0] || emptyNewInsight()
  );

  // AI Assistant state
  const [aiTask, setAiTask] = useState<AdminAiTask>("portfolio-reviewer");
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiOutput, setAiOutput] = useState<AdminAiResponse | null>(null);

  useEffect(() => {
    if (!initialEditTarget) return;
    setTab(initialEditTarget.tab);
    if (initialEditTarget.tab === "research") {
      if (initialEditTarget.subTab === "insights") {
        setResearchMode("insights");
        if (initialEditTarget.itemId === "__new__") {
          setEditingInsight(emptyNewInsight());
        } else if (initialEditTarget.itemId) {
          const ins = allInsights.find((i) => i.id === initialEditTarget.itemId);
          if (ins) setEditingInsight({ ...ins });
        }
      } else {
        setResearchMode("research");
        if (initialEditTarget.itemId === "__new__") {
          setEditingResearch(emptyNewResearch());
        } else if (initialEditTarget.itemId) {
          const res = allResearch.find((r) => r.id === initialEditTarget.itemId);
          if (res) setEditingResearch({ ...res });
        }
      }
    }
    if (initialEditTarget.tab === "certifications") {
      if (initialEditTarget.itemId === "__new__") {
        setEditingCert(emptyNewCertification());
      } else if (initialEditTarget.itemId) {
        const cert = allCertifications.find((c) => c.id === initialEditTarget.itemId);
        if (cert) setEditingCert({ ...cert });
      }
    }
    if (initialEditTarget.tab === "media" && initialEditTarget.itemId) {
      setMediaProjectId(initialEditTarget.itemId);
    }
  }, [initialEditTarget, allResearch, allInsights, allCertifications]);

  const handleSignInClick = async () => {
    try {
      setBusy(true);
      await onSignIn();
      toast.success("Signed in with Google.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Google Sign-In failed.");
    } finally {
      setBusy(false);
    }
  };

  if (!user) {
    return (
      <section className="min-h-[80vh] py-16 px-6 bg-[#FAF8F5] dark:bg-[#090B0E]">
        <div className="max-w-lg mx-auto rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141A] p-8 space-y-6">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono-nums font-semibold text-[#1D4ED8] dark:text-blue-400">
              <Lock className="w-3.5 h-3.5" />
              <span>Personal Control Desk</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-[#111315] dark:text-white">
              David&apos;s Workspace
            </h1>
            <p className="text-sm text-[#0B1120] dark:text-slate-100 font-medium">
              Welcome Okereke David Chidozie.
            </p>
            <p className="text-sm text-[#525866] dark:text-zinc-300 leading-relaxed">
              Sign in with your Google account to manage your projects, credentials,
              portrait gallery, Pathfinder AI catalog, and private messages — all in one quiet place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={handleSignInClick}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Sign in with Google</span>
            </button>
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold border border-stone-300 dark:border-zinc-700 rounded-lg cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>My Portfolio</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="min-h-[80vh] py-16 px-6 bg-[#FAF8F5] dark:bg-[#090B0E]">
        <div className="max-w-lg mx-auto rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141A] p-8 space-y-5">
          <h1 className="font-display text-xl font-bold text-[#111315] dark:text-white">
            David&apos;s Workspace Verification
          </h1>
          <p className="text-sm text-[#525866] dark:text-zinc-300">
            Currently signed in as{" "}
            <strong className="text-[#111315] dark:text-white">
              {user.email}
            </strong>
            . This private workspace belongs exclusively to Okereke David Chidozie.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onSignOut()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#111315] dark:bg-zinc-800 rounded-lg cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="px-4 py-2 text-xs font-semibold border border-stone-300 dark:border-zinc-700 rounded-lg cursor-pointer"
            >
              My Portfolio
            </button>
          </div>
        </div>
      </section>
    );
  }

  const mediaProject =
    allProjects.find((p) => p.id === mediaProjectId) || allProjects[0];

  const handleCertImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setBusy(true);
      const token = await getAdminIdToken();
      const data = await uploadPortfolioMedia({
        file,
        token,
        allowPdf: true,
      });
      setEditingCert((prev) => ({ ...prev, imageUrl: data.url }));
      toast.success("Certificate scan uploaded! Click Save Certificate to publish.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload error.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const handleSeedCatalog = async () => {
    try {
      setBusy(true);
      await onSeedCatalog();
      toast.success("Synced portfolio catalog to Firestore.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to sync catalog.");
    } finally {
      setBusy(false);
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setBusy(true);
      const token = await getAdminIdToken();
      const data = await uploadPortfolioMedia({
        file,
        token,
        allowPdf: false,
      });
      setPendingUploadUrl(data.url);
      setImageAnalysis(null);
      setNewMediaCaption(
        file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ")
      );
      setNewMediaAlt(`${mediaProject?.title || "Project"} screenshot`);
      toast.success("Image uploaded! Run AI Analysis or confirm adding to gallery.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload error.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const handleRunImageAnalysis = async () => {
    if (!pendingUploadUrl) return;
    try {
      setAnalyzingImage(true);
      const token = await getAdminIdToken();
      const resp = await fetch("/api/ai/admin/analyze-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          imageUrl: pendingUploadUrl,
          projectTitles: allProjects.map((p) => ({ id: p.id, title: p.title })),
        }),
      });
      const data = (await resp.json()) as ImageAnalysisResult & { error?: string };
      if (!resp.ok) {
        throw new Error(data.error || "Image analysis unavailable.");
      }
      setImageAnalysis(data);
      if (data.suggestedCaption) setNewMediaCaption(data.suggestedCaption);
      if (data.suggestedAltText) setNewMediaAlt(data.suggestedAltText);
      const validKinds: ProjectMediaItem["kind"][] = [
        "cover",
        "desktop",
        "mobile",
        "dashboard",
        "architecture",
        "before-after",
      ];
      if (validKinds.includes(data.screenshotType as ProjectMediaItem["kind"])) {
        setNewMediaKind(data.screenshotType as ProjectMediaItem["kind"]);
      }
      toast.success("AI image classification ready for your review.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image analysis failed.");
    } finally {
      setAnalyzingImage(false);
    }
  };

  const handleAttachMediaToProject = async (urlToAttach: string) => {
    if (!mediaProject) return;
    const safeSrc = sanitizeSafeImageSrc(urlToAttach);
    if (!safeSrc) {
      toast.error("Please supply a valid https:// or uploaded /uploads/ image URL.");
      return;
    }
    try {
      setBusy(true);
      const existing = mediaProject.gallery || [];
      const nextItem: ProjectMediaItem = {
        id: `media-${Date.now()}`,
        url: safeSrc,
        caption: newMediaCaption.trim() || `${mediaProject.title} screenshot`,
        altText: newMediaAlt.trim() || `${mediaProject.title} interface preview`,
        kind: newMediaKind,
        isFeatured: existing.length === 0,
        order: existing.length,
      };
      await onSaveProject({
        ...mediaProject,
        isConceptualMockup: false,
        gallery: [...existing, nextItem],
      });
      setPendingUploadUrl(null);
      setExternalImageUrl("");
      setNewMediaCaption("");
      setNewMediaAlt("");
      setImageAnalysis(null);
      toast.success(`Added screenshot to ${mediaProject.title}.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save screenshot.");
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateProjectGallery = async (
    project: ProjectCaseStudy,
    nextGallery: ProjectMediaItem[]
  ) => {
    try {
      setBusy(true);
      await onSaveProject({
        ...project,
        isConceptualMockup: nextGallery.length === 0,
        gallery: nextGallery.map((g, idx) => ({ ...g, order: idx })),
      });
      toast.success("Gallery updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update gallery.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteGalleryItem = async (
    project: ProjectCaseStudy,
    item: ProjectMediaItem
  ) => {
    try {
      setBusy(true);
      if (item.url.startsWith("/uploads/")) {
        const filename = item.url.replace("/uploads/", "");
        const token = await getAdminIdToken();
        await fetch(`/api/media/${encodeURIComponent(filename)}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      const next = (project.gallery || []).filter((g) => g.id !== item.id);
      await handleUpdateProjectGallery(project, next);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete media.");
    } finally {
      setBusy(false);
    }
  };

  const handleRunAiAssistant = async () => {
    try {
      setAiLoading(true);
      setAiOutput(null);
      const token = await getAdminIdToken();
      const resp = await fetch("/api/ai/admin/assist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          task: aiTask,
          input: aiInput,
          portfolioSnapshot: {
            profile: editableProfile,
            projects: allProjects.map((p) => ({
              id: p.id,
              title: p.title,
              status: p.status,
              publishState: p.publishState,
              category: p.category,
              screenshotsCount: (p.gallery || []).length,
              liveUrl: p.liveUrl || "",
              repoUrl: p.repoUrl || "",
              missingVerificationItems: p.missingVerificationItems || [],
            })),
            research: allResearch.map((r) => ({
              id: r.id,
              title: r.title,
              status: r.status,
              publishState: r.publishState,
              isPrivate: r.isPrivate,
              hasDriveUrl: Boolean(r.driveUrl),
              missingFlag: r.missingFlag || "",
            })),
          },
        }),
      });
      const data = (await resp.json()) as AdminAiResponse & { error?: string };
      if (!resp.ok) {
        throw new Error(data.error || "AI assistant request failed.");
      }
      setAiOutput(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "AI assistant failed.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveAiOutputAsDraft = async () => {
    if (!aiOutput) return;
    try {
      setBusy(true);
      if (
        (aiTask === "project-writer" || aiTask === "onboarding") &&
        aiOutput.structuredDraft?.title
      ) {
        const draft: ProjectCaseStudy = {
          ...emptyNewProject(),
          id: `draft-${Date.now()}`,
          title: aiOutput.structuredDraft.title,
          subtitle:
            aiOutput.structuredDraft.subtitle ||
            "AI-assisted draft pending owner review",
          category:
            (aiOutput.structuredDraft.category as ProjectCategory) ||
            "Software Development",
          summary:
            aiOutput.structuredDraft.summary ||
            aiOutput.markdownResponse.slice(0, 300),
          overview: aiOutput.structuredDraft.overview || aiOutput.markdownResponse,
          problemStatement:
            aiOutput.structuredDraft.problemStatement || "Verify problem statement",
          designApproach:
            aiOutput.structuredDraft.designApproach || "Verify design approach",
          role: aiOutput.structuredDraft.role || "Developer & Designer",
          technologies: aiOutput.structuredDraft.technologies || [],
          publishState: "draft",
        };
        await onSaveProject(draft);
        toast.success(`Saved "${draft.title}" as a Project DRAFT in Firestore.`);
        return;
      }

      if (aiTask === "research-parser" && aiOutput.structuredDraft?.title) {
        const resDraft: ResearchItem = {
          ...emptyNewResearch(),
          id: `research-draft-${Date.now()}`,
          title: aiOutput.structuredDraft.title,
          plainSummary:
            aiOutput.structuredDraft.summary ||
            aiOutput.markdownResponse.slice(0, 300),
          abstract: aiOutput.structuredDraft.overview || aiOutput.markdownResponse,
          researchProblem: aiOutput.structuredDraft.problemStatement || "",
          methodology: aiOutput.structuredDraft.designApproach || "",
          tools: aiOutput.structuredDraft.technologies || [],
          publishState: "draft",
          isPrivate: true,
        };
        await onSaveResearch(resDraft);
        toast.success(`Saved "${resDraft.title}" as a PRIVATE Research Draft.`);
        return;
      }

      const insightDraft: PortfolioInsight = {
        id: `insight-draft-${Date.now()}`,
        title: aiOutput.headline || "AI Portfolio Draft",
        kind:
          aiTask === "content-writer"
            ? "LinkedIn Draft"
            : aiTask === "portfolio-reviewer" || aiTask === "career-positioning"
              ? "AI Review"
              : "Article",
        publishState: "draft",
        summary:
          aiOutput.structuredDraft?.seoDescription ||
          "Drafted via AI Portfolio Assistant",
        body: aiOutput.structuredDraft?.linkedinCopy || aiOutput.markdownResponse,
        tags: [aiTask],
      };
      await onSaveInsight(insightDraft);
      toast.success("Saved AI output as a Draft Insight (not auto-published).");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save draft.");
    } finally {
      setBusy(false);
    }
  };

  const filteredCerts = allCertifications.filter((c) =>
    `${c.title} ${c.issuer} ${c.domain}`
      .toLowerCase()
      .includes(certSearch.toLowerCase())
  );

  return (
    <section className="min-h-screen bg-[#FAF8F5] dark:bg-[#090B0E] py-6 px-4 sm:px-6">
      <div className="max-w-[1360px] mx-auto space-y-5">
        {/* Top Admin Workspace Header & Personal Note */}
        <div className={`${CARD_CLS} p-5 space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono-nums text-[#525866] dark:text-zinc-400">
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  Signed in: {user.email}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Firestore: {firestoreOnline ? "Connected" : "Offline Cache"}
                </span>
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111315] dark:text-white mt-0.5">
                David&apos;s Workspace
              </h1>
              <p className="text-xs text-[#475569] dark:text-slate-300 mt-1">
                Welcome Okereke David Chidozie — your quiet space to refine what you&apos;ve shipped and keep records true.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={handleSeedCatalog}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer whitespace-nowrap"
              >
                <Database className="w-3.5 h-3.5" />
                <span>Sync Defaults to Firestore</span>
              </button>
              <button
                type="button"
                onClick={onBackToPortfolio}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-stone-300 dark:border-zinc-700 rounded-lg cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>My Portfolio</span>
              </button>
              <button
                type="button"
                onClick={() => onSignOut()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-stone-300 dark:border-zinc-700 rounded-lg cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-stone-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3 text-xs text-[#475569] dark:text-slate-300">
            <p className="leading-relaxed">
              <strong className="text-[#111315] dark:text-white">
                Monthly Self-Check:
              </strong>{" "}
              Don&apos;t forget to update your certificates &amp; CGPA milestones, refresh Datamesolution user metrics, add new portraits, and review Pathfinder knowledge sources.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setProfileSubTabOverride("portraits");
                  setTab("profile");
                }}
                className="px-2.5 py-1 rounded border border-stone-200 dark:border-zinc-800 hover:border-[#1D4ED8] font-medium cursor-pointer whitespace-nowrap"
              >
                Update Portraits
              </button>
              <button
                type="button"
                onClick={() => setTab("certifications")}
                className="px-2.5 py-1 rounded border border-stone-200 dark:border-zinc-800 hover:border-[#1D4ED8] font-medium cursor-pointer whitespace-nowrap"
              >
                Monthly Credentials
              </button>
              <button
                type="button"
                onClick={() => setTab("pathfinder")}
                className="px-2.5 py-1 rounded border border-stone-200 dark:border-zinc-800 hover:border-[#1D4ED8] font-medium cursor-pointer whitespace-nowrap"
              >
                Pathfinder Catalog
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Horizontal Tabs */}
        <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto pb-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === item.id
                    ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                    : `${CARD_CLS} text-[#525866] dark:text-zinc-300`
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {item.id === "messages" && unreadMessagesCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-mono-nums rounded bg-emerald-600 text-white">
                    {unreadMessagesCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Main Workspace Grid (250px Desktop Sidebar + Canvas) */}
        <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-6 items-start">
          <aside className={`hidden lg:block ${CARD_CLS} p-3 space-y-1 sticky top-20`}>
            <div className="px-3 py-2 text-[10px] font-mono-nums uppercase tracking-wider text-[#525866] dark:text-zinc-400">
              Portfolio Sections
            </div>
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-xs font-semibold rounded-xl text-left transition-colors cursor-pointer ${
                    active
                      ? "bg-[#1D4ED8] text-white"
                      : "text-[#525866] dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-900"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === "messages" && unreadMessagesCount > 0 && (
                    <span
                      className={`px-1.5 py-0.5 text-[10px] font-mono-nums rounded shrink-0 ${
                        active
                          ? "bg-white text-[#1D4ED8]"
                          : "bg-emerald-600 text-white"
                      }`}
                    >
                      {unreadMessagesCount}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          <div className="min-w-0">
            {tab === "overview" && (
              <SiteControlsOverviewTab
                editableProfile={editableProfile}
                allProjects={allProjects}
                allCompactCount={allCompactProjects.length}
                allLeadership={allLeadership}
                allResearch={allResearch}
                allCertifications={allCertifications}
                allInsights={allInsights}
                allRoadmap={allRoadmap}
                allDiscrepancies={allDiscrepancies}
                dbTombstones={dbTombstones}
                busy={busy}
                setBusy={setBusy}
                initialSubTab={initialEditTarget?.subTab}
                onSaveProfile={onSaveProfile}
                onSaveEntry={onSaveEntry}
                onDeleteEntry={onDeleteEntry}
                onReorderEntries={onReorderEntries}
                onRestoreTombstone={onRestoreTombstone}
                onExportBackup={onExportBackup}
                onImportBackup={onImportBackup}
              />
            )}

            {tab === "messages" && (
              <MessagesInboxTab
                messages={dbMessages}
                editableProfile={editableProfile}
                busy={busy}
                setBusy={setBusy}
                onUpdateMessage={onUpdateMessage}
                onDeleteMessage={onDeleteMessage}
                onSubmitTestMessage={onSubmitTestMessage}
                onSaveProfile={onSaveProfile}
              />
            )}

            {tab === "profile" && (
              <ProfileHeroAdminTab
                editableProfile={editableProfile}
                busy={busy}
                setBusy={setBusy}
                getAdminIdToken={getAdminIdToken}
                onSaveProfile={onSaveProfile}
                initialSubTab={
                  profileSubTabOverride || initialEditTarget?.subTab
                }
              />
            )}

            {tab === "projects" && (
              <ProjectsAdminTab
                allProjects={allProjects}
                allCompactProjects={allCompactProjects}
                busy={busy}
                setBusy={setBusy}
                getAdminIdToken={getAdminIdToken}
                onSaveProject={onSaveProject}
                onReorderProjects={onReorderProjects}
                onDeleteProject={onDeleteProject}
                onSaveCompactProject={(item, order) =>
                  onSaveEntry("compact_project", item, order)
                }
                onDeleteCompactProject={(itemId) =>
                  onDeleteEntry("compact_project", itemId)
                }
                onReorderCompactProjects={(ordered) =>
                  onReorderEntries("compact_project", ordered)
                }
                initialItemId={
                  initialEditTarget?.tab === "projects"
                    ? initialEditTarget.itemId
                    : undefined
                }
                initialSubTab={
                  initialEditTarget?.tab === "projects"
                    ? initialEditTarget.subTab
                    : undefined
                }
              />
            )}

            {tab === "leadership" && (
              <LeadershipAdminTab
                allLeadership={allLeadership}
                busy={busy}
                setBusy={setBusy}
                getAdminIdToken={getAdminIdToken}
                onSaveEntry={onSaveEntry}
                onDeleteEntry={onDeleteEntry}
                onReorderEntries={onReorderEntries}
                initialItemId={
                  initialEditTarget?.tab === "leadership"
                    ? initialEditTarget.itemId
                    : undefined
                }
              />
            )}

            {tab === "career" && (
              <CareerCredentialsAdminTab
                allExperiences={allExperiences}
                allSkillGroups={allSkillGroups}
                allEducation={allEducation}
                allAchievements={allAchievements}
                allTestimonials={allTestimonials}
                busy={busy}
                setBusy={setBusy}
                getAdminIdToken={getAdminIdToken}
                onSaveEntry={onSaveEntry}
                onDeleteEntry={onDeleteEntry}
                onReorderEntries={onReorderEntries}
                initialSubTab={
                  initialEditTarget?.tab === "career"
                    ? initialEditTarget.subTab
                    : undefined
                }
                initialItemId={
                  initialEditTarget?.tab === "career"
                    ? initialEditTarget.itemId
                    : undefined
                }
              />
            )}

            {/* MEDIA MANAGER WITH INLINE CAPTION/ALT/KIND EDIT */}
            {tab === "media" && mediaProject && (
              <div className={`${CARD_CLS} p-6 space-y-5 text-xs`}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display font-bold text-base">
                      Project Screenshot &amp; Media Studio
                    </h2>
                    <p className="text-[#525866] dark:text-zinc-400 mt-0.5">
                      Upload screenshots, run Gemini AI labeling, edit captions inline, reorder, or set featured cover.
                    </p>
                  </div>

                  <select
                    value={mediaProject.id}
                    onChange={(e) => {
                      setMediaProjectId(e.target.value);
                      setPendingUploadUrl(null);
                      setImageAnalysis(null);
                      setEditingGalleryId(null);
                    }}
                    aria-label="Select project for media management"
                    className="px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FAF8F5] dark:bg-[#0D1015] font-semibold"
                  >
                    {allProjects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({(p.gallery || []).length} screens)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Upload / Add Media Box */}
                <div className="p-4 rounded-xl border border-dashed border-stone-300 dark:border-zinc-700 bg-[#FAF8F5] dark:bg-[#0D1015] space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-4 py-2 font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Screenshot File</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif,image/avif,.png,.jpg,.jpeg,.webp,.gif,.avif"
                        className="hidden"
                        onChange={handleFileUpload}
                      />
                    </label>

                    <span className="text-[#525866] dark:text-zinc-400">
                      or paste image URL:
                    </span>
                    <input
                      type="url"
                      value={externalImageUrl}
                      onChange={(e) => setExternalImageUrl(e.target.value)}
                      placeholder="https://..."
                      className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141A]"
                    />
                  </div>

                  {pendingUploadUrl && (
                    <div className="p-4 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141A] grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                      <div className="md:col-span-4 rounded-lg overflow-hidden border border-stone-200 dark:border-zinc-800">
                        <img
                          src={pendingUploadUrl}
                          alt="Uploaded preview"
                          className="w-full h-40 object-cover object-top"
                        />
                      </div>
                      <div className="md:col-span-8 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                            Ready to attach to {mediaProject.title}
                          </span>
                          <button
                            type="button"
                            disabled={analyzingImage}
                            onClick={handleRunImageAnalysis}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1D4ED8] text-[#1D4ED8] dark:text-blue-400 font-semibold cursor-pointer"
                          >
                            {analyzingImage ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Sparkles className="w-3.5 h-3.5" />
                            )}
                            <span>Analyze Screenshot with AI</span>
                          </button>
                        </div>

                        {imageAnalysis && (
                          <div className="p-3 rounded-lg bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 space-y-1">
                            <div>
                              <strong>AI Suggestion:</strong>{" "}
                              {imageAnalysis.screenshotType} · Slot:{" "}
                              {imageAnalysis.suggestedGallerySlot}
                            </div>
                            <div className="text-[#525866] dark:text-zinc-300">
                              {imageAnalysis.confidenceNote}
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <select
                            value={newMediaKind}
                            onChange={(e) =>
                              setNewMediaKind(
                                e.target.value as ProjectMediaItem["kind"]
                              )
                            }
                            className={INPUT_CLS}
                          >
                            <option value="cover">Homepage / Featured Cover</option>
                            <option value="desktop">Desktop Responsive UI</option>
                            <option value="mobile">Mobile App UI</option>
                            <option value="dashboard">Dashboard Screen</option>
                            <option value="architecture">Architecture Screen</option>
                            <option value="before-after">UX / Comparison</option>
                          </select>
                          <input
                            type="text"
                            value={newMediaCaption}
                            onChange={(e) => setNewMediaCaption(e.target.value)}
                            placeholder="Caption"
                            className={INPUT_CLS}
                          />
                          <input
                            type="text"
                            value={newMediaAlt}
                            onChange={(e) => setNewMediaAlt(e.target.value)}
                            placeholder="Accessible alt text"
                            className={INPUT_CLS}
                          />
                        </div>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleAttachMediaToProject(pendingUploadUrl)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
                        >
                          <ImagePlus className="w-3.5 h-3.5" />
                          <span>Confirm &amp; Add to Gallery</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {!pendingUploadUrl && externalImageUrl.trim() && (
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                      <select
                        value={newMediaKind}
                        onChange={(e) =>
                          setNewMediaKind(
                            e.target.value as ProjectMediaItem["kind"]
                          )
                        }
                        className={INPUT_CLS}
                      >
                        <option value="cover">Homepage / Featured Cover</option>
                        <option value="desktop">Desktop Responsive UI</option>
                        <option value="mobile">Mobile App UI</option>
                        <option value="dashboard">Dashboard Screen</option>
                        <option value="architecture">Architecture Screen</option>
                        <option value="before-after">UX / Comparison</option>
                      </select>
                      <input
                        type="text"
                        value={newMediaCaption}
                        onChange={(e) => setNewMediaCaption(e.target.value)}
                        placeholder="Caption"
                        className={INPUT_CLS}
                      />
                      <input
                        type="text"
                        value={newMediaAlt}
                        onChange={(e) => setNewMediaAlt(e.target.value)}
                        placeholder="Accessible alt text"
                        className={INPUT_CLS}
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleAttachMediaToProject(externalImageUrl)}
                        className="px-3 py-2 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
                      >
                        Attach External Image
                      </button>
                    </div>
                  )}
                </div>

                {/* Current Gallery Grid */}
                {(mediaProject.gallery || []).length === 0 ? (
                  <p className="text-[#525866] dark:text-zinc-400 py-4 text-center">
                    No screenshots uploaded yet for {mediaProject.title}.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(mediaProject.gallery || []).map((item, idx) => {
                      const isEditingItem = editingGalleryId === item.id;
                      return (
                        <div
                          key={item.id}
                          className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#FAF8F5] dark:bg-[#0D1015] overflow-hidden flex flex-col justify-between"
                        >
                          <img
                            src={sanitizeSafeImageSrc(item.url) || ""}
                            alt={item.altText}
                            className="w-full h-36 object-cover object-top"
                          />
                          <div className="p-3 space-y-2">
                            <div className="flex items-center justify-between text-[11px] font-mono-nums">
                              <span className="uppercase text-[#1D4ED8] dark:text-blue-400">
                                {item.kind}
                              </span>
                              {item.isFeatured && (
                                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                  Featured Cover
                                </span>
                              )}
                            </div>

                            {isEditingItem ? (
                              <div className="space-y-2">
                                <select
                                  value={item.kind}
                                  onChange={(e) => {
                                    const arr = [...mediaProject.gallery];
                                    arr[idx] = {
                                      ...item,
                                      kind: e.target
                                        .value as ProjectMediaItem["kind"],
                                    };
                                    void handleUpdateProjectGallery(
                                      mediaProject,
                                      arr
                                    );
                                  }}
                                  className={INPUT_CLS}
                                >
                                  <option value="cover">cover</option>
                                  <option value="desktop">desktop</option>
                                  <option value="mobile">mobile</option>
                                  <option value="dashboard">dashboard</option>
                                  <option value="architecture">architecture</option>
                                  <option value="before-after">before-after</option>
                                </select>
                                <input
                                  type="text"
                                  defaultValue={item.caption}
                                  onBlur={(e) => {
                                    if (e.target.value !== item.caption) {
                                      const arr = [...mediaProject.gallery];
                                      arr[idx] = {
                                        ...item,
                                        caption: e.target.value,
                                      };
                                      void handleUpdateProjectGallery(
                                        mediaProject,
                                        arr
                                      );
                                    }
                                  }}
                                  placeholder="Caption"
                                  className={INPUT_CLS}
                                />
                                <input
                                  type="text"
                                  defaultValue={item.altText}
                                  onBlur={(e) => {
                                    if (e.target.value !== item.altText) {
                                      const arr = [...mediaProject.gallery];
                                      arr[idx] = {
                                        ...item,
                                        altText: e.target.value,
                                      };
                                      void handleUpdateProjectGallery(
                                        mediaProject,
                                        arr
                                      );
                                    }
                                  }}
                                  placeholder="Alt text"
                                  className={INPUT_CLS}
                                />
                                <button
                                  type="button"
                                  onClick={() => setEditingGalleryId(null)}
                                  className="text-[11px] font-semibold text-[#1D4ED8] cursor-pointer"
                                >
                                  Done Editing
                                </button>
                              </div>
                            ) : (
                              <p className="font-medium text-[#111315] dark:text-white">
                                {item.caption}
                              </p>
                            )}

                            <div className="flex items-center justify-between gap-1 pt-2 border-t border-stone-200 dark:border-zinc-800">
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={idx === 0 || busy}
                                  onClick={() => {
                                    const arr = [...mediaProject.gallery];
                                    [arr[idx - 1], arr[idx]] = [
                                      arr[idx],
                                      arr[idx - 1],
                                    ];
                                    void handleUpdateProjectGallery(
                                      mediaProject,
                                      arr
                                    );
                                  }}
                                  aria-label="Move screen up"
                                  className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={
                                    idx === mediaProject.gallery.length - 1 || busy
                                  }
                                  onClick={() => {
                                    const arr = [...mediaProject.gallery];
                                    [arr[idx], arr[idx + 1]] = [
                                      arr[idx + 1],
                                      arr[idx],
                                    ];
                                    void handleUpdateProjectGallery(
                                      mediaProject,
                                      arr
                                    );
                                  }}
                                  aria-label="Move screen down"
                                  className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => {
                                    const arr = mediaProject.gallery.map((g) => ({
                                      ...g,
                                      isFeatured: g.id === item.id,
                                    }));
                                    void handleUpdateProjectGallery(
                                      mediaProject,
                                      arr
                                    );
                                  }}
                                  title="Set as featured cover"
                                  className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 cursor-pointer"
                                >
                                  <Star className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingGalleryId(
                                      isEditingItem ? null : item.id
                                    )
                                  }
                                  title="Edit caption & metadata"
                                  className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 cursor-pointer"
                                >
                                  <Pencil className="w-3 h-3" />
                                </button>
                              </div>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  void handleDeleteGalleryItem(mediaProject, item)
                                }
                                aria-label="Delete screenshot"
                                className="p-1.5 rounded border border-red-200 text-red-600 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* CERTIFICATIONS MANAGER */}
            {tab === "certifications" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
                <div className={`lg:col-span-4 ${CARD_CLS} p-4 space-y-3 h-fit`}>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-sm inline-flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-[#1D4ED8]" />
                      <span>Certificates ({filteredCerts.length})</span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => setEditingCert(emptyNewCertification())}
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
                      value={certSearch}
                      onChange={(e) => setCertSearch(e.target.value)}
                      placeholder="Filter certificates..."
                      className={`${INPUT_CLS} pl-8`}
                    />
                  </div>
                  <div className="space-y-1.5 max-h-[540px] overflow-y-auto">
                    {filteredCerts.map((cert) => (
                      <button
                        key={cert.id}
                        type="button"
                        onClick={() => setEditingCert({ ...cert })}
                        className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                          editingCert.id === cert.id
                            ? "border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/20"
                            : "border-stone-200 dark:border-zinc-800 hover:border-stone-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#111315] dark:text-white truncate">
                            {cert.title}
                          </span>
                          <span className="font-mono-nums text-[10px] text-[#525866] dark:text-zinc-400 shrink-0">
                            {cert.imageUrl ? "Scan" : "No Scan"}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#525866] dark:text-zinc-400 truncate">
                          {cert.issuer} · {cert.year} ·{" "}
                          {cert.publishState || "published"}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className={`lg:col-span-8 ${CARD_CLS} p-6 space-y-4`}>
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-zinc-800">
                    <h2 className="font-display font-bold text-base">
                      Upload &amp; Manage Visual Certificate
                    </h2>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          if (!editingCert.title.trim() || !editingCert.issuer.trim()) {
                            toast.error("Certificate title and issuer are required.");
                            return;
                          }
                          try {
                            setBusy(true);
                            await onSaveCertification(editingCert);
                            toast.success(`Saved "${editingCert.title}"`);
                          } catch (err) {
                            toast.error(
                              err instanceof Error ? err.message : "Save failed."
                            );
                          } finally {
                            setBusy(false);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Certificate</span>
                      </button>
                      <ConfirmDeleteButton
                        disabled={busy}
                        onConfirm={async () => {
                          try {
                            setBusy(true);
                            if (editingCert.imageUrl?.startsWith("/uploads/")) {
                              const filename = editingCert.imageUrl.replace(
                                "/uploads/",
                                ""
                              );
                              const token = await getAdminIdToken();
                              await fetch(
                                `/api/media/${encodeURIComponent(filename)}`,
                                {
                                  method: "DELETE",
                                  headers: { Authorization: `Bearer ${token}` },
                                }
                              );
                            }
                            await onDeleteCertification(editingCert.id);
                            toast.success("Certificate deleted.");
                            setEditingCert(
                              allCertifications.find(
                                (c) => c.id !== editingCert.id
                              ) || emptyNewCertification()
                            );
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="space-y-1">
                      <span className="font-semibold">Certificate Title</span>
                      <input
                        type="text"
                        value={editingCert.title}
                        onChange={(e) =>
                          setEditingCert({ ...editingCert, title: e.target.value })
                        }
                        className={INPUT_CLS}
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">Issuing Organization</span>
                      <input
                        type="text"
                        value={editingCert.issuer}
                        onChange={(e) =>
                          setEditingCert({ ...editingCert, issuer: e.target.value })
                        }
                        className={INPUT_CLS}
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">Year / Period</span>
                      <input
                        type="text"
                        value={editingCert.year}
                        onChange={(e) =>
                          setEditingCert({ ...editingCert, year: e.target.value })
                        }
                        className={INPUT_CLS}
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">Domain</span>
                      <select
                        value={editingCert.domain}
                        onChange={(e) =>
                          setEditingCert({
                            ...editingCert,
                            domain: e.target.value as CertificationItem["domain"],
                          })
                        }
                        className={INPUT_CLS}
                      >
                        <option value="AI & Data">AI &amp; Data</option>
                        <option value="Design & Product">Design &amp; Product</option>
                        <option value="Software & Web">Software &amp; Web</option>
                        <option value="Systems & Security">
                          Systems &amp; Security
                        </option>
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">Completion Status</span>
                      <select
                        value={editingCert.status}
                        onChange={(e) =>
                          setEditingCert({
                            ...editingCert,
                            status: e.target.value as CertificationItem["status"],
                          })
                        }
                        className={INPUT_CLS}
                      >
                        <option value="Completed">Completed</option>
                        <option value="In Progress">In Progress</option>
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">Publish Visibility</span>
                      <select
                        value={editingCert.publishState || "published"}
                        onChange={(e) =>
                          setEditingCert({
                            ...editingCert,
                            publishState: e.target.value as "published" | "draft",
                          })
                        }
                        className={INPUT_CLS}
                      >
                        <option value="published">Published (Public Gallery)</option>
                        <option value="draft">Draft (Private Only)</option>
                      </select>
                    </label>
                    <label className="space-y-1 sm:col-span-2">
                      <span className="font-semibold">
                        Verification / Credential Link (Optional)
                      </span>
                      <input
                        type="url"
                        value={editingCert.credentialUrl || ""}
                        onChange={(e) =>
                          setEditingCert({
                            ...editingCert,
                            credentialUrl: e.target.value,
                          })
                        }
                        placeholder="https://..."
                        className={INPUT_CLS}
                      />
                    </label>
                    <label className="space-y-1 sm:col-span-2">
                      <span className="font-semibold">Short Description</span>
                      <textarea
                        rows={2}
                        value={editingCert.description || ""}
                        onChange={(e) =>
                          setEditingCert({
                            ...editingCert,
                            description: e.target.value,
                          })
                        }
                        className={INPUT_CLS}
                      />
                    </label>
                  </div>

                  {/* Certificate Scan Uploader */}
                  <div className="p-4 rounded-xl border border-dashed border-stone-300 dark:border-zinc-700 bg-[#FAF8F5] dark:bg-[#0D1015] space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-2 px-4 py-2 font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Certificate (Image or PDF)</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif,image/avif,application/pdf,.png,.jpg,.jpeg,.webp,.gif,.avif,.pdf"
                          className="hidden"
                          onChange={handleCertImageUpload}
                        />
                      </label>
                      <input
                        type="text"
                        value={editingCert.imageUrl || ""}
                        onChange={(e) =>
                          setEditingCert({ ...editingCert, imageUrl: e.target.value })
                        }
                        placeholder="/uploads/... or /assets/... or https://..."
                        className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141A]"
                      />
                      {editingCert.imageUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditingCert({ ...editingCert, imageUrl: "" })
                          }
                          className="px-3 py-2 text-red-600 border border-red-200 dark:border-red-900/50 rounded-lg cursor-pointer"
                        >
                          Remove File
                        </button>
                      )}
                    </div>
                    {sanitizeSafeImageSrc(editingCert.imageUrl) &&
                      (isPdfAssetUrl(editingCert.imageUrl) ? (
                        <div className="rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141A] p-4 max-w-md flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="w-5 h-5 text-[#1D4ED8] shrink-0" />
                            <div className="min-w-0">
                              <div className="font-semibold text-[#111315] dark:text-white truncate">
                                PDF Certificate Attached
                              </div>
                              <div className="text-[11px] text-[#525866] dark:text-zinc-400 truncate">
                                {editingCert.imageUrl}
                              </div>
                            </div>
                          </div>
                          <a
                            href={sanitizeSafeImageSrc(editingCert.imageUrl) || "#"}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8] border border-blue-200 rounded-md shrink-0"
                          >
                            Open PDF
                          </a>
                        </div>
                      ) : (
                        <div className="rounded-lg overflow-hidden border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141A] max-w-md">
                          <img
                            src={sanitizeSafeImageSrc(editingCert.imageUrl) || ""}
                            alt={editingCert.title || "Certificate preview"}
                            className="w-full aspect-[16/10] object-cover"
                          />
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}

            {/* RESEARCH & INSIGHTS */}
            {tab === "research" && (
              <div className="space-y-5 text-xs">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setResearchMode("research")}
                    className={`px-3.5 py-2 rounded-lg border font-semibold cursor-pointer ${
                      researchMode === "research"
                        ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                        : `${CARD_CLS} text-[#525866] dark:text-zinc-300`
                    }`}
                  >
                    Academic Research ({allResearch.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setResearchMode("insights")}
                    className={`px-3.5 py-2 rounded-lg border font-semibold cursor-pointer ${
                      researchMode === "insights"
                        ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                        : `${CARD_CLS} text-[#525866] dark:text-zinc-300`
                    }`}
                  >
                    Insights &amp; Articles ({allInsights.length})
                  </button>
                </div>

                {researchMode === "research" ? (
                  <div className={`${CARD_CLS} p-6 space-y-4`}>
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-zinc-800">
                      <h2 className="font-display font-bold text-base">
                        Academic Research &amp; Publications
                      </h2>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingResearch(emptyNewResearch())}
                          className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold border border-stone-300 dark:border-zinc-700 rounded-lg cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>New Paper</span>
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            if (
                              !editingResearch.title.trim() ||
                              !editingResearch.plainSummary.trim()
                            ) {
                              toast.error(
                                "Title and Plain-Language Summary are required."
                              );
                              return;
                            }
                            try {
                              setBusy(true);
                              await onSaveResearch(editingResearch);
                              toast.success("Saved research record.");
                            } catch (err) {
                              toast.error(
                                err instanceof Error ? err.message : "Save failed."
                              );
                            } finally {
                              setBusy(false);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Save Research</span>
                        </button>
                        <ConfirmDeleteButton
                          disabled={busy}
                          onConfirm={async () => {
                            await onDeleteResearch(editingResearch.id);
                            toast.success("Deleted research record.");
                            setEditingResearch(
                              allResearch.find((r) => r.id !== editingResearch.id) ||
                                emptyNewResearch()
                            );
                          }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {allResearch.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setEditingResearch({ ...r })}
                          className={`px-3 py-1.5 rounded-lg border cursor-pointer text-left ${
                            editingResearch.id === r.id
                              ? "border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/20 font-semibold"
                              : "border-stone-200 dark:border-zinc-800"
                          }`}
                        >
                          {r.title.slice(0, 42)}... (
                          {r.isPrivate ? "Private" : r.publishState})
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <label className="space-y-1 sm:col-span-2">
                        <span className="font-semibold">Research Title</span>
                        <input
                          type="text"
                          value={editingResearch.title}
                          onChange={(e) =>
                            setEditingResearch({
                              ...editingResearch,
                              title: e.target.value,
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold">Research Category</span>
                        <input
                          type="text"
                          value={editingResearch.category}
                          onChange={(e) =>
                            setEditingResearch({
                              ...editingResearch,
                              category: e.target.value,
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold">
                          Classification / Document Type
                        </span>
                        <input
                          type="text"
                          value={editingResearch.classification || ""}
                          onChange={(e) =>
                            setEditingResearch({
                              ...editingResearch,
                              classification: e.target.value,
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold">Academic Institution</span>
                        <input
                          type="text"
                          value={editingResearch.academicInstitution}
                          onChange={(e) =>
                            setEditingResearch({
                              ...editingResearch,
                              academicInstitution: e.target.value,
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold">Completion Date</span>
                        <input
                          type="text"
                          value={editingResearch.completionDate}
                          onChange={(e) =>
                            setEditingResearch({
                              ...editingResearch,
                              completionDate: e.target.value,
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold">Department / School</span>
                        <input
                          type="text"
                          value={editingResearch.department || ""}
                          onChange={(e) =>
                            setEditingResearch({
                              ...editingResearch,
                              department: e.target.value,
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold">
                          Qualification &amp; Course Code
                        </span>
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={editingResearch.qualification || ""}
                            onChange={(e) =>
                              setEditingResearch({
                                ...editingResearch,
                                qualification: e.target.value,
                              })
                            }
                            placeholder="M.Tech IT"
                            className={`col-span-2 ${INPUT_CLS}`}
                          />
                          <input
                            type="text"
                            value={editingResearch.courseCode || ""}
                            onChange={(e) =>
                              setEditingResearch({
                                ...editingResearch,
                                courseCode: e.target.value,
                              })
                            }
                            placeholder="IFT 807"
                            className={INPUT_CLS}
                          />
                        </div>
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold">Author(s)</span>
                        <input
                          type="text"
                          value={editingResearch.authors || ""}
                          onChange={(e) =>
                            setEditingResearch({
                              ...editingResearch,
                              authors: e.target.value,
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold">
                          Supervisor / Lecturer
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={editingResearch.supervisor || ""}
                            onChange={(e) =>
                              setEditingResearch({
                                ...editingResearch,
                                supervisor: e.target.value,
                              })
                            }
                            placeholder="Supervisor"
                            className={INPUT_CLS}
                          />
                          <input
                            type="text"
                            value={editingResearch.lecturer || ""}
                            onChange={(e) =>
                              setEditingResearch({
                                ...editingResearch,
                                lecturer: e.target.value,
                              })
                            }
                            placeholder="Lecturer"
                            className={INPUT_CLS}
                          />
                        </div>
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold">Google Drive URL</span>
                        <input
                          type="url"
                          value={editingResearch.driveUrl || ""}
                          onChange={(e) =>
                            setEditingResearch({
                              ...editingResearch,
                              driveUrl: e.target.value,
                            })
                          }
                          placeholder="https://drive.google.com/file/d/..."
                          className={INPUT_CLS}
                        />
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <label className="space-y-1">
                          <span className="font-semibold">Status</span>
                          <select
                            value={editingResearch.status}
                            onChange={(e) =>
                              setEditingResearch({
                                ...editingResearch,
                                status: e.target.value as ResearchItem["status"],
                              })
                            }
                            className={INPUT_CLS}
                          >
                            <option value="Research Completed">Completed</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Awaiting Publication">Awaiting Pub.</option>
                            <option value="Draft">Draft</option>
                          </select>
                        </label>
                        <label className="space-y-1">
                          <span className="font-semibold">Publish</span>
                          <select
                            value={editingResearch.publishState}
                            onChange={(e) =>
                              setEditingResearch({
                                ...editingResearch,
                                publishState: e.target.value as
                                  | "published"
                                  | "draft",
                              })
                            }
                            className={INPUT_CLS}
                          >
                            <option value="published">Published</option>
                            <option value="draft">Draft</option>
                          </select>
                        </label>
                        <label className="space-y-1">
                          <span className="font-semibold">Privacy</span>
                          <select
                            value={editingResearch.isPrivate ? "private" : "public"}
                            onChange={(e) =>
                              setEditingResearch({
                                ...editingResearch,
                                isPrivate: e.target.value === "private",
                              })
                            }
                            className={INPUT_CLS}
                          >
                            <option value="public">Public</option>
                            <option value="private">Private</option>
                          </select>
                        </label>
                        <label className="space-y-1">
                          <span className="font-semibold">Tier</span>
                          <select
                            value={
                              editingResearch.verificationTier ||
                              "Extracted from Research Document"
                            }
                            onChange={(e) =>
                              setEditingResearch({
                                ...editingResearch,
                                verificationTier: e.target.value as VerificationTier,
                              })
                            }
                            className={INPUT_CLS}
                          >
                            <option value="Extracted from Research Document">
                              Research Doc
                            </option>
                            <option value="User-Confirmed">User-Confirmed</option>
                            <option value="Independently Verified">
                              Verified
                            </option>
                            <option value="Under Active Development">
                              Active Dev
                            </option>
                            <option value="Awaiting Evidence">
                              Awaiting Evidence
                            </option>
                          </select>
                        </label>
                      </div>

                      <label className="space-y-1 sm:col-span-2">
                        <span className="font-semibold">
                          Confirmed Individual Contribution
                        </span>
                        <input
                          type="text"
                          value={editingResearch.myContribution || ""}
                          onChange={(e) =>
                            setEditingResearch({
                              ...editingResearch,
                              myContribution: e.target.value,
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </label>

                      <label className="space-y-1 sm:col-span-2">
                        <span className="font-semibold">Plain-Language Summary</span>
                        <textarea
                          rows={2}
                          value={editingResearch.plainSummary}
                          onChange={(e) =>
                            setEditingResearch({
                              ...editingResearch,
                              plainSummary: e.target.value,
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </label>

                      <label className="space-y-1 sm:col-span-2">
                        <span className="font-semibold">Abstract</span>
                        <textarea
                          rows={3}
                          value={editingResearch.abstract}
                          onChange={(e) =>
                            setEditingResearch({
                              ...editingResearch,
                              abstract: e.target.value,
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </label>

                      <label className="space-y-1">
                        <span className="font-semibold">Research Problem</span>
                        <textarea
                          rows={2}
                          value={editingResearch.researchProblem}
                          onChange={(e) =>
                            setEditingResearch({
                              ...editingResearch,
                              researchProblem: e.target.value,
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </label>

                      <label className="space-y-1">
                        <span className="font-semibold">Methodology</span>
                        <textarea
                          rows={2}
                          value={editingResearch.methodology}
                          onChange={(e) =>
                            setEditingResearch({
                              ...editingResearch,
                              methodology: e.target.value,
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </label>

                      <label className="space-y-1">
                        <span className="font-semibold">Research Contribution</span>
                        <textarea
                          rows={2}
                          value={editingResearch.contribution}
                          onChange={(e) =>
                            setEditingResearch({
                              ...editingResearch,
                              contribution: e.target.value,
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </label>

                      <label className="space-y-1">
                        <span className="font-semibold">
                          Verification / Missing Note (Optional)
                        </span>
                        <textarea
                          rows={2}
                          value={editingResearch.missingFlag || ""}
                          onChange={(e) =>
                            setEditingResearch({
                              ...editingResearch,
                              missingFlag: e.target.value,
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </label>
                    </div>

                    <div className="space-y-4 pt-2">
                      <StringListEditor
                        label="Research Objectives"
                        items={editingResearch.objectives || []}
                        onChange={(objectives) =>
                          setEditingResearch({ ...editingResearch, objectives })
                        }
                      />
                      <StringListEditor
                        label="Tools & Frameworks"
                        items={editingResearch.tools || []}
                        onChange={(tools) =>
                          setEditingResearch({ ...editingResearch, tools })
                        }
                      />
                      <StringListEditor
                        label="Key Findings"
                        items={editingResearch.keyFindings || []}
                        onChange={(keyFindings) =>
                          setEditingResearch({ ...editingResearch, keyFindings })
                        }
                      />
                    </div>
                  </div>
                ) : (
                  /* INSIGHTS EDITOR */
                  <div className={`${CARD_CLS} p-6 space-y-4`}>
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-zinc-800">
                      <h2 className="font-display font-bold text-base">
                        Insights, Articles &amp; Saved AI Drafts
                      </h2>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingInsight(emptyNewInsight())}
                          className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold border border-stone-300 dark:border-zinc-700 rounded-lg cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>New Insight</span>
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            if (
                              !editingInsight.title.trim() ||
                              !editingInsight.body.trim()
                            ) {
                              toast.error("Title and body are required.");
                              return;
                            }
                            try {
                              setBusy(true);
                              await onSaveInsight(editingInsight);
                              toast.success("Saved insight.");
                            } catch (err) {
                              toast.error(
                                err instanceof Error ? err.message : "Save failed."
                              );
                            } finally {
                              setBusy(false);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Save Insight</span>
                        </button>
                        <ConfirmDeleteButton
                          disabled={busy}
                          onConfirm={async () => {
                            await onDeleteInsight(editingInsight.id);
                            toast.success("Deleted insight.");
                            setEditingInsight(
                              allInsights.find((i) => i.id !== editingInsight.id) ||
                                emptyNewInsight()
                            );
                          }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {allInsights.map((ins) => (
                        <button
                          key={ins.id}
                          type="button"
                          onClick={() => setEditingInsight({ ...ins })}
                          className={`px-3 py-1.5 rounded-lg border cursor-pointer ${
                            editingInsight.id === ins.id
                              ? "border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/20 font-semibold"
                              : "border-stone-200 dark:border-zinc-800"
                          }`}
                        >
                          {ins.title || "Untitled"} ({ins.publishState})
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <label className="space-y-1 sm:col-span-2">
                        <span className="font-semibold">Title</span>
                        <input
                          type="text"
                          value={editingInsight.title}
                          onChange={(e) =>
                            setEditingInsight({
                              ...editingInsight,
                              title: e.target.value,
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold">Type / Kind</span>
                        <select
                          value={editingInsight.kind}
                          onChange={(e) =>
                            setEditingInsight({
                              ...editingInsight,
                              kind: e.target.value as PortfolioInsight["kind"],
                            })
                          }
                          className={INPUT_CLS}
                        >
                          <option value="Article">Article</option>
                          <option value="Project Update">Project Update</option>
                          <option value="LinkedIn Draft">LinkedIn Draft</option>
                          <option value="AI Review">AI Review</option>
                        </select>
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold">Publish State</span>
                        <select
                          value={editingInsight.publishState}
                          onChange={(e) =>
                            setEditingInsight({
                              ...editingInsight,
                              publishState: e.target.value as "published" | "draft",
                            })
                          }
                          className={INPUT_CLS}
                        >
                          <option value="draft">Draft (Private Only)</option>
                          <option value="published">Published (Public)</option>
                        </select>
                      </label>
                      <label className="space-y-1 sm:col-span-4">
                        <span className="font-semibold">Summary</span>
                        <input
                          type="text"
                          value={editingInsight.summary}
                          onChange={(e) =>
                            setEditingInsight({
                              ...editingInsight,
                              summary: e.target.value,
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </label>
                      <label className="space-y-1 sm:col-span-4">
                        <span className="font-semibold">Body</span>
                        <textarea
                          rows={5}
                          value={editingInsight.body}
                          onChange={(e) =>
                            setEditingInsight({
                              ...editingInsight,
                              body: e.target.value,
                            })
                          }
                          className={INPUT_CLS}
                        />
                      </label>
                    </div>

                    <StringListEditor
                      label="Tags"
                      items={editingInsight.tags || []}
                      onChange={(tags) =>
                        setEditingInsight({ ...editingInsight, tags })
                      }
                    />
                  </div>
                )}
              </div>
            )}

            {/* AI PORTFOLIO ASSISTANT */}
            {tab === "ai-assistant" && (
              <div className={`${CARD_CLS} p-6 space-y-5 text-xs`}>
                <div>
                  <div className="inline-flex items-center gap-1.5 font-mono-nums font-semibold text-[#1D4ED8] dark:text-blue-400">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Private AI Portfolio Intelligence (Server-Side Gemini)</span>
                  </div>
                  <h2 className="font-display font-bold text-lg text-[#111315] dark:text-white mt-1">
                    Draft case studies, audit missing proof, parse research, and refine positioning
                  </h2>
                  <p className="text-[#525866] dark:text-zinc-400 mt-1">
                    All generated outputs stay private until you explicitly save them
                    as Drafts or publish them.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "portfolio-reviewer", label: "Portfolio Audit" },
                      { id: "project-writer", label: "AI Project Writer" },
                      { id: "research-parser", label: "Research Parser" },
                      { id: "profile-assistant", label: "Profile & Bio" },
                      { id: "career-positioning", label: "Career Positioning" },
                      { id: "content-writer", label: "Article / LinkedIn Draft" },
                      { id: "onboarding", label: "New Item Onboarding" },
                    ] as const
                  ).map((modeBtn) => (
                    <button
                      key={modeBtn.id}
                      type="button"
                      onClick={() => setAiTask(modeBtn.id)}
                      className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                        aiTask === modeBtn.id
                          ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                          : "bg-[#FAF8F5] dark:bg-[#0D1015] border-stone-200 dark:border-zinc-800"
                      }`}
                    >
                      {modeBtn.label}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={4}
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder={
                    aiTask === "project-writer"
                      ? "Paste notes or description for Dwellingly (or a new project): what it does, target users, tech stack..."
                      : aiTask === "research-parser"
                        ? "Paste your paper abstract, MAS manuscript notes, or thesis details..."
                        : "Optional instructions or notes for the AI Portfolio Manager..."
                  }
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#FAF8F5] dark:bg-[#0D1015]"
                />

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={handleRunAiAssistant}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                  >
                    {aiLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    <span>Run AI Assistant</span>
                  </button>

                  {aiOutput && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleSaveAiOutputAsDraft}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border border-emerald-600 text-emerald-700 dark:text-emerald-400 rounded-lg cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Save Result as Draft in Firestore</span>
                    </button>
                  )}
                </div>

                {aiOutput && (
                  <div className="p-5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#FAF8F5] dark:bg-[#0D1015] space-y-4">
                    <h3 className="font-display font-bold text-base text-[#111315] dark:text-white">
                      {aiOutput.headline}
                    </h3>
                    <div className="text-sm text-[#525866] dark:text-zinc-300 whitespace-pre-line leading-relaxed">
                      {aiOutput.markdownResponse}
                    </div>

                    {aiOutput.clarifyingQuestions &&
                      aiOutput.clarifyingQuestions.length > 0 && (
                        <div className="p-3.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 space-y-1.5">
                          <div className="font-semibold text-amber-800 dark:text-amber-300">
                            Questions to Verify Before Publishing:
                          </div>
                          <ul className="list-disc pl-5 space-y-1">
                            {aiOutput.clarifyingQuestions.map((q) => (
                              <li key={q}>{q}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                    {aiOutput.checklist && aiOutput.checklist.length > 0 && (
                      <div className="space-y-2">
                        <div className="font-semibold text-[#111315] dark:text-white">
                          Action Checklist:
                        </div>
                        <div className="space-y-1.5">
                          {aiOutput.checklist.map((c, idx) => (
                            <div
                              key={`${c.item}-${idx}`}
                              className="p-2.5 rounded-lg bg-white dark:bg-[#11141A] border border-stone-200 dark:border-zinc-800 flex items-start gap-2"
                            >
                              <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                              <div>
                                <span className="font-semibold">{c.priority}: </span>
                                <span>{c.item}</span>
                                {c.action && (
                                  <div className="text-[#525866] dark:text-zinc-400">
                                    {c.action}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {tab === "pathfinder" && onSavePathfinderCatalog && (
              <PathfinderAdminTab
                catalog={pathfinderCatalog}
                events={dbPathfinderEvents}
                busy={busy}
                setBusy={setBusy}
                onSaveCatalog={onSavePathfinderCatalog}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
