/**
 * Vercel Serverless Function: /api/groq (api/groq.js)
 * Keeps GROQ_API_KEY strictly on Vercel servers (never exposed in Git or browser).
 *
 * Vercel Setup:
 * 1. Open Vercel Project -> Settings -> Environment Variables
 * 2. Add: Name = GROQ_API_KEY , Value = <your Groq API key>
 * 3. Redeploy (or push to GitHub)
 */

const ALLOWED_MODELS = new Set([
  "qwen/qwen3.8-27b",
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "allam-2-7b"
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

  const apiKey = (process.env.GROQ_API_KEY || "").trim();
  if (!apiKey) {
    return res.status(500).json({
      error: {
        message: "Vercel GROQ_API_KEY environment variable is not configured yet. Add GROQ_API_KEY in Vercel Project Settings -> Environment Variables and redeploy."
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

  const requestedModel = typeof payload.model === "string" ? payload.model : "qwen/qwen3.8-27b";
  const safeModel = ALLOWED_MODELS.has(requestedModel) ? requestedModel : "qwen/qwen3.8-27b";

  try {
    const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({ ...payload, model: safeModel })
    });

    const text = await upstream.text();
    res.setHeader("Content-Type", "application/json");
    return res.status(upstream.status).send(text);
  } catch (err) {
    return res.status(502).json({
      error: { message: `Upstream Groq request failed: ${err.message}` }
    });
  }
};
