import type {
  LeadershipCategory,
  LeadershipImpactItem,
  LeadershipRoleType,
  PortfolioSection,
  ProjectCaseStudy,
  ProjectCategory,
} from "../types/portfolio";

export const LEADERSHIP_ROLE_LABELS: Record<LeadershipRoleType, string> = {
  Speaker: "Speaker",
  Facilitator: "Facilitator",
  Organiser: "Organiser",
  "Team Lead": "Team Lead",
  Coordinator: "Coordinator",
  Instructor: "Instructor",
  Volunteer: "Volunteer",
  Participant: "Participant",
};

export const LEADERSHIP_CATEGORIES: ("All" | LeadershipCategory)[] = [
  "All",
  "Tech Education & Training",
  "Mentorship & Facilitation",
  "Community Service",
  "Leadership & Coordination",
  "Speaking & Tech Programs",
];

export type ClassifiedVideoSource =
  | { kind: "native"; src: string }
  | { kind: "iframe"; src: string; provider: "youtube" | "vimeo" | "loom" | "drive" }
  | { kind: "external"; src: string }
  | null;

export function sanitizeSafeMediaUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith("/uploads/") ||
    trimmed.startsWith("/assets/") ||
    trimmed.startsWith("/avatars/")
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

export function classifyVideoUrl(rawUrl?: string | null): ClassifiedVideoSource {
  const safe = sanitizeSafeMediaUrl(rawUrl);
  if (!safe) return null;

  const lowerPath = safe.split("?")[0].toLowerCase();
  if (
    lowerPath.endsWith(".mp4") ||
    lowerPath.endsWith(".webm") ||
    lowerPath.endsWith(".mov") ||
    lowerPath.endsWith(".m4v")
  ) {
    return { kind: "native", src: safe };
  }

  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const vid = parsed.pathname.replace(/^\//, "").split("/")[0];
      if (vid && /^[a-zA-Z0-9_-]{6,32}$/.test(vid)) {
        return {
          kind: "iframe",
          src: `https://www.youtube-nocookie.com/embed/${vid}`,
          provider: "youtube",
        };
      }
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      const watchId = parsed.searchParams.get("v");
      if (watchId && /^[a-zA-Z0-9_-]{6,32}$/.test(watchId)) {
        return {
          kind: "iframe",
          src: `https://www.youtube-nocookie.com/embed/${watchId}`,
          provider: "youtube",
        };
      }
      const embedMatch = parsed.pathname.match(/^\/embed\/([a-zA-Z0-9_-]{6,32})/);
      if (embedMatch) {
        return {
          kind: "iframe",
          src: `https://www.youtube-nocookie.com/embed/${embedMatch[1]}`,
          provider: "youtube",
        };
      }
    }

    if (host === "vimeo.com") {
      const vimeoMatch = parsed.pathname.match(/^\/(\d{6,16})/);
      if (vimeoMatch) {
        return {
          kind: "iframe",
          src: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
          provider: "vimeo",
        };
      }
    }

    if (host === "loom.com") {
      const loomMatch = parsed.pathname.match(/^\/(?:share|embed)\/([a-zA-Z0-9]{10,64})/);
      if (loomMatch) {
        return {
          kind: "iframe",
          src: `https://www.loom.com/embed/${loomMatch[1]}`,
          provider: "loom",
        };
      }
    }

    if (host === "drive.google.com") {
      const fileMatch = parsed.pathname.match(/^\/file\/d\/([a-zA-Z0-9_-]+)/);
      if (fileMatch) {
        return {
          kind: "iframe",
          src: `https://drive.google.com/file/d/${fileMatch[1]}/preview`,
          provider: "drive",
        };
      }
    }

    return { kind: "external", src: safe };
  } catch {
    return { kind: "external", src: safe };
  }
}

export function sortProjectsByOrder(projects: ProjectCaseStudy[]): ProjectCaseStudy[] {
  return projects
    .map((p, idx) => ({ item: p, originalIdx: idx }))
    .sort((a, b) => {
      const orderA = typeof a.item.order === "number" ? a.item.order : 1000 + a.originalIdx;
      const orderB = typeof b.item.order === "number" ? b.item.order : 1000 + b.originalIdx;
      return orderA - orderB;
    })
    .map((entry) => entry.item);
}

export function filterProjectsList(
  projects: ProjectCaseStudy[],
  activeTab: "all" | PortfolioSection,
  activeCategory: "All" | ProjectCategory
): ProjectCaseStudy[] {
  return projects.filter((p) => {
    const matchTab = activeTab === "all" || p.portfolioSection === activeTab;
    const matchCat = activeCategory === "All" || p.category === activeCategory;
    return matchTab && matchCat;
  });
}

export function filterLeadershipEntries(
  items: LeadershipImpactItem[],
  category: "All" | LeadershipCategory
): LeadershipImpactItem[] {
  const sorted = [...items].sort((a, b) => {
    if (Boolean(a.featured) !== Boolean(b.featured)) {
      return a.featured ? -1 : 1;
    }
    return (a.order ?? 999) - (b.order ?? 999);
  });
  if (category === "All") return sorted;
  return sorted.filter((item) => item.category === category);
}

export function createDuplicateProjectDraft(
  source: ProjectCaseStudy,
  nextId: string,
  nextOrder: number
): ProjectCaseStudy {
  return {
    ...source,
    id: nextId,
    title: `${source.title} (Copy)`,
    publishState: "draft",
    featured: false,
    order: nextOrder,
    gallery: source.gallery.map((g, i) => ({
      ...g,
      id: `${nextId}-media-${i + 1}`,
    })),
  };
}

export interface ParsedMetricValue {
  prefix: string;
  target: number;
  suffix: string;
  useCommas: boolean;
  animatable: boolean;
}

export function parseAnimatedMetricValue(raw: string): ParsedMetricValue {
  const trimmed = raw.trim();
  const match = trimmed.match(/^([^\d]*)([\d,]+)(.*)$/);
  if (!match) {
    return {
      prefix: "",
      target: 0,
      suffix: trimmed,
      useCommas: false,
      animatable: false,
    };
  }
  const numericStr = match[2];
  const target = Number(numericStr.replace(/,/g, ""));
  if (!Number.isFinite(target) || target <= 0) {
    return {
      prefix: "",
      target: 0,
      suffix: trimmed,
      useCommas: false,
      animatable: false,
    };
  }
  return {
    prefix: match[1] || "",
    target,
    suffix: match[3] || "",
    useCommas: numericStr.includes(","),
    animatable: true,
  };
}

export function formatAnimatedMetricValue(
  parsed: ParsedMetricValue,
  currentValue: number
): string {
  const rounded = Math.round(currentValue);
  const formatted = parsed.useCommas ? rounded.toLocaleString("en-US") : String(rounded);
  return `${parsed.prefix}${formatted}${parsed.suffix}`;
}

export function isPdfAssetUrl(rawUrl?: string | null): boolean {
  if (!rawUrl || typeof rawUrl !== "string") return false;
  const cleaned = rawUrl.split("#")[0].split("?")[0].trim().toLowerCase();
  return cleaned.endsWith(".pdf");
}

export const RETIRED_PROJECT_IDS = new Set<string>([
  "koranest",
  "skillpath-ai",
  "brainbench-website",
  "airbnb-landing-redesign",
]);

export const RETIRED_COMPACT_PROJECT_IDS = new Set<string>([
  "ajo-thrift",
  "ai-vendor-assistant",
  "action-ai",
  "davimart",
]);

export function filterRetiredCompactProjects<T extends { id: string }>(items: T[]): T[] {
  return items.filter((item) => !RETIRED_COMPACT_PROJECT_IDS.has(item.id));
}

export function mergeProjectsPreservingMedia(
  defaults: ProjectCaseStudy[],
  remote: ProjectCaseStudy[],
  tombstonedTargetIds: Set<string>
): ProjectCaseStudy[] {
  const defaultMap = new Map<string, ProjectCaseStudy>();
  const mergedMap = new Map<string, ProjectCaseStudy>();

  for (const item of defaults) {
    if (!tombstonedTargetIds.has(item.id) && !RETIRED_PROJECT_IDS.has(item.id)) {
      defaultMap.set(item.id, item);
      mergedMap.set(item.id, item);
    }
  }

  for (const item of remote) {
    if (tombstonedTargetIds.has(item.id) || RETIRED_PROJECT_IDS.has(item.id)) continue;
    const def = defaultMap.get(item.id);
    if (def && (!item.gallery || item.gallery.length === 0) && def.gallery.length > 0) {
      mergedMap.set(item.id, {
        ...item,
        gallery: def.gallery,
        isConceptualMockup: def.isConceptualMockup,
        layoutStyle: item.layoutStyle || def.layoutStyle,
      });
    } else {
      mergedMap.set(item.id, item);
    }
  }

  return Array.from(mergedMap.values());
}

export function mergeCertificationsPreservingProof<
  T extends { id: string; imageUrl?: string; credentialUrl?: string }
>(defaults: T[], remote: T[], tombstonedTargetIds: Set<string>): T[] {
  const defaultMap = new Map<string, T>();
  const mergedMap = new Map<string, T>();

  for (const item of defaults) {
    if (!tombstonedTargetIds.has(item.id)) {
      defaultMap.set(item.id, item);
      mergedMap.set(item.id, item);
    }
  }

  for (const item of remote) {
    if (tombstonedTargetIds.has(item.id)) continue;
    const def = defaultMap.get(item.id);
    if (def) {
      mergedMap.set(item.id, {
        ...item,
        imageUrl: item.imageUrl?.trim() ? item.imageUrl : def.imageUrl,
        credentialUrl: item.credentialUrl?.trim()
          ? item.credentialUrl
          : def.credentialUrl,
      });
    } else {
      mergedMap.set(item.id, item);
    }
  }

  return Array.from(mergedMap.values());
}
