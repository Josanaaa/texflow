// TeXFlow 主應用程式邏輯

(function () {
  // ==================== DOM 元素參考 ====================
  const homeView = document.getElementById("home-view");
  const workspaceView = document.getElementById("workspace-view");
  const topNavbar = document.getElementById("top-navbar");
  const logoBtn = document.getElementById("logo-btn");

  const startTutorialBtn = document.getElementById("start-tutorial-btn");
  const startPracticeBtn = document.getElementById("start-practice-btn");
  const startAiBtn = document.getElementById("start-ai-btn");
  const backHomeBtn = document.getElementById("back-home-btn");

  const vimToggleBtn = document.getElementById("vim-toggle-btn");

  const aiPanel = document.getElementById("ai-panel");
  const aiApiKeyInput = document.getElementById("ai-api-key");
  const aiTopicInput = document.getElementById("ai-topic-input");
  const aiTopicBtn = document.getElementById("ai-topic-btn");
  const aiStatus = document.getElementById("ai-status");

  const toggleHintBtn = document.getElementById("toggle-hint-btn");
  const skipBtn = document.getElementById("skip-btn");

  const infoStrip = document.getElementById("info-strip");
  const problemTitleRow = document.getElementById("problem-title-row");
  const problemTitle = document.getElementById("problem-title");
  const toolbarProblemTitle = document.getElementById("toolbar-problem-title");
  const problemHint = document.getElementById("problem-hint");
  const targetRender = document.getElementById("target-render");
  const userRender = document.getElementById("user-render");
  const previewCard = document.getElementById("preview-card");
  const syntaxErrorBadge = document.getElementById("syntax-error-badge");

  const latexInput = document.getElementById("latex-input");
  const vimCheatMini = document.getElementById("vim-cheat-mini");
  const vimModeIndicator = document.getElementById("vim-mode-indicator");
  const cursorPosEl = document.getElementById("cursor-pos");

  // 合併所有練習題庫（不區分難度直接出題）
  const practicePool = [
    ...window.PRACTICE_PROBLEMS.easy,
    ...window.PRACTICE_PROBLEMS.medium,
    ...window.PRACTICE_PROBLEMS.hard
  ];

  // ==================== 應用狀態 ====================
  const state = {
    mode: "home", // "home" | "tutorial" | "practice" | "ai"
    tutorialIndex: 0,
    practiceIndex: 0,
    aiProblem: null,
    currentSolved: false,
    showHint: true,
    currentTargetSignature: "",
    autoNextTimer: null
  };

  // ==================== Vim 控制器初始化 ====================
  const vim = new window.VimController(
    latexInput,
    (vimState) => {
      cursorPosEl.textContent = `Row ${vimState.line}, Col ${vimState.col}`;
      if (vimState.enabled) {
        vimModeIndicator.classList.remove("hidden");
        vimModeIndicator.textContent = `-- ${vimState.mode} --`;
        vimModeIndicator.classList.toggle("insert", vimState.mode === "INSERT");
      } else {
        vimModeIndicator.classList.add("hidden");
      }
    },
    () => handleInputUpdate()
  );

  // ==================== Vim 開關 ====================
  vimToggleBtn.addEventListener("click", () => {
    const nextEnabled = !vim.enabled;
    vim.setEnabled(nextEnabled);
    vimToggleBtn.setAttribute("aria-pressed", String(nextEnabled));
    vimCheatMini.classList.toggle("hidden", !nextEnabled);
    latexInput.focus();
  });

  // ==================== 視圖切換 ====================
  function clearAutoNextTimer() {
    if (state.autoNextTimer) {
      clearTimeout(state.autoNextTimer);
      state.autoNextTimer = null;
    }
  }

  function showHome() {
    clearAutoNextTimer();
    state.mode = "home";
    topNavbar.classList.add("hidden");
    homeView.classList.add("active");
    workspaceView.classList.remove("active");
  }

  function enterMode(mode) {
    clearAutoNextTimer();
    state.mode = mode;
    topNavbar.classList.remove("hidden");
    homeView.classList.remove("active");
    workspaceView.classList.add("active");
    setAiStatus("");

    if (mode === "tutorial") {
      aiPanel.classList.add("hidden");
      skipBtn.classList.remove("hidden");
      toolbarProblemTitle.classList.add("hidden");
      problemTitleRow.classList.remove("hidden");
      infoStrip.classList.remove("no-box", "hidden");
      state.showHint = true;
      loadCurrentProblem();
    } else if (mode === "practice") {
      aiPanel.classList.add("hidden");
      skipBtn.classList.remove("hidden");
      toolbarProblemTitle.classList.remove("hidden");
      problemTitleRow.classList.add("hidden");
      infoStrip.classList.add("no-box");
      state.showHint = false;
      loadCurrentProblem();
    } else {
      // AI 出題模式
      aiPanel.classList.remove("hidden");
      skipBtn.classList.add("hidden");
      toolbarProblemTitle.classList.remove("hidden");
      problemTitleRow.classList.add("hidden");
      infoStrip.classList.add("no-box");
      state.showHint = false;
      loadCurrentProblem();
    }
  }

  logoBtn.addEventListener("click", showHome);
  backHomeBtn.addEventListener("click", showHome);
  startTutorialBtn.addEventListener("click", () => enterMode("tutorial"));
  startPracticeBtn.addEventListener("click", () => enterMode("practice"));
  startAiBtn.addEventListener("click", () => enterMode("ai"));

  // ==================== 載入題目 ====================
  function getCurrentProblem() {
    if (state.mode === "tutorial") {
      return window.TUTORIAL_LESSONS[state.tutorialIndex];
    }
    if (state.mode === "ai") {
      return (
        state.aiProblem || {
          type: "document",
          title: "AI 出題",
          latex: "",
          hint: "請先在上方輸入數學主題並點擊「生成題目」。"
        }
      );
    }
    return practicePool[state.practiceIndex % practicePool.length];
  }

  function updateHintVisibility() {
    const problem = getCurrentProblem();
    if (state.showHint) {
      problemHint.innerHTML = problem.hint;
      problemHint.classList.remove("hidden");
      infoStrip.classList.remove("hidden");
      toggleHintBtn.textContent = "隱藏提示";
    } else {
      problemHint.classList.add("hidden");
      if (state.mode === "practice" || state.mode === "ai") {
        infoStrip.classList.add("hidden");
      }
      toggleHintBtn.textContent = "提示";
    }
  }

  function loadCurrentProblem() {
    clearAutoNextTimer();
    const problem = getCurrentProblem();
    const isDoc = problem.type === "document";
    state.currentSolved = false;

    problemTitle.textContent = problem.title;
    toolbarProblemTitle.textContent = problem.title;
    updateHintVisibility();

    previewCard.classList.remove("solved");
    syntaxErrorBadge.classList.add("hidden");

    targetRender.classList.toggle("doc-mode", isDoc);
    userRender.classList.toggle("doc-mode", isDoc);

    latexInput.value = "";
    vim.resetHistory("");
    userRender.innerHTML = "";

    if (!problem.latex) {
      targetRender.innerHTML = "";
      state.currentTargetSignature = "";
      return;
    }

    if (window.katex && window.LatexDoc) {
      if (isDoc) {
        window.LatexDoc.renderDocument(problem.latex, targetRender);
        state.currentTargetSignature = window.LatexDoc.normalizeDocument(problem.latex);
      } else {
        window.katex.render(problem.latex, targetRender, {
          displayMode: true,
          throwOnError: false
        });
        try {
          state.currentTargetSignature = window.LatexDoc.normalizeMathML(problem.latex);
        } catch {
          state.currentTargetSignature = "";
        }
      }
    }

    latexInput.focus();
  }

  // ==================== 即時渲染與過關自動跳題 ====================
  function handleInputUpdate() {
    const raw = latexInput.value.trim();
    if (!raw) {
      userRender.innerHTML = "";
      syntaxErrorBadge.classList.add("hidden");
      previewCard.classList.remove("solved");
      return;
    }

    if (!window.katex || !window.LatexDoc) return;

    const problem = getCurrentProblem();
    if (!problem.latex) return;
    const isDoc = problem.type === "document";

    try {
      let userSignature = "";
      if (isDoc) {
        window.LatexDoc.renderDocument(raw, userRender);
        userSignature = window.LatexDoc.normalizeDocument(raw);
      } else {
        window.katex.render(raw, userRender, {
          displayMode: true,
          throwOnError: true
        });
        userSignature = window.LatexDoc.normalizeMathML(raw);
      }

      syntaxErrorBadge.classList.add("hidden");

      if (userSignature && userSignature === state.currentTargetSignature) {
        previewCard.classList.add("solved");
        if (!state.currentSolved) {
          state.currentSolved = true;
          if (state.mode !== "ai") {
            state.autoNextTimer = setTimeout(() => {
              goToNextProblem();
            }, 600);
          }
        }
      } else {
        previewCard.classList.remove("solved");
      }
    } catch {
      syntaxErrorBadge.classList.remove("hidden");
      previewCard.classList.remove("solved");
    }
  }

  latexInput.addEventListener("input", handleInputUpdate);

  // ==================== 工具按鈕事件 ====================
  toggleHintBtn.addEventListener("click", () => {
    state.showHint = !state.showHint;
    updateHintVisibility();
  });

  function goToNextProblem() {
    if (state.mode === "tutorial") {
      state.tutorialIndex = (state.tutorialIndex + 1) % window.TUTORIAL_LESSONS.length;
    } else if (state.mode === "practice") {
      state.practiceIndex = (state.practiceIndex + 1) % practicePool.length;
    }
    loadCurrentProblem();
  }

  skipBtn.addEventListener("click", goToNextProblem);

  // ==================== AI 出題模式邏輯 ====================
  const savedApiKey = localStorage.getItem("texflow-gemini-key") || "";
  aiApiKeyInput.value = savedApiKey;
  aiApiKeyInput.addEventListener("input", () => {
    localStorage.setItem("texflow-gemini-key", aiApiKeyInput.value.trim());
  });

  function setAiStatus(message, isError = false) {
    if (!message) {
      aiStatus.classList.add("hidden");
      aiStatus.textContent = "";
      return;
    }
    aiStatus.textContent = message;
    aiStatus.classList.toggle("error", isError);
    aiStatus.classList.remove("hidden");
  }

  async function runAiGeneration() {
    if (!window.TeXFlowAI) return;
    aiTopicBtn.disabled = true;
    setAiStatus("AI 正在生成題目，請稍候...", false);

    try {
      const problem = await window.TeXFlowAI.generateFromTopic(
        aiApiKeyInput.value,
        aiTopicInput.value
      );
      const tempDiv = document.createElement("div");
      window.LatexDoc.renderDocument(problem.latex, tempDiv);
      window.LatexDoc.normalizeDocument(problem.latex);

      state.aiProblem = problem;
      setAiStatus("");
      loadCurrentProblem();
    } catch (err) {
      setAiStatus(err?.message || "生成失敗，請確認 API Key 或稍後再試。", true);
    } finally {
      aiTopicBtn.disabled = false;
    }
  }

  aiTopicBtn.addEventListener("click", runAiGeneration);
  aiTopicInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      runAiGeneration();
    }
  });
})();
