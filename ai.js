/**
 * EDUAI — Groq-Powered Live AI Engine (ai.js)
 * Built exclusively for Groq (Text, JSON & Vision via qwen/qwen3.8-27b + gpt-oss-120b).
 * Supports Vercel Serverless Proxy (/api/groq), local-config.js, and browser-local keys.
 */

(function (window) {
  "use strict";

  const STORAGE_KEY = "eduai_ai_config";
  const DEFAULT_PROXY_URL = "";
  const VISION_MODEL = "qwen/qwen3.8-27b";
  let activeClientKeyIdx = 0;

  function parseKeyList(rawKey) {
    if (!rawKey) return [];
    if (rawKey === "__PROXY__") return ["__PROXY__"];
    return String(rawKey).split(/[\s,;]+/).map(k => k.trim()).filter(Boolean);
  }

  const PROVIDERS = {
    groq: {
      id: "groq",
      label: "Groq AI (Text + Vision • Ultra-Fast)",
      defaultModel: "qwen/qwen3.8-27b",
      models: ["qwen/qwen3.8-27b", "openai/gpt-oss-120b", "openai/gpt-oss-20b"],
      supportsVision: true,
      endpoint: "https://api.groq.com/openai/v1/chat/completions",
      keyPlaceholder: "gsk_...",
      helpUrl: "https://console.groq.com/keys",
      helpText: "Powered by Groq (qwen/qwen3.8-27b for Vision + Text, openai/gpt-oss-120b for deep reasoning). Get keys at console.groq.com/keys."
    },
    custom: {
      id: "custom",
      label: "Custom OpenAI-Compatible / Proxy URL",
      defaultModel: "qwen/qwen3.8-27b",
      models: [],
      supportsVision: true,
      endpoint: "/api/groq",
      keyPlaceholder: "Optional if backend proxy holds GROQ_API_KEY",
      helpUrl: "",
      helpText: "Use /api/groq on Vercel or any OpenAI-compatible proxy endpoint."
    }
  };

  function getConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.disabled) {
          return { provider: "groq", apiKey: "", model: PROVIDERS.groq.defaultModel, endpoint: "" };
        }
        const hasCredential = Boolean((parsed && parsed.apiKey && parsed.apiKey.trim()) || (parsed && parsed.provider === "custom" && parsed.endpoint));
        if (parsed && parsed.provider && PROVIDERS[parsed.provider] && hasCredential) {
          return parsed;
        }
      }
    } catch (e) {}

    if (typeof window !== "undefined" && window.EDUAI_LOCAL_CONFIG && window.EDUAI_LOCAL_CONFIG.apiKey) {
      const lc = window.EDUAI_LOCAL_CONFIG;
      const p = PROVIDERS[lc.provider] ? lc.provider : "groq";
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
    ) ? "/api/groq" : "";

    const proxyEndpoint = DEFAULT_PROXY_URL || autoVercelProxy;
    if (proxyEndpoint) {
      return {
        provider: "groq",
        apiKey: "__PROXY__",
        model: PROVIDERS.groq.defaultModel,
        endpoint: proxyEndpoint
      };
    }

    return {
      provider: "groq",
      apiKey: "",
      model: PROVIDERS.groq.defaultModel,
      endpoint: ""
    };
  }

  function saveConfig(cfg) {
    const p = PROVIDERS[cfg.provider] ? cfg.provider : "groq";
    const clean = {
      provider: p,
      apiKey: (cfg.apiKey || "").trim(),
      model: (cfg.model || "").trim() || PROVIDERS[p].defaultModel,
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

  function stripThinkBlocks(text) {
    return String(text || "").replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  }

  async function ask({ system, prompt, imageBase64, imageMimeType, temperature = 0.4, maxTokens = 2048, jsonMode = false, modelOverride, signal }) {
    const cfg = getConfig();
    if (!isConfigured()) {
      const err = new Error("Groq API key is not configured yet.");
      err.code = "NO_KEY";
      throw err;
    }

    const provider = PROVIDERS[cfg.provider] || PROVIDERS.groq;
    const chosenModel = modelOverride || cfg.model || provider.defaultModel;
    const model = imageBase64 ? VISION_MODEL : chosenModel;
    const tStart = performance.now();

    const isProxy = Boolean(cfg.endpoint && cfg.apiKey === "__PROXY__");
    const endpoint = cfg.provider === "custom" ? cfg.endpoint : (isProxy ? cfg.endpoint : provider.endpoint);
    if (!endpoint) throw new Error("Missing Groq endpoint URL.");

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
    const payload = {
      model,
      messages,
      temperature,
      max_tokens: maxTokens
    };
    if (jsonMode && !imageBase64 && cfg.provider !== "custom") {
      payload.response_format = { type: "json_object" };
    }
    const bodyStr = JSON.stringify(payload);

    const keyList = isProxy ? ["__PROXY__"] : parseKeyList(cfg.apiKey);
    const totalAttempts = Math.max(1, keyList.length);
    const startIdx = activeClientKeyIdx % totalAttempts;
    let resp = null;
    let data = {};

    for (let attempt = 0; attempt < totalAttempts; attempt++) {
      const idx = (startIdx + attempt) % totalAttempts;
      const reqHeaders = { ...headers };
      if (!isProxy && keyList[idx]) {
        reqHeaders["Authorization"] = `Bearer ${keyList[idx]}`;
      }

      resp = await fetch(endpoint, {
        method: "POST",
        headers: reqHeaders,
        body: bodyStr,
        signal
      });

      data = await resp.json().catch(() => ({}));
      if (resp.ok) {
        activeClientKeyIdx = idx;
        break;
      }

      const retryable = [401, 403, 429, 500, 502, 503, 504].includes(resp.status);
      if (!retryable || attempt === totalAttempts - 1) {
        const msg = data.error && data.error.message ? data.error.message : `HTTP ${resp.status}`;
        throw new Error(`Groq API Error: ${msg}`);
      }
      activeClientKeyIdx = (idx + 1) % totalAttempts;
    }

    const rawText = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content
      ? data.choices[0].message.content
      : "";
    const text = stripThinkBlocks(rawText);
    if (!text) throw new Error("Groq returned an empty response.");

    const elapsedSec = Math.max(0.1, Number(((performance.now() - tStart) / 1000).toFixed(1)));
    return { text, provider: "Groq", model, isLive: true, elapsedSec };
  }

  function parseJsonResponse(rawText) {
    let cleaned = stripThinkBlocks(rawText);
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
      throw new Error("Groq response was not valid JSON. Please try again.");
    }
  }

  async function askJSON(opts) {
    const res = await ask({ ...opts, jsonMode: true });
    const data = parseJsonResponse(res.text);
    return { ...res, data };
  }

  function modeBadgeHtml(isLive, provider, model, elapsedSec) {
    if (isLive) {
      const timing = elapsedSec != null ? ` • Done in ${elapsedSec}s` : "";
      return `<span class="tag-verified" title="Generated live via ${escapeHtml(model || '')}">Live AI (${escapeHtml(provider || 'Groq')})${escapeHtml(timing)}</span>`;
    }
    return `<span class="tag-meta ai-offline-badge" style="cursor:pointer;" onclick="window.EDUAI_AI.openSettingsModal()">Offline Demo • Connect Groq Key</span>`;
  }

  async function runTool({ outputEl, loadingText, buildPrompt, expectJson = false, temperature = 0.4, maxTokens = 2048, modelOverride, signal, onSuccess, onFallback }) {
    if (!outputEl) return;

    if (!isConfigured()) {
      if (onFallback) {
        onFallback({ isLive: false });
      } else {
        openSettingsModal();
      }
      return;
    }

    let loader = null;
    if (window.EDUAI_FX && window.EDUAI_FX.mountLatticeLoader) {
      outputEl.innerHTML = `<div class="loading-spinner ai-thinking-box"></div>`;
      const box = outputEl.querySelector(".ai-thinking-box");
      if (box) {
        loader = window.EDUAI_FX.mountLatticeLoader(box, {
          label: loadingText || "Thinking with Groq AI",
          doneLabel: "Done in",
          errorLabel: "Failed after",
          pattern: "orbit",
          grid: 3,
          glow: true
        });
      }
    } else {
      outputEl.innerHTML = `<div class="loading-spinner">${escapeHtml(loadingText || "Thinking with Groq AI...")}</div>`;
    }

    try {
      const req = buildPrompt();
      const result = expectJson
        ? await askJSON({ ...req, temperature, maxTokens, modelOverride, signal })
        : await ask({ ...req, temperature, maxTokens, modelOverride, signal });
      if (loader) loader.destroy();
      onSuccess(result);
    } catch (err) {
      const elapsedSec = loader ? loader.getElapsedSec() : 0;
      if (loader) loader.destroy();
      outputEl.innerHTML = `
        <div class="ai-error-card">
          <div id="ai-err-lattice" style="margin-bottom: 0.5rem;"></div>
          <p style="margin: 0.4rem 0; color: #fecaca;">${escapeHtml(err.name === "AbortError" ? "Generation stopped by user." : err.message)}</p>
          <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 0.8rem;">
            <button type="button" id="ai-err-settings" class="btn-primary btn-small">Check Groq Key & Model</button>
            ${onFallback ? `<button type="button" id="ai-err-fallback" class="btn-outline btn-small">View Offline Sample</button>` : ""}
          </div>
        </div>
      `;
      if (window.EDUAI_FX && window.EDUAI_FX.mountLatticeLoader) {
        const errSlot = outputEl.querySelector("#ai-err-lattice");
        if (errSlot) {
          window.EDUAI_FX.mountLatticeLoader(errSlot, {
            status: "error",
            errorLabel: err.name === "AbortError" ? "Stopped after" : "Failed after",
            elapsed: elapsedSec,
            grid: 3,
            glow: true
          });
        }
      }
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
        btn.innerHTML = `<span class="live-dot"></span><span>AI: GROQ</span>`;
        btn.title = `Live Groq AI Connected (${cfg.model}). Click to change.`;
      } else {
        btn.classList.remove("ai-live-active");
        btn.innerHTML = `<span>Groq Key</span>`;
        btn.title = "Connect Groq API Key";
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
            <h3 id="ai-modal-title">Settings &amp; Groq AI</h3>
            <p style="font-size: 0.82rem; color: #cbd5e1; margin-top: 0.2rem;">
              Stored safely only in your browser (<code>localStorage</code>) — never uploaded to GitHub.
            </p>
          </div>
          <button type="button" id="ai-modal-close" class="sidebar-close-btn" aria-label="Close">✕</button>
        </div>

        <div class="ai-modal-body">
          <div class="settings-prefs-row">
            <span class="ui-nav-btn ai-key-status-btn" title="Groq Connection Status">Groq Key</span>
            <div class="settings-prefs-actions">
              <button type="button" id="btn-font" class="ui-nav-btn" aria-label="Change typography style" title="Switch typography: Poppins / Plus Jakarta / System">Aa</button>
              <button type="button" id="btn-sound" class="ui-nav-btn" aria-label="Toggle sound" title="Toggle click sound effects">Sound: Off</button>
            </div>
          </div>

          <div class="form-group">
            <label>1. AI Provider:</label>
            <select id="ai-cfg-provider" class="form-input">
              ${Object.values(PROVIDERS).map(p => `<option value="${p.id}">${p.label}</option>`).join("")}
            </select>
            <p id="ai-cfg-help" style="font-size: 0.78rem; color: #94a3b8; margin-top: 0.3rem; line-height: 1.45;"></p>
          </div>

          <div class="form-group" style="margin-top: 0.85rem;">
            <label>2. Paste Groq API Key(s) (comma-separated for instant auto-failover):</label>
            <div style="display: flex; gap: 0.4rem;">
              <input type="password" id="ai-cfg-key" class="form-input" autocomplete="off" placeholder="gsk_key1..., gsk_key2..." />
              <button type="button" id="ai-cfg-toggle-vis" class="btn-outline btn-small" title="Show/Hide Key">Show</button>
            </div>
          </div>

          <div class="form-grid-2" style="margin-top: 0.85rem;">
            <div class="form-group">
              <label>3. Groq Model:</label>
              <input type="text" id="ai-cfg-model" class="form-input" list="ai-model-suggestions" placeholder="qwen/qwen3.8-27b" />
              <datalist id="ai-model-suggestions"></datalist>
            </div>

            <div class="form-group" id="ai-cfg-endpoint-group">
              <label>Custom Proxy URL:</label>
              <input type="url" id="ai-cfg-endpoint" class="form-input" placeholder="/api/groq" />
            </div>
          </div>

          <div id="ai-cfg-test-status" style="margin-top: 0.9rem;"></div>
        </div>

        <div class="ai-modal-footer">
          <button type="button" id="ai-cfg-clear" class="btn-outline btn-small">Reset to Default</button>
          <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
            <button type="button" id="ai-cfg-test" class="btn-outline">Test Connection</button>
            <button type="button" id="ai-cfg-save" class="btn-primary">Save &amp; Activate Groq</button>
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
      const p = PROVIDERS[pSelect.value] || PROVIDERS.groq;
      helpEl.innerHTML = p.helpUrl
        ? `${escapeHtml(p.helpText)} <a href="${p.helpUrl}" target="_blank" rel="noopener noreferrer" style="color: var(--sun-gold); text-decoration: underline;">Groq Console ↗</a>`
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

    const toggleVisBtn = modal.querySelector("#ai-cfg-toggle-vis");
    toggleVisBtn.addEventListener("click", () => {
      keyInput.type = keyInput.type === "password" ? "text" : "password";
      toggleVisBtn.textContent = keyInput.type === "password" ? "Show" : "Hide";
    });

    const fontBtn = modal.querySelector("#btn-font");
    if (fontBtn) {
      fontBtn.addEventListener("click", () => {
        if (window.EDUAI_PREFS) fontBtn.textContent = window.EDUAI_PREFS.cycleFont();
      });
    }
    const soundBtn = modal.querySelector("#btn-sound");
    if (soundBtn) {
      soundBtn.addEventListener("click", () => {
        if (window.EDUAI_PREFS) {
          window.EDUAI_PREFS.toggleSound();
          soundBtn.textContent = window.EDUAI_PREFS.getSoundLabel();
        }
      });
    }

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
      statusEl.innerHTML = `<div class="reattempt-success">✓ Saved! Groq AI is now active across EDUAI tools.</div>`;
      setTimeout(closeSettingsModal, 600);
    });

    modal.querySelector("#ai-cfg-clear").addEventListener("click", () => {
      clearConfig();
      keyInput.value = "";
      statusEl.innerHTML = `<div class="examiner-tip-box">Reset to default configuration.</div>`;
    });

    modal.querySelector("#ai-cfg-test").addEventListener("click", async () => {
      const prev = getConfig();
      saveConfig({
        provider: pSelect.value,
        apiKey: keyInput.value,
        model: modelInput.value,
        endpoint: endpointInput.value
      });
      statusEl.innerHTML = `<div class="loading-spinner">Testing Groq connection...</div>`;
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
    modal.querySelector("#ai-cfg-provider").value = PROVIDERS[cfg.provider] ? cfg.provider : "groq";
    modal.querySelector("#ai-cfg-key").value = cfg.apiKey === "__PROXY__" ? "" : (cfg.apiKey || "");
    modal.querySelector("#ai-cfg-model").value = cfg.model || PROVIDERS.groq.defaultModel;
    modal.querySelector("#ai-cfg-endpoint").value = cfg.endpoint || "";
    modal.querySelector("#ai-cfg-test-status").innerHTML = "";

    const p = PROVIDERS[cfg.provider] || PROVIDERS.groq;
    const helpEl = modal.querySelector("#ai-cfg-help");
    helpEl.innerHTML = p.helpUrl
      ? `${escapeHtml(p.helpText)} <a href="${p.helpUrl}" target="_blank" rel="noopener noreferrer" style="color: var(--sun-gold); text-decoration: underline;">Groq Console ↗</a>`
      : escapeHtml(p.helpText);
    modal.querySelector("#ai-cfg-endpoint-group").style.display = p.id === "custom" ? "flex" : "none";
    modal.querySelector("#ai-model-suggestions").innerHTML = p.models.map(m => `<option value="${m}">`).join("");
    if (window.EDUAI_PREFS) {
      const fb = modal.querySelector("#btn-font");
      const sb = modal.querySelector("#btn-sound");
      if (fb) fb.textContent = window.EDUAI_PREFS.getFontLabel();
      if (sb) sb.textContent = window.EDUAI_PREFS.getSoundLabel();
    }
    updateStatusUI();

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
