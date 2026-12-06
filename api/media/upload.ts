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
      "Vercel serverless functions have a read-only filesystem, so direct disk uploads cannot persist across deployments. Host your image on Cloudinary, Firebase Storage, Imgur, or GitHub and paste the https:// URL instead.",
  });
}
