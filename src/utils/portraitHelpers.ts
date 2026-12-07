import { sanitizeSafeImageSrc } from "../lib/urlSafety";
import type { PortfolioPortraitItem } from "../types/portfolio";

export const PORTRAIT_ASSET_PATHS = {
  portraitSuit: "/portraits/dopics.jpg",
  portraitFullSuit: "/portraits/dsuit.jpg",
  portraitDatame: "/portraits/datame.jpg",
  portraitIgboSeated: "/portraits/sitigbo.jpg",
  portraitIgboStanding: "/portraits/igbo-attire.jpg",
  portraitCasual: "/portraits/playful-david.jpg",
} as const;

export const DEFAULT_PORTRAIT_ITEMS: PortfolioPortraitItem[] = [
  {
    id: "executive",
    label: "Technologist",
    src: PORTRAIT_ASSET_PATHS.portraitSuit,
    caption: "Okereke David Chidozie · Software, Product & AI",
  },
  {
    id: "founder",
    label: "Founder",
    src: PORTRAIT_ASSET_PATHS.portraitDatame,
    caption: "Founder & CEO, Datamesolution Technologies",
  },
  {
    id: "heritage",
    label: "Heritage",
    src: PORTRAIT_ASSET_PATHS.portraitIgboSeated,
    caption: "Grounded in Nigerian roots & servant leadership",
  },
];

const BUILTIN_PORTRAIT_BY_ID: Record<string, string> = {
  executive: PORTRAIT_ASSET_PATHS.portraitSuit,
  founder: PORTRAIT_ASSET_PATHS.portraitDatame,
  heritage: PORTRAIT_ASSET_PATHS.portraitIgboSeated,
};

export function resolveBuiltInPortraitSrc(
  rawSrc?: string | null,
  itemId?: string | null
): string | null {
  const src = (rawSrc || "").trim();
  const decoded = (() => {
    try {
      return decodeURIComponent(src);
    } catch {
      return src;
    }
  })().toLowerCase();

  if (decoded.includes("dopics")) return PORTRAIT_ASSET_PATHS.portraitSuit;
  if (decoded.includes("dsuit")) return PORTRAIT_ASSET_PATHS.portraitFullSuit;
  if (decoded.includes("datame")) return PORTRAIT_ASSET_PATHS.portraitDatame;
  if (decoded.includes("sitigbo")) return PORTRAIT_ASSET_PATHS.portraitIgboSeated;
  if (decoded.includes("igbo attire") || decoded.includes("igbo-attire")) {
    return PORTRAIT_ASSET_PATHS.portraitIgboStanding;
  }
  if (decoded.includes("playful david") || decoded.includes("playful-david")) {
    return PORTRAIT_ASSET_PATHS.portraitCasual;
  }

  const normalizedId = (itemId || "").trim().toLowerCase();
  if (
    (!src || src.startsWith("/src/assets/") || src.includes("?import")) &&
    BUILTIN_PORTRAIT_BY_ID[normalizedId]
  ) {
    return BUILTIN_PORTRAIT_BY_ID[normalizedId];
  }

  return sanitizeSafeImageSrc(src);
}

export function normalizePortraitImages(
  source?: PortfolioPortraitItem[] | null,
  defaults: PortfolioPortraitItem[] = DEFAULT_PORTRAIT_ITEMS
): PortfolioPortraitItem[] {
  const rawList = Array.isArray(source) && source.length > 0 ? source : defaults;

  const normalized: PortfolioPortraitItem[] = [];
  const seenSrcs = new Set<string>();
  const seenIds = new Set<string>();

  for (let i = 0; i < rawList.length; i++) {
    const item = rawList[i];
    if (!item) continue;
    const resolvedSrc = resolveBuiltInPortraitSrc(item.src, item.id);
    if (!resolvedSrc) continue;
    if (seenSrcs.has(resolvedSrc)) continue;

    seenSrcs.add(resolvedSrc);
    const id = (item.id || `portrait-${i + 1}`).trim() || `portrait-${i + 1}`;
    seenIds.add(id);

    normalized.push({
      id,
      label: (item.label || `Portrait ${normalized.length + 1}`).trim(),
      src: resolvedSrc,
      caption: (item.caption || "Okereke David Chidozie · Software, Product & AI").trim(),
    });
  }

  if (normalized.length === 0) {
    return defaults;
  }

  // If stale remote saves stripped built-in portraits down to a single entry,
  // merge back missing default portraits so the Identity & Leadership gallery stays active.
  if (normalized.length < 2) {
    for (const def of defaults) {
      if (seenIds.has(def.id) || seenSrcs.has(def.src)) continue;
      seenIds.add(def.id);
      seenSrcs.add(def.src);
      normalized.push(def);
    }
  }

  return normalized;
}
