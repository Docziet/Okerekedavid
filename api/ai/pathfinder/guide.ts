import {
  checkPublicRateLimit,
  readJsonBody,
  runPathfinderGuide,
  sendJson,
  type PathfinderGuideRequestBody,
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
        "Rate limit reached. Please wait a few minutes before sending another Pathfinder query.",
      rateLimited: true,
    });
    return;
  }

  let body: PathfinderGuideRequestBody;
  try {
    body = await readJsonBody<PathfinderGuideRequestBody>(req);
  } catch {
    sendJson(res, 400, { error: "Invalid JSON request body." });
    return;
  }

  if (body.mode === "followup" && (!body.question || !String(body.question).trim())) {
    sendJson(res, 400, { error: "Please enter a question for Pathfinder AI." });
    return;
  }

  const result = await runPathfinderGuide(body);
  sendJson(res, 200, result);
}
