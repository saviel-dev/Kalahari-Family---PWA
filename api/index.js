import { createPhase1Server } from "../server/app.js";

const instance = createPhase1Server({ allowLocalAuth: false });

function normalizeVercelUrl(rawUrl = "/") {
  const parsed = new URL(rawUrl, "http://localhost");
  const rewrittenPath = parsed.searchParams.get("__path");
  if (rewrittenPath !== null) {
    parsed.searchParams.delete("__path");
    const cleanPath = rewrittenPath.replace(/^\/+/, "");
    const query = parsed.searchParams.toString();
    return `/api/${cleanPath}${query ? `?${query}` : ""}`;
  }
  return rawUrl;
}

export default async function handler(req, res) {
  req.url = normalizeVercelUrl(req.url);
  return instance.handler(req, res);
}
