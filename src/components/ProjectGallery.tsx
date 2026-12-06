import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Globe,
  Lock,
  Smartphone,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type {
  GalleryLayoutStyle,
  ProjectMediaItem,
  VisualMockupType,
} from "../types/portfolio";
import { sanitizeSafeImageSrc } from "../lib/urlSafety";
import ProjectMockup from "./ProjectMockup";

export type ProjectAccentTone = "cobalt" | "emerald" | "sky" | "amber" | "slate";

interface ProjectGalleryProps {
  gallery: ProjectMediaItem[];
  layoutStyle: GalleryLayoutStyle;
  mockupType: VisualMockupType;
  projectTitle: string;
  domainUrl?: string;
  accentTone?: ProjectAccentTone;
  compact?: boolean;
  isAdmin?: boolean;
}

function getCleanDomainLabel(domainUrl?: string, fallback?: string): string {
  if (!domainUrl) return fallback || "product-preview";
  try {
    const parsed = new URL(domainUrl);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return fallback || "product-preview";
  }
}

const ACCENT_TOP_RULE: Record<ProjectAccentTone, string> = {
  cobalt: "bg-[#1D4ED8] dark:bg-blue-500",
  emerald: "bg-emerald-700 dark:bg-emerald-500",
  sky: "bg-sky-600 dark:bg-sky-400",
  amber: "bg-amber-600 dark:bg-amber-400",
  slate: "bg-slate-600 dark:bg-slate-400",
};

function SafeGalleryImage({
  item,
  className,
  onClick,
}: {
  item: ProjectMediaItem;
  className?: string;
  onClick?: () => void;
}) {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeSafeImageSrc(item.url);

  if (!safeSrc || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-100 dark:bg-[#0D131F] border border-dashed border-slate-300 dark:border-slate-700 text-xs text-[#475569] dark:text-slate-400 p-4 text-center ${className || ""}`}
      >
        <div>
          <p className="font-semibold text-[#0C1018] dark:text-slate-200">
            {item.caption || "Uploaded Media"}
          </p>
          <p className="text-[11px] mt-1">Preview image unavailable at this URL.</p>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      className={`group relative block w-full overflow-hidden bg-slate-100 dark:bg-[#0A0F1A] text-left cursor-zoom-in ${className || ""}`}
      aria-label={`Inspect ${item.altText || item.caption || "project screenshot"}`}
    >
      <img
        src={safeSrc}
        alt={item.altText || item.caption || "Project screenshot"}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
      />
      <span className="pointer-events-none absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#06090F]/80 text-white text-[10px] font-medium opacity-0 group-hover:opacity-100 transition-opacity border border-white/10">
        <Expand className="w-3 h-3" />
        <span>Inspect</span>
      </span>
    </button>
  );
}

function BrowserWindowFrame({
  item,
  domainLabel,
  accentTone = "cobalt",
  aspectClass = "aspect-[16/10]",
  onClick,
}: {
  item: ProjectMediaItem;
  domainLabel: string;
  accentTone?: ProjectAccentTone;
  aspectClass?: string;
  onClick?: () => void;
}) {
  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B101B] shadow-sm">
      {/* Subtle 2px top identity rule */}
      <div className={`h-[2px] w-full ${ACCENT_TOP_RULE[accentTone]}`} />
      {/* Clean hairline browser chrome without macOS traffic dots */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-200/80 dark:border-slate-800/80 bg-[#F6F7FA] dark:bg-[#0E1422]">
        <div className="inline-flex items-center gap-1.5 min-w-0 text-[10px] font-mono-nums text-[#475569] dark:text-slate-400">
          <Lock className="w-2.5 h-2.5 shrink-0 text-[#1D4ED8] dark:text-blue-400" />
          <span className="truncate">{domainLabel}</span>
        </div>
        <span className="text-[10px] font-mono-nums uppercase tracking-wider text-slate-400 dark:text-slate-500 shrink-0">
          {item.kind === "cover" ? "live view" : item.kind}
        </span>
      </div>
      <div className={aspectClass}>
        <SafeGalleryImage item={item} className="h-full" onClick={onClick} />
      </div>
    </div>
  );
}

function MobileDeviceFrame({
  item,
  onClick,
}: {
  item: ProjectMediaItem;
  onClick?: () => void;
}) {
  return (
    <div className="mx-auto w-full max-w-[260px] rounded-[28px] p-2 bg-[#0F172A] dark:bg-[#090D16] border-2 border-slate-700/70 dark:border-slate-700 shadow-md">
      {/* Device top speaker notch */}
      <div className="flex items-center justify-center pb-1.5 pt-0.5">
        <div className="w-12 h-1 rounded-full bg-slate-700" />
      </div>
      <div className="rounded-[20px] overflow-hidden border border-slate-800 aspect-[9/15] bg-white dark:bg-[#0A0F1A]">
        <SafeGalleryImage item={item} className="h-full" onClick={onClick} />
      </div>
      <div className="flex items-center justify-center pt-1.5">
        <div className="w-8 h-1 rounded-full bg-slate-700/70" />
      </div>
    </div>
  );
}

export default function ProjectGallery({
  gallery,
  layoutStyle,
  mockupType,
  projectTitle,
  domainUrl,
  accentTone = "cobalt",
  compact = false,
  isAdmin = false,
}: ProjectGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [compactIndex, setCompactIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  const sortedGallery = [...(gallery || [])].sort((a, b) => {
    if (a.isFeatured && !b.isFeatured) return -1;
    if (!a.isFeatured && b.isFeatured) return 1;
    return (a.order ?? 0) - (b.order ?? 0);
  });

  useEffect(() => {
    setCompactIndex(0);
  }, [projectTitle]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setLightboxIndex(null);
        setZoomed(false);
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % sortedGallery.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + sortedGallery.length) % sortedGallery.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, sortedGallery.length]);

  if (sortedGallery.length === 0) {
    return (
      <div className="space-y-1.5">
        <ProjectMockup type={mockupType} compact={compact} />
        {isAdmin && !compact && (
          <p className="text-[11px] text-[#475569] dark:text-slate-400">
            Owner Note: No uploaded screenshots yet for {projectTitle}. Use David&apos;s Workspace &rarr; Media Manager to upload real product screens.
          </p>
        )}
      </div>
    );
  }

  const domainLabel = getCleanDomainLabel(
    domainUrl,
    projectTitle.toLowerCase().replace(/\s+/g, "-")
  );

  // Lightbox shared markup renderer
  const renderLightbox = () =>
    lightboxIndex !== null &&
    sortedGallery[lightboxIndex] && (
      <div
        className="fixed inset-0 z-[70] bg-[#04070D]/92 backdrop-blur-sm flex flex-col justify-between p-4 md:p-6"
        onClick={(e) => {
          e.stopPropagation();
          setLightboxIndex(null);
          setZoomed(false);
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Screenshot lightbox"
      >
        <div
          className="flex items-center justify-between gap-4 text-white"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="text-xs font-mono-nums text-slate-300">
            {projectTitle} · Screen {lightboxIndex + 1} / {sortedGallery.length}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium cursor-pointer"
            >
              {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
              <span>{zoomed ? "Fit View" : "Zoom 1.5×"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setLightboxIndex(null);
                setZoomed(false);
              }}
              aria-label="Close lightbox"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div
          className="relative flex-1 flex items-center justify-center overflow-auto my-4"
          onClick={(e) => e.stopPropagation()}
        >
          {sortedGallery.length > 1 && (
            <button
              type="button"
              onClick={() =>
                setLightboxIndex(
                  (lightboxIndex - 1 + sortedGallery.length) % sortedGallery.length
                )
              }
              aria-label="Previous screenshot"
              className="fixed left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/75 border border-white/20 text-white flex items-center justify-center hover:bg-black cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          <img
            src={sanitizeSafeImageSrc(sortedGallery[lightboxIndex].url) || ""}
            alt={
              sortedGallery[lightboxIndex].altText ||
              sortedGallery[lightboxIndex].caption ||
              projectTitle
            }
            referrerPolicy="no-referrer"
            className={`max-h-[78vh] rounded-lg shadow-2xl transition-transform duration-200 ${
              zoomed ? "scale-150 cursor-zoom-out" : "object-contain cursor-zoom-in"
            }`}
            onClick={() => setZoomed((z) => !z)}
          />

          {sortedGallery.length > 1 && (
            <button
              type="button"
              onClick={() => setLightboxIndex((lightboxIndex + 1) % sortedGallery.length)}
              aria-label="Next screenshot"
              className="fixed right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/75 border border-white/20 text-white flex items-center justify-center hover:bg-black cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        <div
          className="text-center text-xs text-slate-200 max-w-2xl mx-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="font-medium">{sortedGallery[lightboxIndex].caption}</p>
          {sortedGallery[lightboxIndex].altText && (
            <p className="text-slate-400 mt-0.5">{sortedGallery[lightboxIndex].altText}</p>
          )}
        </div>
      </div>
    );

  // Compact mode for project grid cards: Technical stage + Browser/Mobile frame + Interactive Multi-Screen Switcher
  if (compact) {
    const activeIdx = Math.min(compactIndex, sortedGallery.length - 1);
    const activeItem = sortedGallery[activeIdx];
    const isMobileShot = activeItem.kind === "mobile";

    return (
      <div className="space-y-2.5">
        <div className="relative rounded-xl border border-slate-200 dark:border-slate-800 bg-[#EEF1F6]/80 dark:bg-[#080C14] bg-tech-dots p-2.5 sm:p-3">
          {isMobileShot ? (
            <div className="py-1">
              <MobileDeviceFrame
                item={activeItem}
                onClick={() => setLightboxIndex(activeIdx)}
              />
            </div>
          ) : (
            <BrowserWindowFrame
              item={activeItem}
              domainLabel={domainLabel}
              accentTone={accentTone}
              aspectClass="aspect-[16/9]"
              onClick={() => setLightboxIndex(activeIdx)}
            />
          )}
        </div>

        <div className="flex items-center justify-between gap-2 text-[11px] font-mono-nums text-[#475569] dark:text-slate-400">
          <span className="truncate">{activeItem.caption || `${projectTitle} preview`}</span>
          {sortedGallery.length > 1 && (
            <div
              className="flex items-center gap-1 shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              {sortedGallery.slice(0, 5).map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCompactIndex(idx);
                  }}
                  aria-label={`Preview screen ${idx + 1}: ${item.caption}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    activeIdx === idx
                      ? "w-5 bg-[#1D4ED8] dark:bg-blue-400"
                      : "w-1.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-500"
                  }`}
                />
              ))}
              {sortedGallery.length > 5 && (
                <span className="ml-1 text-[10px]">+{sortedGallery.length - 5}</span>
              )}
            </div>
          )}
        </div>

        {renderLightbox()}
      </div>
    );
  }

  // Full Case Study Modal Gallery
  const featuredItem = sortedGallery[0];
  const secondaryItems = sortedGallery.slice(1);
  const desktopItem =
    sortedGallery.find((m) => m.kind === "desktop" || m.kind === "cover") ||
    sortedGallery[0];
  const mobileItem =
    sortedGallery.find((m) => m.kind === "mobile") || sortedGallery[1];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-nums text-[#475569] dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400" />
          <span>
            Verified Product Gallery · {sortedGallery.length}{" "}
            {sortedGallery.length === 1 ? "screen" : "screens"}
          </span>
        </span>
        <span>Click any framed screen to zoom &amp; inspect</span>
      </div>

      {layoutStyle === "laptop-mobile" && sortedGallery.length >= 2 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#EEF1F6]/70 dark:bg-[#080C14] bg-tech-dots p-4 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-8 space-y-1.5">
            <BrowserWindowFrame
              item={desktopItem}
              domainLabel={domainLabel}
              accentTone={accentTone}
              aspectClass="aspect-[16/10]"
              onClick={() => setLightboxIndex(sortedGallery.indexOf(desktopItem))}
            />
            <p className="text-[11px] text-[#475569] dark:text-slate-400">
              Desktop · {desktopItem.caption}
            </p>
          </div>
          {mobileItem && (
            <div className="md:col-span-4 space-y-2 text-center">
              <MobileDeviceFrame
                item={mobileItem}
                onClick={() => setLightboxIndex(sortedGallery.indexOf(mobileItem))}
              />
              <p className="text-[11px] text-[#475569] dark:text-slate-400 inline-flex items-center justify-center gap-1">
                <Smartphone className="w-3 h-3 shrink-0" />
                <span>{mobileItem.caption}</span>
              </p>
            </div>
          )}
        </div>
      ) : layoutStyle === "before-after" && sortedGallery.length >= 2 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#EEF1F6]/70 dark:bg-[#080C14] bg-tech-dots p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedGallery.slice(0, 2).map((item, idx) => (
            <div key={item.id} className="space-y-1.5">
              <BrowserWindowFrame
                item={item}
                domainLabel={domainLabel}
                accentTone={accentTone}
                aspectClass="aspect-[16/10]"
                onClick={() => setLightboxIndex(idx)}
              />
              <p className="text-[11px] text-[#475569] dark:text-slate-400">
                <span className="font-mono-nums font-semibold text-[#0C1018] dark:text-slate-200">
                  {idx === 0 ? "Before / Baseline:" : "After / Redesign:"}
                </span>{" "}
                {item.caption}
              </p>
            </div>
          ))}
        </div>
      ) : layoutStyle === "editorial-gallery" ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#EEF1F6]/70 dark:bg-[#080C14] bg-tech-dots p-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {sortedGallery.map((item, idx) => (
            <div
              key={item.id}
              className={`space-y-1.5 ${
                idx === 0 && sortedGallery.length % 2 === 1 ? "md:col-span-2" : ""
              }`}
            >
              {item.kind === "mobile" ? (
                <MobileDeviceFrame
                  item={item}
                  onClick={() => setLightboxIndex(idx)}
                />
              ) : (
                <BrowserWindowFrame
                  item={item}
                  domainLabel={domainLabel}
                  accentTone={accentTone}
                  aspectClass="aspect-[16/10]"
                  onClick={() => setLightboxIndex(idx)}
                />
              )}
              <p className="text-[11px] text-[#475569] dark:text-slate-400">
                <span className="font-mono-nums uppercase mr-1.5 text-[#1D4ED8] dark:text-blue-400">
                  {item.kind}
                </span>
                {item.caption}
              </p>
            </div>
          ))}
        </div>
      ) : (
        /* Default hero-split */
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#EEF1F6]/70 dark:bg-[#080C14] bg-tech-dots p-4 space-y-4">
          <div className="space-y-1.5">
            <BrowserWindowFrame
              item={featuredItem}
              domainLabel={domainLabel}
              accentTone={accentTone}
              aspectClass="aspect-[16/9]"
              onClick={() => setLightboxIndex(0)}
            />
            <p className="text-xs text-[#475569] dark:text-slate-400">
              {featuredItem.caption}
            </p>
          </div>
          {secondaryItems.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {secondaryItems.map((item, idx) => (
                <div key={item.id} className="space-y-1">
                  <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B101B] aspect-[16/10]">
                    <SafeGalleryImage
                      item={item}
                      className="h-full"
                      onClick={() => setLightboxIndex(idx + 1)}
                    />
                  </div>
                  <p className="text-[11px] text-[#475569] dark:text-slate-400 truncate">
                    {item.caption}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Remaining frames if laptop-mobile or before-after had >2 */}
      {(layoutStyle === "laptop-mobile" || layoutStyle === "before-after") &&
        sortedGallery.length > 2 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
            {sortedGallery.slice(2).map((item, idx) => (
              <div key={item.id} className="space-y-1">
                <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B101B] aspect-[16/10]">
                  <SafeGalleryImage
                    item={item}
                    className="h-full"
                    onClick={() => setLightboxIndex(idx + 2)}
                  />
                </div>
                <p className="text-[11px] text-[#475569] dark:text-slate-400 truncate">
                  {item.caption}
                </p>
              </div>
            ))}
          </div>
        )}

      {renderLightbox()}
    </div>
  );
}
