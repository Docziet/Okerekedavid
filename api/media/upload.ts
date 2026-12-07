import crypto from "node:crypto";
import path from "node:path";
import {
  requireVerifiedAdminRequest,
  sendJson,
  type VercelRequestLike,
  type VercelResponseLike,
} from "../_lib/portfolioServer";

const ALLOWED_EXT_MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".pdf": "application/pdf",
};

const ALLOWED_MIME_EXT: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
  "application/pdf": ".pdf",
};

async function readRawBodyBuffer(req: VercelRequestLike): Promise<Buffer> {
  if (Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === "string") return Buffer.from(req.body, "binary");
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

function parseMultipartSingleFile(
  rawBody: Buffer,
  contentTypeHeader: string
): { filename: string; contentType: string; data: Buffer } | null {
  const boundaryMatch = contentTypeHeader.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
  if (!boundaryMatch) return null;
  const boundary = boundaryMatch[1] || boundaryMatch[2];
  const delimiter = Buffer.from(`--${boundary}`);
  const headerEndMarker = Buffer.from("\r\n\r\n");

  let offset = rawBody.indexOf(delimiter);
  while (offset !== -1) {
    const partStart = offset + delimiter.length + 2; // skip \r\n
    if (partStart >= rawBody.length) break;
    const nextDelimiter = rawBody.indexOf(delimiter, partStart);
    if (nextDelimiter === -1) break;

    const part = rawBody.subarray(partStart, nextDelimiter);
    const headerEndIdx = part.indexOf(headerEndMarker);
    if (headerEndIdx !== -1) {
      const headersText = part.subarray(0, headerEndIdx).toString("utf-8");
      const filenameMatch = headersText.match(/filename="([^"]*)"/i);
      if (filenameMatch) {
        const ctMatch = headersText.match(/content-type:\s*([^\r\n;]+)/i);
        // Strip trailing \r\n before next boundary
        let bodyEnd = part.length;
        if (bodyEnd >= 2 && part[bodyEnd - 2] === 13 && part[bodyEnd - 1] === 10) {
          bodyEnd -= 2;
        }
        return {
          filename: path.basename(filenameMatch[1] || "upload.png"),
          contentType: (ctMatch?.[1] || "application/octet-stream").trim().toLowerCase(),
          data: part.subarray(headerEndIdx + 4, bodyEnd),
        };
      }
    }
    offset = nextDelimiter;
  }
  return null;
}

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Method not allowed." });
    return;
  }

  const admin = await requireVerifiedAdminRequest(req, res);
  if (!admin) return;

  const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (!blobToken) {
    sendJson(res, 501, {
      error:
        "Vercel Blob is not connected yet. Add BLOB_READ_WRITE_TOKEN in Vercel Settings → Environment Variables for persistent uploads, or paste an https:// image/PDF URL.",
    });
    return;
  }

  try {
    const contentTypeHeader = String(req.headers["content-type"] || "");
    const rawBody = await readRawBodyBuffer(req);
    const extracted = parseMultipartSingleFile(rawBody, contentTypeHeader);

    if (!extracted || extracted.data.length === 0) {
      sendJson(res, 400, { error: "No image or PDF file found in upload payload." });
      return;
    }

    if (extracted.data.length > 4.4 * 1024 * 1024) {
      sendJson(res, 413, {
        error: "File exceeds Vercel's 4.4 MB serverless upload limit. Please compress or resize before uploading.",
      });
      return;
    }

    const rawExt = path.extname(extracted.filename).toLowerCase();
    const resolvedExt = ALLOWED_MIME_EXT[extracted.contentType] || (ALLOWED_EXT_MIME[rawExt] ? rawExt : "");
    if (!resolvedExt) {
      sendJson(res, 400, {
        error: "Only PNG, JPEG, WebP, GIF, AVIF, and PDF files are supported.",
      });
      return;
    }

    const finalMime = ALLOWED_EXT_MIME[resolvedExt] || extracted.contentType;
    const prefix = resolvedExt === ".pdf" ? "doc" : "media";
    const filename = `${prefix}_${Date.now()}_${crypto.randomBytes(6).toString("hex")}${resolvedExt}`;

    const blobResp = await fetch(
      `https://blob.vercel-storage.com/${encodeURIComponent(filename)}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${blobToken}`,
          "x-api-version": "7",
          "x-content-type": finalMime,
          "x-add-random-suffix": "0",
        },
        body: new Uint8Array(extracted.data),
      }
    );

    if (!blobResp.ok) {
      const errText = await blobResp.text();
      sendJson(res, 502, {
        error: `Vercel Blob upload failed (HTTP ${blobResp.status}): ${errText.slice(0, 140)}`,
      });
      return;
    }

    const blobJson = (await blobResp.json()) as { url?: string };
    if (!blobJson.url) {
      sendJson(res, 502, { error: "Vercel Blob did not return a public asset URL." });
      return;
    }

    sendJson(res, 200, {
      url: blobJson.url,
      filename,
      size: extracted.data.length,
      mimeType: finalMime,
    });
  } catch (err) {
    sendJson(res, 500, {
      error: err instanceof Error ? err.message : "Failed to process media upload.",
    });
  }
}
