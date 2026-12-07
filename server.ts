import express, { type Request, type Response, type NextFunction } from "express";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import multer from "multer";
import { GoogleGenAI, Type } from "@google/genai";
import {
  runPathfinderGuide,
  type PathfinderGuideRequestBody,
} from "./api/_lib/portfolioServer";

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_EMAILS = ["docziet@gmail.com", "jambyte.app@gmail.com"];
const UPLOADS_DIR = path.resolve(process.cwd(), "public", "uploads");
const AISTUDIO_ASSETS_DIR = path.resolve(process.cwd(), "public", "assets", "aistudio");

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

interface FirebaseClientConfig {
  apiKey?: string;
  projectId?: string;
}

function loadFirebaseConfig(): FirebaseClientConfig {
  try {
    const raw = fs.readFileSync(
      path.resolve(process.cwd(), "firebase-applet-config.json"),
      "utf-8"
    );
    return JSON.parse(raw) as FirebaseClientConfig;
  } catch {
    return {};
  }
}

const firebaseConfig = loadFirebaseConfig();

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Simple in-memory rate limiter for public AI routes
const publicRateMap = new Map<string, { count: number; resetAt: number }>();
const PUBLIC_WINDOW_MS = 15 * 60 * 1000;
const PUBLIC_MAX_REQUESTS = 25;

function publicRateLimit(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const entry = publicRateMap.get(ip);
  if (!entry || entry.resetAt <= now) {
    publicRateMap.set(ip, { count: 1, resetAt: now + PUBLIC_WINDOW_MS });
    return next();
  }
  if (entry.count >= PUBLIC_MAX_REQUESTS) {
    return res.status(429).json({
      error: "Rate limit reached. Please wait a few minutes before sending another AI query.",
      rateLimited: true,
    });
  }
  entry.count += 1;
  return next();
}

interface VerifiedUser {
  uid: string;
  email: string;
  emailVerified: boolean;
}

async function verifyFirebaseAdminToken(token: string): Promise<VerifiedUser | null> {
  const apiKey = process.env.FIREBASE_API_KEY || firebaseConfig.apiKey;
  if (!apiKey || !token) return null;

  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: token }),
      }
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      users?: Array<{
        localId?: string;
        email?: string;
        emailVerified?: boolean;
      }>;
    };
    const user = data.users?.[0];
    if (!user || !user.localId || !user.email) return null;
    if (!user.emailVerified || !ADMIN_EMAILS.includes(user.email.toLowerCase())) {
      return null;
    }
    return {
      uid: user.localId,
      email: user.email,
      emailVerified: Boolean(user.emailVerified),
    };
  } catch {
    return null;
  }
}

async function requireVerifiedAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Admin sign-in required." });
  }
  const token = authHeader.slice(7).trim();
  const user = await verifyFirebaseAdminToken(token);
  if (!user) {
    return res.status(403).json({ error: "Verified portfolio administrator access required." });
  }
  (req as Request & { adminUser?: VerifiedUser }).adminUser = user;
  return next();
}

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/pjpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
  "application/pdf": ".pdf",
};

const ALLOWED_EXT_TO_EXT: Record<string, string> = {
  ".png": ".png",
  ".jpg": ".jpg",
  ".jpeg": ".jpg",
  ".jfif": ".jpg",
  ".webp": ".webp",
  ".gif": ".gif",
  ".avif": ".avif",
  ".pdf": ".pdf",
};

function resolveUploadExtension(file: Express.Multer.File): string | null {
  const byMime = ALLOWED_MIME_TO_EXT[(file.mimetype || "").toLowerCase()];
  if (byMime) return byMime;
  const ext = path.extname(file.originalname || "").toLowerCase();
  return ALLOWED_EXT_TO_EXT[ext] || null;
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ext = resolveUploadExtension(file) || ".png";
      const safeId = crypto.randomBytes(8).toString("hex");
      const prefix = ext === ".pdf" ? "doc" : "media";
      cb(null, `${prefix}_${Date.now()}_${safeId}${ext}`);
    },
  }),
  limits: { fileSize: 12 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!resolveUploadExtension(file)) {
      return cb(
        new Error("Only PNG, JPEG, WebP, GIF, AVIF, and PDF files are supported.")
      );
    }
    return cb(null, true);
  },
});

const ALLOWED_VIDEO_MIME_TO_EXT: Record<string, string> = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

const uploadVideo = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ext = ALLOWED_VIDEO_MIME_TO_EXT[file.mimetype] || ".mp4";
      const safeId = crypto.randomBytes(8).toString("hex");
      cb(null, `video_${Date.now()}_${safeId}${ext}`);
    },
  }),
  limits: { fileSize: 45 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_VIDEO_MIME_TO_EXT[file.mimetype]) {
      return cb(new Error("Only MP4, WebM, and MOV video files are supported."));
    }
    return cb(null, true);
  },
});

function buildNonAiPublicFallback(query: string, publicContext: {
  projects?: Array<{ id: string; title: string; category: string; status: string; summary: string; liveUrl?: string }>;
  research?: Array<{ id: string; title: string; status: string; plainSummary: string }>;
}) {
  const q = query.toLowerCase();
  const projects = publicContext.projects || [];
  const matchedProjects = projects.filter((p) => {
    const hay = `${p.title} ${p.category} ${p.status} ${p.summary}`.toLowerCase();
    if (q.includes("live")) return p.status === "Live";
    if (q.includes("ai") || q.includes("intelligent")) return hay.includes("ai") || hay.includes("gemini");
    if (q.includes("frontend") || q.includes("react") || q.includes("web")) return hay.includes("react") || hay.includes("frontend") || hay.includes("edtech");
    if (q.includes("design") || q.includes("ux") || q.includes("ui") || q.includes("prototype")) return hay.includes("ux") || hay.includes("prototype") || hay.includes("design");
    return q.split(/\s+/).some((word) => word.length > 2 && hay.includes(word));
  });

  const list = matchedProjects.length > 0 ? matchedProjects.slice(0, 4) : projects.slice(0, 4);
  return {
    answer:
      "Live AI generation is currently unavailable, so here are verified matches directly from Okereke David Chidozie's published portfolio records.",
    matchedProjectIds: list.map((p) => p.id),
    suggestedFollowUps: [
      "Which products are live right now?",
      "Tell me about Jambyte and Datamesolution",
      "What is David's academic background?",
    ],
    aiUnavailable: true,
  };
}

async function startServer() {
  const app = express();
  app.set("trust proxy", true);
  app.use(express.json({ limit: "6mb" }));

  // Serve uploaded screenshots & media cleanly
  app.use("/uploads", express.static(UPLOADS_DIR));

  // Health route
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()) });
  });

  // ==========================================================
  // MEDIA UPLOAD & MANAGEMENT ROUTES (VERIFIED ADMIN ONLY)
  // ==========================================================
  app.post(
    "/api/media/upload",
    requireVerifiedAdmin,
    (req, res, next) => {
      upload.single("image")(req, res, (err) => {
        if (err) {
          return res.status(400).json({ error: err.message || "Invalid image upload." });
        }
        return next();
      });
    },
    (req, res) => {
      if (!req.file) {
        return res.status(400).json({ error: "No image file provided." });
      }
      return res.json({
        url: `/uploads/${req.file.filename}`,
        filename: req.file.filename,
        size: req.file.size,
        mimeType: req.file.mimetype,
      });
    }
  );

  app.post(
    "/api/media/upload-video",
    requireVerifiedAdmin,
    (req, res, next) => {
      uploadVideo.single("video")(req, res, (err) => {
        if (err) {
          return res.status(400).json({ error: err.message || "Invalid video upload." });
        }
        return next();
      });
    },
    (req, res) => {
      if (!req.file) {
        return res.status(400).json({ error: "No video file provided." });
      }
      return res.json({
        url: `/uploads/${req.file.filename}`,
        filename: req.file.filename,
        size: req.file.size,
        mimeType: req.file.mimetype,
      });
    }
  );

  app.delete("/api/media/:filename", requireVerifiedAdmin, (req, res) => {
    const filename = String(req.params.filename || "");
    if (!/^[a-zA-Z0-9_.\-]+$/.test(filename)) {
      return res.status(400).json({ error: "Invalid filename." });
    }
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      return res.status(403).json({ error: "Forbidden path." });
    }
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
    return res.json({ deleted: true });
  });

  // ==========================================================
  // PUBLIC PORTFOLIO AI ROUTES (GROUNDED + RATE LIMITED)
  // ==========================================================
  app.post("/api/ai/public/ask", publicRateLimit, async (req, res) => {
    const { question, mode, publicContext } = req.body as {
      question?: string;
      mode?: "ask" | "discover" | "match";
      publicContext?: {
        profile?: Record<string, unknown>;
        projects?: Array<{ id: string; title: string; category: string; status: string; summary: string; liveUrl?: string }>;
        research?: Array<{ id: string; title: string; status: string; plainSummary: string }>;
        experiences?: Array<{ role: string; organization: string; period: string; summary: string }>;
        education?: Array<{ degree: string; institution: string; period: string; status: string }>;
      };
    };

    const cleanQuestion = typeof question === "string" ? question.trim().slice(0, 800) : "";
    if (!cleanQuestion) {
      return res.status(400).json({ error: "Please enter a question or opportunity description." });
    }

    const safeContext = publicContext || {};
    const ai = getGeminiClient();
    if (!ai) {
      return res.json(buildNonAiPublicFallback(cleanQuestion, safeContext));
    }

    try {
      const modeDirective =
        mode === "match"
          ? "The visitor is sharing a job requirement, internship criteria, or project opportunity. Match ONLY verified projects, skills, and experiences from the context without exaggerating suitability or inventing experience."
          : mode === "discover"
            ? "The visitor wants to discover matching projects. Identify relevant published projects from the context, note their exact status (Live, In Development, Prototype, Concept), and return their IDs."
            : "Answer the visitor's question accurately, concisely, and professionally using ONLY the approved public portfolio context.";

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Visitor Request (${mode || "ask"}): ${cleanQuestion}\n\nApproved Public Portfolio Data:\n${JSON.stringify(safeContext)}`,
        config: {
          systemInstruction: `You are "Ask David's AI", a grounded public assistant representing Okereke David Chidozie. ${modeDirective} Strict factual rules: Never invent projects, dates, metrics, employment history, certifications, or live URLs. Always distinguish Live products from In Development, Prototype, and Research items. Keep the answer under 170 words, warm, clear, and honest.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              answer: { type: Type.STRING, description: "Grounded plain-prose answer referencing verified items." },
              matchedProjectIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "IDs of relevant published projects from the provided context.",
              },
              matchedResearchIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "IDs of relevant published non-private research items.",
              },
              suggestedFollowUps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "2-3 concise follow-up questions a visitor might ask next.",
              },
            },
            required: ["answer", "matchedProjectIds", "suggestedFollowUps"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      return res.json({
        answer: parsed.answer || "No grounded answer generated.",
        matchedProjectIds: Array.isArray(parsed.matchedProjectIds) ? parsed.matchedProjectIds : [],
        matchedResearchIds: Array.isArray(parsed.matchedResearchIds) ? parsed.matchedResearchIds : [],
        suggestedFollowUps: Array.isArray(parsed.suggestedFollowUps) ? parsed.suggestedFollowUps.slice(0, 3) : [],
        aiUnavailable: false,
      });
    } catch (error) {
      console.error("Public Gemini error:", error);
      return res.json(buildNonAiPublicFallback(cleanQuestion, safeContext));
    }
  });

  app.post("/api/ai/pathfinder/guide", publicRateLimit, async (req, res) => {
    const body = (req.body || {}) as PathfinderGuideRequestBody;
    if (body.mode === "followup" && (!body.question || !String(body.question).trim())) {
      return res.status(400).json({ error: "Please enter a question for Pathfinder AI." });
    }
    const result = await runPathfinderGuide(body);
    return res.json(result);
  });

  // ==========================================================
  // ADMIN PORTFOLIO INTELLIGENCE ROUTES (VERIFIED ADMIN ONLY)
  // ==========================================================
  app.post("/api/ai/admin/assist", requireVerifiedAdmin, async (req, res) => {
    const { task, input, portfolioSnapshot } = req.body as {
      task?:
        | "project-writer"
        | "profile-assistant"
        | "research-parser"
        | "portfolio-reviewer"
        | "career-positioning"
        | "content-writer"
        | "onboarding";
      input?: string;
      portfolioSnapshot?: Record<string, unknown>;
    };

    const cleanInput = typeof input === "string" ? input.trim().slice(0, 6000) : "";
    if (!task) {
      return res.status(400).json({ error: "Missing assistant task." });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to use the AI Portfolio Assistant.",
      });
    }

    const taskPrompts: Record<string, string> = {
      "project-writer":
        "Generate a structured project draft (title, category, status recommendation, subtitle, summary, overview, problemStatement, designApproach, technologies, role, seoDescription, linkedinPost) using ONLY the user's supplied notes. Do NOT claim to have fetched live URLs unless details were provided; list missing verification items in missingInfoChecklist.",
      "profile-assistant":
        "Help Okereke David Chidozie refine his biography, headline, career summary, or experience phrasing for Frontend Engineering or AI Engineering roles. Maintain strict factual accuracy and his authentic voice.",
      "research-parser":
        "Extract structured academic research portfolio fields (title, plainSummary, abstract, researchProblem, objectives, methodology, tools, keyFindings, contribution, missingInfoChecklist) strictly from the supplied research document text. Never fabricate DOIs, findings, or metrics.",
      "portfolio-reviewer":
        "Audit the entire portfolio snapshot and return a prioritized checklist identifying: missing project screenshots, incomplete case studies, missing GitHub or live demo links, unverified or conflicting items, incomplete CV records, drafts pending publication, and concrete high-leverage improvements.",
      "career-positioning":
        "Analyze the portfolio snapshot across Frontend Development, Software Engineering, AI Engineering, Product Design, and Technology Entrepreneurship. Identify which existing projects evidence each track, what technical evidence is missing, and concrete next builds.",
      "content-writer":
        "Draft an editable project update, insight article, or LinkedIn announcement grounded strictly in the provided portfolio facts and notes. Keep it mature, credible, and ready for human review before publishing.",
      onboarding:
        "Act as an onboarding assistant for new portfolio content. If essential details (stack, status, problem, link, screenshot type) are missing from the user's prompt, ask concise clarifying questions AND produce a draft scaffold with clearly marked missing fields.",
    };

    try {
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Task: ${task}\n\nAdmin Input:\n${cleanInput || "(Analyze current portfolio snapshot)"}\n\nCurrent Portfolio Snapshot:\n${JSON.stringify(portfolioSnapshot || {})}`,
        config: {
          systemInstruction: `You are the private AI Portfolio Manager for Okereke David Chidozie. ${taskPrompts[task] || ""} Never invent unverified claims, metrics, or live site inspections. Output structured JSON.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING },
              markdownResponse: { type: Type.STRING, description: "Well-structured plain-text/markdown analysis or drafted copy." },
              structuredDraft: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  subtitle: { type: Type.STRING },
                  category: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  overview: { type: Type.STRING },
                  problemStatement: { type: Type.STRING },
                  designApproach: { type: Type.STRING },
                  role: { type: Type.STRING },
                  technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
                  linkedinCopy: { type: Type.STRING },
                  seoDescription: { type: Type.STRING },
                },
              },
              checklist: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    priority: { type: Type.STRING },
                    item: { type: Type.STRING },
                    action: { type: Type.STRING },
                  },
                },
              },
              clarifyingQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["headline", "markdownResponse", "checklist"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      return res.json(parsed);
    } catch (error) {
      console.error("Admin Gemini error:", error);
      return res.status(502).json({
        error: error instanceof Error ? error.message : "Failed to reach Gemini API.",
      });
    }
  });

  app.post("/api/ai/admin/analyze-image", requireVerifiedAdmin, async (req, res) => {
    const { imageUrl, projectTitles } = req.body as {
      imageUrl?: string;
      projectTitles?: Array<{ id: string; title: string }>;
    };

    if (!imageUrl || typeof imageUrl !== "string") {
      return res.status(400).json({ error: "Image URL is required." });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "GEMINI_API_KEY is not configured on the server.",
      });
    }

    try {
      // Only read local uploaded files from UPLOADS_DIR or AISTUDIO_ASSETS_DIR (prevents SSRF)
      const filename = path.basename(imageUrl);
      let localPath: string | null = null;
      if (imageUrl.startsWith("/uploads/")) {
        const candidate = path.resolve(UPLOADS_DIR, filename);
        if (candidate.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(candidate)) {
          localPath = candidate;
        }
      } else if (imageUrl.startsWith("/assets/aistudio/")) {
        const candidate = path.resolve(AISTUDIO_ASSETS_DIR, filename);
        if (candidate.startsWith(AISTUDIO_ASSETS_DIR + path.sep) && fs.existsSync(candidate)) {
          localPath = candidate;
        }
      }
      if (!localPath) {
        return res.status(400).json({ error: "Image must be a local uploaded or attached asset." });
      }

      const fileBytes = fs.readFileSync(localPath);
      const ext = path.extname(filename).toLowerCase();
      const mimeType =
        ext === ".jpg" || ext === ".jpeg"
          ? "image/jpeg"
          : ext === ".webp"
            ? "image/webp"
            : ext === ".gif"
              ? "image/gif"
              : "image/png";

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: fileBytes.toString("base64"),
              },
            },
            {
              text: `Analyze this uploaded portfolio image. Candidate projects: ${JSON.stringify(projectTitles || [])}. Classify screenshot type (desktop, mobile, dashboard, wireframe, architecture, cover, before-after), suggest a concise factual caption, accessible alt text, suggested gallery position (hero, primary-gallery, comparison), and possible matching project IDs—always noting uncertainty for owner confirmation.`,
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
      return res.json(parsed);
    } catch (error) {
      console.error("Image analysis error:", error);
      return res.status(502).json({
        error: error instanceof Error ? error.message : "Image analysis failed.",
      });
    }
  });

  // Mount Vite dev middleware or serve production dist
  if (process.env.NODE_ENV === "production") {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer } = await import("vite");
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Server failed to start:", err);
  process.exit(1);
});
