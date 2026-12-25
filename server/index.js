import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { URL } from "node:url";

const PORT = Number(process.env.PORT || 3000);
const ROOT = new URL("../public/", import.meta.url);
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml"
};

function send(res, status, data, type = "application/json; charset=utf-8") {
  res.writeHead(status, { "content-type": type, "cache-control": "no-store" });
  res.end(type.startsWith("application/json") ? JSON.stringify(data) : data);
}

function parseInstagramUrl(raw) {
  let u;
  try { u = new URL(raw); } catch { throw new Error("Please enter a valid Instagram URL."); }
  const host = u.hostname.toLowerCase().replace(/^www\\./, "");
  if (!["instagram.com", "m.instagram.com"].includes(host)) {
    throw new Error("Only public Instagram links are supported.");
  }
  if (!/^\\/(reel|reels|p|tv)\\/[A-Za-z0-9_-]+\\/?$/.test(u.pathname)) {
    throw new Error("Use a public post, Reel, or video URL.");
  }
  return u.toString();
}

function allowedDownloadUrl(raw) {
  let u;
  try { u = new URL(raw); } catch { return false; }
  if (u.protocol !== "https:") return false;
  const allow = (process.env.DOWNLOAD_HOST_ALLOWLIST || "")
    .split(",").map(x => x.trim().toLowerCase()).filter(Boolean);
  return allow.length === 0 || allow.includes(u.hostname.toLowerCase());
}

async function jsonBody(req) {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 20_000) throw new Error("Request too large.");
  }
  return JSON.parse(body || "{}");
}

const server = http.createServer(async (req, res) => {
  const base = `http://${req.headers.host || "localhost"}`;
  const url = new URL(req.url, base);

  if (req.method === "GET" && url.pathname === "/api/health") {
    return send(res, 200, { ok: true, service: "VIDORA", providerConfigured: Boolean(process.env.VIDORA_PROVIDER_URL) });
  }

  if (req.method === "POST" && url.pathname === "/api/extract") {
    try {
      const body = await jsonBody(req);
      const instagramUrl = parseInstagramUrl(String(body.url || ""));
      const quality = String(body.quality || "480");
      if (!["360", "480", "720", "1080"].includes(quality)) {
        return send(res, 400, { error: "Unsupported quality." });
      }
      if (["720", "1080"].includes(quality)) {
        return send(res, 403, { error: "HD_REWARD_REQUIRED", message: "Unlock HD after a verified rewarded ad." });
      }
      if (!process.env.VIDORA_PROVIDER_URL) {
        return send(res, 503, {
          error: "PROVIDER_NOT_CONFIGURED",
          message: "The site is running, but a permitted video provider has not been connected yet."
        });
      }
      const providerUrl = new URL(process.env.VIDORA_PROVIDER_URL);
      if (providerUrl.protocol !== "https:") {
        return send(res, 500, { error: "Provider URL must use HTTPS." });
      }
      const providerResponse = await fetch(providerUrl, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(process.env.VIDORA_PROVIDER_TOKEN ? { authorization: `Bearer ${process.env.VIDORA_PROVIDER_TOKEN}` } : {})
        },
        body: JSON.stringify({ url: instagramUrl, quality })
      });
      if (!providerResponse.ok) {
        return send(res, 502, { error: "PROVIDER_ERROR", message: "The video provider could not process this link." });
      }
      const result = await providerResponse.json();
      if (!allowedDownloadUrl(result.downloadUrl)) {
        return send(res, 502, { error: "INVALID_PROVIDER_RESPONSE", message: "Provider returned an untrusted download URL." });
      }
      return send(res, 200, { downloadUrl: result.downloadUrl, quality: result.quality || quality });
    } catch (error) {
      return send(res, 400, { error: "BAD_REQUEST", message: error.message || "Invalid request." });
    }
  }

  // This endpoint intentionally does not grant HD access. Production integration
  // must verify signed server-side callbacks from the selected ad network.
  if (req.method === "POST" && url.pathname === "/api/reward/verify") {
    return send(res, 501, {
      error: "AD_VERIFICATION_NOT_CONFIGURED",
      message: "Rewarded-ad verification must be integrated with your approved ad provider before HD downloads can unlock."
    });
  }

  if (req.method === "GET") {
    const pathname = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
    const safePath = normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, "").replace(/^[/\\]+/, "");
    try {
      const data = await readFile(new URL(safePath, ROOT));
      return send(res, 200, data, MIME[extname(safePath)] || "application/octet-stream");
    } catch {
      return send(res, 404, "Not found", "text/plain; charset=utf-8");
    }
  }
  return send(res, 405, { error: "Method not allowed." });
});

server.listen(PORT, () => {
  console.log(`VIDORA running at http://localhost:${PORT}`);
});
