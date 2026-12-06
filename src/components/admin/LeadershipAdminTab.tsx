import { useEffect, useState, type ChangeEvent } from "react";
import toast from "react-hot-toast";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  ImagePlus,
  Plus,
  Save,
  Search,
  Sparkles,
  Star,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";
import { sanitizeSafeHref, sanitizeSafeImageSrc } from "../../lib/urlSafety";
import {
  LEADERSHIP_CATEGORIES,
  LEADERSHIP_ROLE_LABELS,
  classifyVideoUrl,
} from "../../utils/portfolioHelpers";
import type {
  LeadershipCategory,
  LeadershipImpactItem,
  LeadershipMediaItem,
  LeadershipRoleType,
  PortfolioEntryKind,
} from "../../types/portfolio";
import { CARD_CLS, ConfirmDeleteButton, INPUT_CLS } from "./adminTypes";

interface LeadershipAdminTabProps {
  allLeadership: LeadershipImpactItem[];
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
  initialItemId?: string;
}

const ROLE_OPTIONS: LeadershipRoleType[] = [
  "Speaker",
  "Facilitator",
  "Organiser",
  "Team Lead",
  "Coordinator",
  "Instructor",
  "Volunteer",
  "Participant",
];

const emptyLeadershipItem = (): LeadershipImpactItem => ({
  id: `lead-${Date.now()}`,
  title: "",
  category: "Speaking & Tech Programs",
  organization: "",
  period: "2026",
  location: "Nigeria",
  roleType: "Speaker",
  shortDescription: "",
  contribution: "",
  impactNote: "",
  media: [],
  videoUrl: "",
  presentationUrl: "",
  externalUrl: "",
  featured: false,
  publishState: "draft",
});

export default function LeadershipAdminTab({
  allLeadership,
  busy,
  setBusy,
  getAdminIdToken,
  onSaveEntry,
  onDeleteEntry,
  onReorderEntries,
  initialItemId,
}: LeadershipAdminTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [editing, setEditing] = useState<LeadershipImpactItem>(
    allLeadership[0] || emptyLeadershipItem()
  );
  const [selectedId, setSelectedId] = useState<string>(
    allLeadership[0]?.id || ""
  );
  const [externalPhotoUrl, setExternalPhotoUrl] = useState("");
  const [photoCaption, setPhotoCaption] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (!initialItemId) return;
    if (initialItemId === "__new__") {
      setSelectedId("");
      setEditing(emptyLeadershipItem());
      return;
    }
    const found = allLeadership.find((item) => item.id === initialItemId);
    if (found) {
      setSelectedId(found.id);
      setEditing({ ...found });
    }
  }, [initialItemId, allLeadership]);

  const filtered = allLeadership.filter((item) =>
    `${item.title} ${item.organization} ${item.roleType} ${item.category}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  const handleSave = async () => {
    if (!editing.title.trim() || !editing.organization.trim()) {
      toast.error("Title and organization are required.");
      return;
    }
    try {
      setBusy(true);
      await onSaveEntry("leadership_impact", {
        ...editing,
        media: (editing.media || []).map((m, idx) => ({
          ...m,
          isFeatured: idx === 0 ? true : Boolean(m.isFeatured),
        })),
      });
      setSelectedId(editing.id);
      toast.success(
        `Saved "${editing.title}" (${editing.publishState || "published"}).`
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save item.");
    } finally {
      setBusy(false);
    }
  };

  const handleDuplicate = () => {
    const draft: LeadershipImpactItem = {
      ...editing,
      id: `lead-copy-${Date.now().toString().slice(-6)}`,
      title: `${editing.title} (Copy)`,
      publishState: "draft",
      featured: false,
      media: [],
    };
    setSelectedId("");
    setEditing(draft);
    toast.success("Cloned into a new draft entry. Click Save to store.");
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    try {
      setBusy(true);
      const token = await getAdminIdToken();
      const uploadedItems: LeadershipMediaItem[] = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append("image", file);
        const resp = await fetch("/api/media/upload", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: fd,
        });
        const data = (await resp.json()) as { url?: string; error?: string };
        if (!resp.ok || !data.url) {
          throw new Error(data.error || `Failed uploading ${file.name}`);
        }
        uploadedItems.push({
          id: `lmedia-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          url: data.url,
          caption:
            photoCaption.trim() ||
            file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "),
          altText: `${editing.title || "Community event"} photo`,
          isFeatured:
            (editing.media || []).length === 0 && uploadedItems.length === 0,
        });
      }
      setEditing((prev) => ({
        ...prev,
        media: [...(prev.media || []), ...uploadedItems],
      }));
      setPhotoCaption("");
      toast.success(
        `Uploaded ${uploadedItems.length} photo(s). Click Save to publish.`
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Photo upload failed.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const handleAddExternalPhoto = () => {
    const safeUrl = sanitizeSafeImageSrc(externalPhotoUrl);
    if (!safeUrl) {
      toast.error("Please enter a valid https:// or /uploads/ image URL.");
      return;
    }
    const item: LeadershipMediaItem = {
      id: `lmedia-${Date.now()}`,
      url: safeUrl,
      caption: photoCaption.trim() || `${editing.title || "Event"} highlight`,
      altText: `${editing.title || "Event"} photo`,
      isFeatured: (editing.media || []).length === 0,
    };
    setEditing((prev) => ({
      ...prev,
      media: [...(prev.media || []), item],
    }));
    setExternalPhotoUrl("");
    setPhotoCaption("");
    toast.success("Added photo to gallery. Click Save to store.");
  };

  const handleRemovePhoto = async (mediaItem: LeadershipMediaItem) => {
    try {
      if (mediaItem.url.startsWith("/uploads/")) {
        const filename = mediaItem.url.replace("/uploads/", "");
        const token = await getAdminIdToken();
        await fetch(`/api/media/${encodeURIComponent(filename)}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    } catch {
      // Best-effort server file cleanup
    }
    setEditing((prev) => ({
      ...prev,
      media: (prev.media || []).filter((m) => m.id !== mediaItem.id),
    }));
    toast.success("Removed photo from draft. Click Save to persist.");
  };

  const handleVideoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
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
      setEditing((prev) => ({ ...prev, videoUrl: data.url }));
      toast.success("Video uploaded! Click Save to publish.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Video upload failed.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const previewVideo = classifyVideoUrl(editing.videoUrl);

  return (
    <div className="space-y-5 text-xs">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Entry Selector */}
        <div className={`lg:col-span-4 ${CARD_CLS} p-4 space-y-3 h-fit`}>
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-sm">
              Leadership &amp; Events ({filtered.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                setSelectedId("");
                setEditing(emptyLeadershipItem());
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
              placeholder="Filter programs, roles..."
              className={`${INPUT_CLS} pl-8`}
            />
          </div>

          <div className="space-y-1.5 max-h-[580px] overflow-y-auto">
            {filtered.map((item, idx) => (
              <div
                key={item.id}
                className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 transition-colors ${
                  editing.id === item.id
                    ? "border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/20"
                    : "border-stone-200 dark:border-zinc-800 hover:border-stone-300"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setEditing({ ...item });
                  }}
                  className="text-left flex-1 min-w-0 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#111315] dark:text-white truncate">
                      {item.title || "Untitled Program"}
                    </span>
                    <span className="font-mono-nums text-[10px] text-[#1D4ED8] dark:text-blue-400 shrink-0">
                      {item.roleType}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#525866] dark:text-zinc-400 truncate">
                    {item.organization} · {(item.media || []).length} photos ·{" "}
                    {item.publishState || "published"}
                  </div>
                </button>

                {!searchQuery && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0 || busy}
                      onClick={() => {
                        const next = [...allLeadership];
                        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                        void onReorderEntries("leadership_impact", next);
                      }}
                      title="Move up"
                      className="p-1 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === allLeadership.length - 1 || busy}
                      onClick={() => {
                        const next = [...allLeadership];
                        [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                        void onReorderEntries("leadership_impact", next);
                      }}
                      title="Move down"
                      className="p-1 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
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
                        await onSaveEntry("leadership_impact", {
                          ...item,
                          publishState: nextState,
                        });
                        toast.success(`Set "${item.title}" to ${nextState}.`);
                      }}
                      className="p-1 rounded border border-stone-200 dark:border-zinc-700 cursor-pointer"
                    >
                      {(item.publishState || "published") === "published" ? (
                        <Eye className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <EyeOff className="w-3 h-3 text-amber-600" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Editor Form */}
        <div className={`lg:col-span-8 ${CARD_CLS} p-6 space-y-5`}>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-zinc-800">
            <div>
              <h2 className="font-display font-bold text-base">
                {selectedId === editing.id && selectedId
                  ? `Edit: ${editing.title}`
                  : "Create Leadership / Event Entry"}
              </h2>
              <span className="text-[11px] font-mono-nums text-[#525866] dark:text-zinc-400">
                Role: {LEADERSHIP_ROLE_LABELS[editing.roleType]} · ID: {editing.id}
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
                onClick={handleDuplicate}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 font-semibold border border-stone-200 dark:border-zinc-700 rounded-lg cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Duplicate</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSave()}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Entry</span>
              </button>
              <ConfirmDeleteButton
                disabled={busy}
                onConfirm={async () => {
                  try {
                    setBusy(true);
                    await onDeleteEntry("leadership_impact", editing.id);
                    toast.success("Leadership entry deleted.");
                    const next =
                      allLeadership.find((x) => x.id !== editing.id) ||
                      emptyLeadershipItem();
                    setSelectedId(next.id);
                    setEditing(next);
                  } catch (err) {
                    toast.error(err instanceof Error ? err.message : "Delete failed.");
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1 sm:col-span-2">
              <span className="font-semibold">Program / Event / Role Title</span>
              <input
                type="text"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="e.g. Frontend & Product Design Speaker — DevFest Ado-Ekiti"
                className={INPUT_CLS}
              />
            </label>

            <label className="space-y-1">
              <span className="font-semibold">Organization / Program Host</span>
              <input
                type="text"
                value={editing.organization}
                onChange={(e) =>
                  setEditing({ ...editing, organization: e.target.value })
                }
                placeholder="e.g. Kinplus Technologies / 3MTT"
                className={INPUT_CLS}
              />
            </label>

            <label className="space-y-1">
              <span className="font-semibold">Category</span>
              <select
                value={editing.category}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    category: e.target.value as LeadershipCategory,
                  })
                }
                className={INPUT_CLS}
              >
                {LEADERSHIP_CATEGORIES.filter((c) => c !== "All").map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-semibold">Participation Role Type</span>
              <select
                value={editing.roleType}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    roleType: e.target.value as LeadershipRoleType,
                  })
                }
                className={INPUT_CLS}
              >
                {ROLE_OPTIONS.map((role) => (
                  <option key={role} value={role}>
                    {LEADERSHIP_ROLE_LABELS[role]}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-semibold">Publish Visibility</span>
              <select
                value={editing.publishState || "published"}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    publishState: e.target.value as "published" | "draft",
                  })
                }
                className={INPUT_CLS}
              >
                <option value="published">Published (Visible on Public Page)</option>
                <option value="draft">Draft (Private Only)</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-semibold">Period / Date</span>
              <input
                type="text"
                value={editing.period}
                onChange={(e) => setEditing({ ...editing, period: e.target.value })}
                placeholder="e.g. Oct 2024 – Present"
                className={INPUT_CLS}
              />
            </label>

            <label className="space-y-1">
              <span className="font-semibold">Location</span>
              <input
                type="text"
                value={editing.location}
                onChange={(e) =>
                  setEditing({ ...editing, location: e.target.value })
                }
                placeholder="e.g. Ado-Ekiti, Nigeria"
                className={INPUT_CLS}
              />
            </label>

            <label className="inline-flex items-center gap-2 sm:col-span-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={Boolean(editing.featured)}
                onChange={(e) =>
                  setEditing({ ...editing, featured: e.target.checked })
                }
              />
              <span className="font-semibold">
                Highlight as Featured Program / Contribution
              </span>
            </label>

            <label className="space-y-1 sm:col-span-2">
              <span className="font-semibold">Short Overview (Card Subtitle)</span>
              <textarea
                rows={2}
                value={editing.shortDescription}
                onChange={(e) =>
                  setEditing({ ...editing, shortDescription: e.target.value })
                }
                placeholder="Concise 1–2 sentence overview shown on the leadership card..."
                className={INPUT_CLS}
              />
            </label>

            <label className="space-y-1 sm:col-span-2">
              <span className="font-semibold">Verified Contribution Details</span>
              <textarea
                rows={3}
                value={editing.contribution}
                onChange={(e) =>
                  setEditing({ ...editing, contribution: e.target.value })
                }
                placeholder="Detailed description of hands-on contribution and mentorship..."
                className={INPUT_CLS}
              />
            </label>

            <label className="space-y-1 sm:col-span-2">
              <span className="font-semibold">Verified Impact Note (Optional)</span>
              <input
                type="text"
                value={editing.impactNote || ""}
                onChange={(e) =>
                  setEditing({ ...editing, impactNote: e.target.value })
                }
                placeholder="e.g. Trained 100+ learners across multiple cohorts"
                className={INPUT_CLS}
              />
            </label>
          </div>

          {/* Video & External Links */}
          <div className="p-4 rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#FAF8F5] dark:bg-[#0D1015] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-semibold inline-flex items-center gap-1.5">
                <Video className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>Video Recording &amp; Presentation Links</span>
              </div>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Video (.mp4/.webm)</span>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  className="hidden"
                  onChange={handleVideoUpload}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="space-y-1">
                <span className="font-semibold">
                  Video URL (Upload or YouTube/Vimeo/Loom)
                </span>
                <input
                  type="text"
                  value={editing.videoUrl || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, videoUrl: e.target.value })
                  }
                  placeholder="/uploads/... or https://youtube.com/..."
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Slides / Presentation URL</span>
                <input
                  type="url"
                  value={editing.presentationUrl || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, presentationUrl: e.target.value })
                  }
                  placeholder="https://drive.google.com/..."
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">External Event / Post URL</span>
                <input
                  type="url"
                  value={editing.externalUrl || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, externalUrl: e.target.value })
                  }
                  placeholder="https://..."
                  className={INPUT_CLS}
                />
              </label>
            </div>
          </div>

          {/* Multi-Photo Upload & Gallery Manager */}
          <div className="p-4 rounded-xl border border-dashed border-stone-300 dark:border-zinc-700 bg-[#FAF8F5] dark:bg-[#0D1015] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-semibold inline-flex items-center gap-1.5">
                <ImagePlus className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>
                  Event &amp; Workshop Photo Gallery ({(editing.media || []).length})
                </span>
              </div>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photos (Multi-Select)</span>
                <input
                  type="file"
                  multiple
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              <input
                type="text"
                value={photoCaption}
                onChange={(e) => setPhotoCaption(e.target.value)}
                placeholder="Caption for uploaded or external photo"
                className={`sm:col-span-2 ${INPUT_CLS}`}
              />
              <input
                type="url"
                value={externalPhotoUrl}
                onChange={(e) => setExternalPhotoUrl(e.target.value)}
                placeholder="Or paste https://... photo URL"
                className={`sm:col-span-2 ${INPUT_CLS}`}
              />
              <button
                type="button"
                onClick={handleAddExternalPhoto}
                className="px-3 py-2 font-semibold border border-[#1D4ED8] text-[#1D4ED8] dark:text-blue-400 rounded-lg cursor-pointer"
              >
                Add Photo URL
              </button>
            </div>

            {(editing.media || []).length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {(editing.media || []).map((photo, pIdx) => (
                  <div
                    key={photo.id}
                    className="rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141A] overflow-hidden"
                  >
                    <img
                      src={sanitizeSafeImageSrc(photo.url) || ""}
                      alt={photo.altText}
                      className="w-full h-28 object-cover"
                    />
                    <div className="p-2.5 space-y-2">
                      <input
                        type="text"
                        value={photo.caption}
                        onChange={(e) => {
                          const next = [...(editing.media || [])];
                          next[pIdx] = { ...photo, caption: e.target.value };
                          setEditing({ ...editing, media: next });
                        }}
                        placeholder="Photo caption"
                        className={INPUT_CLS}
                      />
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const next = (editing.media || []).map((m, i) => ({
                              ...m,
                              isFeatured: i === pIdx,
                            }));
                            setEditing({ ...editing, media: next });
                          }}
                          className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded border cursor-pointer ${
                            photo.isFeatured
                              ? "border-emerald-500 text-emerald-700 dark:text-emerald-400"
                              : "border-stone-200 dark:border-zinc-700"
                          }`}
                        >
                          <Star className="w-3 h-3" />
                          <span>{photo.isFeatured ? "Cover" : "Set Cover"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleRemovePhoto(photo)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-red-600 border border-red-200 dark:border-red-900/50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Preview Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => setPreviewOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-slate-700 bg-[#0A1324] text-slate-100 p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="text-[11px] font-mono-nums text-blue-300 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{editing.roleType}</span>
                  <span>·</span>
                  <span>{editing.category}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-white mt-1">
                  {editing.title || "Untitled Entry"}
                </h3>
                <p className="text-xs text-slate-400">
                  {editing.organization} · {editing.period} · {editing.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="p-2 rounded-lg border border-slate-700 text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-sm text-slate-300 leading-relaxed">
              {editing.shortDescription && (
                <p className="font-medium text-white">{editing.shortDescription}</p>
              )}
              {editing.contribution && <p>{editing.contribution}</p>}
              {editing.impactNote && (
                <p className="text-xs font-mono-nums text-emerald-400">
                  Impact: {editing.impactNote}
                </p>
              )}
            </div>

            {previewVideo && (
              <div className="rounded-xl overflow-hidden border border-slate-800 bg-black aspect-video">
                {previewVideo.kind === "native" ? (
                  <video
                    src={previewVideo.src}
                    controls
                    className="w-full h-full object-contain"
                  />
                ) : previewVideo.kind === "iframe" ? (
                  <iframe
                    src={previewVideo.src}
                    title={editing.title}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-blue-300">
                    External Video Link: {previewVideo.src}
                  </div>
                )}
              </div>
            )}

            {(editing.media || []).length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {(editing.media || []).map((m) => (
                  <figure
                    key={m.id}
                    className="rounded-lg overflow-hidden border border-slate-800"
                  >
                    <img
                      src={sanitizeSafeImageSrc(m.url) || ""}
                      alt={m.altText}
                      className="w-full h-32 object-cover"
                    />
                    <figcaption className="px-2.5 py-1.5 text-[11px] text-slate-300 bg-[#070D19]">
                      {m.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}

            {sanitizeSafeHref(editing.externalUrl) && (
              <div className="text-xs text-blue-300">
                External Link: {editing.externalUrl}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
