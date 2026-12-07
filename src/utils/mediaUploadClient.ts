export interface UploadedMediaResult {
  url: string;
  filename: string;
  size: number;
  mimeType: string;
}

const MAX_CLIENT_IMAGE_BYTES = 3.5 * 1024 * 1024;
const MAX_LOCAL_RAW_BYTES = 12 * 1024 * 1024;

const IMAGE_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".avif",
]);

function getExtension(filename: string): string {
  const idx = filename.lastIndexOf(".");
  return idx >= 0 ? filename.slice(idx).toLowerCase() : "";
}

export function isSupportedMediaFile(file: File, allowPdf = false): boolean {
  const mime = (file.type || "").toLowerCase();
  const ext = getExtension(file.name || "");
  if (mime.startsWith("image/") || IMAGE_EXTENSIONS.has(ext)) {
    return true;
  }
  if (allowPdf && (mime === "application/pdf" || ext === ".pdf")) {
    return true;
  }
  return false;
}

export async function safeParseUploadResponse(
  resp: Response,
  fallbackError: string
): Promise<UploadedMediaResult> {
  const rawText = await resp.text();
  let parsed: Partial<UploadedMediaResult> & { error?: string } = {};

  if (rawText.trim()) {
    try {
      parsed = JSON.parse(rawText) as Partial<UploadedMediaResult> & {
        error?: string;
      };
    } catch {
      if (resp.status === 413) {
        throw new Error(
          "File is too large for the server limit. Try a smaller or compressed image (under 4 MB)."
        );
      }
      throw new Error(
        `Upload failed (HTTP ${resp.status}): ${rawText.slice(0, 140)}`
      );
    }
  }

  if (!resp.ok || !parsed.url) {
    throw new Error(parsed.error || `${fallbackError} (HTTP ${resp.status})`);
  }

  return {
    url: parsed.url,
    filename: parsed.filename || "uploaded-file",
    size: Number(parsed.size || 0),
    mimeType: parsed.mimeType || "application/octet-stream",
  };
}

export async function optimizeImageFileIfNeeded(
  file: File,
  maxBytes = MAX_CLIENT_IMAGE_BYTES
): Promise<File> {
  if (typeof document === "undefined" || typeof Image === "undefined") {
    return file;
  }

  const mime = (file.type || "").toLowerCase();
  const ext = getExtension(file.name || "");
  if (mime === "application/pdf" || ext === ".pdf" || mime === "image/gif" || ext === ".gif") {
    return file;
  }
  if (!mime.startsWith("image/") && !IMAGE_EXTENSIONS.has(ext)) {
    return file;
  }
  if (file.size <= maxBytes) {
    return file;
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode image for optimization."));
      el.src = objectUrl;
    });

    const maxDim = 2200;
    const scale = Math.min(
      1,
      maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1)
    );
    const width = Math.max(1, Math.round((img.naturalWidth || 1200) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 800) * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, width, height);

    const qualities = [0.9, 0.8, 0.7];
    const baseName = file.name.replace(/\.[^.]+$/, "") || "upload";

    for (const quality of qualities) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", quality)
      );
      if (blob && blob.size <= maxBytes) {
        return new File([blob], `${baseName}.webp`, { type: "image/webp" });
      }
    }

    const fallbackBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.78)
    );
    if (fallbackBlob && fallbackBlob.size < file.size) {
      return new File([fallbackBlob], `${baseName}.jpg`, { type: "image/jpeg" });
    }
    return file;
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function uploadPortfolioMedia(options: {
  file: File;
  token: string;
  allowPdf?: boolean;
}): Promise<UploadedMediaResult> {
  const { file, token, allowPdf = false } = options;

  if (!isSupportedMediaFile(file, allowPdf)) {
    throw new Error(
      allowPdf
        ? "Unsupported file type. Upload a PNG, JPEG, WebP, GIF, AVIF, or PDF file."
        : "Unsupported file type. Upload a PNG, JPEG, WebP, GIF, or AVIF image."
    );
  }

  const preparedFile = await optimizeImageFileIfNeeded(file);
  if (preparedFile.size > MAX_LOCAL_RAW_BYTES) {
    throw new Error(
      "File exceeds the 12 MB upload limit even after optimization. Please compress it before uploading."
    );
  }

  const formData = new FormData();
  formData.append("image", preparedFile, preparedFile.name || file.name);

  const resp = await fetch("/api/media/upload", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  return safeParseUploadResponse(resp, "Media upload failed");
}

export async function uploadPortfolioVideo(options: {
  file: File;
  token: string;
}): Promise<UploadedMediaResult> {
  const { file, token } = options;
  const formData = new FormData();
  formData.append("video", file, file.name);

  const resp = await fetch("/api/media/upload-video", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  return safeParseUploadResponse(resp, "Video upload failed");
}
