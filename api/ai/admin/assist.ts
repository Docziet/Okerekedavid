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

  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { error: "Invalid JSON request body." });
    return;
  }

  const cleanInput =
    typeof body.input === "string" ? body.input.trim().slice(0, 6000) : "";
  if (!body.task) {
    sendJson(res, 400, { error: "Missing assistant task." });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    sendJson(res, 503, {
      error:
        "GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Vercel Project Settings -> Environment Variables to enable the AI Portfolio Assistant.",
    });
    return;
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
      model: getGeminiModelName(),
      contents: `Task: ${body.task}\n\nAdmin Input:\n${cleanInput || "(Analyze current portfolio snapshot)"}\n\nCurrent Portfolio Snapshot:\n${JSON.stringify(body.portfolioSnapshot || {})}`,
      config: {
        systemInstruction: `You are the private AI Portfolio Manager for Okereke David Chidozie. ${taskPrompts[body.task] || ""} Never invent unverified claims, metrics, or live site inspections. Output structured JSON.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING },
            markdownResponse: {
              type: Type.STRING,
              description:
                "Well-structured plain-text/markdown analysis or drafted copy.",
            },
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
                technologies: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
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
            clarifyingQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ["headline", "markdownResponse", "checklist"],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? "{}").trim());
    sendJson(res, 200, parsed);
  } catch (error) {
    console.error("Admin Gemini error:", error);
    sendJson(res, 502, {
      error:
        error instanceof Error ? error.message : "Failed to reach Gemini API.",
    });
  }
}
