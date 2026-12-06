import fs from "node:fs";
import path from "node:path";
import {
  getGeminiClient,
  getGeminiModelName,
  readJsonBody,
  requireVerifiedAdminRequest,
  sendJson,
  Type,
  type VercelRequestLike,
  type VercelResponseLike,
} from "../../_lib/portfolioServer";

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

  let body: {
    imageUrl?: string;
    projectTitles?: Array<{ id: string; title: string }>;
  };

  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { error: "Invalid JSON request body." });
    return;
  }

  const { imageUrl, projectTitles } = body;
  if (!imageUrl || typeof imageUrl !== "string") {
    sendJson(res, 400, { error: "Image URL is required." });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    sendJson(res, 503, {
      error:
        "GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Vercel Project Settings -> Environment Variables.",
    });
    return;
  }

  try {
    const filename = path.basename(imageUrl);
    const ext = path.extname(filename).toLowerCase();
    const mimeType =
      ext === ".jpg" || ext === ".jpeg"
        ? "image/jpeg"
        : ext === ".webp"
          ? "image/webp"
          : ext === ".gif"
            ? "image/gif"
            : "image/png";

    let fileBytes: Buffer | null = null;
    if (imageUrl.startsWith("/assets/aistudio/")) {
      const assetsDir = path.resolve(process.cwd(), "public", "assets", "aistudio");
      const candidate = path.resolve(assetsDir, filename);
      if (candidate.startsWith(assetsDir + path.sep) && fs.existsSync(candidate)) {
        fileBytes = fs.readFileSync(candidate);
      } else if (req.headers.host) {
        const assetResp = await fetch(
          `https://${req.headers.host}/assets/aistudio/${encodeURIComponent(filename)}`
        );
        if (assetResp.ok) {
          fileBytes = Buffer.from(await assetResp.arrayBuffer());
        }
      }
    }

    if (!fileBytes) {
      sendJson(res, 400, {
        error:
          "Server-side image analysis requires a bundled /assets/aistudio/ portfolio asset when deployed on Vercel.",
      });
      return;
    }

    const response = await ai.models.generateContent({
      model: getGeminiModelName(),
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: fileBytes.toString("base64"),
            },
          },
          {
            text: `Analyze this portfolio image. Candidate projects: ${JSON.stringify(projectTitles || [])}. Classify screenshot type (desktop, mobile, dashboard, wireframe, architecture, cover, before-after), suggest a concise factual caption, accessible alt text, suggested gallery position (hero, primary-gallery, comparison), and possible matching project IDs—always noting uncertainty for owner confirmation.`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            screenshotType: { type: Type.STRING },
            suggestedCaption: { type: Type.STRING },
            suggestedAltText: { type: Type.STRING },
            suggestedProjectId: { type: Type.STRING },
            suggestedGallerySlot: { type: Type.STRING },
            confidenceNote: { type: Type.STRING },
          },
          required: [
            "screenshotType",
            "suggestedCaption",
            "suggestedAltText",
            "suggestedGallerySlot",
            "confidenceNote",
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? "{}").trim());
    sendJson(res, 200, parsed);
  } catch (error) {
    console.error("Image analysis error:", error);
    sendJson(res, 502, {
      error: error instanceof Error ? error.message : "Image analysis failed.",
    });
  }
}
