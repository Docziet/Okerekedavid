export function sanitizeSafeHref(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/uploads/") || trimmed.startsWith("/assets/")) return trimmed;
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

export function sanitizeSafeImageSrc(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith("/uploads/") ||
    trimmed.startsWith("/avatars/") ||
    trimmed.startsWith("/assets/") ||
    trimmed.startsWith("/portraits/")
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

export function getGoogleDrivePreviewUrl(rawUrl?: string | null): string | null {
  const safe = sanitizeSafeHref(rawUrl);
  if (!safe) return null;
  try {
    const parsed = new URL(safe);
    if (parsed.hostname === "drive.google.com") {
      const fileMatch = parsed.pathname.match(/^\/file\/d\/([a-zA-Z0-9_-]+)/);
      if (fileMatch) {
        return `https://drive.google.com/file/d/${fileMatch[1]}/preview`;
      }
      const idParam = parsed.searchParams.get("id");
      if (idParam && /^[a-zA-Z0-9_-]+$/.test(idParam)) {
        return `https://drive.google.com/file/d/${idParam}/preview`;
      }
    }
    if (parsed.hostname === "docs.google.com") {
      const docMatch = parsed.pathname.match(/^\/(document|presentation|spreadsheets)\/d\/([a-zA-Z0-9_-]+)/);
      if (docMatch) {
        return `https://docs.google.com/${docMatch[1]}/d/${docMatch[2]}/preview`;
      }
    }
    return null;
  } catch {
    return null;
  }
}
