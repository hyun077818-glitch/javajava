// app.js — Java 기말고사 마스터 메인 로직

(function () {
  const STORAGE_KEY = "java_exam_master_v1";

  const defaultProgress = {
    theme: "light",
    headerCollapsed: false,
    totalAnswered: 0,
    totalCorrect: 0,
    streak: 0,
    wrongBank: [], // { id, topic, question, code, options, answer, explanation }
    solvedProblems: [], // assignment problem ids
    memorizedIds: [], // memorize tab checked ids
    savedCode: {} // problemId -> user code
  };

  let progress = loadProgress();

  // UI 상태
  const state = {
    tab: "professor",      // professor | loops | assignments
    pillar: "theory",      // theory | practice | exam

    // Professor practice state
    opCategoryFilter: "전체",
    twosInput: -5,
    modA: -5,
    modB: 2,
    flashIdx: 0,
    flashRevealed: false,

    // Loops practice state
    loopsPracticeSub: "sim", // sim | sandbox | blanks
    starCodeMode: "for", // for | while | both
    starPatternId: "right-triangle",
    starN: 5,
    starShowDots: true,
    starTraceMode: "cell", // row | cell
    starStepRow: 0, // 0 = 전체 보기
    starStepCell: 0, // 0 = 전체 보기, 1..steps.length = 해당 칸까지
    starPlaySpeed: 220,
    starAutoTimer: null,

    // Sandbox state
    sandboxTargetId: "sb-right",
    sandboxN: 5,
    sandboxSpaceExpr: "n - i",
    sandboxWidthExpr: "i",
    sandboxCondExpr: "true",
    sandboxShowHint: false,

    // Fill-in-the-blank state
    blankLoopType: "for", // for | while
    blankIdx: 0,
    blankInputs: {}, // "fb1-0" -> value
    blankChecked: false,
    blankShowHint: false,

    // Memorize tab state
    memoFilter: "loop_array", // loop_array | loop | array | all | finalPick
    memoHideCode: false,
    memoRevealedIds: {}, // problemId -> true when individually revealed
    memoShowWhile: {}, // problemId -> true for star patterns
    memoOnlyUnchecked: false,
    memoSearch: "",

    // Assignments practice state
    unitFilter: "all",
    searchQuery: "",
    selectedProblemId: "t1",
    hintLevel: 0,
    showSolution: false,
    lastReview: null, // { problemId, result }
    customRunInput: "",

    // Quiz Engine state (shared across exam pillars)
    quizMode: "static", // static | dynamic | wrong | mock
    quizTopicFilter: "전체",
    quizList: [],
    quizIdx: 0,
    quizSelected: null,
    quizSessionCorrect: 0,
    quizSessionTotal: 0,

    // Assignments Exam sub-mode
    assignExamSub: "mcq", // mcq | coding
    mockCodingProblem: null,
    mockCode: "",
    mockTimerSec: 600,
    mockTimerId: null,
    mockTimerRunning: false
  };

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultProgress);
      const parsed = { ...structuredClone(defaultProgress), ...JSON.parse(raw) };
      // 예전 뼈대에서 잘못 저장된 불필요한 Scanner import 자동 정리
      if (parsed.savedCode && window.ASSIGNMENTS_DATA) {
        for (const p of window.ASSIGNMENTS_DATA.problems) {
          const saved = parsed.savedCode[p.id];
          if (saved && !p.solution.includes("Scanner") && saved.includes("import java.util.Scanner;")) {
            delete parsed.savedCode[p.id];
          }
        }
      }
      return parsed;
    } catch {
      return structuredClone(defaultProgress);
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {}
    updateHeaderStats();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ==================== VS Code Dark+ Java Highlighter & Scope Colorizer ====================
  const JAVA_CTRL = new Set([
    "if", "else", "for", "while", "do", "switch", "case", "default",
    "break", "continue", "return", "try", "catch", "finally", "throw", "throws", "import", "package"
  ]);
  const JAVA_KW = new Set([
    "public", "private", "protected", "class", "interface", "static", "final", "void",
    "new", "this", "super", "extends", "implements", "instanceof",
    "int", "double", "float", "long", "short", "byte", "char", "boolean", "var",
    "true", "false", "null"
  ]);

  function highlightJava(code) {
    const src = String(code || "");
    const lines = src.split("\n");
    let braceDepth = 0;
    let bracketDepth = 0;
    let inBlockComment = false;

    const outLines = lines.map((line) => {
      // 닫는 중괄호로 시작하는 줄은 한 단계 낮춰서 스코프 색을 맞춤
      const trimmed = line.trimStart();
      const lineStartDepth = trimmed.startsWith("}") ? Math.max(0, braceDepth - 1) : braceDepth;
      const scopeCls = lineStartDepth > 0 ? ` scope-${Math.min(4, lineStartDepth)}` : "";

      let html = "";
      let i = 0;
      while (i < line.length) {
        if (inBlockComment) {
          const end = line.indexOf("*/", i);
          if (end === -1) {
            html += `<span class="tok-comment">${escapeHtml(line.slice(i))}</span>`;
            i = line.length;
          } else {
            html += `<span class="tok-comment">${escapeHtml(line.slice(i, end + 2))}</span>`;
            i = end + 2;
            inBlockComment = false;
          }
          continue;
        }

        const ch = line[i];
        const next = line[i + 1];

        // 한 줄 주석
        if (ch === "/" && next === "/") {
          html += `<span class="tok-comment">${escapeHtml(line.slice(i))}</span>`;
          break;
        }
        // 블록 주석 시작
        if (ch === "/" && next === "*") {
          const end = line.indexOf("*/", i + 2);
          if (end === -1) {
            html += `<span class="tok-comment">${escapeHtml(line.slice(i))}</span>`;
            inBlockComment = true;
            break;
          } else {
            html += `<span class="tok-comment">${escapeHtml(line.slice(i, end + 2))}</span>`;
            i = end + 2;
            continue;
          }
        }
        // 문자열 / 문자 리터럴
        if (ch === '"' || ch === "'") {
          const quote = ch;
          let j = i + 1;
          while (j < line.length) {
            if (line[j] === "\\") { j += 2; continue; }
            if (line[j] === quote) { j++; break; }
            j++;
          }
          html += `<span class="tok-string">${escapeHtml(line.slice(i, j))}</span>`;
          i = j;
          continue;
        }
        // 괄호/중괄호/대괄호 레인보우 스코프 색상
        if (ch === "{" || ch === "(" || ch === "[") {
          const d = (ch === "{" ? braceDepth : bracketDepth) % 4;
          if (ch === "{") braceDepth++;
          else bracketDepth++;
          html += `<span class="br-d${d}">${ch}</span>`;
          i++;
          continue;
        }
        if (ch === "}" || ch === ")" || ch === "]") {
          if (ch === "}") braceDepth = Math.max(0, braceDepth - 1);
          else bracketDepth = Math.max(0, bracketDepth - 1);
          const d = (ch === "}" ? braceDepth : bracketDepth) % 4;
          html += `<span class="br-d${d}">${ch}</span>`;
          i++;
          continue;
        }
        // 숫자
        if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z0-9_$]/.test(line[i - 1]))) {
          let j = i;
          while (j < line.length && /[0-9._xXa-fA-FLlDdFf]/.test(line[j])) j++;
          html += `<span class="tok-num">${escapeHtml(line.slice(i, j))}</span>`;
          i = j;
          continue;
        }
        // 식별자 / 키워드 / 클래스 / 메서드
        if (/[A-Za-z_$]/.test(ch)) {
          let j = i;
          while (j < line.length && /[A-Za-z0-9_$]/.test(line[j])) j++;
          const word = line.slice(i, j);
          const after = line.slice(j).trimStart();
          if (JAVA_CTRL.has(word)) {
            html += `<span class="tok-ctrl">${word}</span>`;
          } else if (JAVA_KW.has(word)) {
            html += `<span class="tok-kw">${word}</span>`;
          } else if (after.startsWith("(")) {
            html += `<span class="tok-fn">${word}</span>`;
          } else if (/^[A-Z][A-Za-z0-9_]*$/.test(word)) {
            html += `<span class="tok-type">${word}</span>`;
          } else {
            html += escapeHtml(word);
          }
          i = j;
          continue;
        }

        html += escapeHtml(ch);
        i++;
      }

      return `<span class="code-line${scopeCls}">${html || " "}</span>`;
    });

    return outLines.join("");
  }

  function renderVSCodeEditorMarkup(id, value, placeholder) {
    return `
      <div class="vscode-editor" data-vsc-wrap="${id}">
        <div class="vscode-gutter" id="${id}Gutter">1</div>
        <div class="vscode-stage">
          <pre class="vscode-highlight" id="${id}Highlight" aria-hidden="true"></pre>
          <textarea id="${id}" class="vscode-textarea" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="${escapeHtml(placeholder || "")}">${escapeHtml(value)}</textarea>
        </div>
      </div>
      <div class="vscode-statusbar" id="${id}Status">
        <span>☕ Java · VS Code 모드 (자동 들여쓰기 · 괄호/따옴표 자동완성 · 스코프 색상)</span>
        <span id="${id}Cursor">Ln 1, Col 1</span>
      </div>
    `;
  }

  function mountVSCodeEditor(id, onValueChange) {
    const ta = document.getElementById(id);
    const hl = document.getElementById(id + "Highlight");
    const gutter = document.getElementById(id + "Gutter");
    const cursorEl = document.getElementById(id + "Cursor");
    if (!ta || !hl || !gutter) return;

    const PAIRS = { "(": ")", "[": "]", "{": "}", '"': '"', "'": "'" };
    const CLOSERS = new Set([")", "]", "}", '"', "'"]);

    const syncView = () => {
      const val = ta.value;
      // 마지막 빈 줄도 높이가 맞도록 처리
      hl.innerHTML = highlightJava(val) + (val.endsWith("\n") ? '<span class="code-line"> </span>' : "");
      const lineCount = val.split("\n").length;
      let gHtml = "";
      for (let k = 1; k <= lineCount; k++) gHtml += k + "\n";
      gutter.textContent = gHtml;
      hl.scrollTop = ta.scrollTop;
      hl.scrollLeft = ta.scrollLeft;
      gutter.scrollTop = ta.scrollTop;
      updateCursorInfo();
    };

    const updateCursorInfo = () => {
      if (!cursorEl) return;
      const before = ta.value.slice(0, ta.selectionStart);
      const parts = before.split("\n");
      const ln = parts.length;
      const col = parts[parts.length - 1].length + 1;
      cursorEl.textContent = `Ln ${ln}, Col ${col} · Spaces: 4`;
    };

    const applyEdit = (newVal, newStart, newEnd = newStart) => {
      ta.value = newVal;
      ta.selectionStart = newStart;
      ta.selectionEnd = newEnd;
      syncView();
      if (onValueChange) onValueChange(newVal);
    };

    ta.addEventListener("input", () => {
      syncView();
      if (onValueChange) onValueChange(ta.value);
    });

    ta.addEventListener("scroll", () => {
      hl.scrollTop = ta.scrollTop;
      hl.scrollLeft = ta.scrollLeft;
      gutter.scrollTop = ta.scrollTop;
    });

    ta.addEventListener("click", updateCursorInfo);
    ta.addEventListener("keyup", updateCursorInfo);

    ta.addEventListener("keydown", (e) => {
      const val = ta.value;
      const s = ta.selectionStart;
      const end = ta.selectionEnd;
      const prevCh = val[s - 1] || "";
      const nextCh = val[end] || "";

      // 1) Tab / Shift+Tab
      if (e.key === "Tab") {
        e.preventDefault();
        if (e.shiftKey) {
          const lineStart = val.lastIndexOf("\n", s - 1) + 1;
          const linePrefix = val.slice(lineStart, s);
          const remove = linePrefix.startsWith("    ") ? 4 : (linePrefix.startsWith("\t") ? 1 : (linePrefix.match(/^ +/)?.[0].length || 0));
          if (remove > 0) {
            const cut = Math.min(4, remove);
            applyEdit(val.slice(0, lineStart) + val.slice(lineStart + cut), Math.max(lineStart, s - cut));
          }
        } else {
          applyEdit(val.slice(0, s) + "    " + val.slice(end), s + 4);
        }
        return;
      }

      // 2) Smart Enter: 현재 줄 들여쓰기 유지 + '{' 뒤 자동 추가 들여쓰기 + '{|}' 자동 줄분리
      if (e.key === "Enter") {
        e.preventDefault();
        const lineStart = val.lastIndexOf("\n", s - 1) + 1;
        const curLine = val.slice(lineStart, s);
        const indentMatch = curLine.match(/^[\t ]*/);
        const baseIndent = indentMatch ? indentMatch[0] : "";

        if (prevCh === "{" && nextCh === "}") {
          const insert = `\n${baseIndent}    \n${baseIndent}`;
          applyEdit(val.slice(0, s) + insert + val.slice(end), s + baseIndent.length + 5);
        } else if (curLine.trimEnd().endsWith("{")) {
          const insert = `\n${baseIndent}    `;
          applyEdit(val.slice(0, s) + insert + val.slice(end), s + insert.length);
        } else {
          const insert = `\n${baseIndent}`;
          applyEdit(val.slice(0, s) + insert + val.slice(end), s + insert.length);
        }
        return;
      }

      // 3) Smart Overtype: 닫는 기호 ), ], }, ", ' 입력 시 이미 바로 뒤에 같은 문자가 있으면 건너뛰기!
      if (s === end && CLOSERS.has(e.key) && nextCh === e.key && prevCh !== "\\") {
        e.preventDefault();
        ta.selectionStart = ta.selectionEnd = s + 1;
        updateCursorInfo();
        return;
      }

      // 4) Auto-closing Pairs: (, [, {, ", ' 자동 쌍 입력 (선택 영역이 있으면 감싸기!)
      if (PAIRS[e.key]) {
        // 따옴표는 단어 바로 뒤에 붙어 있을 때는 과도한 자동완성 방지 (단, 공백/괄호/연산자 뒤에서는 자동완성)
        const closeCh = PAIRS[e.key];
        e.preventDefault();
        if (s !== end) {
          const selected = val.slice(s, end);
          applyEdit(val.slice(0, s) + e.key + selected + closeCh + val.slice(end), s + 1, end + 1);
        } else {
          applyEdit(val.slice(0, s) + e.key + closeCh + val.slice(end), s + 1);
        }
        return;
      }

      // 5) Smart Backspace:
      //    (a) 빈 쌍 (), [], {}, "", '' 사이면 둘 다 삭제
      //    (b) 줄 앞쪽 들여쓰기 공백 구간이면 VS Code처럼 이전 4칸 탭 정지 위치까지 한 번에 삭제
      if (e.key === "Backspace" && s === end && s > 0) {
        if (PAIRS[prevCh] === nextCh) {
          e.preventDefault();
          applyEdit(val.slice(0, s - 1) + val.slice(end + 1), s - 1);
          return;
        }
        const lineStart = val.lastIndexOf("\n", s - 1) + 1;
        const beforeInLine = val.slice(lineStart, s);
        if (beforeInLine.length > 0 && /^ +$/.test(beforeInLine)) {
          e.preventDefault();
          const delCount = (beforeInLine.length % 4) || 4;
          applyEdit(val.slice(0, s - delCount) + val.slice(end), s - delCount);
          return;
        }
      }
    });

    syncView();
  }

  function updateHeaderStats() {
    const acc = progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;
    document.getElementById("statQuizAccuracy").textContent =
      progress.totalAnswered > 0 ? `${progress.totalAnswered}문제 (${acc}%)` : "0문제";
    document.getElementById("statSolvedCode").textContent =
      `${progress.solvedProblems.length} / ${window.ASSIGNMENTS_DATA.problems.length}`;
    document.getElementById("statWrongCount").textContent = progress.wrongBank.length;

    document.body.classList.toggle("dark", progress.theme === "dark");
    document.getElementById("btnThemeToggle").textContent = progress.theme === "dark" ? "☀️" : "🌙";

    const headerEl = document.getElementById("appHeader");
    const toggleBtn = document.getElementById("btnToggleHeader");
    if (headerEl && toggleBtn) {
      headerEl.classList.toggle("collapsed", !!progress.headerCollapsed);
      toggleBtn.textContent = progress.headerCollapsed ? "▼ 메뉴 펼치기" : "▲ 접기";
    }
  }

  function stopTimers() {
    if (state.starAutoTimer) {
      clearInterval(state.starAutoTimer);
      state.starAutoTimer = null;
    }
    if (state.mockTimerId) {
      clearInterval(state.mockTimerId);
      state.mockTimerId = null;
      state.mockTimerRunning = false;
    }
  }

  // ==================== Navigation ====================
  function bindNav() {
    document.querySelectorAll(".source-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopTimers();
        state.tab = btn.dataset.tab;
        state.quizTopicFilter = "전체";
        if (state.pillar === "exam") initQuizForCurrentTab("static");
        syncNavActive();
        render();
      });
    });

    document.querySelectorAll(".pillar-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopTimers();
        state.pillar = btn.dataset.pillar;
        if (state.pillar === "exam") initQuizForCurrentTab("static");
        syncNavActive();
        render();
      });
    });

    document.getElementById("btnThemeToggle").addEventListener("click", () => {
      progress.theme = progress.theme === "dark" ? "light" : "dark";
      saveProgress();
    });

    const btnToggleHeader = document.getElementById("btnToggleHeader");
    if (btnToggleHeader) {
      btnToggleHeader.addEventListener("click", () => {
        progress.headerCollapsed = !progress.headerCollapsed;
        saveProgress();
      });
    }

    document.getElementById("btnOpenWrongNote").addEventListener("click", () => {
      stopTimers();
      state.pillar = "exam";
      state.assignExamSub = "mcq";
      initQuizForCurrentTab("wrong");
      syncNavActive();
      render();
    });

    document.getElementById("btnResetProgress").addEventListener("click", () => {
      if (confirm("객관식 기록, 오답노트, 코딩 완료 체크를 모두 초기화할까요?")) {
        progress = structuredClone(defaultProgress);
        saveProgress();
        render();
      }
    });
  }

  function syncNavActive() {
    document.querySelectorAll(".source-tab").forEach((b) =>
      b.classList.toggle("active", b.dataset.tab === state.tab)
    );
    document.querySelectorAll(".pillar-btn").forEach((b) =>
      b.classList.toggle("active", b.dataset.pillar === state.pillar)
    );
    const pillarBar = document.querySelector(".pillar-bar");
    if (pillarBar) {
      pillarBar.style.display = state.tab === "memorize" ? "none" : "";
    }
    const crumb = document.getElementById("collapsedCrumb");
    if (crumb) {
      const tabNames = { professor: "교수님 강조", loops: "반복문·별찍기", assignments: "과제 기출(48)", memorize: "⚡ 문제+코드답 암기" };
      const pilNames = { theory: "📖 이론", practice: "💻 실습", exam: "📝 실전풀이" };
      crumb.textContent = state.tab === "memorize"
        ? tabNames.memorize
        : `${tabNames[state.tab]} · ${pilNames[state.pillar]}`;
    }
  }

  // ==================== Main Router ====================
  function render() {
    const main = document.getElementById("appMain");
    if (state.tab === "memorize") {
      renderMemorizeView(main);
    } else if (state.tab === "professor") {
      if (state.pillar === "theory") renderProfessorTheory(main);
      else if (state.pillar === "practice") renderProfessorPractice(main);
      else renderQuizView(main, "교수님 강조 개념 객관식 집중 드릴", "교수님이_공부하라고_하신_내용.txt 핵심 4주제 + 무한 동적 생성 문제");
    } else if (state.tab === "loops") {
      if (state.pillar === "theory") renderLoopsTheory(main);
      else if (state.pillar === "practice") renderLoopsPractice(main);
      else renderQuizView(main, "반복문 & 별찍기 객관식 집중 훈련", "별찍기 수식·개수·출력 예측, 중첩 for문, while/do-while, break/continue 집중 공략");
    } else {
      if (state.pillar === "theory") renderAssignmentsTheory(main);
      else if (state.pillar === "practice") renderAssignmentsPractice(main);
      else renderAssignmentsExam(main);
    }
  }

  // ==================== TAB 4: MEMORIZE SHEET (문제 + 코드답 한눈에 암기) ====================
  function renderMemorizeView(main) {
    const allProblems = window.ASSIGNMENTS_DATA.problems;
    const whileMap = {};
    for (const sp of window.LOOPS_DATA.starPatterns) {
      if (sp.className && sp.javaWhileCode) whileMap[sp.className] = sp.javaWhileCode;
    }

    const filterBtns = [
      { id: "loop_array", label: "🔥 반복문 + 배열 (26)" },
      { id: "loop", label: "🔄 반복문만 (15)" },
      { id: "array", label: "📦 배열·메서드만 (11)" },
      { id: "all", label: "📚 과제 전체 (48)" },
      { id: "finalPick", label: "⭐ 기말모음 22선" }
    ];

    const list = allProblems.filter((p) => {
      if (state.memoFilter === "loop_array" && p.unit !== "loop" && p.unit !== "array") return false;
      if (state.memoFilter === "loop" && p.unit !== "loop") return false;
      if (state.memoFilter === "array" && p.unit !== "array") return false;
      if (state.memoFilter === "finalPick" && !p.finalPick) return false;
      if (state.memoOnlyUnchecked && progress.memorizedIds.includes(p.id)) return false;
      if (state.memoSearch.trim()) {
        const q = state.memoSearch.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.className.toLowerCase().includes(q) ||
          p.num.toLowerCase().includes(q) ||
          p.desc.toLowerCase().includes(q)
        );
      }
      return true;
    });

    const totalInFilter = allProblems.filter((p) => {
      if (state.memoFilter === "loop_array") return p.unit === "loop" || p.unit === "array";
      if (state.memoFilter === "loop") return p.unit === "loop";
      if (state.memoFilter === "array") return p.unit === "array";
      if (state.memoFilter === "finalPick") return p.finalPick;
      return true;
    });
    const memorizedCount = totalInFilter.filter((p) => progress.memorizedIds.includes(p.id)).length;

    main.innerHTML = `
      <div class="section-header" style="margin-bottom:12px;">
        <div>
          <h2>⚡ 시험 직전 암기장 — 문제 + 코드답 한눈에</h2>
          <p>군더더기 없이 <b>문제 + Java 코드답</b>만 모았습니다. 현재 파트 암기율: <b>${memorizedCount} / ${totalInFilter.length}</b></p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn sm ${state.memoHideCode ? "purple" : ""}" id="btnMemoHideAll">
            ${state.memoHideCode ? "👁️ 코드 전체 펼치기" : "🙈 코드 전체 가리기 (암기 테스트)"}
          </button>
          <button class="btn sm ${state.memoOnlyUnchecked ? "primary" : ""}" id="btnMemoOnlyUnchecked">
            ${state.memoOnlyUnchecked ? "전체 보기" : "미암기만 보기"}
          </button>
        </div>
      </div>

      <div class="chip-row" style="align-items:center;">
        ${filterBtns.map((f) => `
          <button class="chip ${state.memoFilter === f.id ? "active" : ""}" data-mfilter="${f.id}">${f.label}</button>
        `).join("")}
        <input type="text" id="memoSearchInput" placeholder="클래스명/제목 검색..." value="${escapeHtml(state.memoSearch)}"
          style="margin-left:auto;padding:6px 11px;border-radius:999px;border:1px solid var(--border);background:var(--surface);color:var(--text);font-size:0.82rem;min-width:170px;" />
      </div>

      ${list.length === 0 ? `
        <div class="card" style="text-align:center;padding:36px 20px;">
          <div style="font-size:2rem;margin-bottom:6px;">🎉</div>
          <h3 style="margin:0 0 6px;">${state.memoOnlyUnchecked ? "이 파트의 모든 문제를 외웠습니다!" : "검색 결과가 없습니다."}</h3>
        </div>
      ` : `
        <div class="stack">
          ${list.map((p) => {
            const isMem = progress.memorizedIds.includes(p.id);
            const isHidden = state.memoHideCode && !state.memoRevealedIds[p.id];
            const hasWhile = !!whileMap[p.className];
            const showingWhile = hasWhile && !!state.memoShowWhile[p.id];
            const codeText = showingWhile ? whileMap[p.className] : p.solution;

            return `
              <article class="memo-card ${isMem ? "memorized" : ""}">
                <div class="memo-head">
                  <div>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
                      <span class="badge ${p.unit === "loop" ? "purple" : p.unit === "array" ? "green" : ""}">${p.num}</span>
                      <span class="badge">${p.className}</span>
                      ${p.finalPick ? `<span class="badge amber">⭐ 기말모음</span>` : ""}
                    </div>
                    <h3 style="margin:0;font-size:1.05rem;">${p.title}</h3>
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    ${hasWhile ? `
                      <button class="btn sm ${showingWhile ? "purple" : ""}" data-mwhile="${p.id}">
                        ${showingWhile ? "🔁 for문 보기" : "🔄 while문 보기"}
                      </button>
                    ` : ""}
                    <button class="btn sm" data-mcopy="${p.id}">📋 복사</button>
                    <button class="btn sm ${isMem ? "green" : ""}" data-mmem="${p.id}">
                      ${isMem ? "✅ 외웠음" : "☐ 외우기 체크"}
                    </button>
                  </div>
                </div>

                <p class="memo-desc">${p.desc}</p>

                ${isHidden ? `
                  <div class="memo-hidden-box" data-mreveal="${p.id}">
                    🙈 코드 숨김 상태 — 머릿속으로 떠올린 뒤 클릭해서 정답 코드 확인
                  </div>
                ` : `
                  <pre class="code-block">${highlightJava(codeText)}</pre>
                `}
              </article>
            `;
          }).join("")}
        </div>
      `}
    `;

    main.querySelectorAll("[data-mfilter]").forEach((b) => {
      b.addEventListener("click", () => {
        state.memoFilter = b.dataset.mfilter;
        state.memoRevealedIds = {};
        renderMemorizeView(main);
      });
    });

    document.getElementById("btnMemoHideAll").addEventListener("click", () => {
      state.memoHideCode = !state.memoHideCode;
      state.memoRevealedIds = {};
      renderMemorizeView(main);
    });

    document.getElementById("btnMemoOnlyUnchecked").addEventListener("click", () => {
      state.memoOnlyUnchecked = !state.memoOnlyUnchecked;
      renderMemorizeView(main);
    });

    document.getElementById("memoSearchInput").addEventListener("input", (e) => {
      state.memoSearch = e.target.value;
      renderMemorizeView(main);
      const inp = document.getElementById("memoSearchInput");
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });

    main.querySelectorAll("[data-mreveal]").forEach((box) => {
      box.addEventListener("click", () => {
        state.memoRevealedIds[box.dataset.mreveal] = true;
        renderMemorizeView(main);
      });
    });

    main.querySelectorAll("[data-mwhile]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.mwhile;
        state.memoShowWhile[id] = !state.memoShowWhile[id];
        renderMemorizeView(main);
      });
    });

    main.querySelectorAll("[data-mmem]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.mmem;
        if (progress.memorizedIds.includes(id)) {
          progress.memorizedIds = progress.memorizedIds.filter((x) => x !== id);
        } else {
          progress.memorizedIds.push(id);
        }
        saveProgress();
        renderMemorizeView(main);
      });
    });

    main.querySelectorAll("[data-mcopy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.mcopy;
        const p = allProblems.find((x) => x.id === id);
        if (!p) return;
        const txt = (whileMap[p.className] && state.memoShowWhile[id]) ? whileMap[p.className] : p.solution;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(txt).then(() => {
            btn.textContent = "✅ 복사됨";
            setTimeout(() => { btn.textContent = "📋 복사"; }, 1200);
          }).catch(() => {});
        }
      });
    });
  }

  // ==================== TAB 1: PROFESSOR ====================
  function renderProfessorTheory(main) {
    const data = window.PROFESSOR_DATA;
    const allOps = data.operators39.flatMap((g) => g.items.map((it) => ({ ...it, category: g.category, color: g.color })));
    const filteredOps = state.opCategoryFilter === "전체"
      ? allOps
      : allOps.filter((o) => o.category === state.opCategoryFilter);

    main.innerHTML = `
      <div class="section-header">
        <div>
          <h2>📌 교수님 강조 개념 — 이론 완벽 정리</h2>
          <p><code>${data.fileName}</code>의 모든 항목을 시험에 나오는 함정까지 완벽 정리했습니다.</p>
        </div>
        <button class="btn primary" id="goProfQuiz">📝 바로 객관식 풀러 가기 →</button>
      </div>

      <div class="raw-note-box">
        <h3>📄 교수님 원문 체크리스트 (${data.fileName})</h3>
        <ul>
          ${data.rawNotes.map((n) => `<li>${escapeHtml(n)}</li>`).join("")}
        </ul>
      </div>

      <div class="grid-2" style="margin-bottom:22px;">
        ${data.theorySections.map((sec) => `
          <article class="card theory-card">
            <span class="badge">${sec.badge}</span>
            <h3>${sec.title}</h3>
            <p class="theory-summary">${sec.summary}</p>
            <ul class="theory-points">
              ${sec.points.map((p) => `<li>${p}</li>`).join("")}
            </ul>
            <pre class="code-block">${highlightJava(sec.code)}</pre>
          </article>
        `).join("")}
      </div>

      <section class="card">
        <div class="section-header" style="margin-bottom:12px;">
          <div>
            <h2>🧮 Java 연산자 총 39개 완전 분류표</h2>
            <p>산술(5) + 증감(2) + 비교(6) + 논리(3) + 비트/시프트(7) + 대입(12) + 삼항(1) + 기타(3) = <b>총 ${allOps.length}개</b></p>
          </div>
        </div>
        <div class="chip-row">
          <button class="chip ${state.opCategoryFilter === "전체" ? "active" : ""}" data-opcat="전체">전체 (${allOps.length})</button>
          ${data.operators39.map((g) => `
            <button class="chip ${state.opCategoryFilter === g.category ? "active" : ""}" data-opcat="${g.category}">
              ${g.category} (${g.count})
            </button>
          `).join("")}
        </div>
        <div class="op-table-wrap">
          <table class="op-table">
            <thead>
              <tr>
                <th>기호</th>
                <th>분류</th>
                <th>이름</th>
                <th>우선순위</th>
                <th>예시</th>
                <th>시험 주의 포인트</th>
              </tr>
            </thead>
            <tbody>
              ${filteredOps.map((op) => `
                <tr>
                  <td><span class="op-symbol">${escapeHtml(op.symbol)}</span></td>
                  <td><span class="badge" style="background:${op.color}18;color:${op.color}">${op.category}</span></td>
                  <td><b>${op.name}</b></td>
                  <td>${op.precedence}순위</td>
                  <td><code>${escapeHtml(op.example)}</code></td>
                  <td style="color:var(--text-muted);font-size:0.84rem;">${op.note}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>
    `;

    document.getElementById("goProfQuiz").addEventListener("click", () => {
      state.pillar = "exam";
      initQuizForCurrentTab("static");
      syncNavActive();
      render();
    });

    main.querySelectorAll("[data-opcat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.opCategoryFilter = btn.dataset.opcat;
        renderProfessorTheory(main);
      });
    });
  }

  function renderProfessorPractice(main) {
    const n = Math.max(-128, Math.min(127, Number(state.twosInput) || 0));
    const bin8 = ((n >>> 0) & 0xFF).toString(2).padStart(8, "0");
    const ones = (((~n) >>> 0) & 0xFF).toString(2).padStart(8, "0");
    const absN = Math.abs(n);
    const absBin = (absN & 0xFF).toString(2).padStart(8, "0");
    const invAbsBin = ((~absN) & 0xFF).toString(2).padStart(8, "0");

    const a = Number(state.modA);
    const b = Number(state.modB) === 0 ? 1 : Number(state.modB);
    const javaDiv = Math.trunc(a / b);
    const javaMod = a % b;
    const floorDiv = Math.floor(a / b);
    const floorMod = a - floorDiv * b;

    const allOps = window.PROFESSOR_DATA.operators39.flatMap((g) => g.items.map((it) => ({ ...it, category: g.category })));
    const curFlash = allOps[state.flashIdx % allOps.length];

    const renderBits = (bitsStr) => {
      const weights = ["-128", "64", "32", "16", "8", "4", "2", "1"];
      return bitsStr.split("").map((bit, i) => `
        <div class="bit-cell ${i === 0 ? "msb" : ""} ${bit === "1" ? "one" : ""}">
          <div>${bit}</div>
          <small>${weights[i]}</small>
        </div>
      `).join("");
    };

    main.innerHTML = `
      <div class="section-header">
        <div>
          <h2>💻 교수님 강조 개념 — 인터랙티브 실습 실험실</h2>
          <p>직접 숫자를 바꿔보며 2의 보수, 음수 나머지(%), Math.floorMod, 39개 연산자를 몸으로 익히세요.</p>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:20px;">
        <!-- 실험실 1: 2의 보수 & 비트 시뮬레이터 -->
        <section class="card">
          <span class="badge purple">실습 1 · 2의 보수 변환기 (8-bit byte)</span>
          <h3 style="margin:8px 0 4px;">십진수 ↔ 8비트 2의 보수 시각화</h3>
          <p class="theory-summary">빨간색 첫 칸(MSB)이 1이면 음수(-128 가중치), 0이면 양수입니다.</p>

          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
            <label><b>정수 (-128 ~ 127):</b></label>
            <input type="number" id="twosNumInput" class="input-inline" min="-128" max="127" value="${n}" />
            <input type="range" id="twosSlider" min="-128" max="127" value="${n}" style="flex:1;min-width:140px;" />
          </div>
          <div class="chip-row">
            ${[-5, -1, -128, 5, 127, -12].map((v) => `<button class="chip ${n === v ? "active" : ""}" data-preset-twos="${v}">${v}</button>`).join("")}
          </div>

          <div style="margin-top:8px;">
            <div style="font-size:0.84rem;font-weight:700;">현재 값 <code>${n}</code> 의 8비트 2의 보수:</div>
            <div class="bit-row">${renderBits(bin8)}</div>
          </div>

          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:10px;padding:12px;font-size:0.85rem;margin-top:10px;">
            ${n < 0 ? `
              <div><b>① 양수 +${absN}:</b> <code>${absBin.slice(0,4)} ${absBin.slice(4)}</code></div>
              <div><b>② 1의 보수 (비트 반전):</b> <code>${invAbsBin.slice(0,4)} ${invAbsBin.slice(4)}</code></div>
              <div><b>③ +1 (2의 보수 = ${n}):</b> <code style="color:var(--primary);font-weight:800;">${bin8.slice(0,4)} ${bin8.slice(4)}</code></div>
            ` : `
              <div>양수(또는 0)이므로 MSB가 0이며 일반 이진수와 동일합니다.</div>
              <div><b>~${n} (비트 NOT)</b> = <code>${ones.slice(0,4)} ${ones.slice(4)}</code> = <b>${~n}</b> (공식: -(n+1))</div>
            `}
            <div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--border);">
              <b>비트 연산 결과:</b>
              <code>~(${n}) = ${~n}</code> ·
              <code>${n} &lt;&lt; 1 = ${n << 1}</code> ·
              <code>${n} &gt;&gt; 1 = ${n >> 1}</code>
            </div>
          </div>
        </section>

        <!-- 실험실 2: % vs Math.floorMod 비교기 -->
        <section class="card">
          <span class="badge green">실습 2 · % vs Math.floorMod 비교기</span>
          <h3 style="margin:8px 0 4px;">몫과 나머지: Java 연산자 vs Math 메서드</h3>
          <p class="theory-summary">음수를 넣었을 때 <code>%</code>와 <code>Math.floorMod</code>가 어떻게 달라지는지 확인하세요!</p>

          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
            <label><b>a =</b></label>
            <input type="number" id="modInputA" class="input-inline" value="${a}" />
            <label><b>b =</b></label>
            <input type="number" id="modInputB" class="input-inline" value="${b}" />
          </div>
          <div class="chip-row">
            <button class="chip" data-preset-mod="-5,2">교수님 예시 (-5, 2)</button>
            <button class="chip" data-preset-mod="-7,3">(-7, 3)</button>
            <button class="chip" data-preset-mod="5,-2">(5, -2)</button>
            <button class="chip" data-preset-mod="-3,12">시계 (-3, 12)</button>
          </div>

          <div class="compare-boxes">
            <div class="compare-box highlight-blue">
              <div class="badge">Java 기본 연산자 (0 방향 절사)</div>
              <div class="big-result" style="color:var(--primary);">${a} % ${b} = ${javaMod}</div>
              <div style="font-size:0.84rem;color:var(--text-muted);">
                몫 <code>${a} / ${b} = ${javaDiv}</code><br/>
                검산: <code>(${javaDiv}) × (${b}) + (${javaMod}) = ${a}</code><br/>
                부호: 왼쪽 <b>a(${a})</b>의 부호 유지
              </div>
            </div>
            <div class="compare-box highlight-green">
              <div class="badge green">Math.floorMod (내림 기준)</div>
              <div class="big-result" style="color:var(--green);">floorMod(${a}, ${b}) = ${floorMod}</div>
              <div style="font-size:0.84rem;color:var(--text-muted);">
                몫 <code>floorDiv(${a}, ${b}) = ${floorDiv}</code><br/>
                검산: <code>(${floorDiv}) × (${b}) + (${floorMod}) = ${a}</code><br/>
                부호: 오른쪽 <b>b(${b})</b>의 부호 유지
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- 실험실 3: 39개 연산자 암기 플래시카드 -->
      <section class="card">
        <div class="section-header" style="margin-bottom:10px;">
          <div>
            <h3>🃏 39개 연산자 암기 플래시카드 (${(state.flashIdx % allOps.length) + 1} / ${allOps.length})</h3>
            <p>연산자 기호를 보고 어느 분류인지, 무슨 역할을 하는지 머릿속으로 떠올린 뒤 정답을 확인하세요.</p>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn sm" id="flashPrev">← 이전</button>
            <button class="btn sm primary" id="flashRandom">🎲 랜덤 뽑기</button>
            <button class="btn sm" id="flashNext">다음 →</button>
          </div>
        </div>
        <div style="text-align:center;padding:24px;background:var(--surface-2);border-radius:12px;border:1px solid var(--border);">
          <div style="font-size:2.4rem;font-weight:800;font-family:'JetBrains Mono',Consolas,monospace;color:var(--primary);margin-bottom:12px;">
            ${escapeHtml(curFlash.symbol)}
          </div>
          ${state.flashRevealed ? `
            <div style="margin-bottom:10px;">
              <span class="badge">${curFlash.category}</span>
              <span class="badge purple">${curFlash.precedence}순위</span>
            </div>
            <div style="font-size:1.1rem;font-weight:700;margin-bottom:6px;">${curFlash.name}</div>
            <div style="font-size:0.9rem;margin-bottom:6px;"><code>${escapeHtml(curFlash.example)}</code></div>
            <div style="font-size:0.86rem;color:var(--text-muted);">${curFlash.note}</div>
          ` : `
            <button class="btn primary" id="flashRevealBtn">정답 &amp; 분류 확인하기</button>
          `}
        </div>
      </section>
    `;

    const syncTwos = (val) => {
      state.twosInput = Math.max(-128, Math.min(127, parseInt(val, 10) || 0));
      renderProfessorPractice(main);
    };
    document.getElementById("twosNumInput").addEventListener("change", (e) => syncTwos(e.target.value));
    document.getElementById("twosSlider").addEventListener("input", (e) => syncTwos(e.target.value));
    main.querySelectorAll("[data-preset-twos]").forEach((b) =>
      b.addEventListener("click", () => syncTwos(b.dataset.presetTwos))
    );

    document.getElementById("modInputA").addEventListener("change", (e) => {
      state.modA = parseInt(e.target.value, 10) || 0;
      renderProfessorPractice(main);
    });
    document.getElementById("modInputB").addEventListener("change", (e) => {
      const v = parseInt(e.target.value, 10);
      state.modB = v === 0 || isNaN(v) ? 1 : v;
      renderProfessorPractice(main);
    });
    main.querySelectorAll("[data-preset-mod]").forEach((b) => {
      b.addEventListener("click", () => {
        const [pa, pb] = b.dataset.presetMod.split(",").map(Number);
        state.modA = pa;
        state.modB = pb;
        renderProfessorPractice(main);
      });
    });

    const revealBtn = document.getElementById("flashRevealBtn");
    if (revealBtn) revealBtn.addEventListener("click", () => { state.flashRevealed = true; renderProfessorPractice(main); });
    document.getElementById("flashPrev").addEventListener("click", () => {
      state.flashIdx = (state.flashIdx - 1 + allOps.length) % allOps.length;
      state.flashRevealed = false;
      renderProfessorPractice(main);
    });
    document.getElementById("flashNext").addEventListener("click", () => {
      state.flashIdx = (state.flashIdx + 1) % allOps.length;
      state.flashRevealed = false;
      renderProfessorPractice(main);
    });
    document.getElementById("flashRandom").addEventListener("click", () => {
      state.flashIdx = Math.floor(Math.random() * allOps.length);
      state.flashRevealed = false;
      renderProfessorPractice(main);
    });
  }

  // ==================== TAB 2: LOOPS & STARS ====================
  function renderLoopsTheory(main) {
    const data = window.LOOPS_DATA;
    main.innerHTML = `
      <div class="section-header">
        <div>
          <h2>🔄 반복문 &amp; 별찍기 심화 — 핵심 이론</h2>
          <p>별찍기 수식 세우는 3단계 공식과 다이아몬드/바둑판 패턴을 한 번에 정리합니다.</p>
        </div>
        <div style="display:flex;gap:8px;">
          <button class="btn purple" id="goStarSim">⭐ 별찍기 시뮬레이터 실습 →</button>
          <button class="btn primary" id="goLoopQuiz">📝 별찍기 객관식 풀기 →</button>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:20px;">
        ${data.theorySections.map((sec) => `
          <article class="card theory-card">
            <span class="badge purple">${sec.badge}</span>
            <h3>${sec.title}</h3>
            <p class="theory-summary">${sec.summary}</p>
            <ul class="theory-points">
              ${sec.points.map((p) => `<li>${p}</li>`).join("")}
            </ul>
            <pre class="code-block">${highlightJava(sec.code)}</pre>
          </article>
        `).join("")}
      </div>

      <section class="card">
        <h3 style="margin-top:0;">📐 별찍기 11종 수식 한눈에 비교 (시험범위 7종 + 응용 변형 4종)</h3>
        <div class="op-table-wrap">
          <table class="op-table">
            <thead>
              <tr>
                <th>문제</th>
                <th>패턴명</th>
                <th>줄 수</th>
                <th>앞 공백 수식</th>
                <th>별 / 문자 수식</th>
              </tr>
            </thead>
            <tbody>
              ${data.starPatterns.map((p) => `
                <tr>
                  <td><span class="badge purple">${p.problemRef}</span></td>
                  <td><b>${p.name}</b><br/><small style="color:var(--text-muted)">${p.className}</small></td>
                  <td>${p.totalRowsDesc}</td>
                  <td><code>${escapeHtml(p.spaceFormula)}</code></td>
                  <td><code>${escapeHtml(p.starFormula)}</code></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>
    `;

    document.getElementById("goStarSim").addEventListener("click", () => {
      state.pillar = "practice";
      syncNavActive();
      render();
    });
    document.getElementById("goLoopQuiz").addEventListener("click", () => {
      state.pillar = "exam";
      initQuizForCurrentTab("static");
      syncNavActive();
      render();
    });
  }

  function renderLoopsPractice(main) {
    main.innerHTML = `
      <div class="section-header">
        <div>
          <h2>⭐ 별찍기 완전 정복 워크벤치</h2>
          <p>11종 패턴 <code>i, j</code> 한 칸씩 추적 → 수식 직접 입력 Diff 채점 → Java 코드 빈칸 채우기까지 단계별로 마스터하세요.</p>
        </div>
      </div>

      <div class="chip-row" style="margin-bottom:18px;">
        <button class="chip ${state.loopsPracticeSub === "sim" ? "active" : ""}" data-lsub="sim">🔬 1. 패턴 시뮬레이터 &amp; i,j 한 칸씩 추적 (11종)</button>
        <button class="chip ${state.loopsPracticeSub === "sandbox" ? "active" : ""}" data-lsub="sandbox">🧪 2. 수식 직접 입력 샌드박스 &amp; 정답 Diff</button>
        <button class="chip ${state.loopsPracticeSub === "blanks" ? "active" : ""}" data-lsub="blanks">✍️ 3. Java 별찍기 코드 빈칸 채우기 (8종)</button>
      </div>
      <div id="loopsPracticeBody"></div>
    `;

    main.querySelectorAll("[data-lsub]").forEach((b) => {
      b.addEventListener("click", () => {
        stopTimers();
        state.loopsPracticeSub = b.dataset.lsub;
        renderLoopsPractice(main);
      });
    });

    const body = document.getElementById("loopsPracticeBody");
    if (state.loopsPracticeSub === "sim") renderStarSimulator(body);
    else if (state.loopsPracticeSub === "sandbox") renderStarSandbox(body);
    else renderStarBlanks(body);
  }

  // 한 칸씩(글자 단위) 실행 스텝 생성기
  function buildCellSteps(rows) {
    const steps = [];
    rows.forEach((r, rowIdx) => {
      let leadSpaces = 0;
      while (leadSpaces < r.text.length && r.text[leadSpaces] === " ") leadSpaces++;
      for (let c = 0; c < r.text.length; c++) {
        const ch = r.text[c];
        const isLeadSpace = c < leadSpaces && r.spaces > 0;
        steps.push({
          rowIdx,
          colIdx: c,
          iLabel: r.rowLabel,
          jLabel: isLeadSpace ? `공백 j=${c + 1}/${leadSpaces}` : `영역 j=${c - leadSpaces + 1}/${r.text.length - leadSpaces}`,
          phase: isLeadSpace ? "앞 공백 루프" : "별/문자 조건 루프",
          phaseCls: isLeadSpace ? "phase-space" : "phase-star",
          ch,
          isNewline: false
        });
      }
      steps.push({
        rowIdx,
        colIdx: r.text.length,
        iLabel: r.rowLabel,
        jLabel: "줄 끝",
        phase: "System.out.println()",
        phaseCls: "phase-newline",
        ch: "\\n",
        isNewline: true
      });
    });
    return steps;
  }

  function renderStarSimulator(container) {
    const patterns = window.LOOPS_DATA.starPatterns;
    const pat = patterns.find((p) => p.id === state.starPatternId) || patterns[0];
    const rows = pat.generate(state.starN);
    const cellSteps = buildCellSteps(rows);

    let renderedCanvas = "";
    let activeStepInfo = null;
    let activeRowIdx = -1;

    if (state.starTraceMode === "row") {
      const visibleCount = state.starStepRow === 0 ? rows.length : Math.min(state.starStepRow, rows.length);
      activeRowIdx = state.starStepRow > 0 ? visibleCount - 1 : -1;
      renderedCanvas = rows.slice(0, visibleCount).map((r, idx) => {
        let lineHtml = escapeHtml(r.text);
        if (state.starShowDots) lineHtml = lineHtml.replace(/ /g, '<span class="space-dot">·</span>');
        return `<span class="${idx === activeRowIdx ? "active-row" : ""}">${lineHtml}</span>`;
      }).join("\n");
    } else {
      const limit = state.starStepCell === 0 ? cellSteps.length : Math.min(state.starStepCell, cellSteps.length);
      activeStepInfo = limit > 0 && state.starStepCell > 0 ? cellSteps[limit - 1] : null;
      activeRowIdx = activeStepInfo ? activeStepInfo.rowIdx : -1;

      const builtLines = [];
      for (let s = 0; s < limit; s++) {
        const st = cellSteps[s];
        while (builtLines.length <= st.rowIdx) builtLines.push("");
        if (!st.isNewline) {
          const isCurrent = state.starStepCell > 0 && s === limit - 1;
          const displayCh = st.ch === " "
            ? (state.starShowDots ? '<span class="space-dot">·</span>' : " ")
            : escapeHtml(st.ch);
          builtLines[st.rowIdx] += isCurrent
            ? `<span class="active-cell">${st.ch === " " ? "·" : escapeHtml(st.ch)}</span>`
            : displayCh;
        }
      }
      renderedCanvas = builtLines.join("\n") || '<span style="color:#64748b;">(다음 칸 ▶ 버튼을 눌러 1칸씩 실행해보세요)</span>';
    }

    container.innerHTML = `
      <div class="chip-row">
        ${patterns.map((p) => `
          <button class="chip ${p.id === pat.id ? "active" : ""}" data-starpat="${p.id}">
            ${p.problemRef}: ${p.name}
          </button>
        `).join("")}
      </div>

      <div class="star-sim-grid">
        <section class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
            <div>
              <span class="badge purple">${pat.className}</span>
              <strong style="margin-left:6px;font-size:1.05rem;">${pat.name}</strong>
            </div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <label style="display:flex;align-items:center;gap:5px;font-size:0.82rem;cursor:pointer;">
                <input type="checkbox" id="chkDots" ${state.starShowDots ? "checked" : ""} /> 공백 점(·)
              </label>
              <button class="btn sm ${state.starTraceMode === "cell" ? "purple" : ""}" id="btnModeCell">🔬 한 칸씩(i,j)</button>
              <button class="btn sm ${state.starTraceMode === "row" ? "primary" : ""}" id="btnModeRow">📄 한 줄씩</button>
            </div>
          </div>

          <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap;">
            <label><b>N = ${state.starN}</b></label>
            <input type="range" id="starNSlider" min="1" max="8" value="${state.starN}" style="width:120px;" />
            <div style="display:flex;gap:6px;margin-left:auto;flex-wrap:wrap;">
              <button class="btn sm" id="btnStepReset">⏮ 처음</button>
              <button class="btn sm" id="btnStepPrev">◀ 이전</button>
              <button class="btn sm primary" id="btnStepNext">${state.starTraceMode === "cell" ? "다음 칸 ▶" : "다음 줄 ▶"}</button>
              <button class="btn sm purple" id="btnStepPlay">${state.starAutoTimer ? "⏸ 정지" : "▶ 자동 재생"}</button>
              <button class="btn sm" id="btnStepAll">⏭ 전체</button>
            </div>
          </div>

          ${state.starTraceMode === "cell" ? `
            <div class="trace-vars">
              <div class="trace-var-pill">진행: <strong>${state.starStepCell === 0 ? cellSteps.length : state.starStepCell} / ${cellSteps.length}</strong></div>
              <div class="trace-var-pill">바깥 루프: <strong>${activeStepInfo ? activeStepInfo.iLabel : "완료"}</strong></div>
              <div class="trace-var-pill">안쪽 루프: <strong>${activeStepInfo ? activeStepInfo.jLabel : "-"}</strong></div>
              <div class="trace-var-pill ${activeStepInfo ? activeStepInfo.phaseCls : ""}">단계: <strong>${activeStepInfo ? activeStepInfo.phase : "전체 출력됨"}</strong></div>
              <div class="trace-var-pill">출력: <strong>${activeStepInfo ? (activeStepInfo.ch === " " ? "' ' (공백)" : activeStepInfo.isNewline ? "줄바꿈" : `'${activeStepInfo.ch}'`) : "-"}</strong></div>
            </div>
          ` : ""}

          <div class="star-canvas">${renderedCanvas}</div>

          <div style="margin-top:12px;padding:12px;background:var(--surface-2);border-radius:10px;font-size:0.86rem;">
            <b>💡 핵심 팁:</b> ${pat.tip}<br/>
            <b>공백 수식:</b> <code>${escapeHtml(pat.spaceFormula)}</code> &nbsp;|&nbsp;
            <b>별 수식:</b> <code>${escapeHtml(pat.starFormula)}</code>
          </div>
        </section>

        <section class="card">
          <h3 style="margin-top:0;">📊 줄(i)별 공백 · 별 추적표</h3>
          <div style="max-height:230px;overflow-y:auto;margin-bottom:14px;">
            <table class="row-table">
              <thead>
                <tr><th>줄</th><th>앞 공백</th><th>별/핵심</th><th>출력 미리보기</th></tr>
              </thead>
              <tbody>
                ${rows.map((r, idx) => `
                  <tr class="${activeRowIdx === idx ? "active-tr" : ""}">
                    <td><code>${r.rowLabel}</code></td>
                    <td>${r.spaces}개</td>
                    <td>${r.stars}개</td>
                    <td style="text-align:left;font-family:'JetBrains Mono',Consolas,monospace;white-space:pre;">${escapeHtml(r.text.replace(/ /g, "·"))}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <h4 style="margin:0;">💻 Java 모범 코드 (${pat.className}.java)</h4>
            <div style="display:flex;gap:5px;">
              <button class="btn sm ${state.starCodeMode === "for" ? "primary" : ""}" data-codemode="for">🔁 for문</button>
              <button class="btn sm ${state.starCodeMode === "while" ? "purple" : ""}" data-codemode="while">🔄 while문</button>
              <button class="btn sm ${state.starCodeMode === "both" ? "green" : ""}" data-codemode="both">⚖️ 둘 다 비교</button>
            </div>
          </div>
          ${state.starCodeMode === "for" ? `
            <pre class="code-block" style="max-height:280px;">${highlightJava(pat.javaCode)}</pre>
          ` : state.starCodeMode === "while" ? `
            <pre class="code-block" style="max-height:280px;">${highlightJava(pat.javaWhileCode || pat.javaCode)}</pre>
          ` : `
            <div class="grid-2" style="gap:10px;">
              <div>
                <div style="font-size:0.78rem;font-weight:700;color:var(--primary);margin-bottom:4px;">🔁 for문 버전</div>
                <pre class="code-block" style="max-height:280px;font-size:0.78rem;">${highlightJava(pat.javaCode)}</pre>
              </div>
              <div>
                <div style="font-size:0.78rem;font-weight:700;color:var(--purple);margin-bottom:4px;">🔄 while문 버전</div>
                <pre class="code-block" style="max-height:280px;font-size:0.78rem;">${highlightJava(pat.javaWhileCode || pat.javaCode)}</pre>
              </div>
            </div>
          `}
        </section>
      </div>
    `;

    container.querySelectorAll("[data-codemode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.starCodeMode = btn.dataset.codemode;
        renderStarSimulator(container);
      });
    });

    container.querySelectorAll("[data-starpat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopTimers();
        state.starPatternId = btn.dataset.starpat;
        state.starStepRow = 0;
        state.starStepCell = 0;
        renderStarSimulator(container);
      });
    });

    document.getElementById("starNSlider").addEventListener("input", (e) => {
      stopTimers();
      state.starN = parseInt(e.target.value, 10);
      state.starStepRow = 0;
      state.starStepCell = 0;
      renderStarSimulator(container);
    });

    document.getElementById("chkDots").addEventListener("change", (e) => {
      state.starShowDots = e.target.checked;
      renderStarSimulator(container);
    });

    document.getElementById("btnModeCell").addEventListener("click", () => {
      stopTimers();
      state.starTraceMode = "cell";
      state.starStepCell = 1;
      renderStarSimulator(container);
    });

    document.getElementById("btnModeRow").addEventListener("click", () => {
      stopTimers();
      state.starTraceMode = "row";
      state.starStepRow = 1;
      renderStarSimulator(container);
    });

    document.getElementById("btnStepReset").addEventListener("click", () => {
      stopTimers();
      if (state.starTraceMode === "cell") state.starStepCell = 1;
      else state.starStepRow = 1;
      renderStarSimulator(container);
    });

    document.getElementById("btnStepPrev").addEventListener("click", () => {
      stopTimers();
      if (state.starTraceMode === "cell") {
        if (state.starStepCell === 0) state.starStepCell = cellSteps.length - 1;
        else state.starStepCell = Math.max(1, state.starStepCell - 1);
      } else {
        if (state.starStepRow === 0) state.starStepRow = rows.length - 1;
        else state.starStepRow = Math.max(1, state.starStepRow - 1);
      }
      renderStarSimulator(container);
    });

    document.getElementById("btnStepNext").addEventListener("click", () => {
      stopTimers();
      if (state.starTraceMode === "cell") {
        if (state.starStepCell === 0 || state.starStepCell >= cellSteps.length) state.starStepCell = 1;
        else state.starStepCell++;
      } else {
        if (state.starStepRow === 0 || state.starStepRow >= rows.length) state.starStepRow = 1;
        else state.starStepRow++;
      }
      renderStarSimulator(container);
    });

    document.getElementById("btnStepAll").addEventListener("click", () => {
      stopTimers();
      state.starStepRow = 0;
      state.starStepCell = 0;
      renderStarSimulator(container);
    });

    document.getElementById("btnStepPlay").addEventListener("click", () => {
      if (state.starAutoTimer) {
        stopTimers();
        renderStarSimulator(container);
        return;
      }
      if (state.starTraceMode === "cell") {
        if (state.starStepCell === 0 || state.starStepCell >= cellSteps.length) state.starStepCell = 1;
        renderStarSimulator(container);
        state.starAutoTimer = setInterval(() => {
          if (state.starStepCell >= cellSteps.length) stopTimers();
          else state.starStepCell++;
          renderStarSimulator(container);
        }, 160);
      } else {
        state.starStepRow = 1;
        renderStarSimulator(container);
        state.starAutoTimer = setInterval(() => {
          if (state.starStepRow >= rows.length) stopTimers();
          else state.starStepRow++;
          renderStarSimulator(container);
        }, 600);
      }
    });
  }

  // 안전한 수식 평가기 (오직 n, i, j, 숫자, 산술/비교/논리 연산자만 허용)
  function evalStarExpr(expr, n, i, j) {
    const cleaned = String(expr || "").trim();
    if (!cleaned) return { ok: false, error: "수식이 비어 있습니다." };
    if (!/^[0-9nij\s+\-*/%()=!<>&|truefalse]+$/i.test(cleaned)) {
      return { ok: false, error: "허용되지 않은 문자가 포함되어 있습니다. (n, i, j와 연산자만 사용)" };
    }
    try {
      const fn = new Function("n", "i", "j", `return (${cleaned});`);
      return { ok: true, value: fn(n, i, j) };
    } catch (err) {
      return { ok: false, error: "수식 문법 오류: " + err.message };
    }
  }

  function runSandboxLines(n, spaceExpr, widthExpr, condExpr) {
    const lines = [];
    for (let i = 1; i <= n; i++) {
      const spRes = evalStarExpr(spaceExpr, n, i, 1);
      const wRes = evalStarExpr(widthExpr, n, i, 1);
      if (!spRes.ok) return { ok: false, error: "[공백 수식] " + spRes.error };
      if (!wRes.ok) return { ok: false, error: "[별 영역 수식] " + wRes.error };

      const sp = Math.max(0, Math.min(40, Math.floor(Number(spRes.value) || 0)));
      const w = Math.max(0, Math.min(40, Math.floor(Number(wRes.value) || 0)));
      let line = " ".repeat(sp);
      for (let j = 1; j <= w; j++) {
        const cRes = evalStarExpr(condExpr, n, i, j);
        if (!cRes.ok) return { ok: false, error: "[별 조건식] " + cRes.error };
        line += cRes.value ? "*" : " ";
      }
      lines.push(line);
    }
    return { ok: true, lines };
  }

  function renderStarSandbox(container) {
    const targets = window.LOOPS_DATA.sandboxTargets;
    const target = targets.find((t) => t.id === state.sandboxTargetId) || targets[0];

    const expectedRes = runSandboxLines(state.sandboxN, target.expectedSpace, target.expectedWidth, target.expectedCond);
    const userRes = runSandboxLines(state.sandboxN, state.sandboxSpaceExpr, state.sandboxWidthExpr, state.sandboxCondExpr);

    let isMatch = false;
    let userDiffHtml = "";
    if (userRes.ok && expectedRes.ok) {
      isMatch = userRes.lines.length === expectedRes.lines.length &&
        userRes.lines.every((l, idx) => l === expectedRes.lines[idx]);

      userDiffHtml = userRes.lines.map((line, idx) => {
        const exp = expectedRes.lines[idx] || "";
        const maxLen = Math.max(line.length, exp.length);
        let rowHtml = "";
        for (let c = 0; c < maxLen; c++) {
          const uc = line[c];
          const ec = exp[c];
          const shown = uc === undefined ? "∅" : (uc === " " ? "·" : escapeHtml(uc));
          if (uc === ec) {
            rowHtml += uc === " " ? '<span class="space-dot">·</span>' : shown;
          } else {
            rowHtml += `<span class="diff-bad" title="정답: ${ec === " " ? "공백" : ec || "없음"}">${shown}</span>`;
          }
        }
        return rowHtml;
      }).join("\n");
    }

    const expectedHtml = expectedRes.lines
      .map((l) => escapeHtml(l).replace(/ /g, '<span class="space-dot">·</span>'))
      .join("\n");

    container.innerHTML = `
      <div class="chip-row">
        ${targets.map((t) => `
          <button class="chip ${t.id === target.id ? "active" : ""}" data-sbtarget="${t.id}">${t.name}</button>
        `).join("")}
      </div>

      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div>
            <span class="badge purple">직접 수식 실험실</span>
            <h3 style="margin:6px 0 4px;">🎯 목표: ${target.name}</h3>
            <p class="theory-summary" style="margin:0;">${target.desc} (바깥 루프: <code>for (int i = 1; i &lt;= n; i++)</code>)</p>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <label><b>N = ${state.sandboxN}</b></label>
            <input type="range" id="sbNSlider" min="2" max="8" value="${state.sandboxN}" style="width:100px;" />
            <button class="btn sm" id="btnSbHint">💡 힌트</button>
            <button class="btn sm primary" id="btnSbFillAns">정답 수식 채우기</button>
          </div>
        </div>

        <div class="sandbox-form">
          <div class="sandbox-field">
            <label>1) 앞 공백 반복 수식 (<code>j = 1 .. ?</code>)</label>
            <input class="sandbox-input" id="sbSpace" value="${escapeHtml(state.sandboxSpaceExpr)}" placeholder="예: n - i" />
          </div>
          <div class="sandbox-field">
            <label>2) 별 영역 너비 수식 (<code>j = 1 .. ?</code>)</label>
            <input class="sandbox-input" id="sbWidth" value="${escapeHtml(state.sandboxWidthExpr)}" placeholder="예: 2 * i - 1" />
          </div>
          <div class="sandbox-field">
            <label>3) 별(*) 출력 조건식 (<code>if (?) "*" else " "</code>)</label>
            <input class="sandbox-input" id="sbCond" value="${escapeHtml(state.sandboxCondExpr)}" placeholder="기본: true" />
          </div>
        </div>

        ${state.sandboxShowHint ? `<div class="quiz-explanation" style="margin:0 0 12px;">💡 <b>정답 힌트:</b> <code>${escapeHtml(target.hint)}</code></div>` : ""}

        <div style="margin-bottom:12px;padding:10px 14px;border-radius:10px;font-weight:700;background:${!userRes.ok ? "var(--amber-soft)" : isMatch ? "var(--green-soft)" : "var(--red-soft)"};color:${!userRes.ok ? "var(--amber)" : isMatch ? "var(--green)" : "var(--red)"};">
          ${!userRes.ok
            ? `⚠️ ${escapeHtml(userRes.error)}`
            : isMatch
              ? `🎉 100% 완벽 일치! N = ${state.sandboxN} (및 모든 N)에서 정확한 별찍기 수식입니다!`
              : `🔍 아직 정답과 다릅니다! 아래 왼쪽 출력에서 빨간색으로 표시된 칸(공백/별 불일치)을 확인해보세요.`}
        </div>

        <div class="grid-2">
          <div>
            <h4 style="margin:0 0 6px;">내 수식 실행 결과 (틀린 칸 빨간 표시)</h4>
            <div class="star-canvas">${userRes.ok ? userDiffHtml : '<span style="color:#f87171;">수식을 확인해주세요.</span>'}</div>
          </div>
          <div>
            <h4 style="margin:0 0 6px;">목표 정답 출력 (N = ${state.sandboxN})</h4>
            <div class="star-canvas">${expectedHtml}</div>
          </div>
        </div>
      </section>
    `;

    container.querySelectorAll("[data-sbtarget]").forEach((b) => {
      b.addEventListener("click", () => {
        state.sandboxTargetId = b.dataset.sbtarget;
        state.sandboxSpaceExpr = "n - i";
        state.sandboxWidthExpr = "i";
        state.sandboxCondExpr = "true";
        state.sandboxShowHint = false;
        renderStarSandbox(container);
      });
    });

    document.getElementById("sbNSlider").addEventListener("input", (e) => {
      state.sandboxN = parseInt(e.target.value, 10);
      renderStarSandbox(container);
    });

    const bindExprInput = (id, key) => {
      const el = document.getElementById(id);
      el.addEventListener("input", () => {
        state[key] = el.value;
        renderStarSandbox(container);
        const refocus = document.getElementById(id);
        if (refocus) {
          refocus.focus();
          refocus.setSelectionRange(refocus.value.length, refocus.value.length);
        }
      });
    };
    bindExprInput("sbSpace", "sandboxSpaceExpr");
    bindExprInput("sbWidth", "sandboxWidthExpr");
    bindExprInput("sbCond", "sandboxCondExpr");

    document.getElementById("btnSbHint").addEventListener("click", () => {
      state.sandboxShowHint = !state.sandboxShowHint;
      renderStarSandbox(container);
    });
    document.getElementById("btnSbFillAns").addEventListener("click", () => {
      state.sandboxSpaceExpr = target.expectedSpace;
      state.sandboxWidthExpr = target.expectedWidth;
      state.sandboxCondExpr = target.expectedCond;
      renderStarSandbox(container);
    });
  }

  function renderStarBlanks(container) {
    const list = state.blankLoopType === "while"
      ? window.LOOPS_DATA.fillBlankWhileExercises
      : window.LOOPS_DATA.fillBlankExercises;
    const ex = list[state.blankIdx % list.length];
    const normalize = (s) => String(s || "").replace(/\s+/g, "").toLowerCase();

    const results = ex.blanks.map((b, i) => {
      const val = state.blankInputs[`${ex.id}-${i}`] || "";
      return b.answers.includes(normalize(val));
    });
    const allCorrect = state.blankChecked && results.every(Boolean);

    const codeHtml = ex.template.map((line) => {
      return escapeHtml(line).replace(/\{\{(\d+)\}\}/g, (_, idxStr) => {
        const i = Number(idxStr);
        const key = `${ex.id}-${i}`;
        const val = state.blankInputs[key] || "";
        const cls = state.blankChecked ? (results[i] ? "blank-correct" : "blank-wrong") : "";
        return `<input class="blank-input ${cls}" data-bkey="${key}" value="${escapeHtml(val)}" placeholder="${ex.blanks[i].placeholder}" />`;
      });
    }).join("\n");

    container.innerHTML = `
      <div class="chip-row" style="margin-bottom:10px;">
        <button class="chip ${state.blankLoopType === "for" ? "active" : ""}" data-bloop="for">🔁 for문 빈칸 채우기 (8종)</button>
        <button class="chip ${state.blankLoopType === "while" ? "active" : ""}" data-bloop="while">🔄 while문 빈칸 채우기 (8종)</button>
      </div>

      <div class="chip-row">
        ${list.map((item, idx) => `
          <button class="chip ${idx === state.blankIdx ? "active" : ""}" data-bidx="${idx}">${idx + 1}번</button>
        `).join("")}
      </div>

      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
          <div>
            <span class="badge ${state.blankLoopType === "while" ? "purple" : "green"}">${state.blankLoopType === "while" ? "while문" : "for문"} 빈칸 채우기 (${state.blankIdx + 1} / ${list.length})</span>
            <h3 style="margin:6px 0 4px;">${ex.title}</h3>
            <p class="theory-summary" style="margin:0;">${ex.desc} (공백은 무시하고 채점됩니다! 예: <code>n-i</code>, <code>n - i</code> 모두 정답)</p>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn sm" id="btnBlankPrev">← 이전</button>
            <button class="btn sm" id="btnBlankNext">다음 →</button>
          </div>
        </div>

        <div class="blank-code-box">${codeHtml}</div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
          <button class="btn primary" id="btnBlankCheck">✅ 채점하기</button>
          <button class="btn sm" id="btnBlankHint">💡 힌트 보기</button>
          <button class="btn sm purple" id="btnBlankReveal">👀 정답 채우기</button>
        </div>

        ${state.blankShowHint ? `<div class="quiz-explanation">💡 <b>힌트:</b> ${escapeHtml(ex.hint)}</div>` : ""}

        ${state.blankChecked ? `
          <div style="margin-top:12px;padding:12px 14px;border-radius:10px;font-weight:700;background:${allCorrect ? "var(--green-soft)" : "var(--red-soft)"};color:${allCorrect ? "var(--green)" : "var(--red)"};">
            ${allCorrect
              ? "🎉 모든 빈칸이 정확합니다! 다음 패턴으로 넘어가보세요."
              : `❌ 빨간색 빈칸을 다시 확인해보세요. (맞춘 개수: ${results.filter(Boolean).length} / ${results.length})`}
          </div>
        ` : ""}
      </section>
    `;

    container.querySelectorAll("[data-bloop]").forEach((b) => {
      b.addEventListener("click", () => {
        state.blankLoopType = b.dataset.bloop;
        state.blankChecked = false;
        state.blankShowHint = false;
        renderStarBlanks(container);
      });
    });

    container.querySelectorAll("[data-bidx]").forEach((b) => {
      b.addEventListener("click", () => {
        state.blankIdx = Number(b.dataset.bidx);
        state.blankChecked = false;
        state.blankShowHint = false;
        renderStarBlanks(container);
      });
    });

    container.querySelectorAll("[data-bkey]").forEach((inp) => {
      inp.addEventListener("input", () => {
        state.blankInputs[inp.dataset.bkey] = inp.value;
        state.blankChecked = false;
      });
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          state.blankChecked = true;
          renderStarBlanks(container);
        }
      });
    });

    document.getElementById("btnBlankCheck").addEventListener("click", () => {
      state.blankChecked = true;
      renderStarBlanks(container);
    });
    document.getElementById("btnBlankHint").addEventListener("click", () => {
      state.blankShowHint = !state.blankShowHint;
      renderStarBlanks(container);
    });
    document.getElementById("btnBlankReveal").addEventListener("click", () => {
      ex.blanks.forEach((b, i) => {
        state.blankInputs[`${ex.id}-${i}`] = b.answers[0];
      });
      state.blankChecked = true;
      renderStarBlanks(container);
    });
    document.getElementById("btnBlankPrev").addEventListener("click", () => {
      state.blankIdx = (state.blankIdx - 1 + list.length) % list.length;
      state.blankChecked = false;
      state.blankShowHint = false;
      renderStarBlanks(container);
    });
    document.getElementById("btnBlankNext").addEventListener("click", () => {
      state.blankIdx = (state.blankIdx + 1) % list.length;
      state.blankChecked = false;
      state.blankShowHint = false;
      renderStarBlanks(container);
    });
  }

  // ==================== TAB 3: ASSIGNMENTS ====================
  function renderAssignmentsTheory(main) {
    const data = window.ASSIGNMENTS_DATA;
    main.innerHTML = `
      <div class="section-header">
        <div>
          <h2>📚 과제 기출 전체 — 단원별 핵심 이론</h2>
          <p><code>${data.fileName}</code>에 출제된 48개 고유 문제(기말모음 22선 포함)를 풀기 위한 필수 문법 요약입니다.</p>
        </div>
        <button class="btn primary" id="goAssignPractice">💻 48개 과제 코딩 실습하기 →</button>
      </div>

      <div class="grid-2">
        ${data.theorySections.map((sec) => `
          <article class="card theory-card">
            <span class="badge green">${sec.badge}</span>
            <h3>${sec.title}</h3>
            <p class="theory-summary">${sec.summary}</p>
            <ul class="theory-points">
              ${sec.points.map((p) => `<li>${p}</li>`).join("")}
            </ul>
            <pre class="code-block">${highlightJava(sec.code)}</pre>
          </article>
        `).join("")}
      </div>
    `;

    document.getElementById("goAssignPractice").addEventListener("click", () => {
      state.pillar = "practice";
      syncNavActive();
      render();
    });
  }

  function getStarterCode(p) {
    if (p.solution.includes("BufferedReader")) {
      return `import java.io.BufferedReader;\nimport java.io.IOException;\nimport java.io.InputStreamReader;\n\npublic class ${p.className} {\n    public static void main(String[] args) throws IOException {\n        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));\n        // 여기에 코드를 작성해보세요\n\n        reader.close();\n    }\n}`;
    }
    if (p.solution.includes("Scanner")) {
      return `import java.util.Scanner;\n\npublic class ${p.className} {\n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        // 여기에 코드를 작성해보세요\n\n        scanner.close();\n    }\n}`;
    }
    return `public class ${p.className} {\n    public static void main(String[] args) {\n        // 여기에 코드를 작성해보세요\n        \n    }\n}`;
  }

  function renderReviewReport(report) {
    if (!report) return "";
    const bannerTitle = report.status === "pass"
      ? "🎉 통과! 모든 조건·문법·실행 결과가 완벽합니다!"
      : report.status === "partial"
        ? "⚠️ 부분 통과 — 실행 또는 일부 조건을 다시 점검해보세요"
        : "❌ 보완 필요 — 아래 오류/첨삭 내용을 확인하고 고쳐보세요";

    return `
      <div class="review-panel">
        <div class="review-banner ${report.status}">
          <span>${bannerTitle}</span>
          <span style="font-size:0.8rem;">조건 통과: ${report.conditionChecks.filter((c) => c.pass).length} / ${report.conditionChecks.length}</span>
        </div>
        <div class="review-body">
          ${report.errors.length > 0 ? `
            <div>
              <b style="color:var(--red);">🚨 문법 / 구조 오류 (${report.errors.length}건)</b>
              <ul class="review-list" style="color:var(--red);">
                ${report.errors.map((e) => `<li>${escapeHtml(e)}</li>`).join("")}
              </ul>
            </div>
          ` : ""}

          <div>
            <b>📋 필수 조건 자동 채점</b>
            <div class="cond-grid" style="margin-top:6px;">
              ${report.conditionChecks.map((c) => `
                <div class="cond-row ${c.pass ? "ok" : "ng"}">
                  <span>${c.pass ? "✅" : "❌"}</span>
                  <div>
                    <div><b>${escapeHtml(c.label)}</b></div>
                    ${c.tip ? `<div style="font-size:0.81rem;color:var(--red);margin-top:2px;">→ 첨삭: ${escapeHtml(c.tip)}</div>` : ""}
                  </div>
                </div>
              `).join("")}
            </div>
          </div>

          <div>
            <b>💻 실행 결과 (${report.isUsingExample ? "예제 #1 입력 기준" : "직접 입력 테스트"})</b>
            ${!report.runRes.ok ? `
              <pre class="console-out" style="color:#f87171;">실행 오류: ${escapeHtml(report.runRes.error)}</pre>
            ` : `
              <div class="io-grid" style="margin:6px 0 0;">
                <div>
                  <div style="font-size:0.78rem;color:var(--text-muted);font-weight:700;">내 코드 출력 ${report.isUsingExample ? (report.outputMatch ? " (✅ 일치)" : " (❌ 불일치)") : ""}</div>
                  <pre class="console-out">${escapeHtml(report.actualClean || "(출력 없음)")}</pre>
                </div>
                <div>
                  <div style="font-size:0.78rem;color:var(--text-muted);font-weight:700;">예상 출력 (예제 #1)</div>
                  <pre class="console-out">${escapeHtml(report.expectedClean)}</pre>
                </div>
              </div>
            `}
          </div>

          ${report.advice.length > 0 ? `
            <div class="quiz-explanation" style="margin:0;">
              <b>🧑‍🏫 코드 첨삭 &amp; 조언</b>
              <ul class="review-list">
                ${report.advice.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}
              </ul>
            </div>
          ` : ""}
        </div>
      </div>
    `;
  }

  function renderAssignmentsPractice(main) {
    const data = window.ASSIGNMENTS_DATA;
    const filtered = data.problems.filter((p) => {
      if (state.unitFilter === "finalPick" && !p.finalPick) return false;
      if (state.unitFilter !== "all" && state.unitFilter !== "finalPick" && p.unit !== state.unitFilter) return false;
      if (state.searchQuery.trim()) {
        const q = state.searchQuery.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.className.toLowerCase().includes(q) ||
          p.desc.toLowerCase().includes(q)
        );
      }
      return true;
    });

    let cur = filtered.find((p) => p.id === state.selectedProblemId) || filtered[0] || data.problems[0];
    state.selectedProblemId = cur.id;
    const isSolved = progress.solvedProblems.includes(cur.id);

    const starterCode = progress.savedCode[cur.id] || getStarterCode(cur);

    main.innerHTML = `
      <div class="section-header">
        <div>
          <h2>💻 과제 기출 코딩 워크벤치 (48문제)</h2>
          <p>단원별·기말모음 필터로 원하는 문제를 선택해 직접 Java 코드를 작성하고 모범 답안과 비교해보세요.</p>
        </div>
      </div>

      <div class="chip-row">
        ${data.units.map((u) => `
          <button class="chip ${state.unitFilter === u.id ? "active" : ""}" data-unit="${u.id}">${u.label}</button>
        `).join("")}
      </div>

      <div class="workbench-layout">
        <!-- 좌측 문제 리스트 -->
        <aside class="card problem-list-panel">
          <input type="text" id="probSearch" placeholder="클래스명/제목 검색..." value="${escapeHtml(state.searchQuery)}"
            style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid var(--border);background:var(--surface-2);color:var(--text);margin-bottom:10px;" />
          ${filtered.length === 0 ? `<p style="color:var(--text-muted);font-size:0.86rem;text-align:center;">검색 결과가 없습니다.</p>` : ""}
          ${filtered.map((p) => {
            const done = progress.solvedProblems.includes(p.id);
            return `
              <button class="problem-item ${p.id === cur.id ? "active" : ""}" data-pid="${p.id}">
                <div class="problem-item-top">
                  <span><b>${p.num}</b> · <code>${p.className}</code></span>
                  <span>${p.finalPick ? "⭐" : ""} ${done ? "✅" : ""}</span>
                </div>
                <div class="problem-item-title">${p.title}</div>
              </button>
            `;
          }).join("")}
        </aside>

        <!-- 우측 실습 에디터 -->
        <section class="card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
            <div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
                <span class="badge green">${cur.num}</span>
                <span class="badge">클래스: ${cur.className}</span>
                ${cur.finalPick ? `<span class="badge amber">⭐ 교수님 기말모음</span>` : ""}
              </div>
              <h3 style="margin:0 0 6px;font-size:1.18rem;">${cur.title}</h3>
            </div>
            <button class="btn ${isSolved ? "green" : ""}" id="btnToggleSolved">
              ${isSolved ? "✅ 학습 완료됨" : "☐ 완료로 표시"}
            </button>
          </div>

          <p style="margin:8px 0 12px;font-size:0.94rem;">${cur.desc}</p>

          <div style="font-size:0.86rem;font-weight:700;margin-bottom:4px;">📌 문제 필수 조건 체크리스트</div>
          <ul class="checklist">
            ${cur.conditions.map((c) => `<li><input type="checkbox" /> <span>${escapeHtml(c)}</span></li>`).join("")}
          </ul>

          <div class="io-grid">
            <div class="io-box">
              <h4>입력 예시 (Input)</h4>
              <pre>${escapeHtml(cur.exampleIn)}</pre>
            </div>
            <div class="io-box">
              <h4>예상 출력 (Output)</h4>
              <pre>${escapeHtml(cur.exampleOut)}</pre>
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;margin:14px 0 6px;">
            <b style="font-size:0.9rem;">✍️ 내 Java 코드 작성 (자동 저장됨)</b>
            <button class="btn sm" id="btnResetCode">뼈대 초기화</button>
          </div>
          ${renderVSCodeEditorMarkup("codeEditor", starterCode, "Java 코드를 작성해보세요...")}

          ${cur.exampleIn !== "(없음)" ? `
            <div class="custom-input-row">
              <span style="font-size:0.8rem;font-weight:700;color:var(--text-muted);">테스트 입력 (비우면 예제 #1 사용):</span>
              <input type="text" id="customRunInput" class="custom-input-box" value="${escapeHtml(state.customRunInput)}" placeholder="예: ${escapeHtml(cur.exampleIn.replace(/\n/g, " "))}" />
            </div>
          ` : ""}

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
            <button class="btn green" id="btnRunReview">▶ 실행 &amp; 조건 채점 · 첨삭</button>
            <button class="btn sm" id="btnHint">${state.hintLevel >= cur.hints.length ? `🙈 힌트 접기 (${state.hintLevel}/${cur.hints.length})` : `💡 힌트 보기 (${state.hintLevel}/${cur.hints.length})`}</button>
            <button class="btn sm primary" id="btnSolution">${state.showSolution ? "🙈 모범 답안 숨기기" : "👀 모범 Java 답안 보기"}</button>
          </div>

          ${state.lastReview && state.lastReview.problemId === cur.id ? renderReviewReport(state.lastReview.result) : ""}

          ${state.hintLevel > 0 ? `
            <div class="quiz-explanation" style="margin-top:12px;">
              ${cur.hints.slice(0, state.hintLevel).map((h, i) => `<div><b>힌트 ${i + 1}:</b> ${escapeHtml(h)}</div>`).join("")}
            </div>
          ` : ""}

          ${state.showSolution ? `
            <div style="margin-top:14px;">
              <div style="font-size:0.86rem;font-weight:700;margin-bottom:6px;color:var(--green);">✅ 모범 Java 답안 (${cur.className}.java)</div>
              <pre class="code-block">${highlightJava(cur.solution)}</pre>
            </div>
          ` : ""}
        </section>
      </div>
    `;

    main.querySelectorAll("[data-unit]").forEach((b) => {
      b.addEventListener("click", () => {
        state.unitFilter = b.dataset.unit;
        state.hintLevel = 0;
        state.showSolution = false;
        renderAssignmentsPractice(main);
      });
    });

    document.getElementById("probSearch").addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderAssignmentsPractice(main);
      const inp = document.getElementById("probSearch");
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });

    main.querySelectorAll("[data-pid]").forEach((b) => {
      b.addEventListener("click", () => {
        state.selectedProblemId = b.dataset.pid;
        state.hintLevel = 0;
        state.showSolution = false;
        state.lastReview = null;
        state.customRunInput = "";
        renderAssignmentsPractice(main);
      });
    });

    const customInp = document.getElementById("customRunInput");
    if (customInp) {
      customInp.addEventListener("input", () => { state.customRunInput = customInp.value; });
    }

    document.getElementById("btnRunReview").addEventListener("click", () => {
      const code = document.getElementById("codeEditor").value;
      const customVal = state.customRunInput.trim() ? state.customRunInput.trim() : undefined;
      const res = window.JAVA_RUNNER.reviewAndRun(code, cur, customVal);
      state.lastReview = { problemId: cur.id, result: res };
      if (res.status === "pass" && !progress.solvedProblems.includes(cur.id)) {
        progress.solvedProblems.push(cur.id);
        saveProgress();
      }
      renderAssignmentsPractice(main);
    });

    mountVSCodeEditor("codeEditor", (newVal) => {
      progress.savedCode[cur.id] = newVal;
      saveProgress();
    });

    document.getElementById("btnResetCode").addEventListener("click", () => {
      delete progress.savedCode[cur.id];
      saveProgress();
      renderAssignmentsPractice(main);
    });

    document.getElementById("btnHint").addEventListener("click", () => {
      if (state.hintLevel >= cur.hints.length) {
        state.hintLevel = 0;
      } else {
        state.hintLevel++;
      }
      renderAssignmentsPractice(main);
    });

    document.getElementById("btnSolution").addEventListener("click", () => {
      state.showSolution = !state.showSolution;
      renderAssignmentsPractice(main);
    });

    document.getElementById("btnToggleSolved").addEventListener("click", () => {
      if (progress.solvedProblems.includes(cur.id)) {
        progress.solvedProblems = progress.solvedProblems.filter((id) => id !== cur.id);
      } else {
        progress.solvedProblems.push(cur.id);
      }
      saveProgress();
      renderAssignmentsPractice(main);
    });
  }

  // ==================== EXAM / QUIZ ENGINE ====================
  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getStaticPoolForTab() {
    if (state.tab === "professor") return window.PROFESSOR_DATA.staticQuizzes;
    if (state.tab === "loops") return window.LOOPS_DATA.staticQuizzes;
    return [
      ...window.ASSIGNMENTS_DATA.staticQuizzes,
      ...window.PROFESSOR_DATA.staticQuizzes.slice(0, 10),
      ...window.LOOPS_DATA.staticQuizzes.slice(0, 10)
    ];
  }

  function initQuizForCurrentTab(mode) {
    state.quizMode = mode;
    state.quizIdx = 0;
    state.quizSelected = null;
    state.quizSessionCorrect = 0;
    state.quizSessionTotal = 0;

    if (mode === "wrong") {
      state.quizList = shuffle(progress.wrongBank);
      return;
    }

    if (mode === "dynamic") {
      const list = [];
      for (let i = 0; i < 10; i++) {
        if (state.tab === "professor") list.push(window.PROFESSOR_DATA.generateDynamicQuiz());
        else if (state.tab === "loops") list.push(window.LOOPS_DATA.generateDynamicQuiz());
        else {
          list.push(i % 2 === 0
            ? window.PROFESSOR_DATA.generateDynamicQuiz()
            : window.LOOPS_DATA.generateDynamicQuiz());
        }
      }
      state.quizList = list;
      return;
    }

    if (mode === "mock") {
      const all = shuffle([
        ...window.PROFESSOR_DATA.staticQuizzes,
        ...window.LOOPS_DATA.staticQuizzes,
        ...window.ASSIGNMENTS_DATA.staticQuizzes
      ]);
      state.quizList = all.slice(0, 20);
      return;
    }

    // static
    let pool = getStaticPoolForTab();
    if (state.quizTopicFilter !== "전체") {
      pool = pool.filter((q) => q.topic === state.quizTopicFilter);
    }
    state.quizList = shuffle(pool);
  }

  function renderAssignmentsExam(main) {
    main.innerHTML = `
      <div class="section-header">
        <div>
          <h2>📝 전 범위 실전 모의고사 &amp; 랜덤 코딩 테스트</h2>
          <p>실제 기말고사처럼 객관식 모의고사(20문항)와 랜덤 코딩 뽑기(10분 타이머)를 연습하세요.</p>
        </div>
        <div style="display:flex;gap:8px;">
          <button class="btn ${state.assignExamSub === "mcq" ? "primary" : ""}" id="subMcq">📋 통합 객관식 모의고사</button>
          <button class="btn ${state.assignExamSub === "coding" ? "purple" : ""}" id="subCoding">⏱️ 랜덤 실전 코딩 뽑기</button>
        </div>
      </div>
      <div id="assignExamBody"></div>
    `;

    document.getElementById("subMcq").addEventListener("click", () => {
      stopTimers();
      state.assignExamSub = "mcq";
      if (state.quizList.length === 0) initQuizForCurrentTab("mock");
      renderAssignmentsExam(main);
    });
    document.getElementById("subCoding").addEventListener("click", () => {
      state.assignExamSub = "coding";
      if (!state.mockCodingProblem) pickRandomCodingProblem();
      renderAssignmentsExam(main);
    });

    const body = document.getElementById("assignExamBody");
    if (state.assignExamSub === "mcq") {
      renderQuizCore(body);
    } else {
      renderMockCodingTest(body);
    }
  }

  function pickRandomCodingProblem() {
    const pool = window.ASSIGNMENTS_DATA.problems;
    state.mockCodingProblem = pool[Math.floor(Math.random() * pool.length)];
    state.mockCode = getStarterCode(state.mockCodingProblem);
    state.mockTimerSec = 600;
    state.showSolution = false;
    state.lastReview = null;
    stopTimers();
  }

  function renderMockCodingTest(container) {
    const p = state.mockCodingProblem || window.ASSIGNMENTS_DATA.problems[0];
    const mm = String(Math.floor(state.mockTimerSec / 60)).padStart(2, "0");
    const ss = String(state.mockTimerSec % 60).padStart(2, "0");

    container.innerHTML = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="badge purple">실전 랜덤 뽑기</span>
            <span class="badge">${p.num} · ${p.className}</span>
            ${p.finalPick ? `<span class="badge amber">⭐ 기말모음</span>` : ""}
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="timer-badge" id="mockTimerDisplay">⏱ ${mm}:${ss}</span>
            <button class="btn sm primary" id="btnToggleTimer">${state.mockTimerRunning ? "일시정지" : "타이머 시작"}</button>
            <button class="btn sm purple" id="btnPickAnother">🎲 다른 문제 뽑기</button>
          </div>
        </div>

        <h3 style="margin:0 0 8px;">${p.title}</h3>
        <p style="margin:0 0 12px;">${p.desc}</p>
        <ul class="checklist">
          ${p.conditions.map((c) => `<li>✔ ${escapeHtml(c)}</li>`).join("")}
        </ul>
        <div class="io-grid">
          <div class="io-box"><h4>입력 예시</h4><pre>${escapeHtml(p.exampleIn)}</pre></div>
          <div class="io-box"><h4>예상 출력</h4><pre>${escapeHtml(p.exampleOut)}</pre></div>
        </div>

        ${renderVSCodeEditorMarkup("mockEditor", state.mockCode || getStarterCode(p), "힌트 없이 백지에서 Java 코드를 작성해보세요...")}

        <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;">
          <button class="btn green" id="btnMockRun">▶ 실행 &amp; 조건 채점 · 첨삭</button>
          <button class="btn primary" id="btnMockReveal">${state.showSolution ? "모범 답안 숨기기" : "👀 모범 답안 보기"}</button>
        </div>

        ${state.lastReview && state.lastReview.problemId === "mock-" + p.id ? renderReviewReport(state.lastReview.result) : ""}

        ${state.showSolution ? `
          <div style="margin-top:14px;">
            <pre class="code-block">${highlightJava(p.solution)}</pre>
          </div>
        ` : ""}
      </div>
    `;

    mountVSCodeEditor("mockEditor", (val) => { state.mockCode = val; });

    document.getElementById("btnMockRun").addEventListener("click", () => {
      const code = document.getElementById("mockEditor").value;
      const res = window.JAVA_RUNNER.reviewAndRun(code, p);
      state.lastReview = { problemId: "mock-" + p.id, result: res };
      renderMockCodingTest(container);
    });

    document.getElementById("btnPickAnother").addEventListener("click", () => {
      pickRandomCodingProblem();
      renderMockCodingTest(container);
    });

    document.getElementById("btnToggleTimer").addEventListener("click", () => {
      if (state.mockTimerRunning) {
        stopTimers();
        renderMockCodingTest(container);
      } else {
        state.mockTimerRunning = true;
        state.mockTimerId = setInterval(() => {
          if (state.mockTimerSec > 0) {
            state.mockTimerSec--;
            const el = document.getElementById("mockTimerDisplay");
            if (el) {
              const m = String(Math.floor(state.mockTimerSec / 60)).padStart(2, "0");
              const s = String(state.mockTimerSec % 60).padStart(2, "0");
              el.textContent = `⏱ ${m}:${s}`;
            }
          } else {
            stopTimers();
            alert("⏰ 10분 종료! 모범 답안과 비교해 자가 채점해보세요.");
          }
        }, 1000);
        renderMockCodingTest(container);
      }
    });

    document.getElementById("btnMockReveal").addEventListener("click", () => {
      state.showSolution = !state.showSolution;
      renderMockCodingTest(container);
    });
  }

  function renderQuizView(main, title, subtitle) {
    main.innerHTML = `
      <div class="section-header">
        <div>
          <h2>📝 ${title}</h2>
          <p>${subtitle}</p>
        </div>
      </div>
      <div id="quizContainer"></div>
    `;
    renderQuizCore(document.getElementById("quizContainer"));
  }

  function renderQuizCore(container) {
    const staticPool = getStaticPoolForTab();
    const topics = ["전체", ...new Set(staticPool.map((q) => q.topic))];

    const modeBar = `
      <div class="chip-row">
        <button class="chip ${state.quizMode === "static" ? "active" : ""}" data-qmode="static">📚 엄선 문제은행 (${staticPool.length}문제)</button>
        <button class="chip ${state.quizMode === "dynamic" ? "active" : ""}" data-qmode="dynamic">🎲 무한 동적 문제 10개 생성</button>
        <button class="chip ${state.quizMode === "mock" ? "active" : ""}" data-qmode="mock">🔥 전 범위 20문항 모의고사</button>
        <button class="chip ${state.quizMode === "wrong" ? "active" : ""}" data-qmode="wrong">❌ 오답노트 복습 (${progress.wrongBank.length})</button>
      </div>
      ${state.quizMode === "static" ? `
        <div class="chip-row">
          ${topics.map((t) => `<button class="chip ${state.quizTopicFilter === t ? "active" : ""}" data-qtopic="${t}">${t}</button>`).join("")}
        </div>
      ` : ""}
    `;

    // 문제가 비어있는 경우 (오답노트 비어있음 등)
    if (state.quizList.length === 0) {
      container.innerHTML = `
        <div class="quiz-shell">
          ${modeBar}
          <div class="card" style="text-align:center;padding:40px 20px;">
            <div style="font-size:2.4rem;margin-bottom:8px;">🎉</div>
            <h3>${state.quizMode === "wrong" ? "오답노트가 비어 있습니다!" : "표시할 문제가 없습니다."}</h3>
            <p style="color:var(--text-muted);">엄선 문제은행이나 무한 동적 문제 생성 모드로 실력을 테스트해보세요.</p>
            <button class="btn primary" id="btnStartDynEmpty">🎲 새 동적 문제 10개 풀기</button>
          </div>
        </div>
      `;
      bindQuizModeEvents(container);
      document.getElementById("btnStartDynEmpty").addEventListener("click", () => {
        initQuizForCurrentTab("dynamic");
        renderQuizCore(container);
      });
      return;
    }

    // 세트 완료 화면
    if (state.quizIdx >= state.quizList.length) {
      const pct = Math.round((state.quizSessionCorrect / state.quizList.length) * 100);
      container.innerHTML = `
        <div class="quiz-shell">
          ${modeBar}
          <div class="card" style="text-align:center;padding:36px 20px;">
            <div style="font-size:2.8rem;margin-bottom:6px;">${pct >= 80 ? "🏆" : pct >= 60 ? "👍" : "💪"}</div>
            <h3 style="font-size:1.4rem;margin:0 0 8px;">세트 완료! ${state.quizSessionCorrect} / ${state.quizList.length} (${pct}%)</h3>
            <p style="color:var(--text-muted);margin-bottom:20px;">
              ${pct >= 80 ? "아주 훌륭합니다! 시험 준비가 탄탄하게 되고 있어요." : "틀린 문제는 오답노트에 자동 저장되었으니 한 번 더 복습해보세요!"}
            </p>
            <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
              <button class="btn primary" id="btnNewDyn">🎲 새 동적 문제 10개 계속 풀기</button>
              <button class="btn purple" id="btnRetrySet">🔄 현재 모드 다시 풀기</button>
              ${progress.wrongBank.length > 0 ? `<button class="btn" id="btnGoWrong">❌ 오답노트 풀기 (${progress.wrongBank.length})</button>` : ""}
            </div>
          </div>
        </div>
      `;
      bindQuizModeEvents(container);
      document.getElementById("btnNewDyn").addEventListener("click", () => { initQuizForCurrentTab("dynamic"); renderQuizCore(container); });
      document.getElementById("btnRetrySet").addEventListener("click", () => { initQuizForCurrentTab(state.quizMode); renderQuizCore(container); });
      const gw = document.getElementById("btnGoWrong");
      if (gw) gw.addEventListener("click", () => { initQuizForCurrentTab("wrong"); renderQuizCore(container); });
      return;
    }

    const q = state.quizList[state.quizIdx];
    const answered = state.quizSelected !== null;
    const pctBar = Math.round(((state.quizIdx + (answered ? 1 : 0)) / state.quizList.length) * 100);

    container.innerHTML = `
      <div class="quiz-shell">
        ${modeBar}
        <div class="card">
          <div class="quiz-topbar">
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="badge">${q.topic}</span>
              <span style="font-size:0.86rem;font-weight:700;color:var(--text-muted);">
                문제 ${state.quizIdx + 1} / ${state.quizList.length}
              </span>
            </div>
            <div style="font-size:0.84rem;color:var(--text-muted);">
              이번 세트 정답: <b>${state.quizSessionCorrect}</b> · 🔥 연속 정답: <b>${progress.streak}</b>
            </div>
          </div>

          <div class="progress-track"><div class="progress-fill" style="width:${pctBar}%"></div></div>

          <div class="quiz-question">${escapeHtml(q.question)}</div>
          ${q.code ? `<pre class="code-block">${highlightJava(q.code)}</pre>` : ""}

          <div class="quiz-options">
            ${q.options.map((opt, idx) => {
              let cls = "";
              if (answered) {
                if (idx === q.answer) cls = "correct";
                else if (idx === state.quizSelected) cls = "wrong";
              }
              return `
                <button class="quiz-opt ${cls}" data-opt="${idx}" ${answered ? "disabled" : ""}>
                  <span class="opt-num">${idx + 1}</span>
                  <span>${escapeHtml(opt)}</span>
                </button>
              `;
            }).join("")}
          </div>

          ${answered ? `
            <div class="quiz-explanation">
              <b>${state.quizSelected === q.answer ? "✅ 정답입니다!" : `❌ 오답입니다! (정답: ${q.answer + 1}번)`}</b><br/>
              ${escapeHtml(q.explanation)}
            </div>
            <div style="display:flex;justify-content:flex-end;margin-top:14px;">
              <button class="btn primary" id="btnNextQ">
                ${state.quizIdx + 1 < state.quizList.length ? "다음 문제 →" : "결과 보기 →"}
              </button>
            </div>
          ` : ""}
        </div>
      </div>
    `;

    bindQuizModeEvents(container);

    container.querySelectorAll("[data-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.quizSelected !== null) return;
        const picked = parseInt(btn.dataset.opt, 10);
        state.quizSelected = picked;
        state.quizSessionTotal++;
        progress.totalAnswered++;

        if (picked === q.answer) {
          state.quizSessionCorrect++;
          progress.totalCorrect++;
          progress.streak++;
          // 오답노트에서 맞췄으면 제거
          progress.wrongBank = progress.wrongBank.filter((w) => w.question !== q.question);
        } else {
          progress.streak = 0;
          if (!progress.wrongBank.some((w) => w.question === q.question)) {
            progress.wrongBank.push(q);
          }
        }
        saveProgress();
        renderQuizCore(container);
      });
    });

    const nextBtn = document.getElementById("btnNextQ");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        state.quizIdx++;
        state.quizSelected = null;
        renderQuizCore(container);
      });
    }
  }

  function bindQuizModeEvents(container) {
    container.querySelectorAll("[data-qmode]").forEach((b) => {
      b.addEventListener("click", () => {
        initQuizForCurrentTab(b.dataset.qmode);
        renderQuizCore(container);
      });
    });
    container.querySelectorAll("[data-qtopic]").forEach((b) => {
      b.addEventListener("click", () => {
        state.quizTopicFilter = b.dataset.qtopic;
        initQuizForCurrentTab("static");
        renderQuizCore(container);
      });
    });
  }

  // ==================== Boot ====================
  updateHeaderStats();
  bindNav();
  syncNavActive();
  render();
})();
