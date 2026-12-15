/* Run with Node: node CatchUp-CS101-v2/tools/practice-test.mjs
 * No dependencies. Counts follow the actual bank; removing a question does not
 * require editing this test. Browser/viewport checks belong to the site suite.
 */
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const base = new URL("../", import.meta.url);
const read = name => readFileSync(new URL(name, base), "utf8");
const dataSource = read("practice-data.js");
const logicSource = read("practice.js");
const htmlSource = read("practice.html");
const context = vm.createContext({ console, URLSearchParams });
vm.runInContext(dataSource, context, { filename: "practice-data.js" });
vm.runInContext(logicSource, context, { filename: "practice.js" });
const questions = context.PRACTICE_QUESTIONS;
const core = context.PracticeCore;
const plain = value => JSON.parse(JSON.stringify(value));
let passed = 0;

function test(label, action) {
  action();
  passed += 1;
  console.log("PASS " + label);
}

function fixtureRound(settings = {}) {
  return core.createRound(questions, {}, {
    category: "all", mode: "all", size: "all", shuffle: false, ...settings
  }, () => 0.37);
}

test("bank has unique IDs, text, explanations and valid original answers", () => {
  assert.equal(core.validQuestions(questions), true);
  assert.equal(new Set(questions.map(question => question.id)).size, questions.length);
  for (const question of questions) {
    assert.ok(question.prompt.trim());
    assert.ok(question.explanation.trim());
    assert.ok(Object.hasOwn(core.categories, question.category));
    if (Object.hasOwn(question, "sources")) {
      assert.ok(Array.isArray(question.sources), "Optional references must be an array");
      for (const source of question.sources) {
        assert.equal(typeof source.label, "string");
        assert.ok(/^https:\/\//.test(source.url), "References must use HTTPS");
      }
    }
  }
  const first = plain(questions[0]);
  assert.equal(core.validQuestions([]), false);
  assert.equal(core.validQuestions([first, first]), false);
  assert.equal(core.validQuestions([{ ...first, answer: first.options.length }]), false);
  assert.equal(core.validQuestions([{ ...first, explanation: "" }]), false);
});

test("each available original item keeps its prompt/options/answer/explanation", () => {
  const originalPath = new URL("../review-updates/new-modules/practice.html", base);
  if (!existsSync(originalPath)) {
    console.log("  Original handoff file not shipped; standalone bank validation still runs.");
    return;
  }
  const original = readFileSync(originalPath, "utf8");
  const block = original.match(/window\.PRACTICE_QUESTIONS\s*=\s*(\[[\s\S]*?\n\]);/);
  assert.ok(block, "Original data assignment should be readable");
  const previous = vm.runInNewContext("(" + block[1] + ")");
  const byId = new Map(previous.map(question => [question.id, plain(question)]));
  for (const question of questions) {
    if (byId.has(question.id)) assert.deepEqual(plain(question), byId.get(question.id));
  }
  // Deliberately no equality assertion on total counts: later curation may remove items.
});

test("all original indices grade correctly (including every distractor)", () => {
  for (const question of questions) {
    question.options.forEach((option, index) => {
      assert.equal(core.grade(question, index), index === question.answer);
    });
    for (const invalid of [-1, question.options.length, 0.5, "0", null, undefined]) {
      assert.throws(() => core.grade(question, invalid));
    }
  }
});

test("records are sanitized, original choice retained, correctness recomputed", () => {
  const first = questions[0];
  const clean = core.cleanRecords({
    [first.id]: { choice: first.answer, correct: false, attempts: 5, extra: "discard" },
    "unknown-question": { choice: 0, correct: true, attempts: 7 }
  }, questions);
  assert.deepEqual(plain(clean), {
    [first.id]: { choice: first.answer, correct: true, attempts: 5 }
  });
  for (const invalid of [null, [], "bad", 3, false]) {
    assert.deepEqual(plain(core.cleanRecords(invalid, questions)), {});
  }
  for (const choice of [-1, 0.1, "0", first.options.length]) {
    assert.deepEqual(plain(core.cleanRecords({ [first.id]: { choice } }, questions)), {});
  }
  const capped = core.cleanRecords({ [first.id]: { choice: 0, attempts: 999999 } }, questions);
  assert.equal(capped[first.id].attempts, 100000);
  const repaired = core.cleanRecords({ [first.id]: { choice: 0, attempts: -1 } }, questions);
  assert.equal(repaired[first.id].attempts, 1);
});

test("categories and all/wrong/unanswered modes follow current bank dynamically", () => {
  const first = questions[0];
  const wrongChoice = (first.answer + 1) % first.options.length;
  const records = core.cleanRecords({ [first.id]: { choice: wrongChoice, attempts: 1 } }, questions);
  for (const category of Object.keys(core.categories)) {
    const expected = questions.filter(question => category === "all" || question.category === category);
    assert.deepEqual(plain(core.select(questions, records, category, "all")), plain(expected));
    const wrong = core.select(questions, records, category, "wrong");
    assert.equal(wrong.length, category === "all" || category === first.category ? 1 : 0);
  }
  assert.equal(core.select(questions, records, "all", "unanswered").length, questions.length - 1);
  records[first.id] = { choice: first.answer, correct: true, attempts: 2 };
  assert.equal(core.select(questions, records, "all", "wrong").length, 0);
});

test("round sizes use dynamic candidates and all is not a hardcoded question count", () => {
  assert.equal(fixtureRound().questions.length, questions.length);
  for (const size of [1, 10, 20, questions.length + 15]) {
    assert.equal(fixtureRound({ size }).questions.length, Math.min(size, questions.length));
  }
  assert.equal(fixtureRound({ mode: "wrong" }).questions.length, 0);
  assert.deepEqual(plain(core.normalizeSettings({ category: "__proto__", mode: "bad", size: -1 })), {
    category: "all", mode: "all", size: "10", shuffle: false
  });
});

test("single choices shuffle original indices, while boolean choices never shuffle", () => {
  const snapshot = JSON.stringify(questions);
  for (const question of questions) {
    const order = core.optionOrder(question, () => 0);
    const identity = question.options.map((option, index) => index);
    assert.deepEqual(plain(order).sort((a, b) => a - b), plain(identity));
    if (question.type === "boolean") {
      assert.deepEqual(plain(order), [0, 1]);
    } else {
      assert.notDeepEqual(plain(order), plain(identity));
      const displayIndex = order.indexOf(question.answer);
      assert.equal(core.grade(question, order[displayIndex]), true);
      assert.equal(question.options[order[displayIndex]], question.options[question.answer]);
    }
  }
  assert.equal(JSON.stringify(questions), snapshot, "Shuffling must not mutate the bank");
});

test("question shuffle preserves membership without changing original ordering", () => {
  const expectedIds = questions.map(question => question.id);
  const randomized = fixtureRound({ shuffle: true });
  assert.deepEqual(plain(randomized.questions.map(question => question.id)).sort(), plain(expectedIds).sort());
  assert.deepEqual(plain(questions.map(question => question.id)), plain(expectedIds));
});

test("round snapshot, option mappings, drafts and summary stay independent of pending settings", () => {
  const settings = { category: questions[0].category, mode: "all", size: "all", shuffle: false };
  const round = core.createRound(questions, {}, settings, () => 0);
  const originalCategory = settings.category;
  settings.category = originalCategory === "networks" ? "logic" : "networks";
  settings.size = "10";
  assert.equal(round.roundCategory, originalCategory);
  assert.equal(round.roundSize, "all");
  const first = round.questions[0];
  const order = plain(round.orders[first.id]);
  assert.equal(core.hasUnsubmittedDrafts(round), false);
  round.drafts[first.id] = first.answer;
  assert.equal(core.hasUnsubmittedDrafts(round), true);
  assert.equal(core.summarizeRound(round).submitted, 0, "Drafts must not affect summary/records");
  round.answers[first.id] = first.answer;
  assert.equal(core.hasUnsubmittedDrafts(round), false);
  let summary = core.summarizeRound(round);
  assert.equal(summary.correct, 1);
  assert.equal(summary.wrong, 0);
  assert.equal(summary.unsubmitted, round.questions.length - 1);
  round.answers[first.id] = (first.answer + 1) % first.options.length;
  summary = core.summarizeRound(round);
  assert.equal(summary.wrong, 1);
  assert.equal(summary.wrongQuestions[0].id, first.id);
  assert.deepEqual(plain(round.orders[first.id]), order, "Navigation/submission must reuse option mapping");
});

test("return navigation only accepts safe same-site hashes and keeps relative index.html", () => {
  for (const hash of ["#guide/web-request-journey", "#about", "#category/networks", "#guide/A_1"]) {
    assert.equal(core.safeReturnHref(hash), "index.html" + hash);
  }
  for (const bad of [
    null, undefined, "", "#", "https://evil.test/#guide/x", "//evil.test", "index.html#about",
    "javascript:alert(1)", "#//evil.test", "#guide/../../", "#guide/x?y=1", "#guide/x\n",
    " #about", "#about ", "%23guide%2Fweb-request-journey", "#guide/%2f", "#<img>", "#a\\b"
  ]) {
    assert.equal(core.safeReturnHref(bad), "index.html", String(bad));
  }
  const params = new URLSearchParams("category=networks&returnTo=%23guide%2Fweb-request-journey");
  assert.equal(core.safeReturnHref(params.get("returnTo")), "index.html#guide/web-request-journey");
});

test("page is standalone, safe-text, no iframe, and exposes stable interaction selectors", () => {
  assert.doesNotMatch(htmlSource, /<iframe\b/i);
  assert.doesNotMatch(htmlSource, /(?:src|href)\s*=\s*["']https?:\/\//i);
  assert.doesNotMatch(logicSource, /\.innerHTML\s*=|insertAdjacentHTML|document\.write\s*\(/);
  assert.doesNotMatch(logicSource, /\bfetch\s*\(|XMLHttpRequest|sendBeacon|sessionStorage/);
  assert.match(htmlSource, /V2 · 试运行（示例内容）/);
  assert.match(htmlSource, /尚未逐题人工审核/);
  assert.match(logicSource, /临时内存模式/);
  assert.match(logicSource, /roundCategory/);
  assert.match(htmlSource, /<option value="all">全部符合条件的题目<\/option>/);
  for (const id of [
    "return-link", "categories", "mode", "size", "shuffle", "start", "stats", "settings-status",
    "round-category", "round-stats", "question", "previous", "submit", "next", "finish", "feedback",
    "summary", "storage-state", "reset"
  ]) {
    assert.match(htmlSource, new RegExp('id="' + id + '"'));
  }
});

test("all delivered practice files are UTF-8 without BOM", () => {
  for (const file of ["practice.html", "practice.css", "practice.js", "practice-data.js", "tools/practice-test.mjs"]) {
    const buffer = readFileSync(new URL(file, base));
    assert.notDeepEqual([...buffer.subarray(0, 3)], [0xef, 0xbb, 0xbf], file);
    assert.equal(buffer.toString("utf8").includes("\uFFFD"), false, file);
  }
});

const counts = Object.keys(core.categories).filter(key => key !== "all").map(category => (
  category + "=" + questions.filter(question => question.category === category).length
));
console.log(`\n${passed} tests passed; current bank: ${questions.length} questions (${counts.join(", ")}).`);
console.log("Entry: " + fileURLToPath(new URL("practice.html", base)));
