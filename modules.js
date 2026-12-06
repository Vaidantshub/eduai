/**
 * EDUAI — Comprehensive Engine for all 6 Pure AI Tools (modules.js)
 * Implements full functional tools across Text, Tutor, Doubt, Voice, Vision, and Document AI.
 */

(function (window) {
  "use strict";

  function safeGet(key, fallback) {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        const item = window.localStorage.getItem(key);
        return item ? JSON.parse(item) : fallback;
      }
    } catch (e) {}
    return fallback;
  }

  function safeSet(key, val) {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem(key, JSON.stringify(val));
      }
    } catch (e) {}
  }

  // Application state store
  const state = {
    currentModuleId: 1,
    history: safeGet("eduai_history", []),
    bookmarks: safeGet("eduai_bookmarks", []),
    quizStats: safeGet("eduai_quiz_stats", { completed: 3, avgScore: 82, strong: ["Balancing Equations", "Spherical Mirrors"], weak: ["Refraction Snell Law", "Double Circulation"] }),
    flashcardProgress: safeGet("eduai_flashcard_progress", { mastered: 5, learning: 8, revision: 3 }),
    missedQuestions: safeGet("eduai_missed_questions", []),
    customQuestionBank: safeGet("eduai_qbank_custom", []),
    planProgress: safeGet("eduai_plan_checks", {}),
    learningPathStage: safeGet("eduai_path_stage", { optics: 3, chemistry: 2 }),
    activeQuiz: null
  };

  let activeFX = [];
  function ownFX(ctrl) {
    if (ctrl) activeFX.push(ctrl);
    return ctrl;
  }
  function cleanupActiveFX() {
    while (activeFX.length) {
      const fx = activeFX.pop();
      try {
        if (typeof fx === "function") fx();
        else if (fx && typeof fx.destroy === "function") fx.destroy();
      } catch (_) {}
    }
  }

  function logActivity(moduleName, action, detail) {
    const item = {
      id: "act-" + Date.now(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toLocaleDateString(),
      module: moduleName,
      action: action,
      detail: detail
    };
    state.history.unshift(item);
    if (state.history.length > 50) state.history.pop();
    try { localStorage.setItem("eduai_history", JSON.stringify(state.history)); } catch (e) {}
  }

  // Helper for rendering standard tool header banner
  function renderToolHeader(module) {
    const aiReady = window.EDUAI_AI && window.EDUAI_AI.isConfigured();
    return `
      <div class="tool-banner">
        <div class="tool-badge-row">
          <span class="tool-section-badge">Section ${module.section} • ${module.badge}</span>
          <span class="tool-id-badge">Tool #${module.id}</span>
          ${aiReady
            ? `<span class="tag-verified">Live AI Active</span>`
            : `<span class="tag-meta" style="cursor:pointer;" onclick="window.EDUAI_AI && window.EDUAI_AI.openSettingsModal()">Offline Demo (Click to Add API Key)</span>`}
        </div>
        <h2 class="tool-title">${module.icon} ${module.name}</h2>
        <p class="tool-purpose"><strong>Purpose:</strong> ${module.desc}</p>
      </div>
    `;
  }

  // ═════════════════════════════════════════════════════════════════════════
  // MODULE IMPLEMENTATIONS (1 - 31)
  // ═════════════════════════════════════════════════════════════════════════

  const modules = {
    // ── Tool 1: Central AI Assistant ───────────────────────────────────────
    1: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[0])}
          <div class="tool-form-card">
            <label>Enter any educational goal, doubt, or request (type <code>@</code> or <code>/</code>, or crank Effort to <code>Max</code>):</label>
            <div id="central-prompt-bar-mount" style="margin-top: 0.6rem;">
              <input type="text" id="central-query" class="form-input" placeholder="e.g. Find Class 10 Science PYQs, or Create a lesson plan for Chemistry..." />
            </div>
            <div style="margin-top: 0.7rem; display: flex; gap: 0.5rem;">
              <button id="btn-central-route" class="btn-primary btn-small">Dispatch Intent</button>
            </div>

            <div style="margin-top: 1rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
              <div style="margin-top: 1rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
              <button class="btn-outline btn-small central-chip" data-q="Explain why car headlights use concave mirrors">"Explain car headlights"</button>
              <button class="btn-outline btn-small central-chip" data-q="Solve step-by-step: 20 cm object in front of 15 cm concave mirror">"Solve optical numerical"</button>
              <button class="btn-outline btn-small central-chip" data-q="Listen and answer my science question aloud">"Ask by Voice AI"</button>
              <button class="btn-outline btn-small central-chip" data-q="Scan and solve a question from an uploaded image photo">"Solve question photo"</button>
              <button class="btn-outline btn-small central-chip" data-q="Find citations inside my uploaded chapter PDF notes">"Query PDF notes"</button>
            </div>
          </div>

          <div id="central-dispatch-results" class="tool-results-area" style="margin-top: 1.5rem;"></div>
        `;

        const centralPbMount = container.querySelector("#central-prompt-bar-mount");
        let centralPb = null;
        if (window.EDUAI_FX && window.EDUAI_FX.mountPromptBar && centralPbMount) {
          centralPb = ownFX(window.EDUAI_FX.mountPromptBar(centralPbMount, {
            inputId: "central-query",
            width: 760,
            placeholder: "e.g. Find Class 10 Science PYQs, or Create a lesson plan for Chemistry...",
            onSend: (text) => routeQuery(text)
          }));
        }
        const qInput = container.querySelector("#central-query");
        const routeBtn = container.querySelector("#btn-central-route");
        const res = container.querySelector("#central-dispatch-results");
        if (window.EDUAI_PENDING_AI_PROMPT) {
          const pendingQ = window.EDUAI_PENDING_AI_PROMPT;
          window.EDUAI_PENDING_AI_PROMPT = null;
          setTimeout(() => { if (centralPb) centralPb.submitWithText(pendingQ); else routeQuery(pendingQ); }, 40);
        }

        function fallbackRoute(qLower) {
          let targetId = 2;
          let rationale = "Directing you to Tool #2 (AI Personal Tutor).";
          if (qLower.includes("voice") || qLower.includes("speak") || qLower.includes("listen") || qLower.includes("audio")) {
            targetId = 4; rationale = "Voice interaction → Tool #4 (Voice AI Tutor).";
          } else if (qLower.includes("image") || qLower.includes("photo") || qLower.includes("diagram") || qLower.includes("scan")) {
            targetId = 5; rationale = "Visual question solving → Tool #5 (Image Question Solver).";
          } else if (qLower.includes("pdf") || qLower.includes("document") || qLower.includes("notes") || qLower.includes("citation")) {
            targetId = 6; rationale = "Document-grounded Q&A → Tool #6 (PDF Intelligence).";
          } else if (qLower.includes("solve") || qLower.includes("numerical") || qLower.includes("mirror") || qLower.includes("equation")) {
            targetId = 3; rationale = "Step-by-step solving → Tool #3 (Doubt Solver).";
          }
          return { targetId, rationale, directAnswer: "" };
        }

        function renderDispatch({ targetId, rationale, directAnswer, isLive, provider, model }) {
          const targetModule = MODULE_DIRECTORY.find(m => m.id === targetId) || MODULE_DIRECTORY[1];
          res.innerHTML = `
            <div class="dispatch-card">
              <div class="dispatch-head">
                <span class="tag-meta">Central AI Dispatcher</span>
                ${window.EDUAI_AI.modeBadgeHtml(isLive, provider, model)}
              </div>
              <p style="margin: 0.8rem 0; font-size: 1.05rem;"><strong>Recommended Tool:</strong> ${targetModule.icon} ${targetModule.name} (#${targetModule.id})</p>
              <p style="color: #cbd5e1; line-height: 1.5;">${window.EDUAI_AI.escapeHtml(rationale)}</p>
              ${directAnswer ? `<div class="ai-rich-body" style="margin-top:0.9rem; padding:0.9rem; background:rgba(0,0,0,0.22); border-radius:10px;">${window.EDUAI_AI.markdownToHtml(directAnswer)}</div>` : ''}
              <button id="btn-launch-dispatched" class="btn-primary" style="margin-top: 1rem;">
                Open ${targetModule.name} Now →
              </button>
            </div>
          `;
          res.querySelector("#btn-launch-dispatched").addEventListener("click", () => {
            if (window.EDUAI && window.EDUAI.selectModule) window.EDUAI.selectModule(targetModule.id);
          });
        }

        function routeQuery(text) {
          const rawQ = (text || qInput.value).trim();
          if (!rawQ) return;
          logActivity("Central AI", "Intent Dispatch", rawQ);

          window.EDUAI_AI.runTool({
            outputEl: res,
            loadingText: "Analyzing prompt with Groq AI and selecting best AI workspace...",
            expectJson: true,
            buildPrompt: () => ({
              system: `You are EDUAI Central Dispatcher. Available modules: ${MODULE_DIRECTORY.map(m => `${m.id}:${m.name}`).join(", ")}. Return ONLY valid JSON: {"targetId": number, "rationale": "1 sentence why this tool fits", "directAnswer": "helpful 2-4 sentence direct answer or guidance"}.`,
              prompt: rawQ
            }),
            onSuccess: (aiRes) => {
              const d = aiRes.data || {};
              const fb = fallbackRoute(rawQ.toLowerCase());
              renderDispatch({
                targetId: typeof d.targetId === "number" ? d.targetId : fb.targetId,
                rationale: d.rationale || fb.rationale,
                directAnswer: d.directAnswer || "",
                isLive: true,
                provider: aiRes.provider,
                model: aiRes.model
              });
            },
            onFallback: () => {
              const fb = fallbackRoute(rawQ.toLowerCase());
              renderDispatch({ ...fb, isLive: false });
            }
          });
        }

        routeBtn.addEventListener("click", () => routeQuery());
        container.querySelectorAll(".central-chip").forEach(chip => {
          chip.addEventListener("click", () => {
            const val = chip.getAttribute("data-q");
            if (centralPb) centralPb.setDraft(val);
            else qInput.value = val;
            routeQuery(val);
          });
        });
      }
    },

    // ── Tool 2: AI Personal Tutor ──────────────────────────────────────────
    2: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[1])}
          <div class="tool-form-card">
            <div class="form-grid-3">
              <div class="form-group">
                <label>Class:</label>
                <select id="tutor-class" class="form-input">
                  <option value="10" selected>Class 10</option>
                  <option value="9">Class 9</option>
                </select>
              </div>
              <div class="form-group">
                <label>Subject:</label>
                <select id="tutor-subject" class="form-input">
                  <option value="Science" selected>Science (Physics/Chemistry/Bio)</option>
                  <option value="Mathematics">Mathematics</option>
                </select>
              </div>
              <div class="form-group">
                <label>Explanation Language:</label>
                <select id="tutor-lang" class="form-input">
                  <option value="Hinglish" selected>Hinglish (Natural Student Blend)</option>
                  <option value="English">English (Standard Academic)</option>
                  <option value="Hindi">Hindi (सरल हिंदी)</option>
                </select>
              </div>
            </div>

            <div class="form-group" style="margin-top: 1rem;">
              <label>Select Pedagogical Learning Mode:</label>
              <div class="mode-pill-selector">
                <button class="mode-pill active"data-mode="concept">Concept Mode</button>
                <button class="mode-pill"data-mode="beginner">Beginner Mode</button>
                <button class="mode-pill"data-mode="exam">Exam Mode</button>
                <button class="mode-pill"data-mode="practice">Practice Mode</button>
                <button class="mode-pill"data-mode="hint">Hint Mode</button>
              </div>
            </div>

            <div class="form-group" style="margin-top: 1rem;">
              <label>Enter Your Question or Doubt (<code>@</code> sources, <code>/</code> modes, Effort):</label>
              <div id="tutor-prompt-bar-mount">
                <textarea id="tutor-prompt" class="form-input" rows="3" placeholder="e.g. Why is a concave mirror used in car headlights? or How do I balance Fe + H2O?"></textarea>
              </div>
              <div style="display: flex; gap: 0.5rem; margin-top: 0.8rem; align-items: center; flex-wrap: wrap;">
                <button id="tutor-btn-ask" class="btn-primary">Ask Personal Tutor</button>
                <button id="tutor-demo-1" class="btn-outline btn-small">Demo: Headlights Mirror</button>
                <button id="tutor-demo-2" class="btn-outline btn-small">Demo: Respiration Exothermic</button>
                <button id="tutor-demo-3" class="btn-outline btn-small">Demo: Double Circulation</button>
              </div>
            </div>
          </div>

          <div id="tutor-chat-stream" class="tool-results-area"></div>
        `;

        let selectedMode = "concept";
        const modePills = container.querySelectorAll(".mode-pill");
        modePills.forEach(pill => {
          pill.addEventListener("click", () => {
            modePills.forEach(p => p.classList.remove("active"));
            pill.classList.add("active");
            selectedMode = pill.getAttribute("data-mode");
          });
        });

        let tutorPb = null;
        const tutorPbMount = container.querySelector("#tutor-prompt-bar-mount");
        if (window.EDUAI_FX && window.EDUAI_FX.mountPromptBar && tutorPbMount) {
          tutorPb = ownFX(window.EDUAI_FX.mountPromptBar(tutorPbMount, {
            inputId: "tutor-prompt",
            width: 780,
            placeholder: "Ask Personal Tutor — type @ for CBSE notes or / for solve style...",
            onSend: (txt) => respondToDoubt(txt)
          }));
        }

        const askBtn = container.querySelector("#tutor-btn-ask");
        const chatStream = container.querySelector("#tutor-chat-stream");
        let lastContext = "";

        function attachFollowup() {
          const fBtn = container.querySelector("#btn-tutor-followup");
          if (fBtn) {
            fBtn.addEventListener("click", () => {
              const fInput = container.querySelector("#tutor-followup-input").value.trim();
              if (fInput) respondToDoubt(fInput, true);
            });
          }
        }

        function renderTutorFallback(prompt, lang) {
          let explanation = "";
          if (prompt.toLowerCase().includes("headlight") || prompt.toLowerCase().includes("concave")) {
            if (selectedMode === "beginner") {
              explanation = `
                <div class="tutor-response-box">
                  <div class="tutor-response-header">
                    <span class="tag-meta">Beginner Mode • Concave Mirror & Headlights</span>
                    <span class="tag-meta">${lang}</span>
                  </div>
                  <h4>1. What Does This Mean?</h4>
                  <p>Imagine holding a flashlight: you don't want light spreading randomly in the sky; you want a strong, straight beam pointing far down the road so you can drive safely at night.</p>
                  <h4>2. Why Does It Work?</h4>
                  <p>A concave mirror is shaped like the inside of an ice-cream scoop. It has a special sweet spot called the <strong>Focus (F)</strong>. If you place a bright bulb right at that focus, all the light rays bounce off the shiny curved surface and shoot straight forward as a parallel, concentrated beam.</p>
                </div>`;
            } else if (selectedMode === "exam") {
              explanation = `
                <div class="tutor-response-box">
                  <div class="tutor-response-header"><span class="tag-meta">Exam Mode • CBSE Model Answer (2 Marks)</span></div>
                  <h4>Q: Why are concave mirrors used in car headlights?</h4>
                  <div class="exam-answer-box">
                    <p>Concave mirrors are used as reflectors in automobile headlights because when a light source (bulb) is placed at the <strong>principal focus (F)</strong> of a concave mirror, the reflected rays emerge as a <strong>powerful parallel beam of light</strong> that travels a long distance along the road without dispersing.</p>
                  </div>
                </div>`;
            } else if (selectedMode === "hint") {
              explanation = `
                <div class="tutor-response-box">
                  <div class="tutor-response-header"><span class="tag-meta">Hint Mode • Step-by-Step Clues</span></div>
                  <div class="hint-step"><strong>Hint 1:</strong> Think about the shape of a concave mirror. Does it converge rays or diverge rays?</div>
                  <div class="hint-step" style="margin-top: 0.5rem;"><strong>Hint 2:</strong> What happens to light rays coming from the principal focus when they hit a concave mirror?</div>
                </div>`;
            } else {
              explanation = `
                <div class="tutor-response-box">
                  <div class="tutor-response-header"><span class="tag-meta">Concept Mode • Full Pedagogical Breakdown</span></div>
                  <h4>1. Concept Definition & Optical Geometry</h4>
                  <p>When the filament of a headlight bulb is positioned precisely at the <strong>Principal Focus (F)</strong>, incident rays reflect parallel to the principal axis (<code>1/f = 1/v + 1/u</code>, when <code>u = -f</code>, <code>v → ∞</code>).</p>
                  <h4>2. Common Mistake to Avoid</h4>
                  <p>Convex mirrors diverge light (used for rear-view mirrors), whereas concave mirrors converge or beam light from focus.</p>
                </div>`;
            }
          } else {
            explanation = `
              <div class="tutor-response-box">
                <div class="tutor-response-header">
                  <span class="tag-meta">Tutor Response • ${selectedMode.toUpperCase()} MODE</span>
                  <span class="tag-meta">${window.EDUAI_AI.escapeHtml(lang)}</span>
                </div>
                <h4>Doubt Analysis: "${window.EDUAI_AI.escapeHtml(prompt)}"</h4>
                <p>Connect an API key to receive a custom step-by-step breakdown for this exact question in ${window.EDUAI_AI.escapeHtml(lang)}.</p>
              </div>`;
          }

          chatStream.innerHTML = explanation + `
            <div class="followup-card" style="margin-top: 1.5rem;">
              <label><strong>Ask a Follow-Up Question:</strong></label>
              <div style="display: flex; gap: 0.5rem; margin-top: 0.4rem;">
                <input type="text" class="form-input" id="tutor-followup-input" placeholder="e.g. Can you give me a practice numerical on this?" />
                <button class="btn-primary btn-small" id="btn-tutor-followup">Send Follow-Up</button>
              </div>
            </div>`;
          attachFollowup();
        }

        function respondToDoubt(doubtText, isFollowup = false) {
          const prompt = doubtText || container.querySelector("#tutor-prompt").value.trim();
          if (!prompt) return;

          const cls = container.querySelector("#tutor-class").value;
          const subj = container.querySelector("#tutor-subject").value;
          const lang = container.querySelector("#tutor-lang").value;

          logActivity("AI Personal Tutor", isFollowup ? "Follow-Up" : "Ask Doubt", prompt);

          const modeRules = {
            concept: "Explain with: 1. Intuition & Definition, 2. Mechanism / Formula, 3. Real-life Example, 4. Common Exam Mistake to Avoid.",
            beginner: "Explain like teaching a curious beginner using an everyday analogy, zero jargon, short steps.",
            exam: "Write a crisp CBSE Board Exam Model Answer with clear mark-distribution points (+1 mark each) and underline/bold key terms.",
            practice: "Explain the concept briefly, then give 2 practice questions (1 MCQ + 1 short answer) with hidden/clear final answers to test understanding.",
            hint: "Socratic Hint Mode: Do NOT reveal the full answer directly. Give 3 progressive hints guiding the student to figure it out themselves."
          };

          window.EDUAI_AI.runTool({
            outputEl: chatStream,
            loadingText: `Personal Tutor is crafting your ${selectedMode} explanation in ${lang}...`,
            buildPrompt: () => ({
              system: `You are EDUAI Personal Tutor for CBSE Class ${cls} ${subj}. Language: ${lang}. ${modeRules[selectedMode] || modeRules.concept}`,
              prompt: isFollowup && lastContext
                ? `Previous topic context:\n${lastContext}\n\nStudent's follow-up question: ${prompt}`
                : `Student's question: ${prompt}`
            }),
            onSuccess: (res) => {
              lastContext = `Q: ${prompt}\nA: ${res.text.slice(0, 1200)}`;
              chatStream.innerHTML = `
                <div class="tutor-response-box">
                  <div class="tutor-response-header">
                    ${window.EDUAI_AI.modeBadgeHtml(true, res.provider, res.model)}
                    <span class="tag-meta">${selectedMode.toUpperCase()} • ${window.EDUAI_AI.escapeHtml(lang)}</span>
                  </div>
                  <div class="ai-rich-body" style="margin-top: 0.8rem;">
                    ${window.EDUAI_AI.markdownToHtml(res.text)}
                  </div>
                </div>
                <div class="followup-card" style="margin-top: 1.5rem;">
                  <label><strong>Ask a Follow-Up Question:</strong></label>
                  <div style="display: flex; gap: 0.5rem; margin-top: 0.4rem;">
                    <input type="text" class="form-input" id="tutor-followup-input" placeholder="e.g. Give me a practice numerical on this..." />
                    <button class="btn-primary btn-small" id="btn-tutor-followup">Send Follow-Up</button>
                  </div>
                </div>
              `;
              attachFollowup();
            },
            onFallback: () => renderTutorFallback(prompt, lang)
          });
        }

        askBtn.addEventListener("click", () => respondToDoubt());
        const setTutorPrompt = (q) => { if (tutorPb) tutorPb.setDraft(q); else container.querySelector("#tutor-prompt").value = q; };
        container.querySelector("#tutor-demo-1").addEventListener("click", () => {
          setTutorPrompt("Why are concave mirrors used in car headlights?");
          respondToDoubt("Why are concave mirrors used in car headlights?");
        });
        container.querySelector("#tutor-demo-2").addEventListener("click", () => {
          setTutorPrompt("Why is respiration considered an exothermic reaction?");
          respondToDoubt("Why is respiration considered an exothermic reaction?");
        });
        container.querySelector("#tutor-demo-3").addEventListener("click", () => {
          setTutorPrompt("Why is double circulation necessary in human beings?");
          respondToDoubt("Why is double circulation necessary in human beings?");
        });
      }
    },

    // ── Tool 3: Doubt Solver ───────────────────────────────────────────────
    3: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[2])}
          <div class="tool-form-card doubt-workspace-card">
            <div class="doubt-orb-panel">
              <div class="doubt-orb-stage" id="doubt-voice-orb" title="Click or start Voice Orb to speak your doubt"></div>
              <div class="doubt-orb-meta">
                <span class="tag-verified"id="doubt-orb-status">Voice Orb Ready</span>
                <p style="font-size: 0.8rem; color: #cbd5e1; margin: 0.35rem 0 0.65rem;">
                  Speak a Science/Math numerical or upload an image — the WebGL orb reacts live to your voice.
                </p>
                <button type="button"id="doubt-orb-toggle"class="btn-outline btn-small">Activate Voice Orb</button>
              </div>
            </div>

            <div class="form-group" style="margin-top: 1rem;">
              <label>Ask Doubt, Upload Question Photo (<code>@</code>), Use Commands (<code>/</code>), or Set Effort:</label>
              <div id="doubt-prompt-bar-mount">
                <textarea id="doubt-input" class="form-input" rows="3" placeholder="e.g. An object is placed 20 cm in front of a concave mirror of focal length 15 cm. Find position of image."></textarea>
              </div>
              <input type="file" id="doubt-file-input" accept="image/*" class="hidden" />
              <div style="margin-top: 0.65rem; display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
                <button id="doubt-btn-solve" class="btn-primary">Resolve Doubt Step-by-Step</button>
                <button id="doubt-sample-1" class="btn-outline btn-small">Sample: Concave Mirror Numerical</button>
                <button id="doubt-sample-2" class="btn-outline btn-small">Sample: Ferrous Sulphate Heating</button>
              </div>
            </div>
          </div>

          <div id="doubt-results" class="tool-results-area"></div>
        `;

        const sBtn = container.querySelector("#doubt-btn-solve");
        const orbMount = container.querySelector("#doubt-voice-orb");
        const orbToggle = container.querySelector("#doubt-orb-toggle");
        const orbStatus = container.querySelector("#doubt-orb-status");
        const pbMount = container.querySelector("#doubt-prompt-bar-mount");
        const fileInput = container.querySelector("#doubt-file-input");
        const res = container.querySelector("#doubt-results");

        let orbCtrl = null;
        let orbActive = false;
        let speechRec = null;
        let activeAbort = null;
        let attachedImage = null;

        if (window.EDUAI_FX && window.EDUAI_FX.mountVoiceOrb && orbMount) {
          orbCtrl = ownFX(window.EDUAI_FX.mountVoiceOrb(orbMount, {
            onVoiceDetected(detected) {
              if (!orbActive) return;
              orbStatus.textContent = detected ? "Voice Detected — Listening" : "Listening — Speak now";
              orbStatus.style.color = detected ? "#fde68a" : "var(--mat-grid)";
            }
          }));
        }

        function stopOrbAndSpeech() {
          orbActive = false;
          if (orbCtrl) orbCtrl.stopVoice();
          if (speechRec) {
            try { speechRec.stop(); } catch (e) {}
            speechRec = null;
          }
          orbToggle.textContent = "Activate Voice Orb";
          orbStatus.textContent = "Voice Orb Ready";
          orbStatus.style.color = "";
          if (pbCtrl) pbCtrl.setListening(false);
        }

        async function startOrbAndSpeech(onTranscript) {
          orbActive = true;
          orbToggle.textContent = "Stop Voice Orb";
          orbStatus.textContent = "Starting Microphone...";
          if (orbCtrl) await orbCtrl.startVoice();
          if ("SpeechRecognition" in window || "webkitSpeechRecognition" in window) {
            const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
            speechRec = new SR();
            speechRec.continuous = false;
            speechRec.interimResults = true;
            speechRec.lang = "en-IN";
            speechRec.onresult = (e) => {
              const txt = Array.from(e.results).map((r) => r[0].transcript).join("");
              if (txt && onTranscript) onTranscript(txt);
              else if (txt && pbCtrl) pbCtrl.setDraft(txt);
              if (orbCtrl) orbCtrl.pulse(0.75);
            };
            speechRec.onend = () => {
              if (orbActive) stopOrbAndSpeech();
            };
            speechRec.onerror = () => {};
            try { speechRec.start(); } catch (e) {}
          }
        }

        orbToggle.addEventListener("click", () => {
          if (orbActive) stopOrbAndSpeech();
          else startOrbAndSpeech();
        });

        let pbCtrl = null;
        if (window.EDUAI_FX && window.EDUAI_FX.mountPromptBar && pbMount) {
          pbCtrl = ownFX(window.EDUAI_FX.mountPromptBar(pbMount, {
            inputId: "doubt-input",
            placeholder: "Ask a doubt, type @ for NCERT/images or / for solve style...",
            defaultEffort: "High",
            onAttach: () => new Promise((resolve) => {
              fileInput.onchange = () => {
                const file = fileInput.files && fileInput.files[0];
                if (!file) return resolve(null);
                const reader = new FileReader();
                reader.onload = () => {
                  const dataUrl = String(reader.result || "");
                  const base64 = dataUrl.split(",")[1] || "";
                  attachedImage = { name: file.name, mime: file.type || "image/jpeg", base64 };
                  resolve(file.name);
                };
                reader.readAsDataURL(file);
              };
              fileInput.click();
            }),
            onDictate: (start, onTranscript) => {
              if (start) return startOrbAndSpeech(onTranscript);
              stopOrbAndSpeech();
              return Promise.resolve();
            },
            onSend: (text, meta) => solveDoubt(text, meta),
            onStop: () => {
              if (activeAbort) activeAbort.abort();
              if (pbCtrl) pbCtrl.setBusy(false);
            }
          }));
        }

        const dInput = container.querySelector("#doubt-input");

        function solveDoubt(text, meta) {
          const q = (text || (dInput ? dInput.value.trim() : "")).trim();
          if (!q && !attachedImage) return;

          if (orbCtrl) orbCtrl.pulse(0.9);
          logActivity("Doubt Solver", "Solve", q || "Image Doubt");

          function renderFallbackDoubt() {
            if (pbCtrl) pbCtrl.setBusy(false);
            res.innerHTML = `
              <div class="solution-card">
                <div class="sol-header">
                  <h3>Step-by-Step Academic Solution</h3>
                  <span class="tag-meta">Structured CBSE Methodology</span>
                </div>
                <div class="sol-steps-list" style="margin: 1.5rem 0;">
                  <div class="sol-step">
                    <h4>1. Question Interpretation</h4>
                    <p>Optical numerical problem involving reflection by a spherical concave mirror. Calculate image distance <code>v</code> and deduce image nature.</p>
                  </div>
                  <div class="sol-step" style="margin-top: 1rem;">
                    <h4>2. Governing Law &amp; Formula</h4>
                    <p>Mirror Formula: <code>1/f = 1/v + 1/u</code> • Magnification: <code>m = -v/u</code>.</p>
                  </div>
                  <div class="sol-step" style="margin-top: 1rem;">
                    <h4>3. Step-by-Step Calculation</h4>
                    <ol style="margin-left: 1.2rem; line-height: 1.6;">
                      <li>Cartesian signs: <code>f = -15 cm</code>, <code>u = -20 cm</code>.</li>
                      <li><code>1/v = 1/(-15) - 1/(-20) = -1/15 + 1/20 = -1/60</code>.</li>
                      <li>Therefore <code>v = -60 cm</code>.</li>
                    </ol>
                  </div>
                  <div class="sol-step final-answer-box" style="margin-top: 1.2rem;">
                    <h4>Final Answer:</h4>
                    <p>Image formed <strong>60 cm in front of the mirror</strong> (Real and Inverted).</p>
                  </div>
                </div>
              </div>
            `;
          }

          const effort = (meta && meta.effort) || "High";
          const effortMap = { Low: 1024, Medium: 1536, High: 2048, Extra: 2560, Max: 3200 };
          const maxTokens = effortMap[effort] || 2048;
          const modelOverride = meta && meta.model ? meta.model.key : undefined;
          activeAbort = typeof AbortController === "function" ? new AbortController() : null;
          if (pbCtrl) pbCtrl.setBusy(true);

          const imgPayload = attachedImage ? { imageBase64: attachedImage.base64, imageMimeType: attachedImage.mime } : {};
          attachedImage = null;

          window.EDUAI_AI.runTool({
            outputEl: res,
            loadingText: effort === "Max" ? "Deep-reasoning CBSE solution (Max Effort)..." : "Resolving doubt step-by-step...",
            modelOverride,
            maxTokens,
            signal: activeAbort ? activeAbort.signal : undefined,
            buildPrompt: () => ({
              system: `You are a CBSE Class 10 Doubt Solver (Reasoning Effort: ${effort}). Format every solution cleanly with headings: 1. Question Interpretation, 2. Governing Law & Formula, 3. Step-by-Step Calculation/Reasoning, 4. Final Answer (with units), 5. Common Pitfalls to Avoid.`,
              prompt: q || "Solve the question shown in the attached image step-by-step.",
              ...imgPayload
            }),
            onSuccess: (aiRes) => {
              if (pbCtrl) pbCtrl.setBusy(false);
              res.innerHTML = `
                <div class="solution-card">
                  <div class="sol-header">
                    <h3>Step-by-Step Academic Solution</h3>
                    ${window.EDUAI_AI.modeBadgeHtml(true, aiRes.provider, aiRes.model, aiRes.elapsedSec)}
                  </div>
                  <div class="ai-rich-body" style="margin-top: 1.2rem;">${window.EDUAI_AI.markdownToHtml(aiRes.text)}</div>
                </div>
              `;
            },
            onFallback: renderFallbackDoubt
          });
        }

        sBtn.addEventListener("click", () => solveDoubt());
        container.querySelector("#doubt-sample-1").addEventListener("click", () => {
          const txt = "An object is placed 20 cm in front of a concave mirror of focal length 15 cm. Find position of image.";
          if (pbCtrl) pbCtrl.setDraft(txt);
          else if (dInput) dInput.value = txt;
          solveDoubt(txt);
        });
        container.querySelector("#doubt-sample-2").addEventListener("click", () => {
          const txt = "What happens when ferrous sulphate crystals are heated in a dry test tube?";
          if (pbCtrl) pbCtrl.setDraft(txt);
          else if (dInput) dInput.value = txt;
          solveDoubt(txt);
        });
      }
    },

    // ── Tool 4: Voice AI Tutor ─────────────────────────────────────────────
    4: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[3])}
          <div class="tool-form-card" style="text-align: center;">
            <div class="voice-status-indicator" id="voice-status">
              <div class="voice-ball-shell">
                <div id="voice-agent-ball" class="voice-ball-stage" title="Click or hover over the CrystalizedBall Voice Agent"></div>
                <select id="voice-ball-preset" class="form-input" style="max-width:170px; font-size:0.78rem; padding:0.3rem 0.6rem;">
                  <option value="aurora"selected>Aurora Core</option>
                  <option value="plasma">Plasma Core</option>
                  <option value="abyss">Abyss Core</option>
                  <option value="ember">Ember Core</option>
                  <option value="frost">Frost Core</option>
                  <option value="solar">Solar Core</option>
                </select>
              </div>
              <p id="voice-status-text" style="margin-top:0.65rem;">Voice Agent Ready. Speak or type your question below.</p>
            </div>

            <div style="margin: 1rem auto 0; max-width: 600px; display:flex; gap:0.5rem; justify-content:center; align-items:center; flex-wrap:wrap;">
              <label for="voice-lang-select" style="font-size:0.84rem; color:#cbd5e1;">Speech Language:</label>
              <select id="voice-lang-select" class="form-input" style="max-width:220px;">
                <option value="en-IN" selected>English / Hinglish (India)</option>
                <option value="hi-IN">Hindi (हिन्दी भारत)</option>
              </select>
            </div>

            <div style="margin: 1.2rem 0; display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap;">
              <button id="btn-start-speech"class="btn-primary">Start Speaking</button>
              <button id="btn-stop-speech"class="btn-outline">Stop &amp; Solve</button>
              <button id="btn-voice-demo"class="btn-outline">Simulate Voice Query</button>
            </div>

            <div class="form-group" style="text-align: left; max-width: 620px; margin: auto;">
              <label>Transcribed / Typed Question (Press Enter to Solve &amp; Speak):</label>
              <div id="voice-prompt-bar-mount">
                <input type="text" id="voice-transcript" class="form-input" placeholder="Speak into mic or type any question here..." />
              </div>
              <div style="margin-top: 0.65rem; display: flex; justify-content: flex-end;">
                <button id="btn-voice-solve" class="btn-primary btn-small">Solve &amp; Speak</button>
              </div>
            </div>
          </div>

          <div id="voice-output" class="tool-results-area"></div>
        `;

        const startBtn = container.querySelector("#btn-start-speech");
        const stopBtn = container.querySelector("#btn-stop-speech");
        const solveBtn = container.querySelector("#btn-voice-solve");
        const demoBtn = container.querySelector("#btn-voice-demo");
        const langSelect = container.querySelector("#voice-lang-select");
        const statusText = container.querySelector("#voice-status-text");
        let voicePb = null;
        const voicePbMount = container.querySelector("#voice-prompt-bar-mount");
        if (window.EDUAI_FX && window.EDUAI_FX.mountPromptBar && voicePbMount) {
          voicePb = ownFX(window.EDUAI_FX.mountPromptBar(voicePbMount, {
            inputId: "voice-transcript",
            width: 620,
            placeholder: "Speak into mic or type any CBSE question to solve & hear...",
            onSend: (txt) => processVoiceQuery(txt)
          }));
        }
        const transcript = container.querySelector("#voice-transcript");
        const out = container.querySelector("#voice-output");

        let voiceBall = null;
        const ballStage = container.querySelector("#voice-agent-ball");
        const ballPresetSel = container.querySelector("#voice-ball-preset");
        if (window.EDUAI_FX && window.EDUAI_FX.mountCrystalizedBall && ballStage) {
          voiceBall = ownFX(window.EDUAI_FX.mountCrystalizedBall(ballStage, { preset: "aurora", size: 0.74, interactive: true }));
          ownFX(() => { try { if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel(); } catch (_) {} });
          if (ballPresetSel) {
            ballPresetSel.addEventListener("change", () => {
              if (voiceBall) voiceBall.setPreset(ballPresetSel.value);
            });
          }
        }

        let recognition = null;
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
          const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
          recognition = new SpeechRec();
          recognition.continuous = false;
          recognition.interimResults = true;
          recognition.lang = langSelect.value;

          langSelect.addEventListener("change", () => {
            if (recognition) recognition.lang = langSelect.value;
          });

          recognition.onstart = () => {
            statusText.textContent = "Listening... Speak your question clearly into your microphone.";
            statusText.style.color = "var(--sun-gold)";
            if (voiceBall) { voiceBall.setSurge(0.75); voiceBall.kick(0.7); }
          };
          recognition.onresult = (e) => {
            const text = Array.from(e.results).map(r => r[0].transcript).join("");
            transcript.value = text;
            if (voiceBall) voiceBall.setSurge(0.9);
          };
          recognition.onend = () => {
            statusText.style.color = "";
            if (voiceBall) voiceBall.setSurge(0);
            if (transcript.value.trim()) {
              statusText.textContent = "Speech captured! Solving and speaking answer...";
              processVoiceQuery(transcript.value.trim());
            } else {
              statusText.textContent = "No speech detected. Type a question or click Simulate Voice Query.";
            }
          };
          recognition.onerror = () => {
            statusText.textContent = "Mic blocked or unavailable (requires HTTPS/localhost & mic permission). Type your question or click Simulate.";
          };
        }

        startBtn.addEventListener("click", () => {
          if (recognition) {
            recognition.lang = langSelect.value;
            try { recognition.start(); } catch (e) {}
          } else {
            statusText.textContent = "Speech recognition unsupported in this browser. Type your question below or click Simulate.";
          }
        });

        stopBtn.addEventListener("click", () => {
          if (recognition) {
            try { recognition.stop(); } catch (e) {}
          }
          processVoiceQuery(transcript.value.trim());
        });

        solveBtn.addEventListener("click", () => processVoiceQuery(transcript.value.trim()));
        transcript.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            processVoiceQuery(transcript.value.trim());
          }
        });

        demoBtn.addEventListener("click", () => {
          transcript.value = "Why does blue copper sulphate solution turn green when an iron nail is dipped in it?";
          processVoiceQuery(transcript.value);
        });

        function processVoiceQuery(text) {
          if (!text) {
            out.innerHTML = `<div class="empty-state-box">Speak into the mic or type a question above first!</div>`;
            return;
          }
          logActivity("Voice AI Tutor", "Voice Query", text);

          function renderVoiceResult(spokenText, equationLine, isLive, provider, model) {
            out.innerHTML = `
              <div class="voice-response-card">
                <div class="voice-res-header">
                  <div>
                    ${window.EDUAI_AI.modeBadgeHtml(isLive, provider, model)}
                    <h3 style="margin-top:0.35rem;">Spoken Explanation</h3>
                  </div>
                  <div style="display:flex; gap:0.4rem;">
                    <button id="btn-replay-audio"class="btn-small btn-primary">Replay</button>
                    <button id="btn-stop-audio"class="btn-small btn-outline">Mute</button>
                  </div>
                </div>
                <p style="font-size: 1.08rem; line-height: 1.6; margin: 1rem 0;">${window.EDUAI_AI.escapeHtml(spokenText)}</p>
                ${equationLine ? `<div class="reaction-box"><code>${window.EDUAI_AI.escapeHtml(equationLine)}</code></div>` : ''}
              </div>
            `;

            function speak() {
              if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
                const utter = new SpeechSynthesisUtterance(spokenText);
                utter.rate = 0.96;
                utter.onstart = () => { if (voiceBall) voiceBall.setSurge(0.85); };
                utter.onend = () => { if (voiceBall) voiceBall.setSurge(0); };
                utter.onerror = () => { if (voiceBall) voiceBall.setSurge(0); };
                window.speechSynthesis.speak(utter);
              }
            }

            speak();
            out.querySelector("#btn-replay-audio").addEventListener("click", speak);
            out.querySelector("#btn-stop-audio").addEventListener("click", () => {
              if ('speechSynthesis' in window) window.speechSynthesis.cancel();
              if (voiceBall) voiceBall.setSurge(0);
            });
          }

          window.EDUAI_AI.runTool({
            outputEl: out,
            loadingText: "Voice AI is formulating spoken answer...",
            expectJson: true,
            buildPrompt: () => ({
              system: "Return ONLY valid JSON: {\"spokenExplanation\":\"clear 3-5 sentence explanation suitable for reading aloud without markdown symbols\",\"keyFormulaOrSummary\":\"optional one-line formula or key takeaway\"}.",
              prompt: `Student asked by voice: ${text}`
            }),
            onSuccess: (res) => {
              const d = res.data || {};
              renderVoiceResult(d.spokenExplanation || res.text, d.keyFormulaOrSummary || "", true, res.provider, res.model);
            },
            onFallback: () => renderVoiceResult(
              "Iron is more reactive than copper. It displaces copper from copper sulphate solution to form green iron sulphate, while brown copper deposits on the iron nail.",
              "Fe(s) + CuSO₄(aq) [Blue] → FeSO₄(aq) [Green] + Cu(s) [Brown deposit]",
              false
            )
          });
        }
      }
    },

    // ── Tool 5: Image Question Solver ──────────────────────────────────────
    5: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[4])}
          <div class="tool-form-card">
            <div class="form-group">
              <label>Upload Question / Diagram Photo OR Select Sample:</label>
              <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.8rem;">
                <button class="btn-outline btn-small img-sample-btn active" data-type="lens">Sample: Convex Lens Ray Diagram</button>
                <button class="btn-outline btn-small img-sample-btn" data-type="tube">Sample: Boiling Tube FeSO4 Heating</button>
                <button class="btn-outline btn-small img-sample-btn" data-type="heart">Sample: Human Heart Blood Flow</button>
              </div>
              <input type="file" id="img-upload-input" class="form-input" accept="image/*" capture="environment" />
              <p style="font-size:0.78rem; color:#94a3b8; margin-top:0.35rem;">Tip: On phone you can snap a camera photo, or on PC paste a screenshot with <kbd>Ctrl+V</kbd>.</p>
              <div id="img-upload-preview" style="margin-top: 0.7rem;"></div>
            </div>
            <div class="form-group" style="margin-top: 0.7rem;">
              <label>Optional Question / Instruction about Image:</label>
              <div id="img-prompt-bar-mount">
                <input type="text" id="img-prompt-note" class="form-input" placeholder="e.g. Solve Question 3 from this photo, or label this diagram..." />
              </div>
            </div>
            <button id="btn-analyze-img"class="btn-primary"style="margin-top: 0.8rem;">Scan & Solve Image / Diagram</button>
          </div>

          <div id="img-output-area" class="tool-results-area"></div>
        `;

        const analyzeBtn = container.querySelector("#btn-analyze-img");
        const imgPbMount = container.querySelector("#img-prompt-bar-mount");
        if (window.EDUAI_FX && window.EDUAI_FX.mountPromptBar && imgPbMount) {
          ownFX(window.EDUAI_FX.mountPromptBar(imgPbMount, {
            inputId: "img-prompt-note",
            width: 760,
            placeholder: "Ask a question about the uploaded photo/diagram (or click Scan below)...",
            onSend: () => { if (analyzeBtn) analyzeBtn.click(); }
          }));
        }
        const uploadInput = container.querySelector("#img-upload-input");
        const previewBox = container.querySelector("#img-upload-preview");
        const out = container.querySelector("#img-output-area");
        let activeType = "lens";
        let uploadedImage = null;

        container.querySelectorAll(".img-sample-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            container.querySelectorAll(".img-sample-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            activeType = btn.getAttribute("data-type");
            uploadedImage = null;
            previewBox.innerHTML = "";
            uploadInput.value = "";
          });
        });

        function loadImageFile(file) {
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            const dataUrl = String(reader.result || "");
            const parts = dataUrl.split(",");
            uploadedImage = {
              base64: parts[1] || "",
              mimeType: file.type || "image/jpeg",
              dataUrl,
              name: file.name || "pasted-screenshot.png"
            };
            container.querySelectorAll(".img-sample-btn").forEach(b => b.classList.remove("active"));
            previewBox.innerHTML = `
              <div style="display:flex; align-items:center; gap:0.8rem; flex-wrap:wrap; background:rgba(0,0,0,0.25); padding:0.6rem; border-radius:8px;">
                <img src="${dataUrl}" alt="Uploaded preview" style="max-height:110px; max-width:160px; border-radius:6px; border:1px solid rgba(255,255,255,0.25);" />
                <span style="font-size:0.85rem; color:var(--mat-grid);">✓ Loaded: ${window.EDUAI_AI.escapeHtml(uploadedImage.name)} (Ready for Vision AI)</span>
              </div>
            `;
          };
          reader.readAsDataURL(file);
        }

        uploadInput.addEventListener("change", (e) => {
          loadImageFile(e.target.files && e.target.files[0]);
        });

        container.addEventListener("paste", (e) => {
          const items = e.clipboardData && e.clipboardData.items;
          if (!items) return;
          for (const item of items) {
            if (item.type && item.type.startsWith("image/")) {
              loadImageFile(item.getAsFile());
              break;
            }
          }
        });

        function renderSampleDiag() {
          if (activeType === "lens") {
            out.innerHTML = `
              <div class="img-sol-card">
                <div class="img-preview-box"><div class="diagram-symbol">[Convex Lens Ray Diagram: Object at 2F₁]</div></div>
                <h3>Optical Diagram Interpretation & Resolution</h3>
                <div class="diag-details" style="margin-top: 1rem; line-height: 1.6;">
                  <p><strong>1. Detected Features:</strong> Convex lens with object at <code>u = -2F</code>.</p>
                  <p><strong>2. Image Characteristics:</strong> Formed at <code>2F₂</code>, <strong>Real, Inverted, Same Size (m = -1)</strong>.</p>
                </div>
              </div>`;
          } else if (activeType === "tube") {
            out.innerHTML = `
              <div class="img-sol-card">
                <div class="diagram-symbol">[Chemical Apparatus: Dry Boiling Tube FeSO₄ Heating]</div>
                <h3>Thermal Decomposition Diagram Analysis</h3>
                <p style="margin-top: 0.8rem; line-height: 1.6;">
                  <strong>Reaction:</strong> <code>2FeSO₄(s) --[Heat]--> Fe₂O₃(s) + SO₂(g) + SO₃(g)</code>.<br/>
                  Green crystals turn white, then reddish-brown ferric oxide with pungent SO₂/SO₃ gases.
                </p>
              </div>`;
          } else {
            out.innerHTML = `
              <div class="img-sol-card">
                <div class="diagram-symbol">[Anatomical Diagram: 4-Chambered Human Heart]</div>
                <h3>Heart Flow Diagram Breakdown</h3>
                <p style="margin-top: 0.8rem; line-height: 1.6;">
                  <strong>Oxygenated:</strong> Lungs → Pulmonary Vein → Left Atrium → Left Ventricle → Aorta.<br/>
                  <strong>Deoxygenated:</strong> Body → Vena Cava → Right Atrium → Right Ventricle → Pulmonary Artery → Lungs.
                </p>
              </div>`;
          }
        }

        analyzeBtn.addEventListener("click", () => {
          const note = container.querySelector("#img-prompt-note").value.trim();
          logActivity("Image Solver", "Scan Diagram", uploadedImage ? uploadedImage.name : activeType);

          if (uploadedImage) {
            window.EDUAI_AI.runTool({
              outputEl: out,
              loadingText: "Reading uploaded photo with Vision AI and solving step-by-step...",
              buildPrompt: () => ({
                system: "You are an expert CBSE tutor with Vision OCR. Read the question/diagram from the uploaded image accurately, transcribe key values, and solve it step by step with formulas, units, and final answer.",
                prompt: note || "Extract the question or diagram from this image and solve/explain it clearly step-by-step for a CBSE student.",
                imageBase64: uploadedImage.base64,
                imageMimeType: uploadedImage.mimeType
              }),
              onSuccess: (res) => {
                out.innerHTML = `
                  <div class="img-sol-card">
                    <div style="margin-bottom:0.6rem;">${window.EDUAI_AI.modeBadgeHtml(true, res.provider, res.model)}</div>
                    <h3>Vision AI Solution (${window.EDUAI_AI.escapeHtml(uploadedImage.name)})</h3>
                    <div class="ai-rich-body" style="margin-top:0.8rem;">${window.EDUAI_AI.markdownToHtml(res.text)}</div>
                  </div>`;
              },
              onFallback: () => {
                out.innerHTML = `
                  <div class="img-sol-card">
                    <h4>Uploaded Photo Ready: ${window.EDUAI_AI.escapeHtml(uploadedImage.name)}</h4>
                    <p style="margin-top:0.5rem;">Connect a <strong>Groq API</strong> key (<code>qwen/qwen3.8-27b</code> Vision) to scan and solve your uploaded photo using live Vision AI.</p>
                  </div>`;
              }
            });
          } else {
            window.EDUAI_AI.runTool({
              outputEl: out,
              loadingText: `Analyzing ${activeType} CBSE diagram...`,
              buildPrompt: () => ({
                system: "You are a CBSE Class 10 Science diagram specialist. Provide labeling guidance, mechanism, and board exam points.",
                prompt: `Explain the standard CBSE Class 10 diagram: "${activeType === 'lens' ? 'Convex Lens Ray Diagram with object at 2F1' : activeType === 'tube' ? 'Heating Ferrous Sulphate crystals in a dry boiling tube' : 'Human Heart Double Circulation diagram'}". ${note}`
              }),
              onSuccess: (res) => {
                out.innerHTML = `
                  <div class="img-sol-card">
                    <div style="margin-bottom:0.6rem;">${window.EDUAI_AI.modeBadgeHtml(true, res.provider, res.model)}</div>
                    <h3>Diagram Interpretation & Exam Breakdown</h3>
                    <div class="ai-rich-body" style="margin-top:0.8rem;">${window.EDUAI_AI.markdownToHtml(res.text)}</div>
                  </div>`;
              },
              onFallback: renderSampleDiag
            });
          }
        });
      }
    },

    // ── Tool 6: PDF Intelligence ───────────────────────────────────────────
    6: {
      render(container) {
        const BUILTIN_DOCS = {
          ch1: {
            title: "NCERT Class 10 Science — Ch 1: Chemical Reactions and Equations",
            text: "Section 1.1: Whenever a chemical change occurs, a chemical reaction has taken place. Observations: (1) Change in state, (2) Change in colour, (3) Evolution of a gas, (4) Change in temperature. Magnesium ribbon burns with a dazzling white flame forming white MgO powder (Combination Reaction). Heating ferrous sulphate crystals (FeSO4.7H2O) loses water and decomposes into brown Fe2O3 + SO2 + SO3 gases (Thermal Decomposition). Silver chloride turns grey in sunlight: 2AgCl -> 2Ag + Cl2 (Photolytic Decomposition). Respiration is exothermic: C6H12O6 + 6O2 -> 6CO2 + 6H2O + Energy. Oxidation is gain of O2 or loss of H2; Reduction is loss of O2 or gain of H2. Rancidity of fats/oils is prevented by antioxidants or flushing chips packets with nitrogen gas."
          },
          ch10: {
            title: "NCERT Class 10 Science — Ch 10: Light – Reflection and Refraction",
            text: "Section 10.1-10.3: Laws of reflection: Angle of incidence equals angle of reflection. Concave mirror converges parallel rays at Principal Focus F; used in torches, searchlights, vehicle headlights, shaving mirrors, and by dentists. Convex mirror always forms virtual, erect, diminished image with wider field of view; used as rear-view wing mirrors. Mirror formula: 1/f = 1/v + 1/u; Magnification m = -v/u. Snell's law of refraction: sin(i)/sin(r) = constant (refractive index n21). Lens formula: 1/f = 1/v - 1/u; Power of a lens P = 1/f (in metres), SI unit Dioptre (D). Convex lens has positive power; concave lens has negative power."
          }
        };

        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[5])}
          <div class="tool-form-card">
            <div class="form-grid-2">
              <div class="form-group">
                <label>Select Built-in NCERT Chapter Extract:</label>
                <select id="pdf-doc-select" class="form-input">
                  <option value="ch1" selected>NCERT Class 10 — Ch 1: Chemical Reactions</option>
                  <option value="ch10">NCERT Class 10 — Ch 10: Light Reflection & Refraction</option>
                  <option value="custom">Use Uploaded File / Pasted Notes Below</option>
                </select>
              </div>
              <div class="form-group">
                <label>Upload Text / Markdown / Simple PDF File:</label>
                <input type="file" id="pdf-file-upload" class="form-input" accept=".txt,.md,.pdf" />
              </div>
            </div>
            <div class="form-group" id="pdf-custom-box" style="margin-top:0.8rem;">
              <label>Document Context (Auto-filled on upload, or paste textbook notes):</label>
              <textarea id="pdf-custom-text" class="form-input" rows="3" placeholder="Paste any chapter text or upload a .txt / .pdf file above..."></textarea>
            </div>
            <div class="form-group" style="margin-top: 0.8rem;">
              <label>Ask a Question Grounded in This Document:</label>
              <div id="pdf-prompt-bar-mount">
                <input type="text" id="pdf-qinput" class="form-input" placeholder="e.g. What are the main observations indicating a chemical reaction took place?" value="What are the main observations indicating a chemical reaction took place?" />
              </div>
              <div style="margin-top: 0.65rem; display: flex; gap: 0.5rem;">
                <button id="btn-query-pdf" class="btn-primary btn-small">Query Document</button>
              </div>
            </div>
          </div>

          <div id="pdf-results" class="tool-results-area"></div>
        `;

        const docSel = container.querySelector("#pdf-doc-select");
        const fileInput = container.querySelector("#pdf-file-upload");
        const customText = container.querySelector("#pdf-custom-text");
        const qBtn = container.querySelector("#btn-query-pdf");
        const res = container.querySelector("#pdf-results");

        fileInput.addEventListener("change", async (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          docSel.value = "custom";
          if (file.name.toLowerCase().endsWith(".pdf")) {
            const buf = await file.arrayBuffer();
            const raw = new TextDecoder("latin1").decode(buf);
            const matches = raw.match(/\(([^()\\]{3,120})\)/g) || [];
            const extracted = matches.map(m => m.slice(1, -1)).join(" ").replace(/\s+/g, " ").trim();
            customText.value = extracted.length > 40
              ? extracted.slice(0, 12000)
              : `[PDF "${file.name}" uses compressed/scanned streams. Please paste the chapter text directly here for accurate AI grounding.]`;
          } else {
            customText.value = (await file.text()).slice(0, 12000);
          }
        });

        let pdfPb = null;
        const pdfPbMount = container.querySelector("#pdf-prompt-bar-mount");
        if (window.EDUAI_FX && window.EDUAI_FX.mountPromptBar && pdfPbMount) {
          pdfPb = ownFX(window.EDUAI_FX.mountPromptBar(pdfPbMount, {
            inputId: "pdf-qinput",
            width: 780,
            placeholder: "Ask a question grounded in this PDF/document...",
            onSend: (txt) => runPdfQuery(txt)
          }));
          pdfPb.setDraft("What are the main observations indicating a chemical reaction took place?");
        }

        function runPdfQuery(rawTxt) {
          const q = (rawTxt || container.querySelector("#pdf-qinput").value).trim();
          if (!q) return;
          const docKey = docSel.value;
          const docObj = docKey === "custom"
            ? { title: "Uploaded / Custom Study Document", text: customText.value.trim() }
            : BUILTIN_DOCS[docKey];

          if (!docObj.text) {
            res.innerHTML = `<div class="empty-state-box">Please paste document text or select an NCERT extract above.</div>`;
            return;
          }

          logActivity("PDF Intelligence", "Query Document", q);

          window.EDUAI_AI.runTool({
            outputEl: res,
            loadingText: "Searching document text and grounding citations...",
            buildPrompt: () => ({
              system: "You are a strict document-grounded QA assistant. Answer the user's question ONLY using facts present in the provided Document Text, quoting short exact phrases. If the document does not contain the answer, clearly state that it is not found in the uploaded text.",
              prompt: `Document (${docObj.title}):\n${docObj.text}\n\nQuestion: ${q}`
            }),
            onSuccess: (aiRes) => {
              res.innerHTML = `
                <div class="pdf-citation-card">
                  <div class="pdf-header">
                    <span class="tag-meta">${window.EDUAI_AI.escapeHtml(docObj.title)}</span>
                    ${window.EDUAI_AI.modeBadgeHtml(true, aiRes.provider, aiRes.model)}
                  </div>
                  <h4>Document Grounded Answer:</h4>
                  <div class="ai-rich-body" style="margin-top:0.8rem;">${window.EDUAI_AI.markdownToHtml(aiRes.text)}</div>
                </div>`;
            },
            onFallback: () => {
              res.innerHTML = `
                <div class="pdf-citation-card">
                  <div class="pdf-header">
                    <span class="tag-meta">${window.EDUAI_AI.escapeHtml(docObj.title)}</span>
                    <span class="tag-verified">Direct Citation</span>
                  </div>
                  <h4>Document Grounded Extract:</h4>
                  <div class="citation-excerpt" style="margin-top:0.8rem;">${window.EDUAI_AI.escapeHtml(docObj.text)}</div>
                </div>`;
            }
          });
        }

        qBtn.addEventListener("click", () => runPdfQuery());
      }
    }
  };

  // Global EDUAI App controller
  window.EDUAI = {
    state,
    modules,
    cleanupActiveFX,
    selectModule(id) {
      cleanupActiveFX();
      state.currentModuleId = id;
      const mod = modules[id];
      const stage = document.getElementById("main-tool-stage");
      if (mod && stage) {
        mod.render(stage);
        if (typeof window.scrollTo === "function") window.scrollTo(0, 0);
      }

      // Update sidebar active classes
      document.querySelectorAll(".nav-tool-btn").forEach(btn => {
        const bId = parseInt(btn.getAttribute("data-id"), 10);
        btn.classList.toggle("active", bId === id);
      });
    }
  };

})(window);
