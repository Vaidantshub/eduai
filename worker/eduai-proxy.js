/**
 * EDUAI — Free Cloudflare Worker Gemini Proxy (worker/eduai-proxy.js)
 * Keeps your GEMINI_API_KEY hidden on Cloudflare so GitHub Pages visitors
 * can use your AI automatically without entering any key and without Google
 * revoking a public repo key.
 *
 * Setup (2 mins, Free):
 * 1. Go to https://dash.cloudflare.com -> Workers & Pages -> Create Worker.
 * 2. Paste this file and Deploy.
 * 3. Worker Settings -> Variables & Secrets -> Add Secret:
 *      Name: GEMINI_API_KEY
 *      Value: <your Google AI Studio key>
 * 4. Copy your Worker URL (e.g. https://eduai-proxy.name.workers.dev) into
 *    DEFAULT_PROXY_URL at the top of ai.js, then git push.
 */

const ALLOWED_MODELS = new Set(["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash"]);

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }
    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405, headers: CORS });
    }
    if (!env.GEMINI_API_KEY) {
      return Response.json({ error: { message: "Server missing GEMINI_API_KEY secret." } }, { status: 500, headers: CORS });
    }

    const { model = "gemini-2.5-flash", body } = await request.json().catch(() => ({}));
    const safeModel = ALLOWED_MODELS.has(model) ? model : "gemini-2.5-flash";

    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${safeModel}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify(body || {})
      }
    );

    const text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: { ...CORS, "Content-Type": "application/json" }
    });
  }
};
