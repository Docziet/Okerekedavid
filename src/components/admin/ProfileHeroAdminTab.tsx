import { useEffect, useState, type ChangeEvent } from "react";
import toast from "react-hot-toast";
import { ArrowDown, ArrowUp, ImagePlus, Plus, Save, Trash2, Upload } from "lucide-react";
import { ASSETS, DEFAULT_EDITABLE_PROFILE } from "../../data/portfolioData";
import { sanitizeSafeImageSrc } from "../../lib/urlSafety";
import type {
  CareerTrackItem,
  EditableProfileData,
  PortfolioPortraitItem,
  ProfileLinks,
  VerifiedMetricItem,
} from "../../types/portfolio";
import { CARD_CLS, INPUT_CLS } from "./adminTypes";

interface ProfileHeroAdminTabProps {
  editableProfile: EditableProfileData;
  busy: boolean;
  setBusy: (b: boolean) => void;
  getAdminIdToken?: () => Promise<string>;
  onSaveProfile: (profile: EditableProfileData) => Promise<void>;
  initialSubTab?: string;
}

type ProfileSubTab =
  | "hero-about"
  | "portraits"
  | "contact-links"
  | "metrics-tracks"
  | "quotes";

const LINK_LABELS: Array<{ key: keyof ProfileLinks; label: string; placeholder: string }> = [
  { key: "linkedin", label: "LinkedIn Profile", placeholder: "https://www.linkedin.com/in/..." },
  { key: "github", label: "GitHub Profile", placeholder: "https://github.com/..." },
  { key: "datamesolution", label: "Datamesolution (.com)", placeholder: "https://datamesolution.com/" },
  { key: "datamesolutionNew", label: "Datamesolution (.ng)", placeholder: "https://datamesolution.ng/" },
  { key: "jambyte", label: "Jambyte Live App", placeholder: "https://jambyte.vercel.app/" },
  { key: "datamefinance", label: "Datamesolution Finance", placeholder: "https://datamefinance.ai.studio/" },
  { key: "bizmio", label: "BizMIO Live App", placeholder: "https://bizmio.ai.studio/" },
  { key: "dwellingly", label: "Dwellingly Live App", placeholder: "https://dwellingly.ai.studio/" },
  { key: "facebook", label: "Facebook Profile", placeholder: "https://www.facebook.com/..." },
  { key: "legacyPortfolio", label: "Legacy Portfolio URL", placeholder: "https://..." },
];

export default function ProfileHeroAdminTab({
  editableProfile,
  busy,
  setBusy,
  getAdminIdToken,
  onSaveProfile,
  initialSubTab,
}: ProfileHeroAdminTabProps) {
  const [subTab, setSubTab] = useState<ProfileSubTab>("hero-about");
  const [form, setForm] = useState<EditableProfileData>(editableProfile);
  const [newPortraitUrl, setNewPortraitUrl] = useState("");
  const [newPortraitLabel, setNewPortraitLabel] = useState("");
  const [newPortraitCaption, setNewPortraitCaption] = useState("");

  useEffect(() => {
    setForm(editableProfile);
  }, [editableProfile]);

  useEffect(() => {
    if (
      initialSubTab === "hero-about" ||
      initialSubTab === "portraits" ||
      initialSubTab === "contact-links" ||
      initialSubTab === "metrics-tracks" ||
      initialSubTab === "quotes"
    ) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  const handleSave = async () => {
    if (!form.fullName.trim() || !form.tagline.trim() || !form.subheadline.trim()) {
      toast.error("Full Name, Hero Tagline, and Subheadline are required.");
      return;
    }
    try {
      setBusy(true);
      await onSaveProfile(form);
      toast.success("Profile, contact links, metrics & quotes saved to Firestore.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setBusy(false);
    }
  };

  const links: ProfileLinks = {
    ...DEFAULT_EDITABLE_PROFILE.links!,
    ...(form.links || {}),
  };

  const metrics: VerifiedMetricItem[] =
    form.verifiedMetrics || DEFAULT_EDITABLE_PROFILE.verifiedMetrics || [];

  const tracks: CareerTrackItem[] =
    form.careerTracks || DEFAULT_EDITABLE_PROFILE.careerTracks || [];

  const quotes = form.faithQuotes || DEFAULT_EDITABLE_PROFILE.faithQuotes!;

  const portraits: PortfolioPortraitItem[] =
    form.portraitImages && form.portraitImages.length > 0
      ? form.portraitImages
      : DEFAULT_EDITABLE_PROFILE.portraitImages || [];

  const handlePortraitUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!getAdminIdToken) {
      toast.error("Upload unavailable right now — paste an image URL instead.");
      return;
    }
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
      if (!resp.ok || !data.url) {
        throw new Error(data.error || "Portrait upload failed.");
      }
      const nextItem: PortfolioPortraitItem = {
        id: `portrait-${Date.now()}`,
        label:
          newPortraitLabel.trim() ||
          `Portrait ${portraits.length + 1}`,
        src: data.url,
        caption:
          newPortraitCaption.trim() ||
          "Okereke David Chidozie · Software, Product & AI",
      };
      setForm((prev) => ({
        ...prev,
        portraitImages: [...(prev.portraitImages || portraits), nextItem],
      }));
      setNewPortraitLabel("");
      setNewPortraitCaption("");
      toast.success("Portrait added! Click Save All Profile Changes to publish.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload error.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const handleAddPortraitUrl = () => {
    const safe = sanitizeSafeImageSrc(newPortraitUrl);
    if (!safe) {
      toast.error("Enter a valid https:// or /uploads/ portrait URL.");
      return;
    }
    const nextItem: PortfolioPortraitItem = {
      id: `portrait-${Date.now()}`,
      label: newPortraitLabel.trim() || `Look ${portraits.length + 1}`,
      src: safe,
      caption:
        newPortraitCaption.trim() ||
        "Okereke David Chidozie · Software, Product & AI",
    };
    setForm({
      ...form,
      portraitImages: [...portraits, nextItem],
    });
    setNewPortraitUrl("");
    setNewPortraitLabel("");
    setNewPortraitCaption("");
    toast.success("Portrait added! Click Save All Profile Changes to publish.");
  };

  return (
    <div className={`${CARD_CLS} p-6 space-y-5 text-xs`}>
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200 dark:border-zinc-800">
        <div>
          <h2 className="font-display font-bold text-base text-[#111315] dark:text-white">
            Hero, Biography, Contact, Metrics &amp; Career Tracks
          </h2>
          <p className="text-[#525866] dark:text-zinc-400 mt-0.5">
            Update every headline, availability banner, about paragraph, external URL, metric KPI, and scripture quote live.
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer whitespace-nowrap"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Save All Profile Changes</span>
        </button>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: "hero-about", label: "Hero & About Copy" },
            { id: "portraits", label: `Personal Portraits (${portraits.length})` },
            { id: "contact-links", label: "Contact & Product Links" },
            { id: "metrics-tracks", label: "KPI Metrics & Career Tracks" },
            { id: "quotes", label: "Guiding Faith Quotes" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer whitespace-nowrap ${
              subTab === t.id
                ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                : "bg-[#FAF8F5] dark:bg-[#0D1015] border-stone-200 dark:border-zinc-800 text-[#525866] dark:text-zinc-300"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === "hero-about" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1">
            <span className="font-semibold">Display Name (Hero / Navbar / Footer)</span>
            <input
              type="text"
              value={form.shortName || ""}
              onChange={(e) => setForm({ ...form, shortName: e.target.value })}
              placeholder="Okereke David Chidozie"
              className={INPUT_CLS}
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold">Full Legal / CV Name</span>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="Okereke David Chidozie"
              className={INPUT_CLS}
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold">Location</span>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className={INPUT_CLS}
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold">About Portrait Caption</span>
            <input
              type="text"
              value={form.aboutFigureCaption || ""}
              onChange={(e) => setForm({ ...form, aboutFigureCaption: e.target.value })}
              className={INPUT_CLS}
            />
          </label>
          <label className="space-y-1 sm:col-span-2">
            <span className="font-semibold">
              Availability Banner (Separate multiple roles with ·)
            </span>
            <input
              type="text"
              value={form.availability}
              onChange={(e) => setForm({ ...form, availability: e.target.value })}
              placeholder="Open to Frontend & Software Engineering Internships · AI Engineering Internships & Collaborations"
              className={INPUT_CLS}
            />
          </label>
          <label className="space-y-1 sm:col-span-2">
            <span className="font-semibold">Hero Headline / Tagline</span>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className={INPUT_CLS}
            />
          </label>
          <label className="space-y-1 sm:col-span-2">
            <span className="font-semibold">Hero Subheadline</span>
            <textarea
              rows={2}
              value={form.subheadline}
              onChange={(e) => setForm({ ...form, subheadline: e.target.value })}
              className={INPUT_CLS}
            />
          </label>
          <label className="space-y-1 sm:col-span-2">
            <span className="font-semibold">About Paragraph 1</span>
            <textarea
              rows={3}
              value={form.bioPrimary}
              onChange={(e) => setForm({ ...form, bioPrimary: e.target.value })}
              className={INPUT_CLS}
            />
          </label>
          <label className="space-y-1 sm:col-span-2">
            <span className="font-semibold">About Paragraph 2</span>
            <textarea
              rows={3}
              value={form.bioSecondary}
              onChange={(e) => setForm({ ...form, bioSecondary: e.target.value })}
              className={INPUT_CLS}
            />
          </label>
          <label className="space-y-1 sm:col-span-2">
            <span className="font-semibold">About Positioning Callout Note</span>
            <textarea
              rows={2}
              value={form.aboutPositioningNote || ""}
              onChange={(e) => setForm({ ...form, aboutPositioningNote: e.target.value })}
              className={INPUT_CLS}
            />
          </label>
        </div>
      )}

      {subTab === "portraits" && (
        <div className="space-y-5">
          <div className="p-4 rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#FAF8F5] dark:bg-[#0D1015] flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-bold text-sm text-[#111315] dark:text-white">
                Hero Portrait Carousel &amp; Transition Timing
              </h3>
              <p className="text-[#525866] dark:text-zinc-400 mt-0.5">
                Add new personal photos anytime. The Hero frame automatically crossfades through this gallery.
              </p>
            </div>
            <label className="flex items-center gap-2 font-semibold">
              <span>Slide Interval (sec):</span>
              <input
                type="number"
                min={2}
                max={30}
                value={form.portraitTransitionSeconds ?? 5}
                onChange={(e) =>
                  setForm({
                    ...form,
                    portraitTransitionSeconds: Math.min(
                      30,
                      Math.max(2, Number(e.target.value) || 5)
                    ),
                  })
                }
                className="w-20 px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141A] text-center font-mono-nums"
              />
            </label>
          </div>

          <div className="p-4 rounded-xl border border-dashed border-stone-300 dark:border-zinc-700 bg-[#FAF8F5] dark:bg-[#0D1015] space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={newPortraitLabel}
                onChange={(e) => setNewPortraitLabel(e.target.value)}
                placeholder="Tab Label (e.g. Keynote, Studio)"
                className={INPUT_CLS}
              />
              <input
                type="text"
                value={newPortraitCaption}
                onChange={(e) => setNewPortraitCaption(e.target.value)}
                placeholder="Caption displayed beneath portrait"
                className={`sm:col-span-2 ${INPUT_CLS}`}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer whitespace-nowrap">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photo</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={handlePortraitUpload}
                />
              </label>

              <input
                type="url"
                value={newPortraitUrl}
                onChange={(e) => setNewPortraitUrl(e.target.value)}
                placeholder="Or paste image URL (https://... or /uploads/...)"
                className={`flex-1 min-w-[200px] ${INPUT_CLS}`}
              />

              <button
                type="button"
                onClick={handleAddPortraitUrl}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold border border-stone-300 dark:border-zinc-700 rounded-lg cursor-pointer whitespace-nowrap"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                <span>Add URL</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] text-[#525866] dark:text-zinc-400">
                Quick-add built-in portrait:
              </span>
              {[
                { label: "Full Suit", src: ASSETS.portraitFullSuit, caption: "Formal Executive Portrait · Okereke David Chidozie" },
                { label: "Casual Studio", src: ASSETS.portraitCasual, caption: "Building digital products with focus and warmth" },
                { label: "Igbo Standing", src: ASSETS.portraitIgboStanding, caption: "Nigerian heritage & community leadership" },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      portraitImages: [
                        ...portraits,
                        {
                          id: `portrait-${Date.now()}`,
                          label: preset.label,
                          src: preset.src,
                          caption: preset.caption,
                        },
                      ],
                    })
                  }
                  className="px-2.5 py-1 rounded border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141A] text-[11px] font-medium hover:border-[#1D4ED8] cursor-pointer"
                >
                  + {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {portraits.map((item, idx) => (
              <div
                key={item.id || idx}
                className="p-3.5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#FAF8F5] dark:bg-[#0D1015] grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
              >
                <div className="sm:col-span-2">
                  <img
                    src={item.src}
                    alt={item.label}
                    className="w-full h-20 object-cover object-top rounded-lg border border-stone-200 dark:border-zinc-800"
                  />
                </div>
                <div className="sm:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => {
                      const next = [...portraits];
                      next[idx] = { ...item, label: e.target.value };
                      setForm({ ...form, portraitImages: next });
                    }}
                    placeholder="Label"
                    className={INPUT_CLS}
                  />
                  <input
                    type="text"
                    value={item.src}
                    onChange={(e) => {
                      const next = [...portraits];
                      next[idx] = { ...item, src: e.target.value };
                      setForm({ ...form, portraitImages: next });
                    }}
                    placeholder="Image URL"
                    className={INPUT_CLS}
                  />
                  <input
                    type="text"
                    value={item.caption}
                    onChange={(e) => {
                      const next = [...portraits];
                      next[idx] = { ...item, caption: e.target.value };
                      setForm({ ...form, portraitImages: next });
                    }}
                    placeholder="Caption"
                    className={`sm:col-span-2 ${INPUT_CLS}`}
                  />
                </div>
                <div className="sm:col-span-2 flex items-center justify-end gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => {
                      const next = [...portraits];
                      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                      setForm({ ...form, portraitImages: next });
                    }}
                    aria-label="Move portrait up"
                    className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === portraits.length - 1}
                    onClick={() => {
                      const next = [...portraits];
                      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                      setForm({ ...form, portraitImages: next });
                    }}
                    aria-label="Move portrait down"
                    className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={portraits.length <= 1}
                    onClick={() =>
                      setForm({
                        ...form,
                        portraitImages: portraits.filter((_, i) => i !== idx),
                      })
                    }
                    aria-label="Remove portrait"
                    className="p-1.5 rounded border border-red-200 text-red-600 disabled:opacity-40 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === "contact-links" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="space-y-1">
              <span className="font-semibold">Public Contact Email</span>
              <input
                type="email"
                value={form.email || ""}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={INPUT_CLS}
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">Primary Phone / WhatsApp</span>
              <input
                type="text"
                value={form.phone || ""}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={INPUT_CLS}
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">Secondary Phone</span>
              <input
                type="text"
                value={form.secondaryPhone || ""}
                onChange={(e) => setForm({ ...form, secondaryPhone: e.target.value })}
                className={INPUT_CLS}
              />
            </label>
          </div>

          <div className="pt-3 border-t border-stone-200 dark:border-zinc-800 space-y-3">
            <h3 className="font-display font-bold text-sm">Social &amp; Product Links</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {LINK_LABELS.map((item) => (
                <label key={item.key} className="space-y-1">
                  <span className="font-semibold">{item.label}</span>
                  <input
                    type="url"
                    value={links[item.key] || ""}
                    placeholder={item.placeholder}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        links: { ...links, [item.key]: e.target.value },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === "metrics-tracks" && (
        <div className="space-y-6">
          {/* Verified Metrics Strip */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-sm">
                Homepage Verified Metrics Strip ({metrics.length}/12)
              </h3>
              <button
                type="button"
                disabled={metrics.length >= 12}
                onClick={() =>
                  setForm({
                    ...form,
                    verifiedMetrics: [
                      ...metrics,
                      {
                        id: `metric-${Date.now()}`,
                        value: "100+",
                        label: "New Metric",
                        context: "Verification context",
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Metric</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {metrics.map((m, idx) => (
                <div
                  key={m.id || idx}
                  className="p-3 rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#FAF8F5] dark:bg-[#0D1015] grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                >
                  <input
                    type="text"
                    value={m.value}
                    onChange={(e) => {
                      const next = [...metrics];
                      next[idx] = { ...m, value: e.target.value };
                      setForm({ ...form, verifiedMetrics: next });
                    }}
                    placeholder="Value (e.g. 13,840)"
                    className={`sm:col-span-3 ${INPUT_CLS}`}
                  />
                  <input
                    type="text"
                    value={m.label}
                    onChange={(e) => {
                      const next = [...metrics];
                      next[idx] = { ...m, label: e.target.value };
                      setForm({ ...form, verifiedMetrics: next });
                    }}
                    placeholder="Label"
                    className={`sm:col-span-4 ${INPUT_CLS}`}
                  />
                  <input
                    type="text"
                    value={m.context}
                    onChange={(e) => {
                      const next = [...metrics];
                      next[idx] = { ...m, context: e.target.value };
                      setForm({ ...form, verifiedMetrics: next });
                    }}
                    placeholder="Context / Source"
                    className={`sm:col-span-3 ${INPUT_CLS}`}
                  />
                  <div className="sm:col-span-2 flex items-center justify-end gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => {
                        const next = [...metrics];
                        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                        setForm({ ...form, verifiedMetrics: next });
                      }}
                      className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === metrics.length - 1}
                      onClick={() => {
                        const next = [...metrics];
                        [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                        setForm({ ...form, verifiedMetrics: next });
                      }}
                      className="p-1.5 rounded border border-stone-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          verifiedMetrics: metrics.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1.5 rounded border border-red-200 text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Career Tracks */}
          <div className="pt-4 border-t border-stone-200 dark:border-zinc-800 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-sm">
                Dual Career Positioning Tracks ({tracks.length}/8)
              </h3>
              <button
                type="button"
                disabled={tracks.length >= 8}
                onClick={() =>
                  setForm({
                    ...form,
                    careerTracks: [
                      ...tracks,
                      {
                        id: `track-${Date.now()}`,
                        label: "Focus Track",
                        title: "New Career Direction",
                        description: "Describe target engineering or product focus.",
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Track</span>
              </button>
            </div>

            <div className="space-y-3">
              {tracks.map((tr, idx) => (
                <div
                  key={tr.id || idx}
                  className="p-4 rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#FAF8F5] dark:bg-[#0D1015] space-y-2.5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                    <input
                      type="text"
                      value={tr.label}
                      onChange={(e) => {
                        const next = [...tracks];
                        next[idx] = { ...tr, label: e.target.value };
                        setForm({ ...form, careerTracks: next });
                      }}
                      placeholder="Label (e.g. Immediate Focus)"
                      className={`sm:col-span-4 ${INPUT_CLS}`}
                    />
                    <input
                      type="text"
                      value={tr.title}
                      onChange={(e) => {
                        const next = [...tracks];
                        next[idx] = { ...tr, title: e.target.value };
                        setForm({ ...form, careerTracks: next });
                      }}
                      placeholder="Track Title"
                      className={`sm:col-span-6 ${INPUT_CLS}`}
                    />
                    <div className="sm:col-span-2 flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            careerTracks: tracks.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-1.5 rounded border border-red-200 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    value={tr.description}
                    onChange={(e) => {
                      const next = [...tracks];
                      next[idx] = { ...tr, description: e.target.value };
                      setForm({ ...form, careerTracks: next });
                    }}
                    className={INPUT_CLS}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === "quotes" && (
        <div className="space-y-4">
          {(["work", "teaching", "leadership"] as const).map((qKey) => (
            <div
              key={qKey}
              className="p-4 rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#FAF8F5] dark:bg-[#0D1015] space-y-2.5"
            >
              <div className="font-display font-bold text-sm capitalize">
                {qKey} Guiding Scripture Quote
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="space-y-1 sm:col-span-2">
                  <span className="font-semibold">Quote Text</span>
                  <input
                    type="text"
                    value={quotes[qKey].text}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        faithQuotes: {
                          ...quotes,
                          [qKey]: { ...quotes[qKey], text: e.target.value },
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">Reference</span>
                  <input
                    type="text"
                    value={quotes[qKey].reference}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        faithQuotes: {
                          ...quotes,
                          [qKey]: { ...quotes[qKey], reference: e.target.value },
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
