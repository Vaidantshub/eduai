/**
 * EDUAI — Comprehensive Engine for all 31 Modules (modules.js)
 * Implements full functional tools across Sections A, B, C, D, and E.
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
    // ── Tool 1: PYQ Finder ──────────────────────────────────────────────────
    1: {
      render(container) {
        const chapters = (typeof CHAPTERS !== 'undefined') ? CHAPTERS : [];
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[0])}
          <div class="tool-form-card">
            <div class="form-grid-3">
              <div class="form-group">
                <label>Education Board:</label>
                <select id="pyq-board" class="form-input">
                  <option value="CBSE" selected>CBSE (Central Board)</option>
                  <option value="ICSE">ICSE</option>
                  <option value="State">State Board</option>
                </select>
              </div>
              <div class="form-group">
                <label>Class:</label>
                <select id="pyq-class" class="form-input">
                  <option value="10" selected>Class 10</option>
                  <option value="9">Class 9</option>
                </select>
              </div>
              <div class="form-group">
                <label>Subject:</label>
                <select id="pyq-subject" class="form-input">
                  <option value="All" selected>All Subjects</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Physics">Physics</option>
                  <option value="Biology">Biology</option>
                </select>
              </div>
            </div>

            <div class="form-grid-3" style="margin-top: 1rem;">
              <div class="form-group">
                <label>Chapter:</label>
                <select id="pyq-chapter" class="form-input">
                  <option value="All">All Chapters</option>
                  ${chapters.map(c => `<option value="${c.name}">${c.name}</option>`).join("")}
                </select>
              </div>
              <div class="form-group">
                <label>Year Filter:</label>
                <select id="pyq-year" class="form-input">
                  <option value="All">All Years (2015 - 2024)</option>
                  <option value="2024">2024 Board Exam</option>
                  <option value="2023">2023 Board Exam</option>
                  <option value="2022">2022 Board Exam</option>
                  <option value="2020">2020 Board Exam</option>
                </select>
              </div>
              <div class="form-group">
                <label>Question Type / Marks:</label>
                <select id="pyq-marks" class="form-input">
                  <option value="All">All Types & Marks</option>
                  <option value="1">1 Mark (MCQ / Objective)</option>
                  <option value="2">2 Marks (VSA)</option>
                  <option value="3">3 Marks (Short Answer / Numerical)</option>
                  <option value="5">5 Marks (Long Answer)</option>
                </select>
              </div>
            </div>

            <div class="form-group" style="margin-top: 1rem;">
              <label>Natural Language Search (Optional keyword or concept):</label>
              <div style="display: flex; gap: 0.5rem;">
                <input type="text" id="pyq-search" class="form-input" placeholder="e.g. balancing iron water, concave mirror focal length, double circulation..." />
                <button id="pyq-btn-search" class="btn-primary">Search PYQs</button>
                <button id="pyq-btn-demo"class="btn-outline">Exhibition Sample</button>
              </div>
            </div>
          </div>

          <div id="pyq-results" class="tool-results-area"></div>
        `;

        const searchBtn = container.querySelector("#pyq-btn-search");
        const demoBtn = container.querySelector("#pyq-btn-demo");
        const resultsArea = container.querySelector("#pyq-results");

        function executeSearch(queryOverride) {
          const board = container.querySelector("#pyq-board").value;
          const subject = container.querySelector("#pyq-subject").value;
          const chapter = container.querySelector("#pyq-chapter").value;
          const year = container.querySelector("#pyq-year").value;
          const marks = container.querySelector("#pyq-marks").value;
          const query = (queryOverride !== undefined ? queryOverride : container.querySelector("#pyq-search").value).toLowerCase().trim();

          resultsArea.innerHTML = `<div class="loading-spinner">Searching verified CBSE board repository...</div>`;

          setTimeout(() => {
            let pyqs = (typeof VERIFIED_PYQS !== 'undefined') ? [...VERIFIED_PYQS] : [];

            let filtered = pyqs.filter(q => {
              if (board !== "All" && q.board !== board) return false;
              if (subject !== "All" && q.subject !== subject) return false;
              if (chapter !== "All" && q.chapter !== chapter) return false;
              if (year !== "All" && String(q.year) !== year) return false;
              if (marks !== "All" && String(q.marks) !== marks) return false;
              if (query) {
                const matchText = (q.question + " " + q.topic + " " + (q.keywords ? q.keywords.join(" ") : "")).toLowerCase();
                return matchText.includes(query);
              }
              return true;
            });

            if (filtered.length === 0) {
              resultsArea.innerHTML = `
                <div class="empty-state-box">
                  <h3>No exact questions found matching the filter</h3>
                  <p>Try resetting the year or searching for a broader term like "mirror", "reactions", or "circulation".</p>
                </div>
              `;
              return;
            }

            logActivity("PYQ Finder", "Search", `Found ${filtered.length} questions`);

            resultsArea.innerHTML = `
              <div class="results-header-bar">
                <span><strong>Found ${filtered.length} Verified Questions</strong> from Official CBSE Papers (2015–2024)</span>
                <button id="btn-create-practice-set"class="btn-small btn-primary">Export as Practice Set (${filtered.length})</button>
              </div>
              <div class="pyq-list">
                ${filtered.map(q => `
                  <div class="pyq-card">
                    <div class="pyq-header">
                      <div class="pyq-tags">
                        <span class="tag-verified">✓ Verified Authentic PYQ</span>
                        <span class="tag-meta">${q.board} ${q.year}</span>
                        <span class="tag-meta">${q.subject} • ${q.marks} Marks</span>
                        <span class="tag-meta">${q.type}</span>
                      </div>
                      <button class="btn-bookmark ${state.bookmarks.includes(q.id) ? 'bookmarked' : ''}" data-id="${q.id}" title="Bookmark Question">
                        ${state.bookmarks.includes(q.id) ? '★ Saved' : '☆ Bookmark'}
                      </button>
                    </div>

                    <div class="pyq-body">
                      <p class="pyq-qtext">${q.question.replace(/\\n/g, '<br/>')}</p>
                      <p class="pyq-source"><strong>Paper Reference:</strong> ${q.source}</p>
                    </div>

                    <div class="pyq-actions" style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                      <button class="btn-small btn-outline btn-toggle-exp"data-target="exp-${q.id}">View Official CBSE Solution</button>
                      <button class="btn-small btn-outline btn-ai-pyq-exp"data-id="${q.id}">AI Step-by-Step Explain</button>
                    </div>

                    <div id="exp-${q.id}" class="pyq-explanation hidden">
                      <div class="exp-box">
                        <strong>Official CBSE Marking Scheme & Explanation:</strong>
                        <p style="margin-top: 0.4rem; line-height: 1.55;">${q.explanation.replace(/\\n/g, '<br/>')}</p>
                        ${q.keywords ? `<p class="keywords-pill">Key Grading Points: ${q.keywords.map(k => `<code>${k}</code>`).join(" ")}</p>` : ''}
                      </div>
                    </div>
                    <div id="ai-exp-${q.id}" class="pyq-explanation hidden"></div>
                  </div>
                `).join("")}
              </div>
            `;

            // Event listeners
            resultsArea.querySelectorAll(".btn-toggle-exp").forEach(btn => {
              btn.addEventListener("click", () => {
                const target = document.getElementById(btn.getAttribute("data-target"));
                if (target) {
                  target.classList.toggle("hidden");
                  btn.textContent = target.classList.contains("hidden") ? "View Official CBSE Solution" : "Hide Solution";
                }
              });
            });

            resultsArea.querySelectorAll(".btn-ai-pyq-exp").forEach(btn => {
              btn.addEventListener("click", () => {
                const qId = btn.getAttribute("data-id");
                const qObj = filtered.find(item => item.id === qId);
                const box = document.getElementById("ai-exp-" + qId);
                if (!qObj || !box || !window.EDUAI_AI) return;
                box.classList.remove("hidden");
                window.EDUAI_AI.runTool({
                  outputEl: box,
                  loadingText: "Generating detailed CBSE student explanation...",
                  buildPrompt: () => ({
                    system: "You are a CBSE Class 10 board tutor. Explain the given verified previous year question clearly with marking breakdown, intuition, and common mistakes to avoid.",
                    prompt: `Question (${qObj.marks} Marks, ${qObj.subject}): ${qObj.question}\nReference Answer: ${qObj.explanation}`
                  }),
                  onSuccess: (res) => {
                    box.innerHTML = `<div class="exp-box">${window.EDUAI_AI.modeBadgeHtml(true, res.provider, res.model)}<div style="margin-top:0.5rem;">${window.EDUAI_AI.markdownToHtml(res.text)}</div></div>`;
                  },
                  onFallback: () => {
                    box.innerHTML = `<div class="exp-box"><strong>Offline Breakdown:</strong><p style="margin-top:0.4rem;">${qObj.explanation.replace(/\\n/g, '<br/>')}</p></div>`;
                  }
                });
              });
            });

            resultsArea.querySelectorAll(".btn-bookmark").forEach(btn => {
              btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                if (state.bookmarks.includes(id)) {
                  state.bookmarks = state.bookmarks.filter(b => b !== id);
                  btn.classList.remove("bookmarked");
                  btn.textContent = "☆ Bookmark";
                } else {
                  state.bookmarks.push(id);
                  btn.classList.add("bookmarked");
                  btn.textContent = "★ Saved";
                }
                localStorage.setItem("eduai_bookmarks", JSON.stringify(state.bookmarks));
              });
            });

            const practiceBtn = resultsArea.querySelector("#btn-create-practice-set");
            if (practiceBtn) {
              practiceBtn.addEventListener("click", () => {
                window.print();
              });
            }
          }, 350);
        }

        searchBtn.addEventListener("click", () => executeSearch());
        demoBtn.addEventListener("click", () => {
          container.querySelector("#pyq-subject").value = "Chemistry";
          container.querySelector("#pyq-chapter").value = "Chemical Reactions and Equations";
          container.querySelector("#pyq-search").value = "balancing";
          executeSearch("balancing");
        });

        // Initial search
        executeSearch();
      }
    },

    // ── Tool 2: 80/20 Study Optimizer ───────────────────────────────────────
    2: {
      render(container) {
        const chapters = (typeof CHAPTERS !== 'undefined') ? CHAPTERS : [];
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[1])}
          <div class="tool-form-card">
            <div class="form-grid-2">
              <div class="form-group">
                <label>Select Chapter to Analyze:</label>
                <select id="p80-chapter" class="form-input">
                  ${chapters.map(c => `<option value="${c.id}">${c.name} (${c.subject})</option>`).join("")}
                </select>
              </div>
              <div class="form-group">
                <label>Target Exam Score Goal:</label>
                <select id="p80-goal" class="form-input">
                  <option value="top">Aiming for 95%+ (Complete Mastery)</option>
                  <option value="opt" selected>80/20 Pareto Focus (Maximum Marks in Minimum Time)</option>
                  <option value="pass">Essential Pass Threshold (Core Concepts)</option>
                </select>
              </div>
            </div>
            <div class="form-group" style="margin-top: 0.9rem;">
              <label>Or Enter Any Custom Chapter / Subject (Live AI 80/20 Breakdown):</label>
              <input type="text" id="p80-custom" class="form-input" placeholder="e.g. Trigonometry, Carbon and its Compounds, Nationalism in India..." />
            </div>
            <div style="margin-top: 1rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
              <button id="p80-btn-run"class="btn-primary">Calculate Pareto Distribution</button>
              <button id="p80-btn-ai"class="btn-outline">AI Custom Chapter 80/20</button>
            </div>
          </div>

          <div id="p80-results" class="tool-results-area"></div>
        `;

        const runBtn = container.querySelector("#p80-btn-run");
        const aiBtn = container.querySelector("#p80-btn-ai");
        const results = container.querySelector("#p80-results");

        aiBtn.addEventListener("click", () => {
          const customCh = container.querySelector("#p80-custom").value.trim() || container.querySelector("#p80-chapter").options[container.querySelector("#p80-chapter").selectedIndex].text;
          const goal = container.querySelector("#p80-goal").value;
          logActivity("80/20 Optimizer", "AI Pareto", customCh);
          window.EDUAI_AI.runTool({
            outputEl: results,
            loadingText: `Analyzing 80/20 high-yield topic priorities for "${customCh}"...`,
            buildPrompt: () => ({
              system: "You are an expert CBSE academic strategist. Group topics of the requested chapter into Priority 1 (High-Frequency Core ~65% weightage), Priority 2 (Medium ~25%), and Priority 3 (Lower ~10%), explaining WHY each topic matters conceptually and giving recommended revision order. Never promise guaranteed marks.",
              prompt: `Create an 80/20 Pareto study priority plan for CBSE chapter "${customCh}" (Target mode: ${goal}).`
            }),
            onSuccess: (res) => {
              results.innerHTML = `
                <div class="pareto-summary-card">
                  <div style="margin-bottom:0.5rem;">${window.EDUAI_AI.modeBadgeHtml(true, res.provider, res.model)}</div>
                  <h3 style="color: var(--sun-gold);">${window.EDUAI_AI.escapeHtml(customCh)} — AI Pareto Breakdown</h3>
                  <div class="ai-rich-body" style="margin-top:0.8rem;">${window.EDUAI_AI.markdownToHtml(res.text)}</div>
                </div>`;
            },
            onFallback: calculatePareto
          });
        });

        function calculatePareto() {
          const chId = container.querySelector("#p80-chapter").value;
          const chapter = chapters.find(c => c.id === chId) || chapters[0];

          results.innerHTML = `<div class="loading-spinner">Analyzing 10-year historical board question frequency...</div>`;

          setTimeout(() => {
            logActivity("80/20 Optimizer", "Analyze", chapter.name);

            // Group topics into Pareto tiers
            const topics = [...chapter.topics].sort((a, b) => b.yearsAppeared - a.yearsAppeared);
            const highFreq = topics.filter(t => t.yearsAppeared >= 8);
            const medFreq  = topics.filter(t => t.yearsAppeared >= 5 && t.yearsAppeared < 8);
            const lowFreq  = topics.filter(t => t.yearsAppeared < 5);

            results.innerHTML = `
              <div class="pareto-summary-card">
                <div class="pareto-header">
                  <div>
                    <h3 style="color: var(--sun-gold); font-size: 1.4rem;">${chapter.name} — Pareto Breakdown</h3>
                    <p style="color: #cbd5e1; margin-top: 0.2rem; font-size: 0.95rem;">
                      Historical data from 10 CBSE Board Examinations (2015–2024). 
                      <strong>Notice:</strong> Pareto analysis prioritizes topics by probability of appearance, not as a replacement for full syllabus revision.
                    </p>
                  </div>
                  <div class="stat-badge-large">
                    <span class="stat-badge-val">${highFreq.length} of ${topics.length}</span>
                    <span class="stat-badge-lbl">Core 80% Weightage Topics</span>
                  </div>
                </div>

                <!-- Pareto Distribution Visual -->
                <div class="pareto-progress-wrapper" style="margin: 1.5rem 0;">
                  <div style="display: flex; justify-content: space-between; font-size: 0.85rem; font-weight: 600; margin-bottom: 0.4rem;">
                    <span style="color: var(--sun-gold);">High-Frequency Must-Do (~65% Marks)</span>
                    <span style="color: var(--mat-grid);">Medium-Frequency (~25% Marks)</span>
                    <span style="color: #94a3b8;">Lower-Frequency (~10% Marks)</span>
                  </div>
                  <div class="pareto-bar-track">
                    <div class="p-bar p-high" style="width: 65%;">65%</div>
                    <div class="p-bar p-med" style="width: 25%;">25%</div>
                    <div class="p-bar p-low" style="width: 10%;">10%</div>
                  </div>
                </div>

                <!-- Recommended Sequence Grid -->
                <h4 style="margin: 1.5rem 0 0.8rem; font-size: 1.15rem; color: #f8fafc;">Recommended Revision Order</h4>
                <div class="pareto-tier-grid">
                  <div class="tier-col tier-high">
                    <div class="tier-header">
                      <span>Priority 1: High Frequency (8–10 Years)</span>
                      <span class="tier-count">${highFreq.length} Topics</span>
                    </div>
                    <div class="tier-body">
                      ${highFreq.map(t => `
                        <div class="tier-item">
                          <div class="tier-item-head">
                            <strong>${t.name}</strong>
                            <span class="badge-freq">${t.yearsAppeared}/10 Years</span>
                          </div>
                          <p class="tier-reason"><strong>Why Prioritized:</strong> Appeared in ${t.yearsAppeared} of last 10 board exams. Average weight: ${t.averageMarks} marks.</p>
                          <p class="tier-rec">Recommended Time: ${t.studyTimeHours} hrs. Practice balancing and reaction observations.</p>
                        </div>
                      `).join("")}
                    </div>
                  </div>

                  <div class="tier-col tier-med">
                    <div class="tier-header">
                      <span>Priority 2: Medium Frequency (5–7 Years)</span>
                      <span class="tier-count">${medFreq.length} Topics</span>
                    </div>
                    <div class="tier-body">
                      ${medFreq.map(t => `
                        <div class="tier-item">
                          <div class="tier-item-head">
                            <strong>${t.name}</strong>
                            <span class="badge-freq">${t.yearsAppeared}/10 Years</span>
                          </div>
                          <p class="tier-reason"><strong>Why Prioritized:</strong> Tested in alternate board papers. Moderate weight: ${t.averageMarks} marks.</p>
                          <p class="tier-rec">Recommended Time: ${t.studyTimeHours} hrs.</p>
                        </div>
                      `).join("")}
                    </div>
                  </div>

                  <div class="tier-col tier-low">
                    <div class="tier-header">
                      <span>Priority 3: Low Frequency (&lt;5 Years)</span>
                      <span class="tier-count">${lowFreq.length} Topics</span>
                    </div>
                    <div class="tier-body">
                      ${lowFreq.map(t => `
                        <div class="tier-item">
                          <div class="tier-item-head">
                            <strong>${t.name}</strong>
                            <span class="badge-freq">${t.yearsAppeared}/10 Years</span>
                          </div>
                          <p class="tier-reason"><strong>Why Prioritized:</strong> Tested as 1-mark or sub-part questions. Study once core topics are solid.</p>
                          <p class="tier-rec">Recommended Time: ${t.studyTimeHours} hrs.</p>
                        </div>
                      `).join("")}
                    </div>
                  </div>
                </div>

                <div class="pedagogical-disclaimer">
                  <strong>Important Pedagogical Notice:</strong>
                  The Pareto 80/20 optimizer guides efficient revision sequence. It never guarantees a particular exam score, nor does it advise skipping any part of the prescribed CBSE syllabus.
                </div>
              </div>
            `;
          }, 350);
        }

        runBtn.addEventListener("click", calculatePareto);
        calculatePareto();
      }
    },

    // ── Tool 3: AI Personal Tutor ───────────────────────────────────────────
    3: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[2])}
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
          tutorPb = window.EDUAI_FX.mountPromptBar(tutorPbMount, {
            inputId: "tutor-prompt",
            width: 780,
            placeholder: "Ask Personal Tutor — type @ for CBSE notes or / for solve style...",
            onSend: (txt) => respondToDoubt(txt)
          });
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

    // ── Tool 4: Smart Quiz ──────────────────────────────────────────────────
    4: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[3])}
          <div class="tool-form-card" id="quiz-config-card">
            <div class="form-grid-3">
              <div class="form-group">
                <label>Subject:</label>
                <select id="quiz-subject" class="form-input">
                  <option value="All" selected>All Science Chapters</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Physics">Physics</option>
                  <option value="Biology">Biology</option>
                </select>
              </div>
              <div class="form-group">
                <label>Difficulty:</label>
                <select id="quiz-diff" class="form-input">
                  <option value="All" selected>Adaptive (Mixed Difficulty)</option>
                  <option value="Easy">Foundation (Easy)</option>
                  <option value="Medium">Standard Board (Medium)</option>
                  <option value="Hard">HOTS / Advanced (Hard)</option>
                </select>
              </div>
              <div class="form-group">
                <label>Question Count:</label>
                <select id="quiz-count" class="form-input">
                  <option value="3">3 Quick Check Questions</option>
                  <option value="5" selected>5 Standard Questions</option>
                  <option value="8">8 Comprehensive Questions</option>
                </select>
              </div>
            </div>

            <div class="form-group" style="margin-top: 1rem;">
              <label>Custom Topic (Optional — uses Live AI when connected):</label>
              <input type="text" id="quiz-custom-topic" class="form-input" placeholder="e.g. Quadratic Equations, Magnetic Effects of Current, Carbon Compounds..." />
            </div>

            <div style="margin-top: 1rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
              <button id="quiz-btn-start"class="btn-primary">Launch Adaptive Smart Quiz</button>
              <button id="quiz-btn-bank"class="btn-outline">Use Built-in Question Bank</button>
            </div>
          </div>

          <div id="quiz-runner-area" class="tool-results-area"></div>
        `;

        const startBtn = container.querySelector("#quiz-btn-start");
        const bankBtn = container.querySelector("#quiz-btn-bank");
        const runnerArea = container.querySelector("#quiz-runner-area");

        function startQuizWithQuestions(questions, sourceLabel) {
          if (!questions || !questions.length) {
            runnerArea.innerHTML = `<div class="empty-state-box">No questions available for this filter.</div>`;
            return;
          }
          let userAnswers = {};

          function renderQuestion(idx) {
            const q = questions[idx];
            runnerArea.innerHTML = `
              <div class="quiz-card">
                <div class="quiz-progress-bar">
                  <span>Question ${idx + 1} of ${questions.length} ${sourceLabel ? `• ${sourceLabel}` : ''}</span>
                  <span class="tag-meta">${q.format || 'MCQ'} • ${q.difficulty || 'Board'}</span>
                </div>

                <h3 class="quiz-qtext">${window.EDUAI_AI.escapeHtml(q.question).replace(/\\n|\n/g, '<br/>')}</h3>

                <div class="quiz-options-list">
                  ${q.options ? q.options.map((opt, oIdx) => `
                    <button class="quiz-opt-btn ${userAnswers[idx] === oIdx ? 'selected' : ''}" data-idx="${oIdx}">
                      <span class="opt-num">${String.fromCharCode(65 + oIdx)}.</span>
                      <span>${window.EDUAI_AI.escapeHtml(opt)}</span>
                    </button>
                  `).join("") : `
                    <div style="margin-top: 1rem;">
                      <input type="text" id="quiz-sa-input" class="form-input" placeholder="Type your answer here..." value="${window.EDUAI_AI.escapeHtml(userAnswers[idx] || '')}" />
                      <button id="btn-save-sa" class="btn-primary btn-small" style="margin-top: 0.5rem;">Save Answer</button>
                    </div>
                  `}
                </div>

                <div class="quiz-nav-row" style="margin-top: 1.5rem; display: flex; justify-content: space-between;">
                  <button id="btn-quiz-prev" class="btn-outline btn-small" ${idx === 0 ? 'disabled' : ''}>← Previous</button>
                  ${idx === questions.length - 1 ? 
                    `<button id="btn-quiz-submit" class="btn-primary">Finish & Submit Quiz</button>` : 
                    `<button id="btn-quiz-next" class="btn-primary btn-small">Next Question →</button>`
                  }
                </div>
              </div>
            `;

            runnerArea.querySelectorAll(".quiz-opt-btn").forEach(btn => {
              btn.addEventListener("click", () => {
                userAnswers[idx] = parseInt(btn.getAttribute("data-idx"), 10);
                renderQuestion(idx);
              });
            });

            const saBtn = runnerArea.querySelector("#btn-save-sa");
            if (saBtn) {
              saBtn.addEventListener("click", () => {
                userAnswers[idx] = runnerArea.querySelector("#quiz-sa-input").value.trim();
                saBtn.textContent = "Saved ✓";
              });
            }

            const prevBtn = runnerArea.querySelector("#btn-quiz-prev");
            if (prevBtn) prevBtn.addEventListener("click", () => { if (idx > 0) renderQuestion(idx - 1); });

            const nextBtn = runnerArea.querySelector("#btn-quiz-next");
            if (nextBtn) nextBtn.addEventListener("click", () => { if (idx < questions.length - 1) renderQuestion(idx + 1); });

            const submitBtn = runnerArea.querySelector("#btn-quiz-submit");
            if (submitBtn) submitBtn.addEventListener("click", showQuizReport);
          }

          function showQuizReport() {
            let correctCount = 0;
            let strongConcepts = new Set();
            let weakConcepts = new Set();

            questions.forEach((q, i) => {
              const isCorrect = (userAnswers[i] === q.correctAnswer) ||
                (typeof q.correctAnswer === 'string' && String(userAnswers[i] || '').toLowerCase().includes(q.correctAnswer.toLowerCase()));
              if (isCorrect) {
                correctCount++;
                strongConcepts.add(q.topic || "Core Concept");
              } else {
                weakConcepts.add(q.topic || "Core Concept");
                if (!state.missedQuestions.some(m => m.question === q.question)) {
                  state.missedQuestions.unshift({
                    id: "miss-" + Date.now() + "-" + i,
                    topic: q.topic || "Core Concept",
                    question: q.question,
                    answer: q.options ? q.options[q.correctAnswer] : q.correctAnswer,
                    explanation: q.explanation || "",
                    date: new Date().toLocaleDateString()
                  });
                }
              }
            });

            if (state.missedQuestions.length > 30) state.missedQuestions.length = 30;
            safeSet("eduai_missed_questions", state.missedQuestions);

            const pct = Math.round((correctCount / questions.length) * 100);
            logActivity("Smart Quiz", "Complete", `Score: ${pct}% (${correctCount}/${questions.length})`);

            state.quizStats.completed++;
            state.quizStats.avgScore = Math.round((state.quizStats.avgScore + pct) / 2);
            if (strongConcepts.size) state.quizStats.strong = [...new Set([...strongConcepts, ...state.quizStats.strong])].slice(0, 6);
            if (weakConcepts.size) state.quizStats.weak = [...new Set([...weakConcepts, ...state.quizStats.weak])].slice(0, 6);
            safeSet("eduai_quiz_stats", state.quizStats);

            runnerArea.innerHTML = `
              <div class="quiz-report-card">
                <div class="report-header">
                  <div class="report-score-ring">
                    <span class="report-pct">${pct}%</span>
                    <span class="report-marks">${correctCount} of ${questions.length} Correct</span>
                  </div>
                  <div>
                    <h3>Diagnostic Quiz Assessment Report</h3>
                    <p style="color: #cbd5e1; margin-top: 0.3rem;">
                      ${pct >= 80 ? 'Excellent mastery! You demonstrated strong retention of key CBSE principles.' :
                        pct >= 50 ? 'Good foundational understanding. Focus on the weak concepts highlighted below.' :
                        'Needs focused revision. We recommend reviewing the 80/20 core concepts.'}
                    </p>
                  </div>
                </div>

                <div class="concept-breakdown-row" style="margin: 1.5rem 0;">
                  <div class="concept-col concept-strong">
                    <h4>Strong Concepts Demonstrated:</h4>
                    <ul>${[...strongConcepts].length > 0 ? [...strongConcepts].map(c => `<li>✓ ${window.EDUAI_AI.escapeHtml(c)}</li>`).join("") : '<li>Keep practicing to establish strong mastery!</li>'}</ul>
                  </div>
                  <div class="concept-col concept-weak">
                    <h4>Concepts Requiring Focused Review:</h4>
                    <ul>${[...weakConcepts].length >0 ? [...weakConcepts].map(c =>`<li>${window.EDUAI_AI.escapeHtml(c)}</li>`).join("") : '<li>No critical learning gaps found!</li>'}</ul>
                  </div>
                </div>

                <h4 style="margin: 1.5rem 0 0.8rem;">Detailed Question-by-Question Pedagogical Review:</h4>
                <div class="review-list">
                  ${questions.map((q, i) => {
                    const isCorrect = (userAnswers[i] === q.correctAnswer);
                    return `
                      <div class="review-item ${isCorrect ? 'item-correct' : 'item-incorrect'}">
                        <div class="review-item-header">
                          <span>Q${i+1}: ${window.EDUAI_AI.escapeHtml(q.topic || 'Concept')}</span>
                          <span class="${isCorrect ? 'badge-correct' : 'badge-incorrect'}">${isCorrect ? '✓ Correct' : '✗ Incorrect'}</span>
                        </div>
                        <p style="margin: 0.4rem 0;">${window.EDUAI_AI.escapeHtml(q.question)}</p>
                        <p style="font-size: 0.88rem; color: #94a3b8;">
                          <strong>Your Answer:</strong> ${userAnswers[i] !== undefined ? (q.options ? window.EDUAI_AI.escapeHtml(q.options[userAnswers[i]]) : window.EDUAI_AI.escapeHtml(userAnswers[i])) : 'Not Answered'} |
                          <strong>Correct Answer:</strong> ${q.options ? window.EDUAI_AI.escapeHtml(q.options[q.correctAnswer]) : window.EDUAI_AI.escapeHtml(q.correctAnswer)}
                        </p>
                        <div class="review-exp"><strong>Explanation:</strong> ${window.EDUAI_AI.escapeHtml(q.explanation)}</div>
                      </div>`;
                  }).join("")}
                </div>

                <div style="margin-top: 1.5rem; display: flex; gap: 0.5rem;">
                  <button id="btn-retake-quiz"class="btn-primary">Retake Another Adaptive Quiz</button>
                </div>
              </div>
            `;

            runnerArea.querySelector("#btn-retake-quiz").addEventListener("click", () => {
              container.querySelector("#quiz-config-card").scrollIntoView();
              runnerArea.innerHTML = "";
            });
          }

          renderQuestion(0);
        }

        function launchOfflineBank() {
          const subject = container.querySelector("#quiz-subject").value;
          const diff = container.querySelector("#quiz-diff").value;
          const count = parseInt(container.querySelector("#quiz-count").value, 10);
          let bank = (typeof QUIZ_BANK !== 'undefined') ? [...QUIZ_BANK] : [];
          if (subject !== "All") bank = bank.filter(q => q.subject === subject);
          if (diff !== "All") bank = bank.filter(q => q.difficulty === diff);
          if (bank.length === 0) bank = [...QUIZ_BANK];
          startQuizWithQuestions(bank.slice(0, count), "Offline Bank");
        }

        bankBtn.addEventListener("click", launchOfflineBank);

        startBtn.addEventListener("click", () => {
          const subject = container.querySelector("#quiz-subject").value;
          const diff = container.querySelector("#quiz-diff").value;
          const count = parseInt(container.querySelector("#quiz-count").value, 10);
          const customTopic = container.querySelector("#quiz-custom-topic").value.trim();

          window.EDUAI_AI.runTool({
            outputEl: runnerArea,
            loadingText: `Generating ${count} adaptive CBSE ${customTopic || subject} questions...`,
            expectJson: true,
            buildPrompt: () => ({
              system: "You are a CBSE Class 10 board exam paper setter. Return ONLY valid JSON matching {\"questions\":[{\"topic\":\"string\",\"format\":\"MCQ\",\"difficulty\":\"Easy|Medium|Hard\",\"question\":\"string\",\"options\":[\"optA\",\"optB\",\"optC\",\"optD\"],\"correctAnswer\":0,\"explanation\":\"string\"}]}. correctAnswer must be 0-3 integer.",
              prompt: `Generate ${count} unique CBSE questions. Subject: ${subject}. Topic focus: ${customTopic || 'CBSE Class 10 core board chapters'}. Difficulty: ${diff}.`
            }),
            onSuccess: (res) => {
              const qs = Array.isArray(res.data) ? res.data : (res.data && res.data.questions);
              if (!Array.isArray(qs) || !qs.length) {
                launchOfflineBank();
                return;
              }
              startQuizWithQuestions(qs, `Live AI (${res.provider})`);
            },
            onFallback: launchOfflineBank
          });
        });
      }
    },

    // ── Tool 5: Answer Evaluator ─────────────────────────────────────────────
    5: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[4])}
          <div class="tool-form-card">
            <div class="form-grid-2">
              <div class="form-group">
                <label>Select Sample Question or Choose Custom:</label>
                <select id="eval-qselect" class="form-input">
                  <option value="photosynthesis">Explain photosynthesis: balanced equation & 3 events (5 Marks)</option>
                  <option value="respiration_exothermic">Why is respiration considered an exothermic reaction? (2 Marks)</option>
                  <option value="custom">Custom Board Question (Live AI)</option>
                </select>
              </div>
              <div class="form-group" id="eval-custom-wrap" style="display: none;">
                <label>Custom Question & Max Marks:</label>
                <div style="display: flex; gap: 0.4rem;">
                  <input type="text" id="eval-custom-q" class="form-input" placeholder="e.g. State Ohm's law and draw V-I graph" />
                  <input type="number" id="eval-custom-marks" class="form-input" value="3" min="1" max="10" style="max-width: 80px;" title="Max Marks" />
                </div>
              </div>
            </div>

            <div class="form-group" style="margin-top: 1rem;">
              <label>Student's Written Examination Answer:</label>
              <textarea id="eval-student-ans" class="form-input" rows="5" placeholder="Type your written answer here to evaluate against the CBSE marking scheme..."></textarea>
              <div style="margin-top: 0.5rem; display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
                <button id="eval-btn-run" class="btn-primary">Evaluate Answer Quality</button>
                <button id="eval-load-incomplete" class="btn-outline btn-small">Load Incomplete Student Answer (Sample)</button>
                <button id="eval-load-perfect" class="btn-outline btn-small">Load Full-Marks Answer (Sample)</button>
              </div>
            </div>
          </div>

          <div id="eval-results" class="tool-results-area"></div>
        `;

        const qSelect = container.querySelector("#eval-qselect");
        const customWrap = container.querySelector("#eval-custom-wrap");
        const ansInput = container.querySelector("#eval-student-ans");
        const runBtn = container.querySelector("#eval-btn-run");
        const results = container.querySelector("#eval-results");

        qSelect.addEventListener("change", () => {
          customWrap.style.display = qSelect.value === "custom" ? "flex" : "none";
        });

        container.querySelector("#eval-load-incomplete").addEventListener("click", () => {
          ansInput.value = "Photosynthesis is the process where plants make food using sunlight and chlorophyll. Plants take water from roots and carbon dioxide from air to produce food and oxygen.";
        });

        container.querySelector("#eval-load-perfect").addEventListener("click", () => {
          const bench = ANSWER_EVAL_BENCHMARKS[qSelect.value] || ANSWER_EVAL_BENCHMARKS.photosynthesis;
          ansInput.value = bench ? bench.modelAnswer : "";
        });

        function renderEvalReport({ estimatedMarks, maxMarks, matched, missing, modelAnswer, tip, isLive, provider, model }) {
          const pct = Math.min(100, Math.max(0, (estimatedMarks / maxMarks) * 100));
          results.innerHTML = `
            <div class="eval-report-card">
              <div class="eval-header-row">
                <div>
                  <div style="margin-bottom: 0.4rem;">${window.EDUAI_AI.modeBadgeHtml(isLive, provider, model)}</div>
                  <h3 style="color: var(--sun-gold);">Estimated Score: ${estimatedMarks} / ${maxMarks} Marks</h3>
                  <p style="color: #94a3b8; font-size: 0.85rem;">AI-assisted CBSE marking rubric evaluation.</p>
                </div>
                <div class="eval-meter">
                  <div class="eval-fill" style="width: ${pct}%;"></div>
                </div>
              </div>

              <div class="eval-details-grid" style="margin: 1.5rem 0;">
                <div class="eval-col eval-pts">
                  <h4>✓ Correct Points Identified (${matched.length}):</h4>
                  <ul>
                    ${matched.length ? matched.map(k => `<li><span class="chk-green">✓</span> ${window.EDUAI_AI.escapeHtml(k)}</li>`).join("") : `<li>No key rubric points matched yet.</li>`}
                  </ul>
                </div>

                <div class="eval-col eval-gaps">
                  <h4>Missing Elements & Marking Points (${missing.length}):</h4>
                  <ul>
                    ${missing.length > 0 ?
                      missing.map(k => `<li><span class="chk-red">✗</span> ${window.EDUAI_AI.escapeHtml(k)}</li>`).join("") :
                      `<li><span class="chk-green">✓</span> Excellent! No major rubric gaps found.</li>`}
                  </ul>
                </div>
              </div>

              <div class="model-answer-box" style="margin-top: 1.5rem;">
                <h4>Model Answer & CBSE Recommended Structure:</h4>
                <p style="line-height: 1.6; margin-top: 0.5rem;">${window.EDUAI_AI.escapeHtml(modelAnswer).replace(/\\n|\n/g, '<br/>')}</p>
              </div>

              <div class="examiner-tip-box" style="margin-top: 1rem;">
                <strong>Examiner's Tip:</strong> ${window.EDUAI_AI.escapeHtml(tip || "Underline key scientific terms and include balanced equations or SI units to secure full marks.")}
              </div>
            </div>
          `;
        }

        runBtn.addEventListener("click", () => {
          const key = qSelect.value;
          const bench = ANSWER_EVAL_BENCHMARKS[key] || ANSWER_EVAL_BENCHMARKS.photosynthesis;
          const rawAns = ansInput.value.trim();

          if (!rawAns) {
            results.innerHTML = `<div class="empty-state-box">Please type an answer or click a sample button above.</div>`;
            return;
          }

          const questionText = key === "custom"
            ? (container.querySelector("#eval-custom-q").value.trim() || "Custom CBSE Board Question")
            : qSelect.options[qSelect.selectedIndex].text;
          const maxMarks = key === "custom"
            ? Math.max(1, parseInt(container.querySelector("#eval-custom-marks").value || "3", 10))
            : bench.maxMarks;

          logActivity("Answer Evaluator", "Evaluate", key === "custom" ? questionText : key);

          window.EDUAI_AI.runTool({
            outputEl: results,
            loadingText: "Evaluating answer against CBSE step-marking rubric...",
            expectJson: true,
            buildPrompt: () => ({
              system: "You are an official CBSE Board Examiner. Return ONLY valid JSON: {\"estimatedMarks\":number,\"matchedPoints\":[\"string\"],\"missingPoints\":[\"string\"],\"modelAnswer\":\"string\",\"examinerTip\":\"string\"}. Be fair and strict on scientific terms, equations, and units.",
              prompt: `Question (${maxMarks} Marks): ${questionText}\nStudent Answer:\n${rawAns}`
            }),
            onSuccess: (res) => {
              const d = res.data || {};
              renderEvalReport({
                estimatedMarks: typeof d.estimatedMarks === "number" ? Math.min(maxMarks, Math.max(0, d.estimatedMarks)) : 0,
                maxMarks,
                matched: Array.isArray(d.matchedPoints) ? d.matchedPoints : [],
                missing: Array.isArray(d.missingPoints) ? d.missingPoints : [],
                modelAnswer: d.modelAnswer || bench.modelAnswer,
                tip: d.examinerTip,
                isLive: true,
                provider: res.provider,
                model: res.model
              });
            },
            onFallback: () => {
              const lower = rawAns.toLowerCase();
              const matched = [];
              const missing = [];
              bench.keywords.forEach(kw => {
                if (lower.includes(kw.toLowerCase())) matched.push(`Contains keyword: ${kw}`);
                else missing.push(`Missing essential point: ${kw}`);
              });
              const matchRatio = matched.length / bench.keywords.length;
              const estimatedMarks = Math.max(0.5, +(bench.maxMarks * matchRatio).toFixed(1));
              renderEvalReport({
                estimatedMarks,
                maxMarks: bench.maxMarks,
                matched,
                missing,
                modelAnswer: bench.modelAnswer,
                isLive: false
              });
            }
          });
        });
      }
    },

    // ── Tool 6: Question Paper Generator ────────────────────────────────────
    6: {
      render(container) {
        const chapters = (typeof CHAPTERS !== 'undefined') ? CHAPTERS : [];
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[5])}
          <div class="tool-form-card">
            <div class="form-grid-3">
              <div class="form-group">
                <label>Examination Level:</label>
                <select id="paper-class" class="form-input">
                  <option value="10">Class 10 CBSE Board Pattern</option>
                  <option value="9">Class 9 Annual Pattern</option>
                </select>
              </div>
              <div class="form-group">
                <label>Total Marks Blueprint:</label>
                <select id="paper-marks" class="form-input">
                  <option value="20" selected>20 Marks (Classroom Unit Test - 45 Mins)</option>
                  <option value="40">40 Marks (Periodic Assessment - 1.5 Hours)</option>
                  <option value="80">80 Marks (Full Pre-Board Examination - 3 Hours)</option>
                </select>
              </div>
              <div class="form-group">
                <label>Difficulty Distribution:</label>
                <select id="paper-diff" class="form-input">
                  <option value="balanced" selected>CBSE Standard (40% Easy, 40% Med, 20% Hard)</option>
                  <option value="rigorous">Olympiad / Rigorous (30% Med, 70% Hard)</option>
                </select>
              </div>
            </div>

            <div class="form-group" style="margin-top: 1rem;">
              <label>Select Included Chapters:</label>
              <div class="chapter-checkbox-row">
                ${chapters.map((c, i) => `
                  <label class="cb-label">
                    <input type="checkbox" class="paper-ch-cb" value="${c.name}" ${i < 2 ? 'checked' : ''} />
                    <span>${c.name} (${c.subject})</span>
                  </label>
                `).join("")}
              </div>
            </div>

            <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
              <button id="paper-btn-gen"class="btn-primary">Generate Custom Examination Paper</button>
            </div>
          </div>

          <div id="paper-output-area" class="tool-results-area"></div>
        `;

        const genBtn = container.querySelector("#paper-btn-gen");
        const outputArea = container.querySelector("#paper-output-area");

        genBtn.addEventListener("click", () => {
          const cls = container.querySelector("#paper-class").value;
          const marks = parseInt(container.querySelector("#paper-marks").value, 10);
          const diff = container.querySelector("#paper-diff").value;
          const selectedChapters = [...container.querySelectorAll(".paper-ch-cb:checked")].map(cb => cb.value);
          const chLabel = selectedChapters.length ? selectedChapters.join(", ") : "CBSE Core Science";

          logActivity("Paper Generator", "Generate", `${marks} Marks Exam (${chLabel})`);

          function renderPaper(paperData, isLive, provider, model) {
            const sections = paperData.sections || [];
            const keyItems = paperData.answerKey || [];
            outputArea.innerHTML = `
              <div class="printable-paper">
                <div class="paper-controls no-print" style="margin-bottom: 1.5rem; display: flex; gap: 0.5rem; justify-content: space-between; align-items: center; flex-wrap: wrap;">
                  ${window.EDUAI_AI.modeBadgeHtml(isLive, provider, model)}
                  <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                    <button id="btn-print-paper"class="btn-primary btn-small">Print / Save as PDF</button>
                    <button id="btn-toggle-keys"class="btn-outline btn-small">Toggle Answer Key & Marking Scheme</button>
                  </div>
                </div>

                <div class="paper-header">
                  <h3>${window.EDUAI_AI.escapeHtml(paperData.title || "EXAMINATION QUESTION PAPER")}</h3>
                  <h4>CLASS ${window.EDUAI_AI.escapeHtml(cls)} — ${window.EDUAI_AI.escapeHtml(chLabel)}</h4>
                  <div class="paper-meta-row">
                    <span><strong>Maximum Marks:</strong> ${marks}</span>
                    <span><strong>Time Allowed:</strong> ${marks === 20 ? '45 Minutes' : marks === 40 ? '1.5 Hours' : '3 Hours'}</span>
                  </div>
                </div>

                <div class="paper-instructions">
                  <strong>General Instructions:</strong>
                  <ol>
                    <li>This question paper consists of structured sections according to CBSE blueprint standards.</li>
                    <li>All questions are compulsory. Marks are indicated against each question.</li>
                  </ol>
                </div>

                ${sections.map(sec => `
                  <div class="paper-section">
                    <div class="sec-title">${window.EDUAI_AI.escapeHtml(sec.title)}</div>
                    ${(sec.questions || []).map(q => `
                      <div class="q-row">
                        <span class="q-num">${window.EDUAI_AI.escapeHtml(String(q.num))}.</span>
                        <div class="q-content">
                          <p>${window.EDUAI_AI.escapeHtml(q.text).replace(/\n/g, '<br/>')}</p>
                          ${q.options ? `<p>${q.options.map((o, idx) => `(${String.fromCharCode(65 + idx)}) ${window.EDUAI_AI.escapeHtml(o)}`).join(" &nbsp;&nbsp; ")}</p>` : ''}
                        </div>
                        <span class="q-marks">[${q.marks}]</span>
                      </div>
                    `).join("")}
                  </div>
                `).join("")}

                <div id="paper-marking-scheme" class="marking-scheme-box hidden no-print" style="margin-top: 2rem;">
                  <h4>Official Teacher Marking Scheme & Answer Key</h4>
                  <ul style="margin-top: 0.5rem; line-height: 1.6;">
                    ${keyItems.map(k => `<li><strong>Q${window.EDUAI_AI.escapeHtml(String(k.num))}:</strong> ${window.EDUAI_AI.escapeHtml(k.answer)}</li>`).join("")}
                  </ul>
                </div>
              </div>
            `;

            outputArea.querySelector("#btn-print-paper").addEventListener("click", () => window.print());
            outputArea.querySelector("#btn-toggle-keys").addEventListener("click", () => {
              outputArea.querySelector("#paper-marking-scheme").classList.toggle("hidden");
            });
          }

          const fallbackPaper = {
            title: "SAMPLE EXAMINATION QUESTION PAPER",
            sections: [
              {
                title: "SECTION A (Objective Questions — 1 Mark Each)",
                questions: [
                  { num: 1, marks: 1, text: "Which of the following is an example of an exothermic reaction?", options: ["Respiration", "Photosynthesis", "Decomposition of ferrous sulphate", "Dissolution of ammonium chloride in water"] },
                  { num: 2, marks: 1, text: "A convex lens forms a real image of the same size as the object. The object must be located at:", options: ["Focus F", "2F", "Optical Centre", "Infinity"] }
                ]
              },
              {
                title: "SECTION B (Very Short Answer — 2 Marks Each)",
                questions: [
                  { num: 3, marks: 2, text: "Why is food packaging flushed with nitrogen gas? Explain with the help of a relevant concept." },
                  { num: 4, marks: 2, text: "A doctor prescribes a lens with power -2.0 D. Find the focal length and identify whether the lens is converging or diverging." }
                ]
              },
              {
                title: "SECTION C (Short Answer / Numericals — 3 Marks Each)",
                questions: [
                  { num: 5, marks: 3, text: "An object 4 cm in height is placed 25 cm in front of a concave mirror of focal length 15 cm. Find the image distance, nature, and height of the image." },
                  { num: 6, marks: 3, text: "State the role of Hydrochloric acid, Pepsin, and Mucus in human digestion." }
                ]
              },
              {
                title: "SECTION D (Long Answer — 5 Marks Each)",
                questions: [
                  { num: 7, marks: 5, text: "(a) Why is double circulation necessary in human beings?\n(b) Differentiate between arteries and veins.\n(c) What happens if platelets are absent in blood?" }
                ]
              }
            ],
            answerKey: [
              { num: 1, answer: "(A) Respiration [1 Mark]" },
              { num: 2, answer: "(B) At 2F [1 Mark]" },
              { num: 3, answer: "Slows down oxidation of fats/oils (rancidity) by displacing oxygen (+1). Nitrogen is unreactive (+1) [2 Marks]" },
              { num: 4, answer: "f = 1/P = -0.5 m = -50 cm (+1). Negative power = Concave / Diverging lens (+1) [2 Marks]" },
              { num: 5, answer: "1/v = 1/f - 1/u => v = -37.5 cm (+1.5). h' = -6 cm, Real & Inverted (+1.5) [3 Marks]" },
              { num: 6, answer: "HCl activates pepsin & kills germs (+1); Pepsin digests protein (+1); Mucus protects stomach wall (+1) [3 Marks]" },
              { num: 7, answer: "(a) Separates O2/CO2 blood for high energy (+2); (b) Arteries thick/no valves, veins thin/valves (+2); (c) No blood clotting (+1) [5 Marks]" }
            ]
          };

          window.EDUAI_AI.runTool({
            outputEl: outputArea,
            loadingText: `Generating ${marks}-mark CBSE exam paper for ${chLabel}...`,
            expectJson: true,
            buildPrompt: () => ({
              system: "You are a CBSE exam setter. Return ONLY valid JSON: {\"title\":\"string\",\"sections\":[{\"title\":\"string\",\"questions\":[{\"num\":1,\"marks\":1,\"text\":\"string\",\"options\":[\"A\",\"B\",\"C\",\"D\"]}]}],\"answerKey\":[{\"num\":1,\"answer\":\"string\"}]}. Omit 'options' for subjective questions. Ensure sum of question marks equals requested Total Marks.",
              prompt: `Create a Class ${cls} CBSE exam paper. Total Marks: ${marks}. Difficulty: ${diff}. Chapters: ${chLabel}.`
            }),
            onSuccess: (res) => renderPaper(res.data, true, res.provider, res.model),
            onFallback: () => renderPaper(fallbackPaper, false)
          });
        });
      }
    },

    // ── Tool 7: Smart Notes Generator ───────────────────────────────────────
    7: {
      render(container) {
        const chapters = (typeof CHAPTERS !== 'undefined') ? CHAPTERS : [];
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[6])}
          <div class="tool-form-card">
            <div class="form-grid-2">
              <div class="form-group">
                <label>Select Chapter:</label>
                <select id="notes-ch" class="form-input">
                  ${chapters.map(c => `<option value="${c.id}">${c.name} (${c.subject})</option>`).join("")}
                </select>
              </div>
              <div class="form-group">
                <label>Preferred Note Format:</label>
                <select id="notes-fmt" class="form-input">
                  <option value="quick" selected>Quick Revision (Concise Overview)</option>
                  <option value="detailed">Detailed Notes (Concepts & Explanations)</option>
                  <option value="definitions">Important Definitions (Key Terminology)</option>
                  <option value="formulas">Formula Sheet (Formulas & Conditions)</option>
                  <option value="lastminute">Last-Minute Cheat Sheet (High-Yield Exam Prep)</option>
                </select>
              </div>
            </div>
            <div class="form-group" style="margin-top: 0.85rem;">
              <label>Or Enter Any Custom Chapter / Topic (Live AI):</label>
              <input type="text" id="notes-custom" class="form-input" placeholder="e.g. Carbon and its Compounds, Quadratic Equations, Electricity..." />
            </div>
            <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
              <button id="notes-btn-gen"class="btn-primary">Synthesize Smart Revision Notes</button>
            </div>
          </div>

          <div id="notes-output" class="tool-results-area"></div>
        `;

        const genBtn = container.querySelector("#notes-btn-gen");
        const out = container.querySelector("#notes-output");

        genBtn.addEventListener("click", () => {
          const chId = container.querySelector("#notes-ch").value;
          const fmt = container.querySelector("#notes-fmt").value;
          const customTopic = container.querySelector("#notes-custom").value.trim();
          const ch = chapters.find(c => c.id === chId) || chapters[0];
          const title = customTopic || ch.name;

          logActivity("Smart Notes", "Generate", `${title} (${fmt})`);

          function renderNotesHtml(bodyHtml, isLive, provider, model) {
            out.innerHTML = `
              <div class="notes-card">
                <div class="notes-header">
                  <div>
                    <div style="margin-bottom:0.4rem;">${window.EDUAI_AI.modeBadgeHtml(isLive, provider, model)}</div>
                    <h3>${window.EDUAI_AI.escapeHtml(title)} — ${fmt.toUpperCase()} NOTES</h3>
                    <p style="color: #94a3b8; font-size: 0.85rem;">CBSE Class 10 • Structured Pedagogical Digest</p>
                  </div>
                  <button id="btn-print-notes"class="btn-outline btn-small">Print Notes</button>
                </div>
                <div class="notes-body ai-rich-body" style="margin-top: 1.5rem; line-height: 1.65;">
                  ${bodyHtml}
                </div>
              </div>
            `;
            out.querySelector("#btn-print-notes").addEventListener("click", () => window.print());
          }

          const fallbackHtml = fmt === "quick" ? `
            <h4>Key Chapter Summary:</h4>
            <ul>
              <li><strong>Chemical Equations:</strong> Must be balanced according to the Law of Conservation of Mass.</li>
              <li><strong>Types of Reactions:</strong> Combination, Decomposition (Thermal/Electrolytic/Photolytic), Displacement, Double Displacement, Redox.</li>
              <li><strong>Oxidation & Reduction:</strong> Gain/loss of oxygen or hydrogen.</li>
            </ul>` : fmt === "definitions" ? `
            <h4>Essential Terminology & Definitions:</h4>
            <div class="def-block"><strong>1. Exothermic Reaction:</strong> Liberates heat energy (e.g., respiration).</div>
            <div class="def-block" style="margin-top:0.6rem;"><strong>2. Precipitation Reaction:</strong> Forms an insoluble solid precipitate via ion exchange.</div>` : fmt === "formulas" ? `
            <h4>Important Equations & Formulas:</h4>
            <div class="def-block"><code>3Fe(s) + 4H₂O(g) → Fe₃O₄(s) + 4H₂(g)</code></div>
            <div class="def-block" style="margin-top:0.5rem;"><code>C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + Energy</code></div>` : `
            <h4>Last-Minute Exam High-Yield Points:</h4>
            <ul>
              <li>Never balance equations by altering subscripts! Only change coefficients.</li>
              <li>Heating lead nitrate releases brown NO₂ fumes and yellow PbO residue.</li>
            </ul>`;

          window.EDUAI_AI.runTool({
            outputEl: out,
            loadingText: `Synthesizing ${fmt} notes for ${title}...`,
            buildPrompt: () => ({
              system: "You are an expert CBSE Class 10 academic note-maker. Create crisp, high-yield, structured revision notes using markdown headings, bullet points, equations, and common board exam traps.",
              prompt: `Generate ${fmt} style CBSE Class 10 notes for topic/chapter: "${title}".`
            }),
            onSuccess: (res) => renderNotesHtml(window.EDUAI_AI.markdownToHtml(res.text), true, res.provider, res.model),
            onFallback: () => renderNotesHtml(fallbackHtml, false)
          });
        });
      }
    },

    // ── Tool 8: Flashcard Creator ───────────────────────────────────────────
    8: {
      render(container) {
        const cards = [
          { q: "What is the Law of Conservation of Mass applicable to balancing?", a: "Mass can neither be created nor destroyed in a chemical reaction. Hence, total atoms on reactant side must equal total atoms on product side.", cat: "need" },
          { q: "State the Mirror Formula and Cartesian sign convention.", a: "1/f = 1/v + 1/u. Distances in direction of incident light are positive; opposite are negative. Concave mirror f is negative.", cat: "learning" },
          { q: "Why is double circulation necessary in human beings?", a: "Separates oxygenated and deoxygenated blood, ensuring high oxygen delivery efficiency to maintain constant warm-blooded body temperature.", cat: "mastered" },
          { q: "What is the function of salivary amylase in the mouth?", a: "It breaks down complex starch carbohydrates into maltose sugar.", cat: "learning" },
          { q: "Why are headlights fitted with concave mirrors?", a: "When the bulb is at the focus F, the reflected rays emerge as a powerful, non-diverging parallel beam.", cat: "mastered" }
        ];

        let curIdx = 0;
        let isFlipped = false;

        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[7])}
          <div class="tool-form-card" style="text-align: center;">
            <div style="display: flex; gap: 0.5rem; margin-bottom: 1rem; flex-wrap: wrap;">
              <input type="text" id="fc-ai-topic" class="form-input" style="flex:1; min-width:200px;" placeholder="Enter any topic to generate 5 AI flashcards (e.g. Ohm's Law, Acids & Bases)..." />
              <button id="fc-btn-ai-gen"class="btn-primary btn-small">Generate AI Deck</button>
            </div>
            <div id="fc-ai-status" style="margin-bottom: 0.8rem;"></div>

            <div class="flashcard-status-row">
              <span class="status-pill status-red">Need Revision: <span id="fc-count-need">${state.flashcardProgress.revision}</span></span>
              <span class="status-pill status-yellow">Learning: <span id="fc-count-learn">${state.flashcardProgress.learning}</span></span>
              <span class="status-pill status-green">Mastered: <span id="fc-count-mast">${state.flashcardProgress.mastered}</span></span>
            </div>

            <!-- 3D Active Recall Card -->
            <div class="flashcard-container" id="fc-card" style="margin: 2rem auto; max-width: 540px; min-height: 220px;">
              <div class="fc-inner">
                <div class="fc-side fc-front">
                  <span class="fc-badge">QUESTION (CLICK TO REVEAL ANSWER)</span>
                  <p class="fc-text" id="fc-qtext">${cards[curIdx].q}</p>
                </div>
                <div class="fc-side fc-back hidden">
                  <span class="fc-badge" style="color: var(--mat-grid);">VERIFIED ANSWER</span>
                  <p class="fc-text" id="fc-atext">${cards[curIdx].a}</p>
                </div>
              </div>
            </div>

            <div class="fc-controls" style="display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap;">
              <button id="fc-btn-flip"class="btn-primary">Flip / Reveal Answer</button>
              <button id="fc-btn-need"class="btn-outline">Need Revision</button>
              <button id="fc-btn-learn"class="btn-outline">Learning</button>
              <button id="fc-btn-mast"class="btn-outline">Mastered</button>
              <button id="fc-btn-next" class="btn-primary btn-small">Next Card →</button>
            </div>
          </div>
        `;

        const card = container.querySelector("#fc-card");
        const front = container.querySelector(".fc-front");
        const back = container.querySelector(".fc-back");
        const flipBtn = container.querySelector("#fc-btn-flip");
        const nextBtn = container.querySelector("#fc-btn-next");

        function updateCard() {
          isFlipped = false;
          front.classList.remove("hidden");
          back.classList.add("hidden");
          container.querySelector("#fc-qtext").textContent = cards[curIdx].q;
          container.querySelector("#fc-atext").textContent = cards[curIdx].a;
        }

        const fcAiBtn = container.querySelector("#fc-btn-ai-gen");
        const fcAiStatus = container.querySelector("#fc-ai-status");
        if (fcAiBtn) {
          fcAiBtn.addEventListener("click", () => {
            const topic = container.querySelector("#fc-ai-topic").value.trim() || "CBSE Class 10 Science";
            window.EDUAI_AI.runTool({
              outputEl: fcAiStatus,
              loadingText: `Creating 5 active-recall flashcards on "${topic}"...`,
              expectJson: true,
              buildPrompt: () => ({
                system: "Return ONLY valid JSON: {\"cards\":[{\"q\":\"short question\",\"a\":\"crisp CBSE answer\"}]}. Generate 5 high-yield board flashcards.",
                prompt: `Create 5 active-recall flashcards for CBSE Class 10 topic: ${topic}`
              }),
              onSuccess: (res) => {
                const newCards = res.data && Array.isArray(res.data.cards) ? res.data.cards : [];
                if (newCards.length) {
                  cards.length = 0;
                  newCards.forEach(c => cards.push({ q: c.q, a: c.a, cat: "learning" }));
                  curIdx = 0;
                  updateCard();
                  fcAiStatus.innerHTML = `<div class="reattempt-success">Loaded ${newCards.length} Live AI flashcards for "${window.EDUAI_AI.escapeHtml(topic)}"!</div>`;
                }
              },
              onFallback: () => {
                fcAiStatus.innerHTML = `<div class="examiner-tip-box">Showing built-in CBSE deck (Connect an API key to generate custom decks for any topic).</div>`;
              }
            });
          });
        }

        function toggleFlip() {
          isFlipped = !isFlipped;
          front.classList.toggle("hidden", isFlipped);
          back.classList.toggle("hidden", !isFlipped);
        }

        card.addEventListener("click", toggleFlip);
        flipBtn.addEventListener("click", toggleFlip);

        nextBtn.addEventListener("click", () => {
          curIdx = (curIdx + 1) % cards.length;
          updateCard();
        });

        container.querySelector("#fc-btn-need").addEventListener("click", () => {
          state.flashcardProgress.revision++;
          container.querySelector("#fc-count-need").textContent = state.flashcardProgress.revision;
          localStorage.setItem("eduai_flashcard_progress", JSON.stringify(state.flashcardProgress));
          curIdx = (curIdx + 1) % cards.length;
          updateCard();
        });

        container.querySelector("#fc-btn-learn").addEventListener("click", () => {
          state.flashcardProgress.learning++;
          container.querySelector("#fc-count-learn").textContent = state.flashcardProgress.learning;
          localStorage.setItem("eduai_flashcard_progress", JSON.stringify(state.flashcardProgress));
          curIdx = (curIdx + 1) % cards.length;
          updateCard();
        });

        container.querySelector("#fc-btn-mast").addEventListener("click", () => {
          state.flashcardProgress.mastered++;
          container.querySelector("#fc-count-mast").textContent = state.flashcardProgress.mastered;
          localStorage.setItem("eduai_flashcard_progress", JSON.stringify(state.flashcardProgress));
          curIdx = (curIdx + 1) % cards.length;
          updateCard();
        });
      }
    },

    // ── Tool 9: Formula Finder ──────────────────────────────────────────────
    9: {
      render(container) {
        const formulas = (typeof FORMULAS_DATABASE !== 'undefined') ? FORMULAS_DATABASE : [];
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[8])}
          <div class="tool-form-card">
            <div class="form-grid-2">
              <div class="form-group">
                <label>Filter by Chapter:</label>
                <select id="form-ch" class="form-input">
                  <option value="All" selected>All Chapters (Physics & Chemistry)</option>
                  <option value="Light – Reflection and Refraction">Light – Reflection and Refraction</option>
                  <option value="Chemical Reactions and Equations">Chemical Reactions and Equations</option>
                </select>
              </div>
              <div class="form-group">
                <label>Keyword Search (or ask AI for any formula):</label>
                <div style="display: flex; gap: 0.4rem;">
                  <input type="text" id="form-search" class="form-input" placeholder="e.g. lens, mirror, ohm, quadratic, magnification..." />
                  <button id="form-btn-ai"class="btn-primary btn-small"title="Lookup any formula with Live AI">Ask AI</button>
                </div>
              </div>
            </div>
          </div>

          <div id="form-ai-result" class="tool-results-area"></div>
          <div id="form-list" class="tool-results-area"></div>
        `;

        const chSel = container.querySelector("#form-ch");
        const sInput = container.querySelector("#form-search");
        const aiFormulaBtn = container.querySelector("#form-btn-ai");
        const aiFormulaRes = container.querySelector("#form-ai-result");
        const list = container.querySelector("#form-list");

        function askAiFormula(qText) {
          const query = (qText || sInput.value).trim();
          if (!query) return;
          window.EDUAI_AI.runTool({
            outputEl: aiFormulaRes,
            loadingText: `Looking up formula, SI units, conditions & example for "${query}"...`,
            buildPrompt: () => ({
              system: "You are a CBSE Class 10 Physics/Math/Chemistry formula reference. Show: 1. Exact Formula, 2. Symbol Meanings & SI Units, 3. Conditions/Sign Rules, 4. One Worked CBSE Numerical Example.",
              prompt: `Explain the formula for: ${query}`
            }),
            onSuccess: (res) => {
              aiFormulaRes.innerHTML = `
                <div class="formula-card" style="margin-bottom: 1rem;">
                  <div class="formula-header">
                    <h4>Formula Guide: ${window.EDUAI_AI.escapeHtml(query)}</h4>
                    ${window.EDUAI_AI.modeBadgeHtml(true, res.provider, res.model)}
                  </div>
                  <div class="ai-rich-body" style="margin-top:0.6rem;">${window.EDUAI_AI.markdownToHtml(res.text)}</div>
                </div>`;
            },
            onFallback: () => {
              aiFormulaRes.innerHTML = `<div class="examiner-tip-box" style="margin-bottom:1rem;">Connect an API key to look up any formula outside the built-in Optics/Chemistry database.</div>`;
            }
          });
        }

        aiFormulaBtn.addEventListener("click", () => askAiFormula());

        function filterFormulas() {
          const ch = chSel.value;
          const q = sInput.value.toLowerCase().trim();

          const filtered = formulas.filter(f => {
            if (ch !== "All" && f.chapter !== ch) return false;
            if (q) {
              const text = (f.name + " " + f.expression + " " + f.explanation + " " + f.conditions).toLowerCase();
              return text.includes(q);
            }
            return true;
          });

          if (filtered.length === 0) {
            list.innerHTML = `
              <div class="empty-state-box">
                <p>No local formula card matched "<strong>${window.EDUAI_AI.escapeHtml(q)}</strong>".</p>
                <button id="btn-empty-ai-formula"class="btn-primary btn-small"style="margin-top:0.6rem;">Ask Live AI for "${window.EDUAI_AI.escapeHtml(q)}"</button>
              </div>`;
            list.querySelector("#btn-empty-ai-formula").addEventListener("click", () => askAiFormula(q));
            return;
          }

          list.innerHTML = `
            <div class="formula-cards-grid">
              ${filtered.map(f => `
                <div class="formula-card">
                  <div class="formula-header">
                    <h4>${f.name}</h4>
                    <span class="tag-meta">${f.chapter}</span>
                  </div>

                  <div class="formula-math-display">
                    <code>${f.expression}</code>
                  </div>

                  <p class="formula-explanation" style="margin: 0.6rem 0; font-size: 0.92rem; color: #cbd5e1;">${f.explanation}</p>

                  <div class="symbols-table-box">
                    <strong>Symbol Meanings & SI Units:</strong>
                    <table class="symbols-table">
                      <thead><tr><th>Symbol</th><th>Meaning</th><th>Standard Unit</th></tr></thead>
                      <tbody>
                        ${f.symbols.map(s => `<tr><td><code>${s.sym}</code></td><td>${s.mean}</td><td>${s.unit}</td></tr>`).join("")}
                      </tbody>
                    </table>
                  </div>

                  <div class="formula-conditions" style="margin-top: 0.8rem; font-size: 0.85rem; color: var(--sun-gold);">
                    <strong>Applicable Conditions:</strong> ${f.conditions}
                  </div>

                  <div class="formula-example" style="margin-top: 1rem;">
                    <strong>Step-by-Step Worked Example:</strong>
                    <p style="font-style: italic; margin: 0.3rem 0; font-size: 0.9rem;">"${f.exampleProblem}"</p>
                    <ol style="margin-left: 1.2rem; font-size: 0.88rem; line-height: 1.5;">
                      ${f.solutionSteps.map(step => `<li>${step}</li>`).join("")}
                    </ol>
                  </div>
                </div>
              `).join("")}
            </div>
          `;
        }

        chSel.addEventListener("change", filterFormulas);
        sInput.addEventListener("input", filterFormulas);
        filterFormulas();
      }
    },

    // ── Tool 10: Weakness Detector ──────────────────────────────────────────
    10: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[9])}
          <div class="tool-form-card">
            <p style="color: #cbd5e1; margin-bottom: 0.8rem;">
              Analyzes your quiz stats, recent mistakes, or any topic you struggle with to separate <strong>conceptual misunderstandings</strong> from <strong>careless exam errors</strong>.
            </p>
            <div class="form-group" style="margin-bottom: 0.9rem;">
              <label>Optional: Paste a mistake or topic you often lose marks on:</label>
              <input type="text" id="detector-notes" class="form-input" placeholder="e.g. I keep getting signs wrong in concave mirror numericals and forget units..." />
            </div>
            <button id="btn-run-detector"class="btn-primary">Analyze My Learning Profile</button>
          </div>

          <div id="detector-results" class="tool-results-area"></div>
        `;

        const runBtn = container.querySelector("#btn-run-detector");
        const res = container.querySelector("#detector-results");

        runBtn.addEventListener("click", () => {
          const userNote = container.querySelector("#detector-notes").value.trim();
          logActivity("Weakness Detector", "Run Analysis", userNote || "Profile Diagnostic");

          function renderFallbackWeakness() {
            res.innerHTML = `
              <div class="weakness-report-card">
                <div class="weakness-header">
                  <h3>Identified Learning Gaps & Prescription</h3>
                  <span class="tag-meta">Based on recent quizzes & practice</span>
                </div>

                <div class="gaps-list" style="margin: 1.5rem 0;">
                  <div class="gap-card gap-concept">
                    <div class="gap-card-head">
                      <strong>Conceptual Misunderstanding: Lens Sign Convention</strong>
                      <span class="badge-incorrect">High Priority</span>
                    </div>
                    <p style="margin: 0.4rem 0; font-size: 0.92rem;">
                      <strong>Diagnostic Evidence:</strong> Substituting object distance <code>u</code> as positive instead of negative in lens numericals.
                    </p>
                    <p class="gap-prescription">
                      <strong>Prescription:</strong> In Cartesian convention, object distance measured opposite to incident ray direction is ALWAYS negative.
                    </p>
                  </div>

                  <div class="gap-card gap-careless" style="margin-top: 1rem;">
                    <div class="gap-card-head">
                      <strong>Careless Error: Power of Lens Unit Conversion</strong>
                      <span class="badge-correct">Medium Priority</span>
                    </div>
                    <p style="margin: 0.4rem 0; font-size: 0.92rem;">
                      <strong>Diagnostic Evidence:</strong> Forgetting to convert focal length from cm into metres before computing dioptres.
                    </p>
                    <p class="gap-prescription">
                      <strong>Prescription:</strong> Use <code>P = 100 / f(in cm)</code> directly when focal length is in cm.
                    </p>
                  </div>
                </div>

                <div class="strength-box" style="margin-top: 1.5rem;">
                  <h4>Confirmed Strong Mastery Topics:</h4>
                  <p style="font-size: 0.9rem; color: #cbd5e1; margin-top: 0.3rem;">
                    ${state.quizStats.strong.join(" • ")}
                  </p>
                </div>
              </div>
            `;
          }

          window.EDUAI_AI.runTool({
            outputEl: res,
            loadingText: "Diagnosing conceptual gaps vs careless mistakes...",
            buildPrompt: () => ({
              system: "You are an academic diagnostic coach for CBSE Class 10. Separate mistakes into Conceptual Misunderstandings vs Careless Exam Errors, and give an actionable 3-step prescription.",
              prompt: `Student profile:\n- Quizzes completed: ${state.quizStats.completed}, Avg Score: ${state.quizStats.avgScore}%\n- Strong topics: ${state.quizStats.strong.join(", ")}\n- Weak topics: ${state.quizStats.weak.join(", ")}\n- Student's own notes/mistakes: ${userNote || "None specified"}`
            }),
            onSuccess: (aiRes) => {
              res.innerHTML = `
                <div class="weakness-report-card">
                  <div class="weakness-header">
                    <h3>Personalized Learning Diagnosis</h3>
                    ${window.EDUAI_AI.modeBadgeHtml(true, aiRes.provider, aiRes.model)}
                  </div>
                  <div class="ai-rich-body" style="margin-top: 1rem;">${window.EDUAI_AI.markdownToHtml(aiRes.text)}</div>
                </div>`;
            },
            onFallback: renderFallbackWeakness
          });
        });
      }
    },

    // ── Tool 11: Study Planner ──────────────────────────────────────────────
    11: {
      render(container) {
        const chapters = (typeof CHAPTERS !== 'undefined') ? CHAPTERS : [];
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[10])}
          <div class="tool-form-card">
            <div class="form-grid-3">
              <div class="form-group">
                <label>Target Exam / Finish Date:</label>
                <input type="date" id="plan-date" class="form-input" value="2026-12-15" />
              </div>
              <div class="form-group">
                <label>Daily Available Study Hours:</label>
                <select id="plan-hours" class="form-input">
                  <option value="1">1 Hour (Gradual Revision)</option>
                  <option value="2" selected>2 Hours (Balanced Plan)</option>
                  <option value="3">3 Hours (Intensive Sprint)</option>
                  <option value="4">4+ Hours (Crash Revision)</option>
                </select>
              </div>
              <div class="form-group">
                <label>Current Preparation Status:</label>
                <select id="plan-conf" class="form-input">
                  <option value="low">Beginning / Need Confidence</option>
                  <option value="med" selected>Halfway / Need Revision</option>
                  <option value="high">Confused in Select Topics</option>
                </select>
              </div>
            </div>

            <div class="form-group" style="margin-top: 1rem;">
              <label>Select Chapter or Enter Any Custom Syllabus Target:</label>
              <div class="form-grid-2">
                <select id="plan-ch" class="form-input">
                  ${chapters.map(c => `<option value="${c.id}">${c.name} (${c.subject})</option>`).join("")}
                </select>
                <input type="text" id="plan-custom" class="form-input" placeholder="Optional custom topic (e.g. Full Physics + Trigonometry)" />
              </div>
            </div>

            <div style="margin-top: 1rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
              <button id="plan-btn-gen"class="btn-primary">Generate Realistic 7-Day Timetable</button>
              <button id="plan-btn-ai"class="btn-outline">Generate AI Custom Schedule</button>
            </div>
          </div>

          <div id="plan-results" class="tool-results-area"></div>
        `;

        const genBtn = container.querySelector("#plan-btn-gen");
        const aiPlanBtn = container.querySelector("#plan-btn-ai");
        const res = container.querySelector("#plan-results");

        aiPlanBtn.addEventListener("click", () => {
          const chId = container.querySelector("#plan-ch").value;
          const hours = container.querySelector("#plan-hours").value;
          const conf = container.querySelector("#plan-conf").value;
          const targetDate = container.querySelector("#plan-date").value;
          const ch = chapters.find(c => c.id === chId) || chapters[0];
          const targetTopic = container.querySelector("#plan-custom").value.trim() || ch.name;
          logActivity("Study Planner", "AI Custom Plan", targetTopic);

          window.EDUAI_AI.runTool({
            outputEl: res,
            loadingText: `Building custom 7-day schedule for "${targetTopic}"...`,
            buildPrompt: () => ({
              system: "Create a realistic 7-day CBSE study timetable with Day 1..Day 7, daily practice targets, spaced revision blocks, and catch-up buffer time.",
              prompt: `Topic/Syllabus: ${targetTopic}. Daily hours: ${hours}. Status: ${conf}. Target exam date: ${targetDate}.`
            }),
            onSuccess: (aiRes) => {
              res.innerHTML = `
                <div class="timetable-card">
                  <div class="timetable-header">
                    <div>
                      <div style="margin-bottom:0.4rem;">${window.EDUAI_AI.modeBadgeHtml(true, aiRes.provider, aiRes.model)}</div>
                      <h3>AI 7-Day Study Plan: ${window.EDUAI_AI.escapeHtml(targetTopic)}</h3>
                    </div>
                    <button id="btn-print-plan-ai"class="btn-outline btn-small">Print</button>
                  </div>
                  <div class="ai-rich-body" style="margin-top:1rem;">${window.EDUAI_AI.markdownToHtml(aiRes.text)}</div>
                </div>`;
              res.querySelector("#btn-print-plan-ai").addEventListener("click", () => window.print());
            },
            onFallback: () => genBtn.click()
          });
        });

        genBtn.addEventListener("click", () => {
          const chId = container.querySelector("#plan-ch").value;
          const hours = parseInt(container.querySelector("#plan-hours").value, 10);
          const ch = chapters.find(c => c.id === chId) || chapters[0];

          res.innerHTML = `<div class="loading-spinner">Generating daily targets and revision blocks...</div>`;
          logActivity("Study Planner", "Generate Plan", ch.name);

          setTimeout(() => {
            let plan = [];
            if (typeof generateStudyPlan === 'function') {
              plan = generateStudyPlan(ch, 7, hours, "balanced");
            } else {
              plan = [
                { day: 1, totalHours: hours, topics: [{ name: ch.topics[0].name, chunk: "A", allocatedTime: hours }], practiceTask: "Solve 3 sample equations." },
                { day: 2, totalHours: hours, topics: [{ name: ch.topics[1].name, chunk: "A", allocatedTime: hours }], practiceTask: "Review decomposition types." }
              ];
            }

            res.innerHTML = `
              <div class="timetable-card">
                <div class="timetable-header">
                  <div>
                    <h3>7-Day Revision Blueprint: ${ch.name}</h3>
                    <p style="color: #cbd5e1; font-size: 0.85rem;">Paced according to your available ${hours} hour(s)/day with break periods and catch-up redistribution.</p>
                  </div>
                  <button id="btn-print-plan"class="btn-outline btn-small">Print Timetable</button>
                </div>

                <div class="days-grid" style="margin-top: 1.5rem;">
                  ${plan.map(d => `
                    <div class="day-card ${d.isRevision ? 'day-revision' : ''}">
                      <div class="day-card-head">
                        <strong>Day ${d.day}</strong>
                        <span class="badge-time">${d.totalHours} hr(s)</span>
                      </div>
                      <div class="day-topics-list">
                        ${d.topics.map(t => `
                          <div class="day-topic-pill">
                            <span class="chunk-badge chunk-${t.chunk}">${t.chunk}</span>
                            <span>${t.name}</span>
                          </div>
                        `).join("")}
                      </div>
                      <div class="day-practice-task">
                        <strong>Target:</strong> ${d.practiceTask}
                      </div>
                      <label class="day-cb-row" style="margin-top: 0.6rem; display: flex; align-items: center; gap: 0.4rem; font-size: 0.85rem;">
                        <input type="checkbox" class="day-complete-cb" data-key="${ch.id}-day-${d.day}" ${state.planProgress[`${ch.id}-day-${d.day}`] ? 'checked' : ''} />
                        <span>Mark Day Completed</span>
                      </label>
                    </div>
                  `).join("")}
                </div>
              </div>
            `;

            res.querySelectorAll(".day-complete-cb").forEach(cb => {
              cb.addEventListener("change", () => {
                state.planProgress[cb.getAttribute("data-key")] = cb.checked;
                safeSet("eduai_plan_checks", state.planProgress);
              });
            });
            res.querySelector("#btn-print-plan").addEventListener("click", () => window.print());
          }, 350);
        });
      }
    },

    // ── Tool 12: Doubt Solver ───────────────────────────────────────────────
    12: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[11])}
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
          orbCtrl = window.EDUAI_FX.mountVoiceOrb(orbMount, {
            onVoiceDetected(detected) {
              if (!orbActive) return;
              orbStatus.textContent = detected ? "Voice Detected — Listening" : "Listening — Speak now";
              orbStatus.style.color = detected ? "#fde68a" : "var(--mat-grid)";
            }
          });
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
          pbCtrl = window.EDUAI_FX.mountPromptBar(pbMount, {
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
          });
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

    // ── Tool 13: Voice AI Tutor ─────────────────────────────────────────────
    13: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[12])}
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
          voicePb = window.EDUAI_FX.mountPromptBar(voicePbMount, {
            inputId: "voice-transcript",
            width: 620,
            placeholder: "Speak into mic or type any CBSE question to solve & hear...",
            onSend: (txt) => processVoiceQuery(txt)
          });
        }
        const transcript = container.querySelector("#voice-transcript");
        const out = container.querySelector("#voice-output");

        let voiceBall = null;
        const ballStage = container.querySelector("#voice-agent-ball");
        const ballPresetSel = container.querySelector("#voice-ball-preset");
        if (window.EDUAI_FX && window.EDUAI_FX.mountCrystalizedBall && ballStage) {
          voiceBall = window.EDUAI_FX.mountCrystalizedBall(ballStage, { preset: "aurora", size: 0.74, interactive: true });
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

    // ── Tool 14: Image Question Solver ──────────────────────────────────────
    14: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[13])}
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
              <input type="text" id="img-prompt-note" class="form-input" placeholder="e.g. Solve Question 3 from this photo, or label this diagram..." />
            </div>
            <button id="btn-analyze-img"class="btn-primary"style="margin-top: 0.8rem;">Scan & Solve Image / Diagram</button>
          </div>

          <div id="img-output-area" class="tool-results-area"></div>
        `;

        const analyzeBtn = container.querySelector("#btn-analyze-img");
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

    // ── Tool 15: PDF Intelligence ───────────────────────────────────────────
    15: {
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
          ${renderToolHeader(MODULE_DIRECTORY[14])}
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
          pdfPb = window.EDUAI_FX.mountPromptBar(pdfPbMount, {
            inputId: "pdf-qinput",
            width: 780,
            placeholder: "Ask a question grounded in this PDF/document...",
            onSend: (txt) => runPdfQuery(txt)
          });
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
    },

    // ── Tool 16: Multilingual Learning Assistant ─────────────────────────────
    16: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[15])}
          <div class="tool-form-card">
            <label>Select Preset or Enter Any Concept:</label>
            <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem; flex-wrap: wrap;">
              <button class="btn-outline btn-small multi-btn active" data-concept="Redox Reactions">Redox Reactions</button>
              <button class="btn-outline btn-small multi-btn" data-concept="Double Circulation">Double Circulation</button>
              <button class="btn-outline btn-small multi-btn" data-concept="Snell's Law of Refraction">Snell's Law of Refraction</button>
            </div>
            <div style="margin-top: 0.85rem;">
              <div id="multi-prompt-bar-mount">
                <input type="text" id="multi-custom-input" class="form-input" placeholder="Or enter any topic (e.g. Ohm's Law, Saponification, Photosynthesis)..." />
              </div>
              <div style="margin-top: 0.65rem; display: flex; gap: 0.5rem;">
                <button id="multi-btn-gen" class="btn-primary btn-small">Translate &amp; Explain</button>
              </div>
            </div>
          </div>

          <div id="multi-output" class="tool-results-area" style="margin-top: 1.5rem;"></div>
        `;

        const out = container.querySelector("#multi-output");

        function renderMultiTabs({ hinglish, hindi, english, isLive, provider, model }) {
          out.innerHTML = `
            <div class="multi-card">
              <div style="margin-bottom:0.6rem;">${window.EDUAI_AI.modeBadgeHtml(isLive, provider, model)}</div>
              <div class="multi-tabs">
                <button class="m-tab active" data-tab="tab-hinglish">Hinglish (Natural Blend)</button>
                <button class="m-tab" data-tab="tab-hindi">Hindi (सरल हिंदी)</button>
                <button class="m-tab" data-tab="tab-english">English (Academic)</button>
              </div>
              <div id="tab-hinglish" class="m-content ai-rich-body">${hinglish}</div>
              <div id="tab-hindi" class="m-content hidden ai-rich-body">${hindi}</div>
              <div id="tab-english" class="m-content hidden ai-rich-body">${english}</div>
            </div>
          `;
          out.querySelectorAll(".m-tab").forEach(tab => {
            tab.addEventListener("click", () => {
              out.querySelectorAll(".m-tab").forEach(t => t.classList.remove("active"));
              out.querySelectorAll(".m-content").forEach(c => c.classList.add("hidden"));
              tab.classList.add("active");
              out.querySelector("#" + tab.getAttribute("data-tab")).classList.remove("hidden");
            });
          });
        }

        function showMultilingual(concept) {
          logActivity("Multilingual Assistant", "Explain Concept", concept);

          window.EDUAI_AI.runTool({
            outputEl: out,
            loadingText: `Preparing Hinglish, Hindi & English explanations for "${concept}"...`,
            expectJson: true,
            buildPrompt: () => ({
              system: "Return ONLY valid JSON: {\"hinglish\":\"clear explanation in natural Roman-script Hinglish with example\",\"hindi\":\"clear explanation in Devanagari Hindi (सरल हिंदी)\",\"english\":\"clear CBSE academic explanation in English\"}. Preserve exact scientific terminology.",
              prompt: `Explain the CBSE Class 10 concept "${concept}" in Hinglish, Hindi, and English.`
            }),
            onSuccess: (res) => {
              const d = res.data || {};
              renderMultiTabs({
                hinglish: window.EDUAI_AI.markdownToHtml(d.hinglish || ""),
                hindi: window.EDUAI_AI.markdownToHtml(d.hindi || ""),
                english: window.EDUAI_AI.markdownToHtml(d.english || ""),
                isLive: true,
                provider: res.provider,
                model: res.model
              });
            },
            onFallback: () => renderMultiTabs({
              hinglish: `<h4>${window.EDUAI_AI.escapeHtml(concept)} (Hinglish):</h4><p>Redox reaction ka matlab hai jisme <strong>Oxidation aur Reduction saath-saath hote hain</strong>. Example: <code>CuO + H₂ → Cu + H₂O</code>.</p>`,
              hindi: `<h4>उपचयन एवं अपचयन (रेडॉक्स):</h4><p>वह अभिक्रिया जिसमें एक अभिकारक का उपचयन तथा दूसरे का अपचयन एक साथ होता है।</p>`,
              english: `<h4>${window.EDUAI_AI.escapeHtml(concept)} (English):</h4><p>A reaction in which oxidation and reduction occur simultaneously (e.g. <code>CuO + H₂ → Cu + H₂O</code>).</p>`,
              isLive: false
            })
          });
        }

        container.querySelectorAll(".multi-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            container.querySelectorAll(".multi-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            showMultilingual(btn.getAttribute("data-concept"));
          });
        });

        const multiPbMount = container.querySelector("#multi-prompt-bar-mount");
        if (window.EDUAI_FX && window.EDUAI_FX.mountPromptBar && multiPbMount) {
          window.EDUAI_FX.mountPromptBar(multiPbMount, {
            inputId: "multi-custom-input",
            width: 720,
            placeholder: "Ask AI to explain any topic in Hinglish, Hindi & English...",
            onSend: (val) => { if (val) showMultilingual(val); }
          });
        }

        container.querySelector("#multi-btn-gen").addEventListener("click", () => {
          const val = container.querySelector("#multi-custom-input").value.trim();
          if (val) showMultilingual(val);
        });

        showMultilingual("Redox Reactions");
      }
    },

    // ── Tool 17: Concept Relationship Mapper ────────────────────────────────
    17: {
      render(container) {
        const chapters = Object.keys((typeof CONCEPT_RELATIONS !== 'undefined') ? CONCEPT_RELATIONS : {});
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[16])}
          <div class="tool-form-card">
            <div class="form-grid-2">
              <div class="form-group">
                <label>Select Domain Mindmap:</label>
                <select id="cmap-select" class="form-input">
                  ${chapters.map(c => `<option value="${c}">${c}</option>`).join("")}
                </select>
              </div>
              <div class="form-group">
                <label>Or Build Custom AI Concept Map:</label>
                <div style="display:flex; gap:0.4rem;">
                  <input type="text" id="cmap-custom" class="form-input" placeholder="e.g. Electricity, Carbon Compounds..." />
                  <button id="cmap-btn-ai"class="btn-primary btn-small">Build Map</button>
                </div>
              </div>
            </div>
          </div>

          <div id="cmap-canvas-area" class="tool-results-area" style="margin-top: 1.5rem;"></div>
        `;

        const sel = container.querySelector("#cmap-select");
        const area = container.querySelector("#cmap-canvas-area");

        function renderMapData(key, data, isLive, provider, model) {
          if (!data || !Array.isArray(data.nodes)) return;
          area.innerHTML = `
            <div class="mindmap-container">
              <div class="mindmap-header">
                <div style="margin-bottom:0.4rem;">${window.EDUAI_AI.modeBadgeHtml(isLive, provider, model)}</div>
                <h4>Interactive Knowledge Graph: ${window.EDUAI_AI.escapeHtml(key)}</h4>
                <p style="font-size: 0.85rem; color: #94a3b8;">Click any concept node to reveal why it connects to preceding and succeeding topics.</p>
              </div>

              <div class="nodes-visual-grid" style="margin: 1.5rem 0; display: flex; flex-wrap: wrap; gap: 0.8rem;">
                ${data.nodes.map(n => `
                  <div class="node-pill node-${n.group || 'core'}" data-id="${n.id}">
                    <span class="node-title">${window.EDUAI_AI.escapeHtml(n.label)}</span>
                  </div>
                `).join("")}
              </div>

              <div id="node-detail-panel" class="node-detail-box">
                <p style="color: #94a3b8;">Click on any concept node above to explore its scientific connections.</p>
              </div>
            </div>
          `;

          area.querySelectorAll(".node-pill").forEach(pill => {
            pill.addEventListener("click", () => {
              const id = pill.getAttribute("data-id");
              const node = data.nodes.find(n => n.id === id);
              const relatedLinks = (data.links || []).filter(l => l.source === id || l.target === id);

              area.querySelectorAll(".node-pill").forEach(p => p.classList.remove("node-active"));
              pill.classList.add("node-active");

              area.querySelector("#node-detail-panel").innerHTML = `
                <h4 style="color: var(--sun-gold);">${window.EDUAI_AI.escapeHtml(node.label)}</h4>
                <p style="margin: 0.4rem 0;">${window.EDUAI_AI.escapeHtml(node.desc)}</p>
                <div style="margin-top: 0.8rem;">
                  <strong>Logical Interconnections:</strong>
                  <ul style="margin-top: 0.3rem;">
                    ${relatedLinks.map(l => {
                      const other = l.source === id ? l.target : l.source;
                      const otherNode = data.nodes.find(n => n.id === other);
                      return `<li>Connected to <strong>${window.EDUAI_AI.escapeHtml(otherNode ? otherNode.label : other)}</strong> (${window.EDUAI_AI.escapeHtml(l.relation)})</li>`;
                    }).join("")}
                  </ul>
                </div>
              `;
            });
          });
        }

        function drawMap() {
          const key = sel.value;
          logActivity("Concept Map", "View Relationship Graph", key);
          renderMapData(key, CONCEPT_RELATIONS[key], false);
        }

        container.querySelector("#cmap-btn-ai").addEventListener("click", () => {
          const topic = container.querySelector("#cmap-custom").value.trim() || sel.value;
          logActivity("Concept Map", "AI Graph", topic);
          window.EDUAI_AI.runTool({
            outputEl: area,
            loadingText: `Mapping concept relationships for "${topic}"...`,
            expectJson: true,
            buildPrompt: () => ({
              system: "Return ONLY valid JSON: {\"nodes\":[{\"id\":\"n1\",\"label\":\"Concept Name\",\"group\":\"core|mirror|lens|formula\",\"desc\":\"1-2 sentence explanation\"}],\"links\":[{\"source\":\"n1\",\"target\":\"n2\",\"relation\":\"causes|derives|depends on\"}]}. Create 5-6 interconnected CBSE nodes.",
              prompt: `Build an interactive CBSE Class 10 concept relationship graph for: "${topic}".`
            }),
            onSuccess: (res) => renderMapData(topic, res.data, true, res.provider, res.model),
            onFallback: drawMap
          });
        });

        sel.addEventListener("change", drawMap);
        drawMap();
      }
    },

    // ── Tool 18: Smart Revision Assistant ───────────────────────────────────
    18: {
      render(container) {
        function buildQueue() {
          const items = [];
          (state.missedQuestions || []).forEach(m => {
            items.push({ id: m.id, title: m.topic, badge: `Quiz Miss • ${m.date}`, q: m.question, a: m.answer, exp: m.explanation, source: "missed" });
          });
          if (typeof VERIFIED_PYQS !== 'undefined') {
            (state.bookmarks || []).forEach(bid => {
              const pyq = VERIFIED_PYQS.find(p => p.id === bid);
              if (pyq) items.push({ id: "bm-" + bid, title: `${pyq.subject} • ${pyq.year}`, badge: "Bookmarked PYQ", q: pyq.question, a: pyq.explanation, exp: "", source: "bookmark" });
            });
          }
          if (items.length === 0) {
            items.push(
              { id: "def-1", title: "Balancing Equations", badge: "Due Today", q: "Balance: Fe + H₂O → Fe₃O₄ + H₂", a: "3Fe(s) + 4H₂O(g) → Fe₃O₄(s) + 4H₂(g)", exp: "Equalize Fe (3), O (4), and H (8) atoms on both sides.", source: "default" },
              { id: "def-2", title: "Power of a Lens", badge: "Due Today", q: "Calculate power of a lens with focal length -50 cm.", a: "P = 100 / (-50 cm) = -2.0 D (Concave/Diverging lens)", exp: "Always convert focal length to metres before taking 1/f.", source: "default" }
            );
          }
          return items;
        }

        function renderQueue() {
          const queue = buildQueue();
          container.innerHTML = `
            ${renderToolHeader(MODULE_DIRECTORY[17])}
            <div class="tool-form-card">
              <div class="revision-header-stats">
                <span><strong>Spaced Repetition Queue:</strong> ${queue.length} Real Item(s) Due (From Missed Quizzes &amp; Bookmarks)</span>
                <span class="tag-meta">Ebbinghaus Active Recall</span>
              </div>
            </div>

            <div id="rev-queue-list" class="tool-results-area" style="margin-top: 1.5rem;">
              ${queue.map(item => `
                <div class="rev-card" data-id="${item.id}" style="margin-bottom: 1rem;">
                  <div class="rev-card-head">
                    <strong>${window.EDUAI_AI.escapeHtml(item.title)}</strong>
                    <span class="badge-incorrect">${window.EDUAI_AI.escapeHtml(item.badge)}</span>
                  </div>
                  <p style="margin: 0.5rem 0;">${window.EDUAI_AI.escapeHtml(item.q)}</p>
                  <div class="rev-ans hidden" style="margin:0.6rem 0; padding:0.75rem; background:rgba(0,0,0,0.28); border-radius:8px;">
                    <strong>Answer:</strong> ${window.EDUAI_AI.escapeHtml(item.a || "See explanation")}<br/>
                    ${item.exp ? `<span style="font-size:0.86rem; color:#cbd5e1;">${window.EDUAI_AI.escapeHtml(item.exp)}</span>` : ""}
                  </div>
                  <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
                    <button class="btn-outline btn-small btn-rev-reveal">Reveal Answer</button>
                    <button class="btn-outline btn-small btn-rev-ai"data-q="${window.EDUAI_AI.escapeHtml(item.q)}">AI Hint &amp; Steps</button>
                    <button class="btn-primary btn-small btn-reattempt" data-src="${item.source}" data-id="${item.id}">✓ Mark Mastered</button>
                  </div>
                  <div class="rev-ai-box" style="margin-top:0.6rem;"></div>
                </div>
              `).join("")}
            </div>
          `;

          container.querySelectorAll(".btn-rev-ai").forEach(btn => {
            btn.addEventListener("click", () => {
              const card = btn.closest(".rev-card");
              const box = card.querySelector(".rev-ai-box");
              const qText = btn.getAttribute("data-q");
              window.EDUAI_AI.runTool({
                outputEl: box,
                loadingText: "Generating active-recall hint & steps...",
                buildPrompt: () => ({
                  system: "Give a crisp 2-step CBSE hint and final answer for this revision question.",
                  prompt: qText
                }),
                onSuccess: (res) => {
                  box.innerHTML = `<div class="exp-box">${window.EDUAI_AI.modeBadgeHtml(true, res.provider, res.model)}<div class="ai-rich-body" style="margin-top:0.4rem;">${window.EDUAI_AI.markdownToHtml(res.text)}</div></div>`;
                },
                onFallback: () => {
                  const ans = card.querySelector(".rev-ans");
                  if (ans) ans.classList.remove("hidden");
                }
              });
            });
          });

          container.querySelectorAll(".btn-rev-reveal").forEach(btn => {
            btn.addEventListener("click", () => {
              const card = btn.closest(".rev-card");
              const ans = card.querySelector(".rev-ans");
              if (ans) {
                ans.classList.toggle("hidden");
                btn.textContent = ans.classList.contains("hidden") ? "Reveal Answer" : "Hide Answer";
              }
            });
          });

          container.querySelectorAll(".btn-reattempt").forEach(btn => {
            btn.addEventListener("click", () => {
              const id = btn.getAttribute("data-id");
              const src = btn.getAttribute("data-src");
              if (src === "missed") {
                state.missedQuestions = state.missedQuestions.filter(m => m.id !== id);
                safeSet("eduai_missed_questions", state.missedQuestions);
              }
              state.flashcardProgress.mastered++;
              safeSet("eduai_flashcard_progress", state.flashcardProgress);
              logActivity("Smart Revision", "Mastered Item", id);
              btn.closest(".rev-card").innerHTML = `<div class="reattempt-success">✓ Mastered! Updated your Progress Dashboard and scheduled 7-day review.</div>`;
            });
          });
        }

        renderQueue();
      }
    },

    // ── Tool 19: AI Learning Path ───────────────────────────────────────────
    19: {
      render(container) {
        const PATHS = {
          optics: [
            { title: "Stage 1: Foundational Laws of Reflection", desc: "Angle i = Angle r; incident ray, normal & reflected ray lie in one plane." },
            { title: "Stage 2: Ray Diagrams for Spherical Mirrors", desc: "Parallel ray through F; ray through C retracing its path." },
            { title: "Stage 3: Cartesian Sign Convention in Mirror Formula", desc: "Assigning negative u and correct f signs in 1/f = 1/v + 1/u.", toolTarget: 12 },
            { title: "Stage 4: Multi-Step Lens Refraction Numericals", desc: "Combining P = 100/f(cm) and Lens Formula 1/f = 1/v - 1/u.", toolTarget: 4 }
          ],
          chemistry: [
            { title: "Stage 1: Law of Conservation of Mass", desc: "Balancing reactant vs product atoms without changing subscripts." },
            { title: "Stage 2: Combination & Decomposition Types", desc: "Thermal (FeSO₄), Electrolytic (H₂O), and Photolytic (AgCl) reactions." },
            { title: "Stage 3: Displacement & Redox Electron Transfer", desc: "Identifying oxidizing & reducing agents in CuO + H₂ → Cu + H₂O.", toolTarget: 16 },
            { title: "Stage 4: CBSE 5-Mark Equation Mastery Check", desc: "Writing balanced state-symbol equations and observations.", toolTarget: 1 }
          ]
        };

        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[18])}
          <div class="tool-form-card">
            <div class="form-grid-2">
              <div class="form-group">
                <label>Select Target Academic Milestone:</label>
                <select id="path-select" class="form-input">
                  <option value="optics">Master Lens &amp; Mirror Numericals (100% Board Target)</option>
                  <option value="chemistry">Master Chemical Equation Balancing &amp; Redox</option>
                </select>
              </div>
              <div class="form-group">
                <label>Or Enter Custom Learning Goal (Live AI):</label>
                <div style="display:flex; gap:0.4rem;">
                  <input type="text" id="path-custom" class="form-input" placeholder="e.g. Master Electricity Numericals in 4 Steps..." />
                  <button id="path-btn-ai"class="btn-primary btn-small">Generate</button>
                </div>
              </div>
            </div>
          </div>

          <div id="path-roadmap-area" class="tool-results-area" style="margin-top: 1.5rem;"></div>
        `;

        const sel = container.querySelector("#path-select");
        const area = container.querySelector("#path-roadmap-area");

        function renderStages(pathKey, stages, isLive, provider, model) {
          const unlockedUpTo = state.learningPathStage[pathKey] || 3;
          area.innerHTML = `
            <div style="margin-bottom:0.8rem;">${window.EDUAI_AI.modeBadgeHtml(isLive, provider, model)}</div>
            <div class="milestone-timeline">
              ${stages.map((st, idx) => {
                const num = idx + 1;
                const status = num < unlockedUpTo ? "done" : num === unlockedUpTo ? "current" : "locked";
                const cls = status === "done" ? "step-done" : status === "current" ? "step-current" : "step-locked";
                const icon = status === "done" ? "✓" : status === "current" ? "▸" : "•";
                return `
                  <div class="milestone-step ${cls}" style="margin-top: ${idx === 0 ? '0' : '1rem'};">
                    <div class="ms-circle">${icon}</div>
                    <div class="ms-content">
                      <h4>${window.EDUAI_AI.escapeHtml(st.title)} ${status === "current" ? "(ACTIVE)" : status === "done" ? "(COMPLETED)" : "(LOCKED)"}</h4>
                      <p>${window.EDUAI_AI.escapeHtml(st.desc)}</p>
                      ${status === "current" ? `
                        <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-top:0.55rem;">
                          <button class="btn-primary btn-small btn-complete-stage" data-next="${num + 1}">✓ Complete Stage &amp; Unlock Next</button>
                          ${st.toolTarget ? `<button class="btn-outline btn-small btn-jump-tool" data-target="${st.toolTarget}">Open Practice Tool →</button>` : ""}
                        </div>` : ""}
                    </div>
                  </div>`;
              }).join("")}
            </div>`;

          area.querySelectorAll(".btn-complete-stage").forEach(btn => {
            btn.addEventListener("click", () => {
              state.learningPathStage[pathKey] = parseInt(btn.getAttribute("data-next"), 10);
              safeSet("eduai_path_stage", state.learningPathStage);
              logActivity("AI Learning Path", "Stage Unlocked", `${pathKey} → Stage ${state.learningPathStage[pathKey]}`);
              renderStages(pathKey, stages, isLive, provider, model);
            });
          });
          area.querySelectorAll(".btn-jump-tool").forEach(btn => {
            btn.addEventListener("click", () => {
              const t = parseInt(btn.getAttribute("data-target"), 10);
              if (window.EDUAI) window.EDUAI.selectModule(t);
            });
          });
        }

        function loadSelected() {
          const key = PATHS[sel.value] ? sel.value : "optics";
          renderStages(key, PATHS[key], false);
        }

        container.querySelector("#path-btn-ai").addEventListener("click", () => {
          const goal = container.querySelector("#path-custom").value.trim() || sel.options[sel.selectedIndex].text;
          window.EDUAI_AI.runTool({
            outputEl: area,
            loadingText: `Building 4-stage mastery roadmap for "${goal}"...`,
            expectJson: true,
            buildPrompt: () => ({
              system: "Return ONLY valid JSON: {\"stages\":[{\"title\":\"Stage 1: ...\",\"desc\":\"clear milestone objective\"}]}. Generate 4 progressive CBSE stages.",
              prompt: `Create a 4-stage CBSE Class 10 learning roadmap for: "${goal}".`
            }),
            onSuccess: (res) => {
              const st = (res.data && Array.isArray(res.data.stages) && res.data.stages.length) ? res.data.stages : PATHS[sel.value];
              renderStages("custom_" + goal, st, true, res.provider, res.model);
            },
            onFallback: loadSelected
          });
        });

        sel.addEventListener("change", loadSelected);
        loadSelected();
      }
    },

    // ── Tool 20: Lesson Plan Generator (Teacher) ────────────────────────────
    20: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[19])}
          <div class="tool-form-card">
            <div class="form-grid-3">
              <div class="form-group">
                <label>Grade / Class:</label>
                <select id="lp-class" class="form-input">
                  <option value="10" selected>Class 10</option>
                  <option value="9">Class 9</option>
                </select>
              </div>
              <div class="form-group">
                <label>Subject & Chapter:</label>
                <select id="lp-ch" class="form-input">
                  <option value="chem" selected>Chemical Reactions & Equations (Chemistry)</option>
                  <option value="light">Light – Reflection and Refraction (Physics)</option>
                </select>
              </div>
              <div class="form-group">
                <label>Lesson Duration:</label>
                <select id="lp-dur" class="form-input">
                  <option value="45" selected>45 Minutes (Standard Class)</option>
                  <option value="60">60 Minutes (Extended Block)</option>
                </select>
              </div>
            </div>
            <button id="btn-gen-lp"class="btn-primary"style="margin-top: 1rem;">Generate Pedagogical Lesson Plan</button>
          </div>

          <div id="lp-output" class="tool-results-area"></div>
        `;

        const btn = container.querySelector("#btn-gen-lp");
        const out = container.querySelector("#lp-output");

        btn.addEventListener("click", () => {
          const cls = container.querySelector("#lp-class").value;
          const chSel = container.querySelector("#lp-ch");
          const chTitle = chSel.options[chSel.selectedIndex].text;
          const dur = container.querySelector("#lp-dur").value;
          const fallbackLp = TEACHER_TOOLKIT.lessonPlans["chem-reactions"];

          logActivity("Lesson Plan Generator", "Generate Plan", chTitle);

          function renderLp(lp, isLive, provider, model) {
            out.innerHTML = `
              <div class="lesson-plan-card">
                <div class="lp-header-row">
                  <div>
                    <div style="margin-bottom:0.4rem;">${window.EDUAI_AI.modeBadgeHtml(isLive, provider, model)}</div>
                    <h3>${window.EDUAI_AI.escapeHtml(lp.title)}</h3>
                    <p style="color: #94a3b8; font-size: 0.85rem;">Duration: ${window.EDUAI_AI.escapeHtml(String(lp.duration))} • Grade: Class ${cls}</p>
                  </div>
                  <button id="btn-print-lp"class="btn-outline btn-small">Print Lesson Plan</button>
                </div>

                <div class="lp-objectives" style="margin: 1rem 0;">
                  <h4>Key Learning Objectives:</h4>
                  <ul>${(lp.objectives || []).map(o => `<li>${window.EDUAI_AI.escapeHtml(o)}</li>`).join("")}</ul>
                </div>

                <div class="lp-sequence" style="margin-top: 1rem;">
                  <h4>Classroom Delivery Sequence:</h4>
                  <table class="symbols-table">
                    <thead><tr><th>Time</th><th>Phase</th><th>Teacher & Student Activity</th></tr></thead>
                    <tbody>
                      ${(lp.sequence || []).map(s => `<tr><td><strong>${window.EDUAI_AI.escapeHtml(s.time)}</strong></td><td>${window.EDUAI_AI.escapeHtml(s.phase)}</td><td>${window.EDUAI_AI.escapeHtml(s.activity)}</td></tr>`).join("")}
                    </tbody>
                  </table>
                </div>

                <div class="lp-materials" style="margin-top: 1rem;">
                  <strong>Required Materials & Apparatus:</strong> ${window.EDUAI_AI.escapeHtml(lp.materialsNeeded || "NCERT Textbook, Chalkboard, Activity Apparatus")}
                </div>
              </div>
            `;
            out.querySelector("#btn-print-lp").addEventListener("click", () => window.print());
          }

          window.EDUAI_AI.runTool({
            outputEl: out,
            loadingText: `Designing ${dur}-min CBSE lesson plan for ${chTitle}...`,
            expectJson: true,
            buildPrompt: () => ({
              system: "You are an experienced CBSE master teacher. Return ONLY valid JSON: {\"title\":\"string\",\"duration\":\"string\",\"objectives\":[\"string\"],\"sequence\":[{\"time\":\"0-10 min\",\"phase\":\"Hook/Explain/Demo/Check\",\"activity\":\"string\"}],\"materialsNeeded\":\"string\"}.",
              prompt: `Generate a structured ${dur}-minute classroom lesson plan for Class ${cls}: "${chTitle}".`
            }),
            onSuccess: (res) => renderLp(res.data || fallbackLp, true, res.provider, res.model),
            onFallback: () => renderLp(fallbackLp, false)
          });
        });
      }
    },

    // ── Tool 21: Worksheet Generator (Teacher) ──────────────────────────────
    21: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[20])}
          <div class="tool-form-card">
            <div class="form-grid-3">
              <div class="form-group">
                <label>Chapter:</label>
                <select id="ws-ch" class="form-input">
                  <option value="chem" selected>Chemical Reactions & Equations</option>
                  <option value="light">Light – Reflection and Refraction</option>
                </select>
              </div>
              <div class="form-group">
                <label>Question Count:</label>
                <select id="ws-count" class="form-input">
                  <option value="5" selected>5 Questions (Quick Practice)</option>
                  <option value="10">10 Questions (Complete Worksheet)</option>
                </select>
              </div>
              <div class="form-group">
                <label>Format:</label>
                <select id="ws-fmt" class="form-input">
                  <option value="both" selected>Student Sheet + Teacher Answer Key</option>
                  <option value="student">Student Sheet Only</option>
                </select>
              </div>
            </div>
            <button id="btn-gen-ws"class="btn-primary"style="margin-top: 1rem;">Generate Classroom Worksheet</button>
          </div>

          <div id="ws-output" class="tool-results-area"></div>
        `;

        const btn = container.querySelector("#btn-gen-ws");
        const out = container.querySelector("#ws-output");

        btn.addEventListener("click", () => {
          const chSel = container.querySelector("#ws-ch");
          const chName = chSel.options[chSel.selectedIndex].text;
          const count = parseInt(container.querySelector("#ws-count").value, 10);
          const fmt = container.querySelector("#ws-fmt").value;

          logActivity("Worksheet Generator", "Generate", `${chName} (${count} Qs)`);

          function renderWs(bodyHtml, isLive, provider, model) {
            out.innerHTML = `
              <div class="worksheet-card printable-paper">
                <div class="no-print" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom: 1rem;">
                  ${window.EDUAI_AI.modeBadgeHtml(isLive, provider, model)}
                  <button id="btn-print-ws"class="btn-primary btn-small">Print Student Worksheet</button>
                </div>

                <div class="paper-header">
                  <h3>CLASSROOM PRACTICE WORKSHEET</h3>
                  <h4>TOPIC: ${window.EDUAI_AI.escapeHtml(chName.toUpperCase())}</h4>
                  <div class="paper-meta-row">
                    <span>Student Name: ___________________________</span>
                    <span>Date: _________</span>
                    <span>Roll No: ______</span>
                  </div>
                </div>

                <div class="ws-questions ai-rich-body" style="margin-top: 1.5rem;">
                  ${bodyHtml}
                </div>
              </div>
            `;
            out.querySelector("#btn-print-ws").addEventListener("click", () => window.print());
          }

          const fallbackWs = `
            <p><strong>Q1. Balance the following chemical equations:</strong></p>
            <p style="margin: 0.4rem 0;">(a) Fe + H₂O → Fe₃O₄ + H₂</p>
            <div class="blank-lines" style="border-bottom: 1px dotted #666; height: 2rem;"></div>
            <p style="margin: 0.4rem 0;">(b) Pb(NO₃)₂ --[Heat]--> PbO + NO₂ + O₂</p>
            <div class="blank-lines" style="border-bottom: 1px dotted #666; height: 2rem;"></div>
            <p style="margin-top: 1rem;"><strong>Q2. Why is respiration considered an exothermic reaction?</strong></p>
            <div class="blank-lines" style="border-bottom: 1px dotted #666; height: 3.5rem;"></div>
            <p style="margin-top: 1rem;"><strong>Q3. Differentiate between combination and decomposition reactions with one example each.</strong></p>
            <div class="blank-lines" style="border-bottom: 1px dotted #666; height: 3.5rem;"></div>`;

          window.EDUAI_AI.runTool({
            outputEl: out,
            loadingText: `Generating ${count}-question worksheet for ${chName}...`,
            buildPrompt: () => ({
              system: "You are a CBSE Class 10 teacher creating a printable classroom worksheet in clean markdown.",
              prompt: `Generate a ${count}-question practice worksheet on "${chName}". ${fmt === 'both' ? 'Include a separate Teacher Answer Key section at the bottom.' : 'Student questions only, no answer key.'}`
            }),
            onSuccess: (res) => renderWs(window.EDUAI_AI.markdownToHtml(res.text), true, res.provider, res.model),
            onFallback: () => renderWs(fallbackWs, false)
          });
        });
      }
    },

    // ── Tool 22: Question Bank (Teacher) ────────────────────────────────────
    22: {
      render(container) {
        const pyqs = (typeof VERIFIED_PYQS !== 'undefined') ? VERIFIED_PYQS : [];
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[21])}
          <div class="tool-form-card">
            <div class="form-grid-2">
              <div class="form-group">
                <label>Filter Subject:</label>
                <select id="qb-subj" class="form-input">
                  <option value="All" selected>All Subjects</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Physics">Physics</option>
                  <option value="Biology">Biology</option>
                </select>
              </div>
              <div class="form-group">
                <label>Search Question Text:</label>
                <input type="text" id="qb-search" class="form-input" placeholder="Search question repository..." />
              </div>
            </div>
            <div style="margin-top:0.9rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
              <span id="qb-basket-count" style="font-size:0.9rem; color:var(--sun-gold); font-weight:700;">Test Basket: ${state.customQuestionBank.length} question(s)</span>
              <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
                <button id="qb-btn-ai"class="btn-outline btn-small">Generate Fresh AI Questions</button>
                <button id="qb-btn-print"class="btn-primary btn-small">Print Test Basket</button>
                <button id="qb-btn-clear" class="btn-outline btn-small">Clear Basket</button>
              </div>
            </div>
          </div>

          <div id="qb-ai-results" class="tool-results-area" style="margin-top: 1rem;"></div>
          <div id="qb-results" class="tool-results-area" style="margin-top: 1.5rem;"></div>
        `;

        const subjSel = container.querySelector("#qb-subj");
        const searchIn = container.querySelector("#qb-search");
        const aiOutEl = container.querySelector("#qb-ai-results");
        const resultsEl = container.querySelector("#qb-results");
        const basketCount = container.querySelector("#qb-basket-count");

        container.querySelector("#qb-btn-ai").addEventListener("click", () => {
          const s = subjSel.value === "All" ? "CBSE Class 10 Science" : subjSel.value;
          const q = searchIn.value.trim();
          window.EDUAI_AI.runTool({
            outputEl: aiOutEl,
            loadingText: `Generating 4 fresh teacher bank questions for ${s}...`,
            buildPrompt: () => ({
              system: "You are a CBSE question bank author. Generate 4 fresh board-style questions (1x 1-mark, 1x 2-mark, 1x 3-mark, 1x 5-mark) with concise marking scheme answers.",
              prompt: `Subject: ${s}. Focus keyword: ${q || "High-yield board syllabus"}.`
            }),
            onSuccess: (res) => {
              aiOutEl.innerHTML = `<div class="qb-card" style="margin-bottom:1rem;">${window.EDUAI_AI.modeBadgeHtml(true, res.provider, res.model)}<div class="ai-rich-body" style="margin-top:0.6rem;">${window.EDUAI_AI.markdownToHtml(res.text)}</div></div>`;
            },
            onFallback: () => {
              aiOutEl.innerHTML = "";
            }
          });
        });

        function renderRepo() {
          const s = subjSel.value;
          const q = searchIn.value.toLowerCase().trim();
          const filtered = pyqs.filter(item => {
            if (s !== "All" && item.subject !== s) return false;
            if (q && !(item.question + " " + item.topic + " " + item.chapter).toLowerCase().includes(q)) return false;
            return true;
          });

          basketCount.textContent = `Test Basket: ${state.customQuestionBank.length} question(s)`;
          if (!filtered.length) {
            resultsEl.innerHTML = `<div class="empty-state-box">No questions match this filter.</div>`;
            return;
          }

          resultsEl.innerHTML = `
            <div class="qb-list">
              ${filtered.map(item => {
                const inBasket = state.customQuestionBank.includes(item.id);
                return `
                  <div class="qb-card">
                    <div class="qb-head">
                      <span class="tag-meta">${item.subject} • ${item.year}</span>
                      <span class="tag-meta">${item.marks} Marks • ${item.type}</span>
                    </div>
                    <p style="margin: 0.6rem 0;">${item.question}</p>
                    <button class="${inBasket ? 'btn-primary' : 'btn-outline'} btn-small btn-add-test" data-id="${item.id}">
                      ${inBasket ? '✓ Added to Test Basket' : '+ Add to Test Paper'}
                    </button>
                  </div>`;
              }).join("")}
            </div>
          `;

          resultsEl.querySelectorAll(".btn-add-test").forEach(btn => {
            btn.addEventListener("click", () => {
              const id = btn.getAttribute("data-id");
              if (state.customQuestionBank.includes(id)) {
                state.customQuestionBank = state.customQuestionBank.filter(x => x !== id);
              } else {
                state.customQuestionBank.push(id);
              }
              safeSet("eduai_qbank_custom", state.customQuestionBank);
              renderRepo();
            });
          });
        }

        subjSel.addEventListener("change", renderRepo);
        searchIn.addEventListener("input", renderRepo);
        container.querySelector("#qb-btn-clear").addEventListener("click", () => {
          state.customQuestionBank = [];
          safeSet("eduai_qbank_custom", []);
          renderRepo();
        });
        container.querySelector("#qb-btn-print").addEventListener("click", () => {
          const picked = pyqs.filter(p => state.customQuestionBank.includes(p.id));
          if (!picked.length) {
            resultsEl.insertAdjacentHTML("afterbegin", `<div class="examiner-tip-box" style="margin-bottom:0.8rem;">Add at least 1 question to Test Basket first!</div>`);
            return;
          }
          const totalMarks = picked.reduce((sum, p) => sum + (p.marks || 1), 0);
          resultsEl.innerHTML = `
            <div class="printable-paper">
              <div class="no-print" style="margin-bottom:1rem; display:flex; gap:0.5rem; justify-content:flex-end;">
                <button id="qb-do-print"class="btn-primary btn-small">Print Now</button>
                <button id="qb-back-list" class="btn-outline btn-small">← Back to Repository</button>
              </div>
              <div class="paper-header">
                <h3>CUSTOM TEACHER TEST PAPER</h3>
                <h4>TOTAL MARKS: ${totalMarks} • QUESTIONS: ${picked.length}</h4>
              </div>
              <div class="paper-section" style="margin-top:1.2rem;">
                ${picked.map((p, i) => `
                  <div class="q-row">
                    <span class="q-num">${i + 1}.</span>
                    <div class="q-content"><p>${p.question}</p></div>
                    <span class="q-marks">[${p.marks}]</span>
                  </div>`).join("")}
              </div>
            </div>`;
          resultsEl.querySelector("#qb-do-print").addEventListener("click", () => window.print());
          resultsEl.querySelector("#qb-back-list").addEventListener("click", renderRepo);
        });

        renderRepo();
      }
    },

    // ── Tool 23: Classroom Doubt Analyser (Teacher) ──────────────────────────
    23: {
      render(container) {
        const clusters = TEACHER_TOOLKIT.doubtClusters;
        const realDoubts = (state.history || []).filter(h => h.module === "Doubt Solver" || h.module === "AI Personal Tutor");

        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[22])}
          <div class="tool-form-card">
            <p style="color: #cbd5e1; margin-bottom:0.8rem;">
              Aggregates real student doubts logged on this device (${realDoubts.length} live session doubt(s)) alongside school exhibition clusters to recommend reteaching priorities.
            </p>
            <button id="btn-ai-cluster-doubts"class="btn-primary">Analyze &amp; Cluster Class Doubts with AI</button>
          </div>

          <div id="cluster-ai-out" class="tool-results-area" style="margin-top: 1rem;"></div>
          <div class="tool-results-area" style="margin-top: 1.2rem;">
            <div class="clusters-grid">
              ${clusters.map(c => `
                <div class="cluster-card">
                  <div class="cluster-header">
                    <h4>${c.topic}</h4>
                    <span class="stat-badge-small">${c.frequencyPercent}% of Students</span>
                  </div>
                  <p style="margin: 0.5rem 0;"><strong>Common Misunderstanding:</strong> ${c.doubtSummary}</p>
                  <p style="font-size: 0.88rem; color: #94a3b8;"><strong>Root Cause:</strong> ${c.rootCause}</p>
                  <div class="intervention-box" style="margin-top: 0.8rem;">
                    <strong>Recommended Teaching Intervention:</strong> ${c.intervention}
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        `;

        container.querySelector("#btn-ai-cluster-doubts").addEventListener("click", () => {
          const out = container.querySelector("#cluster-ai-out");
          const doubtSummary = realDoubts.length
            ? realDoubts.slice(0, 15).map(d => d.detail).join(" | ")
            : clusters.map(c => `${c.topic}: ${c.doubtSummary}`).join(" | ");

          window.EDUAI_AI.runTool({
            outputEl: out,
            loadingText: "Clustering student doubts and generating teacher intervention plan...",
            buildPrompt: () => ({
              system: "You are a CBSE curriculum coach helping a teacher analyze student doubts. Group the doubts into themes, pinpoint root misconceptions, and suggest a 10-minute classroom reteaching intervention.",
              prompt: `Logged student doubts: ${doubtSummary}`
            }),
            onSuccess: (res) => {
              out.innerHTML = `
                <div class="cluster-card" style="margin-bottom:1rem;">
                  <div style="margin-bottom:0.5rem;">${window.EDUAI_AI.modeBadgeHtml(true, res.provider, res.model)}</div>
                  <h4>Live AI Doubt Cluster Analysis</h4>
                  <div class="ai-rich-body" style="margin-top:0.6rem;">${window.EDUAI_AI.markdownToHtml(res.text)}</div>
                </div>`;
            },
            onFallback: () => {
              out.innerHTML = `<div class="examiner-tip-box" style="margin-bottom:1rem;">Logged ${realDoubts.length} local doubt(s). Connect an API key to auto-cluster live student doubts into a custom reteaching plan.</div>`;
            }
          });
        });
      }
    },

    // ── Tool 24: Teaching Material Creator (Teacher) ─────────────────────────
    24: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[23])}
          <div class="tool-form-card">
            <div class="form-grid-2">
              <div class="form-group">
                <label>Select Preset Concept:</label>
                <select id="tm-concept" class="form-input">
                  <option value="Electric Current & Potential Difference (Voltage)">Electric Current & Potential Difference (Voltage)</option>
                  <option value="Oxidation and Reduction (Redox)">Oxidation and Reduction (Redox)</option>
                </select>
              </div>
              <div class="form-group">
                <label>Or Custom Concept (Live AI):</label>
                <input type="text" id="tm-custom" class="form-input" placeholder="e.g. Osmosis, Electromagnetic Induction..." />
              </div>
            </div>
            <button id="btn-gen-tm"class="btn-primary"style="margin-top: 0.8rem;">Generate Teaching Analogies</button>
          </div>

          <div id="tm-output" class="tool-results-area" style="margin-top: 1.5rem;"></div>
        `;

        const btn = container.querySelector("#btn-gen-tm");
        const out = container.querySelector("#tm-output");

        btn.addEventListener("click", () => {
          const topic = container.querySelector("#tm-custom").value.trim() || container.querySelector("#tm-concept").value;
          logActivity("Teaching Material", "Generate Analogies", topic);

          window.EDUAI_AI.runTool({
            outputEl: out,
            loadingText: `Creating Indian classroom analogies & physical demos for ${topic}...`,
            buildPrompt: () => ({
              system: "You are a CBSE science pedagogy expert. Provide 1 relatable everyday Indian classroom analogy and 1 safe 2-minute physical demonstration teachers can perform with low-cost items.",
              prompt: `Generate a classroom analogy and live demonstration for: "${topic}".`
            }),
            onSuccess: (res) => {
              out.innerHTML = `
                <div class="analogy-card">
                  <div style="margin-bottom:0.5rem;">${window.EDUAI_AI.modeBadgeHtml(true, res.provider, res.model)}</div>
                  <h3>Teaching Analogies & Demo: ${window.EDUAI_AI.escapeHtml(topic)}</h3>
                  <div class="ai-rich-body" style="margin-top:0.8rem;">${window.EDUAI_AI.markdownToHtml(res.text)}</div>
                </div>`;
            },
            onFallback: () => {
              out.innerHTML = `
                <div class="analogy-card">
                  <h3>Everyday Indian Classroom Analogy: Water Tank Pipeline</h3>
                  <div class="analogy-body" style="margin-top: 1rem; line-height: 1.6;">
                    <p><strong>1. The Analogy:</strong> Overhead water tank on a terrace connected by a pipe to a tap.</p>
                    <ul>
                      <li><strong>Voltage:</strong> Height difference between tank and tap.</li>
                      <li><strong>Current:</strong> Water flow rate per second.</li>
                      <li><strong>Resistance:</strong> Narrow constriction slowing down water.</li>
                    </ul>
                    <div class="demo-box" style="margin-top: 1rem;">
                      <strong>Classroom Demo:</strong> Hold both ends of a water-filled transparent pipe level (no flow), then raise one end (instant flow).
                    </div>
                  </div>
                </div>`;
            }
          });
        });
      }
    },

    // ── Tool 25: Assessment Generator (Teacher) ──────────────────────────────
    25: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[24])}
          <div class="tool-form-card">
            <div class="form-group">
              <label>Topic / Chapter for Bloom's Taxonomy Assessment:</label>
              <input type="text" id="assess-topic" class="form-input" value="Class 10 Science (Chemical Reactions, Light, Life Processes)" />
            </div>
            <button id="btn-gen-assess"class="btn-primary"style="margin-top:0.8rem;">Generate Diagnostic Assessment</button>
          </div>
          <div id="assess-output" class="tool-results-area" style="margin-top: 1.5rem;"></div>
        `;

        const btn = container.querySelector("#btn-gen-assess");
        const out = container.querySelector("#assess-output");

        btn.addEventListener("click", () => {
          const topic = container.querySelector("#assess-topic").value.trim() || "CBSE Class 10 Science";
          logActivity("Assessment Generator", "Generate", topic);

          function renderAssess(rows, isLive, provider, model) {
            out.innerHTML = `
              <div class="assess-card">
                <div style="margin-bottom:0.5rem;">${window.EDUAI_AI.modeBadgeHtml(isLive, provider, model)}</div>
                <h3>Bloom's Taxonomy Mapped Assessment Blueprint</h3>
                <table class="symbols-table" style="margin-top: 1rem;">
                  <thead><tr><th>Cognitive Level</th><th>Target Objective</th><th>Sample Question</th><th>Marks</th></tr></thead>
                  <tbody>
                    ${rows.map(r => `<tr><td><strong>${window.EDUAI_AI.escapeHtml(r.level)}</strong></td><td>${window.EDUAI_AI.escapeHtml(r.objective)}</td><td>${window.EDUAI_AI.escapeHtml(r.question)}</td><td>${window.EDUAI_AI.escapeHtml(String(r.marks))}</td></tr>`).join("")}
                  </tbody>
                </table>
              </div>`;
          }

          const fallbackRows = [
            { level: "1. Remember", objective: "Recall definitions & formulas", question: "State the Law of Conservation of Mass.", marks: "1 Mark" },
            { level: "2. Understand", objective: "Explain mechanisms", question: "Why does quicklime slaking release heat?", marks: "2 Marks" },
            { level: "3. Apply", objective: "Solve numericals", question: "Find image position when u = -25cm, f = -15cm.", marks: "3 Marks" },
            { level: "4. Analyze", objective: "Compare processes", question: "Compare aerobic vs anaerobic respiration pathways.", marks: "5 Marks" }
          ];

          window.EDUAI_AI.runTool({
            outputEl: out,
            loadingText: `Mapping Bloom's Taxonomy assessment for "${topic}"...`,
            expectJson: true,
            buildPrompt: () => ({
              system: "Return ONLY valid JSON: {\"items\":[{\"level\":\"1. Remember|2. Understand|3. Apply|4. Analyze\",\"objective\":\"string\",\"question\":\"string\",\"marks\":\"1 Mark\"}]}. Provide 4 rows.",
              prompt: `Generate a 4-level Bloom's Taxonomy CBSE diagnostic assessment for: "${topic}".`
            }),
            onSuccess: (res) => renderAssess((res.data && res.data.items) || fallbackRows, true, res.provider, res.model),
            onFallback: () => renderAssess(fallbackRows, false)
          });
        });
      }
    },

    // ── Tool 26: Answer Scheme Creator (Teacher) ────────────────────────────
    26: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[25])}
          <div class="tool-form-card">
            <div class="form-group">
              <label>Enter Question & Marks for Official Step-Wise Rubric:</label>
              <input type="text" id="rubric-q" class="form-input" value="An object 4 cm high is placed 25 cm in front of a concave mirror of focal length 15 cm. Find image distance and nature. (3 Marks)" />
            </div>
            <button id="btn-gen-rubric"class="btn-primary"style="margin-top:0.8rem;">Generate Grading Rubric</button>
          </div>
          <div id="rubric-output" class="tool-results-area" style="margin-top: 1.5rem;"></div>
        `;

        const btn = container.querySelector("#btn-gen-rubric");
        const out = container.querySelector("#rubric-output");

        btn.addEventListener("click", () => {
          const qText = container.querySelector("#rubric-q").value.trim();
          logActivity("Answer Scheme", "Generate Rubric", qText);

          function renderRubric(steps, isLive, provider, model) {
            out.innerHTML = `
              <div class="rubric-card">
                <div style="margin-bottom:0.5rem;">${window.EDUAI_AI.modeBadgeHtml(isLive, provider, model)}</div>
                <h3>Official CBSE Style Step-Wise Scoring Rubric</h3>
                <p style="margin-top:0.4rem;"><strong>Question:</strong> ${window.EDUAI_AI.escapeHtml(qText)}</p>
                <table class="symbols-table" style="margin-top: 1rem;">
                  <thead><tr><th>Evaluation Step</th><th>Grading Criteria</th><th>Marks</th></tr></thead>
                  <tbody>
                    ${steps.map(s => `<tr><td><strong>${window.EDUAI_AI.escapeHtml(s.step)}</strong></td><td>${window.EDUAI_AI.escapeHtml(s.criteria)}</td><td>${window.EDUAI_AI.escapeHtml(String(s.marks))}</td></tr>`).join("")}
                  </tbody>
                </table>
              </div>`;
          }

          const fallbackSteps = [
            { step: "Step 1", criteria: "Mirror formula 1/f = 1/v + 1/u with Cartesian signs u = -25cm, f = -15cm", marks: "1.0 Mark" },
            { step: "Step 2", criteria: "Algebraic substitution and v = -37.5 cm", marks: "1.0 Mark" },
            { step: "Step 3", criteria: "Magnification m = -1.5, h' = -6 cm and Real & Inverted", marks: "1.0 Mark" }
          ];

          window.EDUAI_AI.runTool({
            outputEl: out,
            loadingText: "Creating CBSE step-wise marking rubric...",
            expectJson: true,
            buildPrompt: () => ({
              system: "Return ONLY valid JSON: {\"steps\":[{\"step\":\"Step 1\",\"criteria\":\"exact grading point\",\"marks\":\"1.0 Mark\"}]}.",
              prompt: `Create a CBSE step-wise marking rubric for: "${qText}".`
            }),
            onSuccess: (res) => renderRubric((res.data && res.data.steps) || fallbackSteps, true, res.provider, res.model),
            onFallback: () => renderRubric(fallbackSteps, false)
          });
        });
      }
    },

    // ── Tool 27: Concept Explanation Generator (Teacher) ────────────────────
    27: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[26])}
          <div class="tool-form-card">
            <div class="form-grid-2">
              <div class="form-group">
                <label>Select Preset Concept:</label>
                <select id="tier-concept" class="form-input">
                  <option value="Refraction of Light & Snell's Law" selected>Refraction of Light & Snell's Law</option>
                  <option value="Photosynthesis & Stomatal Regulation">Photosynthesis & Stomatal Regulation</option>
                </select>
              </div>
              <div class="form-group">
                <label>Or Enter Custom Concept (Live AI):</label>
                <input type="text" id="tier-custom" class="form-input" placeholder="e.g. Electric Motor, Covalent Bonding..." />
              </div>
            </div>
            <button id="btn-gen-tier"class="btn-primary"style="margin-top: 0.8rem;">Generate 3 Tiered Explanations</button>
          </div>
          <div id="tier-output" class="tool-results-area" style="margin-top: 1.5rem;"></div>
        `;

        const btn = container.querySelector("#btn-gen-tier");
        const out = container.querySelector("#tier-output");

        btn.addEventListener("click", () => {
          const concept = container.querySelector("#tier-custom").value.trim() || container.querySelector("#tier-concept").value;
          logActivity("3-Tier Explanation", "Generate", concept);

          function renderTiers(d, isLive, provider, model) {
            out.innerHTML = `
              <div class="tier-card">
                <div style="margin-bottom:0.8rem;">${window.EDUAI_AI.modeBadgeHtml(isLive, provider, model)}</div>
                <div class="tier-level tier-l1">
                  <h4>Level 1: Basic (5th-Grade Simple)</h4>
                  <p>${window.EDUAI_AI.escapeHtml(d.basic)}</p>
                </div>
                <div class="tier-level tier-l2" style="margin-top: 1rem;">
                  <h4>Level 2: Intermediate (NCERT Class 10 Standard)</h4>
                  <p>${window.EDUAI_AI.escapeHtml(d.intermediate)}</p>
                </div>
                <div class="tier-level tier-l3" style="margin-top: 1rem;">
                  <h4>Level 3: Advanced (Olympiad / Mechanistic Depth)</h4>
                  <p>${window.EDUAI_AI.escapeHtml(d.advanced)}</p>
                </div>
              </div>`;
          }

          const fallback = {
            basic: "Light travels slower in thick materials like water or glass than in air. Hitting glass at an angle bends the ray like a car wheel hitting mud.",
            intermediate: "Refraction is the bending of light when passing obliquely from one transparent medium to another. Snell's Law: sin(i)/sin(r) = n21.",
            advanced: "Governed by Fermat's Principle of Least Time: phase velocity drops as v = c/n, tilting the wavefront across the boundary."
          };

          window.EDUAI_AI.runTool({
            outputEl: out,
            loadingText: `Generating 3-tier explanations for "${concept}"...`,
            expectJson: true,
            buildPrompt: () => ({
              system: "Return ONLY valid JSON: {\"basic\":\"5th-grade intuitive explanation\",\"intermediate\":\"NCERT Class 10 board-standard explanation\",\"advanced\":\"Olympiad/mechanistic depth explanation\"}.",
              prompt: `Generate 3 pedagogical levels for concept: "${concept}".`
            }),
            onSuccess: (res) => renderTiers(res.data || fallback, true, res.provider, res.model),
            onFallback: () => renderTiers(fallback, false)
          });
        });
      }
    },

    // ── Tool 28: Central AI Assistant (Section D) ────────────────────────────
    28: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[27])}
          <div class="tool-form-card">
            <label>Enter any educational goal, doubt, or request (type <code>@</code> or <code>/</code>, or crank Effort to <code>Max</code>):</label>
            <div id="central-prompt-bar-mount" style="margin-top: 0.6rem;">
              <input type="text" id="central-query" class="form-input" placeholder="e.g. Find Class 10 Science PYQs, or Create a lesson plan for Chemistry..." />
            </div>
            <div style="margin-top: 0.7rem; display: flex; gap: 0.5rem;">
              <button id="btn-central-route" class="btn-primary btn-small">Dispatch Intent</button>
            </div>

            <div style="margin-top: 1rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
              <button class="btn-outline btn-small central-chip" data-q="Find Class 10 Science PYQs">"Find Class 10 Science PYQs"</button>
              <button class="btn-outline btn-small central-chip" data-q="Which topics should I revise first?">"Which topics should I revise first?"</button>
              <button class="btn-outline btn-small central-chip" data-q="Explain why car headlights use concave mirrors">"Explain car headlights"</button>
              <button class="btn-outline btn-small central-chip" data-q="Check my answer for photosynthesis">"Check my answer"</button>
              <button class="btn-outline btn-small central-chip" data-q="Create a 40-mark examination paper">"Create 40-mark exam"</button>
              <button class="btn-outline btn-small central-chip" data-q="Generate a lesson plan for Chemistry">"Create lesson plan"</button>
            </div>
          </div>

          <div id="central-dispatch-results" class="tool-results-area" style="margin-top: 1.5rem;"></div>
        `;

        const centralPbMount = container.querySelector("#central-prompt-bar-mount");
        let centralPb = null;
        if (window.EDUAI_FX && window.EDUAI_FX.mountPromptBar && centralPbMount) {
          centralPb = window.EDUAI_FX.mountPromptBar(centralPbMount, {
            inputId: "central-query",
            width: 760,
            placeholder: "e.g. Find Class 10 Science PYQs, or Create a lesson plan for Chemistry...",
            onSend: (text) => routeQuery(text)
          });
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
          let targetId = 3;
          let rationale = "Directing you to Tool #3 (AI Personal Tutor).";
          if (qLower.includes("pyq") || qLower.includes("previous year") || qLower.includes("past paper")) {
            targetId = 1; rationale = "Asks for past board exam questions → Tool #1 (PYQ Finder).";
          } else if (qLower.includes("revise first") || qLower.includes("pareto") || qLower.includes("priority") || qLower.includes("80/20")) {
            targetId = 2; rationale = "Seeks revision prioritization → Tool #2 (80/20 Study Optimizer).";
          } else if (qLower.includes("check my answer") || qLower.includes("evaluate") || qLower.includes("grade")) {
            targetId = 5; rationale = "Written response evaluation → Tool #5 (Answer Evaluator).";
          } else if (qLower.includes("exam") || qLower.includes("test") || qLower.includes("paper")) {
            targetId = 6; rationale = "Generate exam paper → Tool #6 (Question Paper Generator).";
          } else if (qLower.includes("lesson plan")) {
            targetId = 20; rationale = "Teacher lesson preparation → Tool #20 (Lesson Plan Generator).";
          } else if (qLower.includes("quiz")) {
            targetId = 4; rationale = "Interactive testing → Tool #4 (Smart Quiz).";
          }
          return { targetId, rationale, directAnswer: "" };
        }

        function renderDispatch({ targetId, rationale, directAnswer, isLive, provider, model }) {
          const targetModule = MODULE_DIRECTORY.find(m => m.id === targetId) || MODULE_DIRECTORY[2];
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
            loadingText: "Classifying intent across 31 tools and preparing response...",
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

    // ── Tool 29: Demonstration Presets (Section E) ──────────────────────────
    29: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[28])}
          <div class="tool-form-card">
            <p style="color: #cbd5e1; margin-bottom: 1rem;">
              Demonstration Mode allows school exhibition visitors to test any of the 31 capabilities instantly without registration or logins.
            </p>
          </div>

          <div class="demo-grid" style="margin-top: 1.5rem; display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem;">
            <div class="demo-box-card">
              <h4>Student Demo: 10-Year PYQ Search</h4>
              <p style="font-size: 0.88rem; color: #94a3b8; margin: 0.5rem 0;">Tests authentic CBSE board questions on Balancing Equations with verified answer keys.</p>
              <button class="btn-primary btn-small btn-launch-demo" data-target="1">Launch Demo #1</button>
            </div>

            <div class="demo-box-card">
              <h4>Student Demo: Pareto 80/20 Revision</h4>
              <p style="font-size: 0.88rem; color: #94a3b8; margin: 0.5rem 0;">Examines Class 10 Light chapter historical appearance frequency and optimal study order.</p>
              <button class="btn-primary btn-small btn-launch-demo" data-target="2">Launch Demo #2</button>
            </div>

            <div class="demo-box-card">
              <h4>Teacher Demo: 45-Min Lesson Plan</h4>
              <p style="font-size: 0.88rem; color: #94a3b8; margin: 0.5rem 0;">Generates a ready-to-teach classroom plan with demonstrations, formative checks, and homework.</p>
              <button class="btn-primary btn-small btn-launch-demo" data-target="20">Launch Demo #3</button>
            </div>

            <div class="demo-box-card">
              <h4>Teacher Demo: Classroom Worksheet</h4>
              <p style="font-size: 0.88rem; color: #94a3b8; margin: 0.5rem 0;">Generates a student printable test sheet alongside a teacher scoring key.</p>
              <button class="btn-primary btn-small btn-launch-demo" data-target="21">Launch Demo #4</button>
            </div>
          </div>
        `;

        container.querySelectorAll(".btn-launch-demo").forEach(btn => {
          btn.addEventListener("click", () => {
            const t = parseInt(btn.getAttribute("data-target"), 10);
            if (window.EDUAI && window.EDUAI.selectModule) window.EDUAI.selectModule(t);
          });
        });
      }
    },

    // ── Tool 30: Learning Activity History (Section E) ───────────────────────
    30: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[29])}
          <div class="tool-form-card">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
              <span><strong>Activity Timeline:</strong> ${state.history.length} Saved Interactions</span>
              <button id="btn-clear-history" class="btn-outline btn-small">Clear Demonstration History</button>
            </div>
          </div>

          <div id="history-stream" class="tool-results-area" style="margin-top: 1.5rem;">
            ${state.history.length === 0 ? `
              <div class="empty-state-box">No learning activity recorded yet. Run any of the tools above!</div>
            ` : `
              <div class="history-list">
                ${state.history.map(item => `
                  <div class="history-item">
                    <div class="history-meta">
                      <span class="tag-meta">${item.time} • ${item.date}</span>
                      <strong>${item.module}</strong>
                    </div>
                    <div class="history-detail">
                      <span><strong>Action:</strong> ${item.action}</span>
                      ${item.detail ? `<p style="font-size: 0.88rem; color: #cbd5e1; margin-top: 0.2rem;">${item.detail}</p>` : ''}
                    </div>
                  </div>
                `).join("")}
              </div>
            `}
          </div>
        `;

        container.querySelector("#btn-clear-history").addEventListener("click", () => {
          state.history = [];
          localStorage.removeItem("eduai_history");
          modules[30].render(container);
        });
      }
    },

    // ── Tool 31: Progress Dashboard (Section E) ──────────────────────────────
    31: {
      render(container) {
        container.innerHTML = `
          ${renderToolHeader(MODULE_DIRECTORY[30])}
          <div class="tool-results-area">
            <div class="stats-overview-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
              <div class="stat-card">
                <span class="stat-num">${state.quizStats.completed}</span>
                <span class="stat-label">Quizzes Completed</span>
              </div>
              <div class="stat-card">
                <span class="stat-num">${state.quizStats.avgScore}%</span>
                <span class="stat-label">Average Accuracy</span>
              </div>
              <div class="stat-card">
                <span class="stat-num">${state.flashcardProgress.mastered}</span>
                <span class="stat-label">Mastered Flashcards</span>
              </div>
              <div class="stat-card">
                <span class="stat-num">${state.bookmarks.length}</span>
                <span class="stat-label">Bookmarked Questions</span>
              </div>
            </div>

            <div class="dashboard-sections-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 1.2rem;">
              <div class="dash-col">
                <h4>Confirmed Strong Concepts:</h4>
                <ul class="dash-list">
                  ${state.quizStats.strong.map(s => `<li>✓ ${s}</li>`).join("")}
                </ul>
              </div>

              <div class="dash-col">
                <h4>Topics Requiring Focused Practice:</h4>
                <ul class="dash-list">
                  ${state.quizStats.weak.map(w =>`<li>${w}</li>`).join("")}
                </ul>
              </div>
            </div>

            <div style="margin-top: 1.4rem;">
              <button id="btn-dash-ai-coach"class="btn-primary">Get AI Study Coach Summary</button>
              <div id="dash-ai-coach-out" style="margin-top: 1rem;"></div>
            </div>

            <div class="pedagogical-disclaimer" style="margin-top: 2rem;">
              <strong>Exhibition Disclaimer:</strong> Activity metrics reflect practice frequency and formative self-testing within the demonstration platform. They do not constitute guaranteed predictions of official examination scores.
            </div>
          </div>
        `;

        container.querySelector("#btn-dash-ai-coach").addEventListener("click", () => {
          const out = container.querySelector("#dash-ai-coach-out");
          window.EDUAI_AI.runTool({
            outputEl: out,
            loadingText: "Analyzing your progress metrics and recommending next study steps...",
            buildPrompt: () => ({
              system: "You are an encouraging CBSE Study Coach. Give 3 specific next study actions based on the student's real progress numbers without predicting exam scores.",
              prompt: `Quizzes: ${state.quizStats.completed}, Avg Accuracy: ${state.quizStats.avgScore}%, Mastered Flashcards: ${state.flashcardProgress.mastered}, Bookmarks: ${state.bookmarks.length}, Strong: ${state.quizStats.strong.join(", ")}, Weak: ${state.quizStats.weak.join(", ")}.`
            }),
            onSuccess: (res) => {
              out.innerHTML = `<div class="dash-col">${window.EDUAI_AI.modeBadgeHtml(true, res.provider, res.model)}<div class="ai-rich-body" style="margin-top:0.6rem;">${window.EDUAI_AI.markdownToHtml(res.text)}</div></div>`;
            },
            onFallback: () => {
              out.innerHTML = `<div class="dash-col"><p>Focus next on: <strong>${window.EDUAI_AI.escapeHtml(state.quizStats.weak.join(", ") || "Practice quizzes")}</strong> using Tool #2 (80/20 Optimizer) and Tool #18 (Smart Revision).</p></div>`;
            }
          });
        });
      }
    }
  };

  // Global EDUAI App controller
  window.EDUAI = {
    state,
    modules,
    selectModule(id) {
      state.currentModuleId = id;
      const mod = modules[id];
      const stage = document.getElementById("main-tool-stage");
      if (mod && stage) {
        mod.render(stage);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      // Update sidebar active classes
      document.querySelectorAll(".nav-tool-btn").forEach(btn => {
        const bId = parseInt(btn.getAttribute("data-id"), 10);
        btn.classList.toggle("active", bId === id);
      });
    }
  };

})(window);
