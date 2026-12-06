import {
  sendJson,
  type VercelRequestLike,
  type VercelResponseLike,
} from "./_lib/portfolioServer";

export default function handler(
  req: VercelRequestLike,
  res: VercelResponseLike
): void {
  if (req.method !== "GET") {
    sendJson(res, 405, { error: "Method not allowed." });
    return;
  }
  sendJson(res, 200, {
    ok: true,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
  });
}
