/**
 * Vercel Serverless Function: /api/gemini (api/gemini.js)
 * Keeps GEMINI_API_KEY strictly on Vercel servers (never exposed in Git or browser).
 *
 * Vercel Setup:
 * 1. Open Vercel Project -> Settings -> Environment Variables
 * 2. Add: Name = GEMINI_API_KEY , Value = <your Google Gemini API key>
 * 3. Redeploy (or push to GitHub)
 */

const ALLOWED_MODELS = new Set([
  "gemini-2.5-flash",
  "gemini-2.5-pro",
  "gemini-2.0-flash"
]);

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: { message: "Method Not Allowed" } });
  }

  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    return res.status(500).json({
      error: {
        message: "Vercel GEMINI_API_KEY environment variable is not configured yet. Add GEMINI_API_KEY in Vercel Project Settings -> Environment Variables and redeploy."
      }
    });
  }

  let payload = req.body || {};
  if (typeof payload === "string") {
    try {
      payload = JSON.parse(payload);
    } catch (e) {
      return res.status(400).json({ error: { message: "Invalid JSON request body." } });
    }
  }

  const requestedModel = typeof payload.model === "string" ? payload.model : "gemini-2.5-flash";
  const safeModel = ALLOWED_MODELS.has(requestedModel) ? requestedModel : "gemini-2.5-flash";
  const body = payload.body && typeof payload.body === "object" ? payload.body : {};

  try {
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${safeModel}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify(body)
      }
    );

    const text = await upstream.text();
    res.setHeader("Content-Type", "application/json");
    return res.status(upstream.status).send(text);
  } catch (err) {
    return res.status(502).json({
      error: { message: `Upstream Gemini request failed: ${err.message}` }
    });
  }
};
