/* CatchUp CS101 V2 · Standalone practice logic.
 * Classic scripts, relative paths and local-only storage support file:// and
 * GitHub Pages repository subpaths. Content is always rendered as plain text.
 */
(function (root) {
  "use strict";

  const CATEGORIES = Object.freeze({
    all: "全部主题",
    foundations: "计算基础",
    logic: "逻辑思维",
    algorithms: "算法思维",
    systems: "系统思维",
    networks: "网络思维"
  });
  const MODES = Object.freeze({
    all: "全部题目",
    wrong: "最近错题",
    unanswered: "未作答"
  });
  const STORAGE_KEY = "catchup-practice-v2";
  const owns = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

  function validQuestion(question) {
    return Boolean(
      question && typeof question.id === "string" && question.id.length > 0 &&
      question.category !== "all" && owns(CATEGORIES, question.category) &&
      ["single", "boolean"].includes(question.type) &&
      typeof question.prompt === "string" && question.prompt.trim() &&
      typeof question.explanation === "string" && question.explanation.trim() &&
      typeof question.difficulty === "string" &&
      Array.isArray(question.options) && question.options.length >= 2 &&
      question.options.every(option => typeof option === "string" && option.trim()) &&
      Number.isInteger(question.answer) && question.answer >= 0 &&
      question.answer < question.options.length &&
      (question.type !== "boolean" || (
        question.options.length === 2 &&
        question.options[0] === "正确" && question.options[1] === "错误"
      ))
    );
  }

  function validQuestions(questions) {
    return Array.isArray(questions) && questions.length > 0 &&
      questions.every(validQuestion) &&
      new Set(questions.map(question => question.id)).size === questions.length;
  }

  function cleanRecords(value, questions) {
    const result = {};
    if (!value || typeof value !== "object" || Array.isArray(value)) return result;

    for (const question of questions) {
      if (!owns(value, question.id)) continue;
      const record = value[question.id];
      if (!record || typeof record !== "object" || Array.isArray(record)) continue;
      if (!Number.isInteger(record.choice) || record.choice < 0 ||
          record.choice >= question.options.length) continue;

      result[question.id] = {
        choice: record.choice,
        // Never trust a persisted correctness flag; the original answer wins.
        correct: record.choice === question.answer,
        attempts: Number.isSafeInteger(record.attempts) && record.attempts > 0
          ? Math.min(record.attempts, 100000)
          : 1
      };
    }
    return result;
  }

  function selectQuestions(questions, records, category, mode) {
    return questions.filter(question => {
      if (category !== "all" && question.category !== category) return false;
      const record = owns(records, question.id) ? records[question.id] : undefined;
      if (mode === "wrong") return Boolean(record && !record.correct);
      if (mode === "unanswered") return !record;
      return true;
    });
  }

  function grade(question, choice) {
    if (!Number.isInteger(choice) || choice < 0 || choice >= question.options.length) {
      throw new Error("请先选择一个有效答案。");
    }
    return choice === question.answer;
  }

  function shuffled(items, random = Math.random) {
    const result = items.slice();
    for (let index = result.length - 1; index > 0; index -= 1) {
      const other = Math.floor(random() * (index + 1));
      [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
  }

  function optionOrder(question, random = Math.random) {
    const indices = question.options.map((option, index) => index);
    // A true/false question always stays 正确 → 错误.
    return question.type === "boolean" ? indices : shuffled(indices, random);
  }

  function normalizeSettings(settings = {}) {
    const size = settings.size === "all" ? "all" : String(settings.size || "10");
    return {
      category: owns(CATEGORIES, settings.category) ? settings.category : "all",
      mode: owns(MODES, settings.mode) ? settings.mode : "all",
      size: size === "all" || (Number.isSafeInteger(Number(size)) && Number(size) > 0)
        ? size : "10",
      shuffle: Boolean(settings.shuffle)
    };
  }

  function createRound(questions, records, rawSettings, random = Math.random) {
    const settings = normalizeSettings(rawSettings);
    let candidates = selectQuestions(questions, records, settings.category, settings.mode);
    if (settings.shuffle) candidates = shuffled(candidates, random);
    const chosen = settings.size === "all"
      ? candidates.slice()
      : candidates.slice(0, Number(settings.size));
    const orders = {};
    for (const question of chosen) orders[question.id] = optionOrder(question, random);

    return {
      roundCategory: settings.category,
      roundMode: settings.mode,
      roundSize: settings.size,
      roundShuffle: settings.shuffle,
      questions: chosen,
      orders,
      index: 0,
      answers: {},
      drafts: {}
    };
  }

  function summarizeRound(round) {
    const submitted = round.questions.filter(question => owns(round.answers, question.id));
    const wrongQuestions = submitted.filter(question => !grade(question, round.answers[question.id]));
    return {
      total: round.questions.length,
      submitted: submitted.length,
      correct: submitted.length - wrongQuestions.length,
      wrong: wrongQuestions.length,
      unsubmitted: round.questions.length - submitted.length,
      wrongQuestions
    };
  }

  function hasUnsubmittedDrafts(round) {
    return Boolean(round && round.questions.some(question => (
      owns(round.drafts, question.id) && !owns(round.answers, question.id)
    )));
  }

  function safeReturnHref(value) {
    // Accept only a small same-site hash grammar, never a URL/path/protocol.
    // URLSearchParams already decodes once; a second decode is intentionally absent.
    return typeof value === "string" && /^#[a-zA-Z0-9][a-zA-Z0-9/_-]{0,199}$/.test(value)
      ? "index.html" + value
      : "index.html";
  }

  root.PracticeCore = Object.freeze({
    categories: CATEGORIES,
    modes: MODES,
    storageKey: STORAGE_KEY,
    validQuestions,
    cleanRecords,
    select: selectQuestions,
    grade,
    shuffled,
    optionOrder,
    normalizeSettings,
    createRound,
    summarizeRound,
    hasUnsubmittedDrafts,
    safeReturnHref
  });

  // The same pure functions can be checked with Node without a DOM or dependency.
  if (typeof document === "undefined") return;

  const $ = id => document.getElementById(id);
  const questions = root.PRACTICE_QUESTIONS;
  let records = {};
  let selectedCategory = "all";
  let round = null;
  let persistent = true;
  let damagedStorage = false;
  let clearFailed = false;

  function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  function scrollAndFocus(element) {
    element.scrollIntoView({ block: "start" });
    element.focus({ preventScroll: true });
  }

  function configureNavigation() {
    const params = new URLSearchParams(root.location.search);
    const category = params.get("category");
    if (category && owns(CATEGORIES, category)) selectedCategory = category;
    const href = safeReturnHref(params.get("returnTo"));
    $("return-link").setAttribute("href", href);
    $("return-link").textContent = href === "index.html" ? "← 返回学习首页" : "← 返回刚才的指南";
  }

  function storageMessage() {
    const element = $("storage-state");
    element.classList.toggle("memory-only", !persistent);
    if (!persistent) {
      element.textContent = "临时内存模式：浏览器存储不可用，本页仍可练习；刷新或关闭后，本次记录会丢失。" +
        (clearFailed ? " 未能删除浏览器中的旧记录，重新打开后旧记录可能恢复。" : "");
    } else if (damagedStorage) {
      element.textContent = "已忽略无法读取的损坏记录；当前可正常练习，下次提交时会保存新的有效记录。";
    } else {
      element.textContent = "仅在提交答案时，将原选项索引和最近作答记录保存到当前浏览器的 localStorage。";
    }
  }

  function loadRecords() {
    let raw;
    try {
      raw = root.localStorage.getItem(STORAGE_KEY);
    } catch {
      persistent = false;
      storageMessage();
      return;
    }
    try {
      records = cleanRecords(raw ? JSON.parse(raw) : {}, questions);
    } catch {
      records = {};
      damagedStorage = true;
    }
    storageMessage();
  }

  function saveSubmittedRecords() {
    if (persistent) {
      try {
        root.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
        damagedStorage = false;
      } catch {
        persistent = false;
      }
    }
    storageMessage();
  }

  function readSettings() {
    return normalizeSettings({
      category: selectedCategory,
      mode: $("mode").value,
      size: $("size").value,
      shuffle: $("shuffle").checked
    });
  }

  function settingsPending(settings) {
    return !round || settings.category !== round.roundCategory ||
      settings.mode !== round.roundMode || settings.size !== round.roundSize ||
      settings.shuffle !== round.roundShuffle;
  }

  function renderSettings() {
    const settings = readSettings();
    const source = selectQuestions(questions, records, settings.category, "all");
    const matching = selectQuestions(questions, records, settings.category, settings.mode);
    const answered = source.filter(question => owns(records, question.id)).length;
    const wrong = source.filter(question => owns(records, question.id) && !records[question.id].correct).length;
    $("stats").textContent = "设置范围 · " + CATEGORIES[settings.category] + " " + source.length +
      " 题 · 历史已作答 " + answered + " · 最近答错 " + wrong +
      " · 符合「" + MODES[settings.mode] + "」 " + matching.length + " 题";

    document.querySelectorAll("[data-category]").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.category === selectedCategory));
    });
    const pending = settingsPending(settings);
    $("settings-status").classList.toggle("is-pending", pending);
    $("settings-status").textContent = pending
      ? "设置已变更，待开始。点击「开始 / 重新组题」后生效；当前轮仍是「" +
        CATEGORIES[round ? round.roundCategory : "all"] + "」。"
      : "本轮已按以上设置开始。切换设置不会自动替换本轮；未提交选项不会保存。";
  }

  function buildCategories() {
    for (const [id, label] of Object.entries(CATEGORIES)) {
      const button = node("button", undefined, "category-button");
      button.type = "button";
      button.dataset.category = id;
      button.setAttribute("aria-pressed", String(id === selectedCategory));
      const count = id === "all" ? questions.length : questions.filter(question => question.category === id).length;
      button.append(node("span", label), node("span", String(count), "category-count"));
      button.addEventListener("click", () => {
        selectedCategory = id;
        renderSettings();
      });
      $("categories").append(button);
    }
  }

  function displayChoice(question, originalIndex) {
    const displayIndex = round.orders[question.id].indexOf(originalIndex);
    return String.fromCharCode(65 + displayIndex) + " · " + question.options[originalIndex];
  }

  function renderFeedback(question) {
    if (!owns(round.answers, question.id)) return;
    const answer = round.answers[question.id];
    const correct = grade(question, answer);
    $("feedback").append(
      node("strong", correct ? "回答正确 · 思路继续保持" : "回答有误 · 看看哪里可以再想一步", correct ? "correct" : "incorrect"),
      node("p", "你的答案：" + displayChoice(question, answer)),
      node("p", "正确答案：" + displayChoice(question, question.answer)),
      node("p", "解析：" + question.explanation, "explanation")
    );
  }

  function renderQuestion(question) {
    const submitted = owns(round.answers, question.id);
    const choice = submitted ? round.answers[question.id] : round.drafts[question.id];
    const field = node("fieldset");
    field.dataset.questionId = question.id;
    const legend = node("legend");
    legend.id = "question-prompt";
    legend.tabIndex = -1;
    legend.append(
      node("span", (question.type === "boolean" ? "判断题" : "单选题") + " · " + question.difficulty, "question-type"),
      node("span", question.prompt)
    );
    field.append(legend);

    round.orders[question.id].forEach((originalIndex, displayIndex) => {
      const label = node("label", undefined, "option");
      const input = node("input");
      input.type = "radio";
      input.name = "answer";
      input.id = "answer-" + displayIndex;
      input.value = String(originalIndex);
      input.dataset.originalIndex = String(originalIndex);
      input.dataset.displayIndex = String(displayIndex);
      input.checked = choice === originalIndex;
      input.disabled = submitted;
      label.classList.toggle("is-selected", input.checked);
      if (submitted) {
        label.classList.add("is-submitted");
        label.classList.toggle("is-correct", originalIndex === question.answer);
        label.classList.toggle("is-incorrect", input.checked && !grade(question, choice));
      }
      input.addEventListener("change", () => {
        round.drafts[question.id] = originalIndex;
        $("question").querySelectorAll(".option").forEach(option => {
          option.classList.toggle("is-selected", option.querySelector("input").checked);
        });
        // Validation text can clear, but selecting never writes localStorage.
        $("feedback").replaceChildren();
      });
      label.append(
        input,
        node("span", String.fromCharCode(65 + displayIndex), "option-letter"),
        node("span", question.options[originalIndex], "option-text")
      );
      if (submitted && originalIndex === question.answer) {
        label.append(node("span", "正确答案", "option-result"));
      }
      field.append(label);
    });
    $("question").append(field);
    renderFeedback(question);
  }

  function renderRound(focusQuestion = false) {
    renderSettings();
    const summary = summarizeRound(round);
    const question = round.questions[round.index];
    $("question").replaceChildren();
    $("feedback").replaceChildren();
    $("round-category").textContent = CATEGORIES[round.roundCategory] + " · " + MODES[round.roundMode];
    $("round-stats").textContent = "当前轮 · " + CATEGORIES[round.roundCategory] + " · 已提交 " +
      summary.submitted + " / " + summary.total + " · 答对 " + summary.correct +
      " · 答错 " + summary.wrong + " · 未提交 " + summary.unsubmitted;
    $("round-progress").max = summary.total || 1;
    $("round-progress").value = summary.submitted;
    $("previous").disabled = !question || round.index === 0;
    $("next").disabled = !question || round.index >= round.questions.length - 1;
    $("submit").disabled = !question || owns(round.answers, question.id);
    $("finish").disabled = !round.questions.length;

    if (!question) {
      $("progress").textContent = "本轮没有符合条件的题目。";
      const empty = node("div", undefined, "empty-state");
      empty.append(
        node("strong", round.roundMode === "wrong" ? "当前范围没有最近错题" : "暂时没有符合条件的题目"),
        node("p", "换一个主题或练习范围，再点击「开始 / 重新组题」。已保存记录不受影响。")
      );
      $("question").append(empty);
    } else {
      $("progress").textContent = "第 " + (round.index + 1) + " / " + round.questions.length +
        " 题 · " + CATEGORIES[question.category] + " · 已提交进度 " + summary.submitted + " / " + summary.total;
      renderQuestion(question);
      if (focusQuestion) $("question-prompt").focus({ preventScroll: true });
    }
    if (!$("summary").hidden) renderSummary();
  }

  function confirmDiscardDrafts() {
    return !hasUnsubmittedDrafts(round) || root.confirm(
      "本轮还有已选择但未提交的答案。开始新一轮会丢弃这些草稿；已提交的历史记录保留。继续吗？"
    );
  }

  function startRound(settings = readSettings(), focusQuestion = false) {
    round = createRound(questions, records, settings);
    $("summary").hidden = true;
    renderRound(focusQuestion);
  }

  function submitAnswer(event) {
    event.preventDefault();
    const question = round.questions[round.index];
    if (!question || owns(round.answers, question.id)) return;
    const choice = round.drafts[question.id];
    if (!Number.isInteger(choice)) {
      $("feedback").textContent = "请先选择一个答案，再点击「提交本题」。";
      $("question").querySelector("input")?.focus({ preventScroll: true });
      return;
    }
    const correct = grade(question, choice);
    round.answers[question.id] = choice;
    delete round.drafts[question.id];
    records[question.id] = {
      choice,
      correct,
      attempts: Math.min((records[question.id]?.attempts || 0) + 1, 100000)
    };
    saveSubmittedRecords();
    renderRound();
    // Re-render disables the submitted radio/button; preserve a useful keyboard target.
    ($("next").disabled ? $("finish") : $("next")).focus({ preventScroll: true });
  }

  function retryWrongForRound() {
    if (!confirmDiscardDrafts()) return;
    // Explicitly use the category of the displayed round, never pending settings.
    const settings = {
      category: round.roundCategory,
      mode: "wrong",
      size: round.roundSize,
      shuffle: round.roundShuffle
    };
    selectedCategory = settings.category;
    $("mode").value = settings.mode;
    $("size").value = settings.size;
    $("shuffle").checked = settings.shuffle;
    startRound(settings, true);
    $("exercise").scrollIntoView({ block: "start" });
  }

  function renderSummary() {
    const section = $("summary");
    const summary = summarizeRound(round);
    section.replaceChildren();
    const heading = node("h2", "本轮总结 · " + CATEGORIES[round.roundCategory]);
    heading.id = "summary-title";
    section.append(
      node("p", "03 / 把思路理一理", "section-kicker"),
      heading,
      node("p", "这一轮练的是「" + CATEGORIES[round.roundCategory] + " / " + MODES[round.roundMode] +
        "」。总结只统计本轮已提交答案；未提交题目不算答错，也不会写入记录。")
    );
    const metrics = node("div", undefined, "summary-metrics");
    for (const [count, label] of [
      [summary.submitted + " / " + summary.total, "已提交"],
      [summary.correct, "答对"],
      [summary.wrong, "答错"],
      [summary.unsubmitted, "未提交"]
    ]) {
      const metric = node("div", undefined, "summary-metric");
      metric.append(node("strong", String(count)), node("span", label));
      metrics.append(metric);
    }
    section.append(metrics);
    const wrongHeading = node("h3", "本轮值得回看的题目", "summary-heading");
    section.append(wrongHeading);
    if (!summary.wrongQuestions.length) {
      section.append(node("p", summary.submitted
        ? "已提交的题目暂时没有错题。未提交的题目可以继续作答。"
        : "还没有提交答案。先完成一道题，再来看看自己的思路。", "muted"));
    } else {
      const list = node("ol", undefined, "summary-wrong-list");
      for (const question of summary.wrongQuestions) {
        const item = node("li");
        const review = node("button", question.prompt, "text-button");
        review.type = "button";
        review.dataset.reviewQuestion = question.id;
        review.addEventListener("click", () => {
          round.index = round.questions.indexOf(question);
          renderRound(true);
          $("exercise").scrollIntoView({ block: "start" });
        });
        item.append(review);
        list.append(item);
      }
      section.append(list);
    }
    const actions = node("div", undefined, "summary-actions");
    const retry = node("button", "重做「" + CATEGORIES[round.roundCategory] + "」最近错题", "button primary");
    retry.id = "retry-wrong";
    retry.type = "button";
    retry.disabled = !selectQuestions(questions, records, round.roundCategory, "wrong").length;
    retry.addEventListener("click", retryWrongForRound);
    const resume = node("button", "返回本轮继续练习 ↑", "text-button");
    resume.id = "resume-round";
    resume.type = "button";
    resume.addEventListener("click", () => {
      $("exercise").scrollIntoView({ block: "start" });
      $("question-prompt")?.focus({ preventScroll: true });
    });
    actions.append(retry, resume);
    section.append(actions, node("p", "错题范围取该主题的历史最近作答结果，不仅限于本轮；重做答对后会移出错题列表。", "muted"));
  }

  function resetRecords() {
    if (!root.confirm("清除当前浏览器的全部练习记录，并重置本轮？未提交选项也会丢弃。此操作不可撤销，不会影响学习指南。")) return;
    records = {};
    damagedStorage = false;
    clearFailed = false;
    try {
      root.localStorage.removeItem(STORAGE_KEY);
    } catch {
      persistent = false;
      clearFailed = true;
    }
    storageMessage();
    startRound();
  }

  configureNavigation();
  if (!validQuestions(questions)) {
    $("storage-state").textContent = "题库未正确加载，未读取或写入答题记录。";
    $("question").textContent = "题库不可用或格式有误。请确认 practice-data.js 和 practice.js 与页面一起保存，再重新打开。";
    $("progress").textContent = "练习暂不可用；仍可返回学习首页。";
    document.querySelectorAll("button, select, input").forEach(control => { control.disabled = true; });
    return;
  }

  $("question-count").textContent = String(questions.length);
  loadRecords();
  buildCategories();
  ["mode", "size", "shuffle"].forEach(id => $(id).addEventListener("change", renderSettings));
  $("start").addEventListener("click", () => {
    if (confirmDiscardDrafts()) startRound(readSettings(), true);
  });
  $("previous").addEventListener("click", () => {
    if (round.index > 0) {
      round.index -= 1;
      renderRound(true);
    }
  });
  $("next").addEventListener("click", () => {
    if (round.index < round.questions.length - 1) {
      round.index += 1;
      renderRound(true);
    }
  });
  $("answer-form").addEventListener("submit", submitAnswer);
  $("finish").addEventListener("click", () => {
    $("summary").hidden = false;
    renderSummary();
    scrollAndFocus($("summary"));
  });
  $("reset").addEventListener("click", resetRecords);
  startRound();
})(typeof window === "undefined" ? globalThis : window);
