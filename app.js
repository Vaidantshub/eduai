/**
 * EDUAI — Application Orchestrator (app.js)
 * Coordinates sidebar navigation, section filtering, module mounting,
 * sound effects, font toggling, and exhibition interaction.
 */

(function () {
  "use strict";

  // Audio effects
  let soundEnabled = false;
  let audioCtx;

  function playClick() {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.frequency.value = 880;
      gain.gain.value = 0.06;
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.08);
      osc.stop(audioCtx.currentTime + 0.09);
    } catch (e) {}
  }

  function init() {
    const sidebarList = document.getElementById("sidebar-tools-list");
    const searchInput = document.getElementById("tool-search-input");
    const sectionTabs = document.querySelectorAll(".nav-sec-btn");
    let activeSectionFilter = "All";

    // Populate Sidebar Tools
    function renderSidebar(filterQuery = "") {
      if (!sidebarList) return;
      const q = filterQuery.toLowerCase().trim();

      const filtered = MODULE_DIRECTORY.filter(m => {
        if (activeSectionFilter !== "All" && m.section !== activeSectionFilter) return false;
        if (q) {
          const match = (m.id + " " + m.name + " " + m.desc + " " + m.badge).toLowerCase();
          return match.includes(q);
        }
        return true;
      });

      if (filtered.length === 0) {
        sidebarList.innerHTML = `
          <div class="sidebar-empty">
            <span>No tools found</span>
            <button id="btn-reset-filter" class="btn-small btn-outline" style="margin-top: 0.5rem;">Show All</button>
          </div>
        `;
        const resetBtn = sidebarList.querySelector("#btn-reset-filter");
        if (resetBtn) {
          resetBtn.addEventListener("click", () => {
            activeSectionFilter = "All";
            sectionTabs.forEach(t => t.classList.remove("active"));
            if (searchInput) searchInput.value = "";
            renderSidebar();
          });
        }
        return;
      }

      sidebarList.innerHTML = filtered.map(m => {
        const isActive = (window.EDUAI && window.EDUAI.state.currentModuleId === m.id);
        return `
          <button class="nav-tool-btn ${isActive ? 'active' : ''}" data-id="${m.id}" title="${m.name}: ${m.desc}">
            <span class="tool-num">#${m.id}</span>
            ${m.icon ? `<span class="tool-icn">${m.icon}</span>` : ""}
            <div class="tool-info">
              <span class="tool-name">${m.name}</span>
              <span class="tool-badge-sub">${m.badge}</span>
            </div>
          </button>
        `;
      }).join("");

      // Tool click listeners
      sidebarList.querySelectorAll(".nav-tool-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = parseInt(btn.getAttribute("data-id"), 10);
          if (window.EDUAI) window.EDUAI.selectModule(id);
          closeMobileSidebar();
          playClick();
        });
      });
    }

    // Mobile Sidebar Drawer Management
    const sidebar = document.getElementById("eduai-sidebar");
    const sidebarBackdrop = document.getElementById("sidebar-backdrop");
    const toggleSidebarBtn = document.getElementById("btn-toggle-sidebar");
    const closeSidebarBtn = document.getElementById("btn-close-sidebar");

    function openMobileSidebar() {
      if (sidebar) sidebar.classList.add("mobile-open");
      if (sidebarBackdrop) sidebarBackdrop.classList.add("active");
      document.body.classList.add("mobile-sidebar-locked");
    }

    function closeMobileSidebar() {
      if (sidebar) sidebar.classList.remove("mobile-open");
      if (sidebarBackdrop) sidebarBackdrop.classList.remove("active");
      document.body.classList.remove("mobile-sidebar-locked");
    }

    if (toggleSidebarBtn) {
      toggleSidebarBtn.addEventListener("click", () => {
        if (sidebar && sidebar.classList.contains("mobile-open")) {
          closeMobileSidebar();
        } else {
          openMobileSidebar();
        }
        playClick();
      });
    }

    if (closeSidebarBtn) {
      closeSidebarBtn.addEventListener("click", () => {
        closeMobileSidebar();
        playClick();
      });
    }

    if (sidebarBackdrop) {
      sidebarBackdrop.addEventListener("click", () => {
        closeMobileSidebar();
        playClick();
      });
    }

    // Section Category tabs
    sectionTabs.forEach(tab => {
      tab.addEventListener("click", () => {
        sectionTabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        activeSectionFilter = tab.getAttribute("data-section");
        renderSidebar(searchInput ? searchInput.value : "");
        playClick();

        // If clicking a section, jump to the first tool of that section
        const first = MODULE_DIRECTORY.find(m => m.section === activeSectionFilter);
        if (first && window.EDUAI) {
          window.EDUAI.selectModule(first.id);
        }
      });
    });

    // Search filter
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        renderSidebar(e.target.value);
      });
    }

    // Preferences (Font & Sound) shared cleanly with Settings modal
    const fontPresets = ["", "font-jakarta", "font-system"];
    const fontLabels = ["Aa", "Aa · JKT", "Aa · SYS"];
    let fontIdx = 0;
    try {
      const savedFont = localStorage.getItem("sp_font");
      if (savedFont && fontPresets.indexOf(savedFont) !== -1) {
        fontIdx = fontPresets.indexOf(savedFont);
        if (savedFont) document.body.classList.add(savedFont);
      }
    } catch (e) {}

    window.EDUAI_PREFS = {
      getFontLabel: () => fontLabels[fontIdx],
      cycleFont: () => {
        document.body.classList.remove("font-jakarta", "font-system");
        fontIdx = (fontIdx + 1) % fontPresets.length;
        if (fontPresets[fontIdx]) document.body.classList.add(fontPresets[fontIdx]);
        try { localStorage.setItem("sp_font", fontPresets[fontIdx]); } catch (e) {}
        playClick();
        return fontLabels[fontIdx];
      },
      isSoundEnabled: () => soundEnabled,
      toggleSound: () => {
        soundEnabled = !soundEnabled;
        playClick();
        return soundEnabled;
      },
      getSoundLabel: () => (soundEnabled ? "Sound: On" : "Sound: Off"),
      playClick
    };

    // Settings Modal triggers (Hero Pill Navbar + App Navbar)
    document.querySelectorAll(".js-open-settings").forEach(btn => {
      btn.addEventListener("click", () => {
        if (window.EDUAI_AI) window.EDUAI_AI.openSettingsModal();
        playClick();
      });
    });
    if (window.EDUAI_AI) window.EDUAI_AI.updateStatusUI();

    // Quick Exhibition Demo button
    const demoBtn = document.getElementById("btn-quick-demo");
    if (demoBtn) {
      demoBtn.addEventListener("click", () => {
        if (window.EDUAI) window.EDUAI.selectModule(29); // Jump to Exhibition Presets
        playClick();
      });
    }

    // Hero Landing Page Transitions
    const heroScreen = document.getElementById("screen-hero");
    const appShell = document.getElementById("eduai-app-shell");
    const dimmer = document.getElementById("scene-dimmer");

    function openPlatform(moduleId = 1) {
      if (heroScreen) heroScreen.classList.add("hidden");
      if (appShell) appShell.classList.remove("hidden");
      document.body.classList.add("in-platform");
      if (dimmer) dimmer.style.opacity = "0.28";
      if (window.EDUAI) window.EDUAI.selectModule(moduleId);
      playClick();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function showHero() {
      if (appShell) appShell.classList.add("hidden");
      if (heroScreen) heroScreen.classList.remove("hidden");
      document.body.classList.remove("in-platform");
      if (dimmer) dimmer.style.opacity = "0";
      playClick();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    const enterBtn = document.getElementById("btn-enter-platform");
    if (enterBtn) enterBtn.addEventListener("click", () => openPlatform(1));

    document.querySelectorAll("[data-hero-mod], [data-marquee-mod]").forEach(btn => {
      btn.addEventListener("click", () => {
        const modId = parseInt(btn.getAttribute("data-hero-mod") || btn.getAttribute("data-marquee-mod"), 10);
        openPlatform(Number.isNaN(modId) ? 1 : modId);
      });
    });

    const homeNavBtn = document.getElementById("nav-btn-home");
    if (homeNavBtn) homeNavBtn.addEventListener("click", showHero);

    const homeReturnBtn = document.getElementById("btn-home-return");
    if (homeReturnBtn) homeReturnBtn.addEventListener("click", showHero);

    // Navbar Prompt Search Pill
    const navPromptPill = document.getElementById("navbar-prompt-pill");
    if (navPromptPill) {
      navPromptPill.addEventListener("click", () => {
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
        playClick();
      });
    }

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      const isInput = document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA");
      
      // Ctrl+K or Cmd+K shortcut
      if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        if (appShell && appShell.classList.contains("hidden")) openPlatform(1);
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
        return;
      }

      if (isInput) return;

      if ((e.key === "Enter" || e.key === " ") && heroScreen && !heroScreen.classList.contains("hidden")) {
        e.preventDefault();
        openPlatform(1);
      } else if (e.key === "r" || e.key === "R" || e.key === "Escape") {
        showHero();
      } else if (e.key === "/") {
        e.preventDefault();
        if (appShell && appShell.classList.contains("hidden")) openPlatform(1);
        if (searchInput) searchInput.focus();
      }
    });

    // Mount ElectricLogo on Navbar & ElectricBorder PromptBar on Hero
    if (window.EDUAI_FX) {
      const navLogo = document.getElementById("nav-electric-logo");
      if (navLogo && window.EDUAI_FX.mountElectricLogo) {
        window.EDUAI_FX.mountElectricLogo(navLogo, { color: "#f4f4f5", glowColor: "#d4d4d8", strands: 3 });
      }
      const heroPbMount = document.getElementById("hero-prompt-bar-mount");
      if (heroPbMount && window.EDUAI_FX.mountPromptBar) {
        window.EDUAI_FX.mountPromptBar(heroPbMount, {
          inputId: "hero-ai-prompt",
          placeholder: "Ask EDUAI anything — type @ for sources or / for commands...",
          width: 600,
          borderColor: "#78b8f9",
          glowColor: "#5667ff",
          onSend: (text) => {
            window.EDUAI_PENDING_AI_PROMPT = text;
            openPlatform(28);
          }
        });
      }
    }

    // Populate sidebar
    renderSidebar();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

})();
