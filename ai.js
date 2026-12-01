/**
 * EDUAI — Live AI Engine & Provider Settings (ai.js)
 * Supports Google Gemini (Free Tier + Vision), Groq, OpenAI, and Custom Proxy/Endpoints.
 * Keys stay strictly in browser localStorage (never committed to Git).
 * Automatically falls back to Offline Demo Mode when no key is configured.
 */

(function (window) {
  "use strict";

  const STORAGE_KEY = "eduai_ai_config";
  // Optional: paste your deployed Cloudflare Worker URL (from worker/eduai-proxy.js)
  // so public GitHub Pages visitors use your key without exposing it in GitHub.
  const DEFAULT_PROXY_URL = "";

  const PROVIDERS = {
    gemini: {
      id: "gemini",
      label: "Google Gemini (Free Tier + Vision)",
      defaultModel: "gemini-2.5-flash",
      models: ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash"],
      supportsVision: true,
      keyPlaceholder: "AQ.Ab... or AIzaSy...",
      helpUrl: "https://aistudio.google.com/apikey",
      helpText: "Get a free API key in 30 seconds from Google AI Studio (aistudio.google.com/apikey). Supports text + camera/image question solving."
    },
    groq: {
      id: "groq",
      label: "Groq (Free Tier • Ultra-Fast Llama 3)",
      defaultModel: "llama-3.3-70b-versatile",
      models: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant", "meta-llama/llama-4-scout-17b-16e-instruct"],
      supportsVision: false,
      endpoint: "https://api.groq.com/openai/v1/chat/completions",
      keyPlaceholder: "gsk_...",
      helpUrl: "https://console.groq.com/keys",
      helpText: "Get a free ultra-fast key from console.groq.com/keys."
    },
    openai: {
      id: "openai",
      label: "OpenAI (GPT-4o-mini / GPT-4o)",
      defaultModel: "gpt-4o-mini",
      models: ["gpt-4o-mini", "gpt-4o"],
      supportsVision: true,
      endpoint: "https://api.openai.com/v1/chat/completions",
      keyPlaceholder: "sk-...",
      helpUrl: "https://platform.openai.com/api-keys",
      helpText: "Uses your OpenAI API key directly from the browser."
    },
    custom: {
      id: "custom",
      label: "Custom OpenAI-Compatible / Proxy URL",
      defaultModel: "gemini-2.5-flash",
      models: [],
      supportsVision: true,
      endpoint: "https://openrouter.ai/api/v1/chat/completions",
      keyPlaceholder: "Optional if your backend proxy holds the key",
      helpUrl: "",
      helpText: "Use OpenRouter, a local Ollama proxy, or your own Cloudflare Worker proxy URL."
    }
  };

  function getConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.disabled) {
          return { provider: "gemini", apiKey: "", model: PROVIDERS.gemini.defaultModel, endpoint: "" };
        }
        const hasCredential = Boolean((parsed && parsed.apiKey && parsed.apiKey.trim()) || (parsed && parsed.provider === "custom" && parsed.endpoint));
        if (parsed && parsed.provider && PROVIDERS[parsed.provider] && hasCredential) {
          return parsed;
        }
      }
    } catch (e) {}

    if (typeof window !== "undefined" && window.EDUAI_LOCAL_CONFIG && window.EDUAI_LOCAL_CONFIG.apiKey) {
      const lc = window.EDUAI_LOCAL_CONFIG;
      const p = PROVIDERS[lc.provider] ? lc.provider : "gemini";
      return {
        provider: p,
        apiKey: String(lc.apiKey).trim(),
        model: lc.model || PROVIDERS[p].defaultModel,
        endpoint: lc.endpoint || ""
      };
    }

    const autoVercelProxy = (
      typeof window !== "undefined" &&
      window.location &&
      typeof window.location.protocol === "string" &&
      window.location.protocol.startsWith("http") &&
      window.location.hostname !== "localhost" &&
      window.location.hostname !== "127.0.0.1" &&
      !window.location.hostname.endsWith("github.io")
    ) ? "/api/gemini" : "";

    const proxyEndpoint = DEFAULT_PROXY_URL || autoVercelProxy;
    if (proxyEndpoint) {
      return {
        provider: "gemini",
        apiKey: "__PROXY__",
        model: PROVIDERS.gemini.defaultModel,
        endpoint: proxyEndpoint
      };
    }

    return {
      provider: "gemini",
      apiKey: "",
      model: PROVIDERS.gemini.defaultModel,
      endpoint: ""
    };
  }

  function saveConfig(cfg) {
    const clean = {
      provider: PROVIDERS[cfg.provider] ? cfg.provider : "gemini",
      apiKey: (cfg.apiKey || "").trim(),
      model: (cfg.model || "").trim() || PROVIDERS[cfg.provider || "gemini"].defaultModel,
      endpoint: (cfg.endpoint || "").trim(),
      disabled: false
    };
    try {
      if (!clean.apiKey && !clean.endpoint) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
      }
    } catch (e) {}
    updateStatusUI();
    return clean;
  }

  function clearConfig() {
    try {
      if (typeof window !== "undefined" && window.EDUAI_LOCAL_CONFIG) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ disabled: true }));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) {}
    updateStatusUI();
  }

  function isConfigured() {
    const cfg = getConfig();
    if (cfg.provider === "custom" && cfg.endpoint) return true;
    return Boolean(cfg.apiKey && cfg.apiKey.trim().length > 5);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function markdownToHtml(md) {
    if (!md) return "";
    const lines = escapeHtml(md).replace(/\r\n/g, "\n").split("\n");
    let html = "";
    let inUl = false;
    let inOl = false;
    let inCode = false;
    let codeBuf = [];

    function closeLists() {
      if (inUl) { html += "</ul>"; inUl = false; }
      if (inOl) { html += "</ol>"; inOl = false; }
    }

    function inlineFormat(s) {
      return s
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\*([^*]+)\*/g, "<em>$1</em>");
    }

    for (const rawLine of lines) {
      const line = rawLine.trim();

      if (line.startsWith("```")) {
        if (inCode) {
          html += `<pre class="ai-code-block"><code>${codeBuf.join("\n")}</code></pre>`;
          codeBuf = [];
          inCode = false;
        } else {
          closeLists();
          inCode = true;
        }
        continue;
      }

      if (inCode) {
        codeBuf.push(rawLine);
        continue;
      }

      if (!line) {
        closeLists();
        continue;
      }

      if (line.startsWith("### ")) {
        closeLists();
        html += `<h4>${inlineFormat(line.slice(4))}</h4>`;
      } else if (line.startsWith("## ")) {
        closeLists();
        html += `<h3>${inlineFormat(line.slice(3))}</h3>`;
      } else if (line.startsWith("# ")) {
        closeLists();
        html += `<h3>${inlineFormat(line.slice(2))}</h3>`;
      } else if (/^[-*•]\s+/.test(line)) {
        if (inOl) { html += "</ol>"; inOl = false; }
        if (!inUl) { html += "<ul class=\"ai-list\">"; inUl = true; }
        html += `<li>${inlineFormat(line.replace(/^[-*•]\s+/, ""))}</li>`;
      } else if (/^\d+\.\s+/.test(line)) {
        if (inUl) { html += "</ul>"; inUl = false; }
        if (!inOl) { html += "<ol class=\"ai-list\">"; inOl = true; }
        html += `<li>${inlineFormat(line.replace(/^\d+\.\s+/, ""))}</li>`;
      } else {
        closeLists();
        html += `<p>${inlineFormat(line)}</p>`;
      }
    }

    if (inCode && codeBuf.length) {
      html += `<pre class="ai-code-block"><code>${codeBuf.join("\n")}</code></pre>`;
    }
    closeLists();
    return html;
  }

  async function ask({ system, prompt, imageBase64, imageMimeType, temperature = 0.4, maxTokens = 2048, jsonMode = false }) {
    const cfg = getConfig();
    if (!isConfigured()) {
      const err = new Error("API key is not configured yet.");
      err.code = "NO_KEY";
      throw err;
    }

    const provider = PROVIDERS[cfg.provider] || PROVIDERS.gemini;
    const model = cfg.model || provider.defaultModel;

    if (imageBase64 && !provider.supportsVision) {
      throw new Error(`${provider.label} does not support image input in this preset. Switch to Google Gemini (Free) or OpenAI for Image Question Solver.`);
    }

    if (cfg.provider === "gemini") {
      const isProxy = Boolean(cfg.endpoint && cfg.apiKey === "__PROXY__");
      const url = isProxy
        ? cfg.endpoint
        : `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      const parts = [];
      if (prompt) parts.push({ text: prompt });
      if (imageBase64) {
        parts.push({
          inline_data: {
            mime_type: imageMimeType || "image/jpeg",
            data: imageBase64
          }
        });
      }

      const body = {
        contents: [{ role: "user", parts }],
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens
        }
      };
      if (system) {
        body.systemInstruction = { parts: [{ text: system }] };
      }
      if (jsonMode) {
        body.generationConfig.responseMimeType = "application/json";
      }

      const headers = { "Content-Type": "application/json" };
      if (!isProxy) headers["x-goog-api-key"] = cfg.apiKey;

      const resp = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(isProxy ? { model, body } : body)
      });

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        const msg = data.error && data.error.message ? data.error.message : `HTTP ${resp.status}`;
        throw new Error(`Gemini API Error: ${msg}`);
      }

      const candidate = data.candidates && data.candidates[0];
      const text = candidate && candidate.content && candidate.content.parts
        ? candidate.content.parts.map(p => p.text || "").join("\n").trim()
        : "";
      if (!text) throw new Error("Gemini returned an empty response.");

      return { text, provider: "Gemini", model, isLive: true };
    }

    // OpenAI-compatible (Groq / OpenAI / Custom)
    const endpoint = cfg.provider === "custom" ? cfg.endpoint : provider.endpoint;
    if (!endpoint) throw new Error("Missing custom endpoint URL.");

    const messages = [];
    if (system) messages.push({ role: "system", content: system });

    if (imageBase64) {
      messages.push({
        role: "user",
        content: [
          { type: "text", text: prompt || "Analyze and solve this question." },
          { type: "image_url", image_url: { url: `data:${imageMimeType || "image/jpeg"};base64,${imageBase64}` } }
        ]
      });
    } else {
      messages.push({ role: "user", content: prompt });
    }

    const headers = { "Content-Type": "application/json" };
    if (cfg.apiKey) headers["Authorization"] = `Bearer ${cfg.apiKey}`;

    const payload = {
      model,
      messages,
      temperature,
      max_tokens: maxTokens
    };
    if (jsonMode && cfg.provider !== "custom") {
      payload.response_format = { type: "json_object" };
    }

    const resp = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(payload)
    });

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      const msg = data.error && data.error.message ? data.error.message : `HTTP ${resp.status}`;
      throw new Error(`${provider.label} Error: ${msg}`);
    }

    const text = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content
      ? data.choices[0].message.content.trim()
      : "";
    if (!text) throw new Error("AI provider returned an empty response.");

    return { text, provider: cfg.provider.toUpperCase(), model, isLive: true };
  }

  function parseJsonResponse(rawText) {
    let cleaned = String(rawText || "").trim();
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    try {
      return JSON.parse(cleaned);
    } catch (e) {
      const firstBrace = cleaned.indexOf("{");
      const firstBracket = cleaned.indexOf("[");
      const start = (firstBracket !== -1 && (firstBrace === -1 || firstBracket < firstBrace)) ? firstBracket : firstBrace;
      if (start !== -1) {
        const endChar = cleaned[start] === "[" ? "]" : "}";
        const end = cleaned.lastIndexOf(endChar);
        if (end > start) {
          return JSON.parse(cleaned.slice(start, end + 1));
        }
      }
      throw new Error("AI response was not valid JSON. Please try again.");
    }
  }

  async function askJSON(opts) {
    const res = await ask({ ...opts, jsonMode: true });
    const data = parseJsonResponse(res.text);
    return { ...res, data };
  }

  function modeBadgeHtml(isLive, provider, model) {
    if (isLive) {
      return `<span class="tag-verified" title="Generated live via ${escapeHtml(model || '')}">✨ Live AI (${escapeHtml(provider || 'API')})</span>`;
    }
    return `<span class="tag-meta ai-offline-badge" style="cursor:pointer;" onclick="window.EDUAI_AI.openSettingsModal()">📦 Offline Demo • Click to Connect API Key</span>`;
  }

  /**
   * Unified runner for AI tools: handles configured live calls, loading spinner,
   * graceful error card with retry/settings/fallback, and unconfigured offline fallback.
   */
  async function runTool({ outputEl, loadingText, buildPrompt, expectJson = false, temperature = 0.4, onSuccess, onFallback }) {
    if (!outputEl) return;

    if (!isConfigured()) {
      if (onFallback) {
        onFallback({ isLive: false });
      } else {
        openSettingsModal();
      }
      return;
    }

    outputEl.innerHTML = `<div class="loading-spinner">✨ ${escapeHtml(loadingText || "Thinking with Live AI...")}</div>`;

    try {
      const req = buildPrompt();
      const result = expectJson
        ? await askJSON({ ...req, temperature })
        : await ask({ ...req, temperature });
      onSuccess(result);
    } catch (err) {
      outputEl.innerHTML = `
        <div class="ai-error-card">
          <h4>⚠️ Live AI Request Failed</h4>
          <p style="margin: 0.4rem 0; color: #fecaca;">${escapeHtml(err.message)}</p>
          <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 0.8rem;">
            <button type="button" id="ai-err-settings" class="btn-primary btn-small">🔑 Check API Key & Provider</button>
            ${onFallback ? `<button type="button" id="ai-err-fallback" class="btn-outline btn-small">📦 View Offline Sample Instead</button>` : ""}
          </div>
        </div>
      `;
      const sBtn = outputEl.querySelector("#ai-err-settings");
      if (sBtn) sBtn.addEventListener("click", openSettingsModal);
      const fBtn = outputEl.querySelector("#ai-err-fallback");
      if (fBtn && onFallback) fBtn.addEventListener("click", () => onFallback({ isLive: false }));
    }
  }

  function updateStatusUI() {
    const active = isConfigured();
    const cfg = getConfig();
    const pills = document.querySelectorAll(".ai-key-status-btn");
    pills.forEach(btn => {
      if (active) {
        btn.classList.add("ai-live-active");
        btn.innerHTML = `<span class="live-dot"></span><span>AI: ${escapeHtml(cfg.provider.toUpperCase())}</span>`;
        btn.title = `Live AI Connected (${cfg.provider} • ${cfg.model}). Click to change.`;
      } else {
        btn.classList.remove("ai-live-active");
        btn.innerHTML = `<span>🔑 AI Key</span>`;
        btn.title = "Connect Gemini / Groq / OpenAI API Key to enable Live Working App";
      }
    });
  }

  function ensureModalExists() {
    if (document.getElementById("eduai-api-modal")) return;

    const modal = document.createElement("div");
    modal.id = "eduai-api-modal";
    modal.className = "ai-modal-overlay hidden";
    modal.innerHTML = `
      <div class="ai-modal-card" role="dialog" aria-modal="true" aria-labelledby="ai-modal-title">
        <div class="ai-modal-head">
          <div>
            <h3 id="ai-modal-title">🔑 Connect Live AI API Key</h3>
            <p style="font-size: 0.82rem; color: #cbd5e1; margin-top: 0.2rem;">
              Stored safely only in your browser (<code>localStorage</code>) — never uploaded or saved in GitHub.
            </p>
          </div>
          <button type="button" id="ai-modal-close" class="sidebar-close-btn" aria-label="Close">✕</button>
        </div>

        <div class="ai-modal-body">
          <div class="form-group">
            <label>1. Choose AI Provider:</label>
            <select id="ai-cfg-provider" class="form-input">
              ${Object.values(PROVIDERS).map(p => `<option value="${p.id}">${p.label}</option>`).join("")}
            </select>
            <p id="ai-cfg-help" style="font-size: 0.78rem; color: #94a3b8; margin-top: 0.3rem; line-height: 1.45;"></p>
          </div>

          <div class="form-group" style="margin-top: 0.85rem;">
            <label>2. Paste Your API Key:</label>
            <div style="display: flex; gap: 0.4rem;">
              <input type="password" id="ai-cfg-key" class="form-input" autocomplete="off" placeholder="AIzaSy..." />
              <button type="button" id="ai-cfg-toggle-vis" class="btn-outline btn-small" title="Show/Hide Key">👁️</button>
            </div>
          </div>

          <div class="form-grid-2" style="margin-top: 0.85rem;">
            <div class="form-group">
              <label>3. Model Name:</label>
              <input type="text" id="ai-cfg-model" class="form-input" list="ai-model-suggestions" placeholder="gemini-2.5-flash" />
              <datalist id="ai-model-suggestions"></datalist>
            </div>

            <div class="form-group" id="ai-cfg-endpoint-group">
              <label>Custom Endpoint / Proxy URL:</label>
              <input type="url" id="ai-cfg-endpoint" class="form-input" placeholder="https://openrouter.ai/api/v1/chat/completions" />
            </div>
          </div>

          <div id="ai-cfg-test-status" style="margin-top: 0.9rem;"></div>
        </div>

        <div class="ai-modal-footer">
          <button type="button" id="ai-cfg-clear" class="btn-outline btn-small">🗑️ Clear Key (Demo Mode)</button>
          <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
            <button type="button" id="ai-cfg-test" class="btn-outline">⚡ Test Connection</button>
            <button type="button" id="ai-cfg-save" class="btn-primary">💾 Save & Activate Live AI</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const pSelect = modal.querySelector("#ai-cfg-provider");
    const helpEl = modal.querySelector("#ai-cfg-help");
    const keyInput = modal.querySelector("#ai-cfg-key");
    const modelInput = modal.querySelector("#ai-cfg-model");
    const modelList = modal.querySelector("#ai-model-suggestions");
    const endpointGroup = modal.querySelector("#ai-cfg-endpoint-group");
    const endpointInput = modal.querySelector("#ai-cfg-endpoint");
    const statusEl = modal.querySelector("#ai-cfg-test-status");

    function syncProviderFields(keepUserValues = false) {
      const p = PROVIDERS[pSelect.value] || PROVIDERS.gemini;
      helpEl.innerHTML = p.helpUrl
        ? `${escapeHtml(p.helpText)} <a href="${p.helpUrl}" target="_blank" rel="noopener noreferrer" style="color: var(--sun-gold); text-decoration: underline;">Open Key Portal ↗</a>`
        : escapeHtml(p.helpText);
      keyInput.placeholder = p.keyPlaceholder;
      modelList.innerHTML = p.models.map(m => `<option value="${m}">`).join("");
      if (!keepUserValues) {
        modelInput.value = p.defaultModel;
        if (p.id === "custom" && !endpointInput.value) endpointInput.value = p.endpoint;
      }
      endpointGroup.style.display = p.id === "custom" ? "flex" : "none";
    }

    pSelect.addEventListener("change", () => syncProviderFields(false));

    modal.querySelector("#ai-cfg-toggle-vis").addEventListener("click", () => {
      keyInput.type = keyInput.type === "password" ? "text" : "password";
    });

    modal.querySelector("#ai-modal-close").addEventListener("click", closeSettingsModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeSettingsModal();
    });

    modal.querySelector("#ai-cfg-save").addEventListener("click", () => {
      saveConfig({
        provider: pSelect.value,
        apiKey: keyInput.value,
        model: modelInput.value,
        endpoint: endpointInput.value
      });
      statusEl.innerHTML = `<div class="reattempt-success">✓ Saved! Live AI is now active across EDUAI tools.</div>`;
      setTimeout(closeSettingsModal, 600);
    });

    modal.querySelector("#ai-cfg-clear").addEventListener("click", () => {
      clearConfig();
      keyInput.value = "";
      statusEl.innerHTML = `<div class="examiner-tip-box">Switched to Offline Demo Mode. Key removed from browser storage.</div>`;
    });

    modal.querySelector("#ai-cfg-test").addEventListener("click", async () => {
      const prev = getConfig();
      saveConfig({
        provider: pSelect.value,
        apiKey: keyInput.value,
        model: modelInput.value,
        endpoint: endpointInput.value
      });
      statusEl.innerHTML = `<div class="loading-spinner">Testing connection to ${escapeHtml(pSelect.value.toUpperCase())}...</div>`;
      const t0 = performance.now();
      try {
        const res = await ask({
          prompt: "Reply with exactly: EDUAI_OK",
          maxTokens: 20,
          temperature: 0
        });
        const ms = Math.round(performance.now() - t0);
        statusEl.innerHTML = `<div class="reattempt-success">✓ Connected to <strong>${escapeHtml(res.provider)}</strong> (${escapeHtml(res.model)}) in ${ms}ms! Response: "${escapeHtml(res.text)}"</div>`;
      } catch (err) {
        saveConfig(prev);
        statusEl.innerHTML = `<div class="ai-error-card" style="padding: 0.8rem;">✗ ${escapeHtml(err.message)}</div>`;
      }
    });
  }

  function openSettingsModal() {
    ensureModalExists();
    const modal = document.getElementById("eduai-api-modal");
    const cfg = getConfig();
    modal.querySelector("#ai-cfg-provider").value = cfg.provider || "gemini";
    modal.querySelector("#ai-cfg-key").value = cfg.apiKey || "";
    modal.querySelector("#ai-cfg-model").value = cfg.model || PROVIDERS[cfg.provider || "gemini"].defaultModel;
    modal.querySelector("#ai-cfg-endpoint").value = cfg.endpoint || "";
    modal.querySelector("#ai-cfg-test-status").innerHTML = "";

    const p = PROVIDERS[cfg.provider] || PROVIDERS.gemini;
    const helpEl = modal.querySelector("#ai-cfg-help");
    helpEl.innerHTML = p.helpUrl
      ? `${escapeHtml(p.helpText)} <a href="${p.helpUrl}" target="_blank" rel="noopener noreferrer" style="color: var(--sun-gold); text-decoration: underline;">Open Key Portal ↗</a>`
      : escapeHtml(p.helpText);
    modal.querySelector("#ai-cfg-endpoint-group").style.display = p.id === "custom" ? "flex" : "none";
    modal.querySelector("#ai-model-suggestions").innerHTML = p.models.map(m => `<option value="${m}">`).join("");

    modal.classList.remove("hidden");
  }

  function closeSettingsModal() {
    const modal = document.getElementById("eduai-api-modal");
    if (modal) modal.classList.add("hidden");
  }

  window.EDUAI_AI = {
    PROVIDERS,
    getConfig,
    saveConfig,
    clearConfig,
    isConfigured,
    ask,
    askJSON,
    runTool,
    escapeHtml,
    markdownToHtml,
    modeBadgeHtml,
    openSettingsModal,
    closeSettingsModal,
    updateStatusUI
  };

})(window);
