import {
  requireVerifiedAdminRequest,
  sendJson,
  type VercelRequestLike,
  type VercelResponseLike,
} from "../_lib/portfolioServer";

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

  sendJson(res, 501, {
    error:
      "Vercel serverless hosting does not support persistent local video disk uploads. Paste a YouTube, Loom, Vimeo, or direct https:// MP4 URL instead.",
  });
}
