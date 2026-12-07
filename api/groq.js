/**
 * Vercel Serverless Function: /api/groq (api/groq.js)
 * Multi-Key Groq Failover Proxy (keeps keys strictly on Vercel servers).
 *
 * Vercel Setup (either format works, mix allowed):
 *   Option A (Separate vars): GROQ_API_KEY, GROQ_API_KEY_2, GROQ_API_KEY_3 ... GROQ_API_KEY_10
 *   Option B (Comma/newline list): GROQ_API_KEYS=gsk_1,gsk_2,gsk_3 (or inside GROQ_API_KEY)
 */

const ALLOWED_MODELS = new Set([
  "qwen/qwen3.8-27b",
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "allam-2-7b"
]);

const RETRYABLE_STATUSES = new Set([401, 403, 429, 500, 502, 503, 504]);
let activeKeyIdx = 0;

function collectApiKeys(env) {
  const src = env || {};
  const rawChunks = [src.GROQ_API_KEY, src.GROQ_API_KEYS, src.GROQ_API_KEY_1];
  for (let i = 2; i <= 10; i++) rawChunks.push(src[`GROQ_API_KEY_${i}`]);

  const seen = new Set();
  const keys = [];
  for (const chunk of rawChunks) {
    if (!chunk) continue;
    for (const part of String(chunk).split(/[\s,;]+/)) {
      const k = part.trim();
      if (k && !seen.has(k)) {
        seen.add(k);
        keys.push(k);
      }
    }
  }
  return keys;
}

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

  const keys = collectApiKeys(process.env);
  if (!keys.length) {
    return res.status(500).json({
      error: {
        message: "Vercel GROQ_API_KEY environment variable is not configured yet. Add GROQ_API_KEY (and optional GROQ_API_KEY_2, GROQ_API_KEY_3) in Vercel Settings -> Environment Variables and redeploy."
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
  const bodyStr = JSON.stringify({ ...payload, model: safeModel });

  const start = activeKeyIdx % keys.length;
  let lastStatus = 502;
  let lastText = "";

  for (let attempt = 0; attempt < keys.length; attempt++) {
    const idx = (start + attempt) % keys.length;
    const apiKey = keys[idx];
    try {
      const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: bodyStr
      });

      const text = await upstream.text();
      if (upstream.ok) {
        activeKeyIdx = idx; // Keep using healthy key on subsequent warm requests
        res.setHeader("Content-Type", "application/json");
        return res.status(upstream.status).send(text);
      }

      lastStatus = upstream.status;
      lastText = text;
      if (!RETRYABLE_STATUSES.has(upstream.status) || attempt === keys.length - 1) {
        res.setHeader("Content-Type", "application/json");
        return res.status(upstream.status).send(text);
      }
      // Advance index cleanly so the exhausted/rate-limited key is skipped immediately next time
      activeKeyIdx = (idx + 1) % keys.length;
    } catch (err) {
      lastStatus = 502;
      lastText = JSON.stringify({ error: { message: `Upstream Groq request failed: ${err.message}` } });
      if (attempt === keys.length - 1) {
        res.setHeader("Content-Type", "application/json");
        return res.status(502).send(lastText);
      }
      activeKeyIdx = (idx + 1) % keys.length;
    }
  }

  res.setHeader("Content-Type", "application/json");
  return res.status(lastStatus).send(lastText || JSON.stringify({ error: { message: "All Groq API keys exhausted." } }));
};

module.exports._collectApiKeys = collectApiKeys;
