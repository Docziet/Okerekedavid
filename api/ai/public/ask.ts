import {
  buildNonAiPublicFallback,
  checkPublicRateLimit,
  getGeminiClient,
  getGeminiModelName,
  readJsonBody,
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

  if (!checkPublicRateLimit(req)) {
    sendJson(res, 429, {
      error:
        "Rate limit reached. Please wait a few minutes before sending another AI query.",
      rateLimited: true,
    });
    return;
  }

  let body: {
    question?: string;
    mode?: "ask" | "discover" | "match";
    publicContext?: {
      profile?: Record<string, unknown>;
      projects?: Array<{
        id: string;
        title: string;
        category: string;
        status: string;
        summary: string;
        liveUrl?: string;
      }>;
      research?: Array<{
        id: string;
        title: string;
        status: string;
        plainSummary: string;
      }>;
      experiences?: Array<{
        role: string;
        organization: string;
        period: string;
        summary: string;
      }>;
      education?: Array<{
        degree: string;
        institution: string;
        period: string;
        status: string;
      }>;
    };
  };

  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { error: "Invalid JSON request body." });
    return;
  }

  const cleanQuestion =
    typeof body.question === "string" ? body.question.trim().slice(0, 800) : "";
  if (!cleanQuestion) {
    sendJson(res, 400, {
      error: "Please enter a question or opportunity description.",
    });
    return;
  }

  const safeContext = body.publicContext || {};
  const ai = getGeminiClient();
  if (!ai) {
    sendJson(res, 200, buildNonAiPublicFallback(cleanQuestion, safeContext));
    return;
  }

  try {
    const mode = body.mode;
    const modeDirective =
      mode === "match"
        ? "The visitor is sharing a job requirement, internship criteria, or project opportunity. Match ONLY verified projects, skills, and experiences from the context without exaggerating suitability or inventing experience."
        : mode === "discover"
          ? "The visitor wants to discover matching projects. Identify relevant published projects from the context, note their exact status (Live, In Development, Prototype, Concept), and return their IDs."
          : "Answer the visitor's question accurately, concisely, and professionally using ONLY the approved public portfolio context.";

    const response = await ai.models.generateContent({
      model: getGeminiModelName(),
      contents: `Visitor Request (${mode || "ask"}): ${cleanQuestion}\n\nApproved Public Portfolio Data:\n${JSON.stringify(safeContext)}`,
      config: {
        systemInstruction: `You are "Ask David's AI", a grounded public assistant representing Okereke David Chidozie. ${modeDirective} Strict factual rules: Never invent projects, dates, metrics, employment history, certifications, or live URLs. Always distinguish Live products from In Development, Prototype, and Research items. Keep the answer under 170 words, warm, clear, and honest.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description:
                "Grounded plain-prose answer referencing verified items.",
            },
            matchedProjectIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description:
                "IDs of relevant published projects from the provided context.",
            },
            matchedResearchIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description:
                "IDs of relevant published non-private research items.",
            },
            suggestedFollowUps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description:
                "2-3 concise follow-up questions a visitor might ask next.",
            },
          },
          required: ["answer", "matchedProjectIds", "suggestedFollowUps"],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? "{}").trim()) as {
      answer?: string;
      matchedProjectIds?: string[];
      matchedResearchIds?: string[];
      suggestedFollowUps?: string[];
    };

    sendJson(res, 200, {
      answer: parsed.answer || "No grounded answer generated.",
      matchedProjectIds: Array.isArray(parsed.matchedProjectIds)
        ? parsed.matchedProjectIds
        : [],
      matchedResearchIds: Array.isArray(parsed.matchedResearchIds)
        ? parsed.matchedResearchIds
        : [],
      suggestedFollowUps: Array.isArray(parsed.suggestedFollowUps)
        ? parsed.suggestedFollowUps.slice(0, 3)
        : [],
      aiUnavailable: false,
    });
  } catch (error) {
    console.error("Public Gemini error:", error);
    sendJson(res, 200, buildNonAiPublicFallback(cleanQuestion, safeContext));
  }
}
