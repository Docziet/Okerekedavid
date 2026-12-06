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
  if (req.method !== "DELETE") {
    sendJson(res, 405, { error: "Method not allowed." });
    return;
  }

  const admin = await requireVerifiedAdminRequest(req, res);
  if (!admin) return;

  sendJson(res, 200, { deleted: true });
}
