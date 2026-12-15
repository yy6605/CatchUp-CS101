/**
 * CatchUp CS101 V2 browser regression checks.
 * Requires Node.js 22+ and local Edge/Chrome. No npm dependencies.
 * Run from the site root: node tools/browser-check.mjs
 * Optional: --root <site folder> --browser <executable> --shots <folder>
 * Starts a temporary local server at a repository-like subpath; does not deploy.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const args = process.argv.slice(2);
const option = name => args.includes(name) ? args[args.indexOf(name) + 1] : undefined;
const ROOT = path.resolve(option('--root') || process.cwd());
const shots = option('--shots') && path.resolve(option('--shots'));
const executable = [option('--browser'),
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/microsoft-edge'].find(file => file && fs.existsSync(file));
if (!executable) throw new Error('Edge/Chrome not found. Use --browser <path>.');
if (!fs.existsSync(path.join(ROOT, 'index.html'))) throw new Error('Run in the website root or use --root.');
const PREFIX = '/CatchUp-CS101/';
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const server = http.createServer((request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (!url.pathname.startsWith(PREFIX)) { response.writeHead(404).end(); return; }
  const relative = decodeURIComponent(url.pathname.slice(PREFIX.length)) || 'index.html';
  const target = path.resolve(ROOT, relative);
  if (!target.startsWith(ROOT + path.sep) || !fs.existsSync(target) || !fs.statSync(target).isFile()) {
    response.writeHead(404).end(); return;
  }
  response.writeHead(200, { 'Content-Type': mime[path.extname(target)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  response.end(fs.readFileSync(target));
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}${PREFIX}`;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'catchup-v2-check-'));
const debugPort = 11000 + process.pid % 3000;
const browser = spawn(executable, ['--headless=new', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
let socket;
let session;
let id = 0;
const pending = new Map();
const errors = [];
const results = [];
const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
  const key = ++id;
  const timer = setTimeout(() => { pending.delete(key); reject(new Error('CDP timeout: ' + method)); }, 10000);
  pending.set(key, message => {
    clearTimeout(timer);
    if (message.error) reject(new Error(JSON.stringify(message.error)));
    else resolve(message.result);
  });
  socket.send(JSON.stringify({ id: key, method, params, sessionId }));
});
const S = (method, params) => send(method, params, session);
async function evaluate(expression) {
  const result = await S('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
}
async function waitFor(expression, description = expression) {
  const start = Date.now();
  while (Date.now() - start < 7000) {
    if (await evaluate(expression)) return;
    await delay(40);
  }
  throw new Error('Wait failed: ' + description);
}
function check(name, condition, detail = '') {
  results.push({ name, pass: Boolean(condition), detail });
  if (!condition) throw new Error(name + (detail ? ': ' + detail : ''));
}
async function go(url, ready = 'document.readyState === "complete"') {
  await S('Page.navigate', { url });
  await waitFor(`location.href === ${JSON.stringify(url)} && (${ready})`, 'navigate ' + url);
  await delay(90);
}
async function viewport(width, height = 900) {
  await S('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 700 });
  await delay(90);
}
async function screenshot(name, full = false) {
  if (!shots) return;
  fs.mkdirSync(shots, { recursive: true });
  let clip;
  if (full) {
    const metrics = await S('Page.getLayoutMetrics');
    clip = { x: 0, y: 0, width: metrics.cssContentSize.width, height: Math.min(metrics.cssContentSize.height, 6000), scale: 1 };
  }
  const result = await S('Page.captureScreenshot', { format: 'png', captureBeyondViewport: full, ...(clip ? { clip } : {}) });
  fs.writeFileSync(path.join(shots, name + '.png'), Buffer.from(result.data, 'base64'));
}
async function fill(selector, value) {
  await evaluate(`(() => { const input = document.querySelector(${JSON.stringify(selector)}); input.value = ${JSON.stringify(value)}; input.dispatchEvent(new Event('input', {bubbles:true})); })()`);
}
async function click(selector) {
  await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
  await delay(90);
}
try {
  let version;
  for (let attempt = 0; attempt < 80; attempt++) {
    try { version = await (await fetch(`http://127.0.0.1:${debugPort}/json/version`)).json(); break; } catch { await delay(100); }
  }
  if (!version) throw new Error('Browser startup failed.');
  socket = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) { const finish = pending.get(message.id); pending.delete(message.id); finish(message); }
    if (message.sessionId === session && message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
    if (message.sessionId === session && message.method === 'Page.javascriptDialogOpening') S('Page.handleJavaScriptDialog', { accept: true }).catch(() => {});
  });
  const target = await send('Target.createTarget', { url: 'about:blank' });
  session = (await send('Target.attachToTarget', { targetId: target.targetId, flatten: true })).sessionId;
  await S('Runtime.enable');
  await S('Page.enable');
  await viewport(1440, 1000);
  await go(base, 'document.querySelectorAll(".guide-card").length > 0');
  check('Dynamic guide count at repository subpath', await evaluate('document.querySelectorAll(".guide-card").length === window.GUIDES.length'));
  check('No forum or iframe shipped in navigation', await evaluate('!document.querySelector("iframe") && !Array.from(document.querySelectorAll("a")).some(a => /forum/.test(a.href))'));
  await screenshot('v2-home-desktop');
  const categories = await evaluate('Array.from(new Set(window.GUIDES.map(guide => guide.category)))');
  for (const category of categories) {
    await click(`.filter-chip[href="#category/${category}"]`);
    check('Category ' + category, await evaluate(`document.querySelectorAll('.guide-card').length === window.GUIDES.filter(g => g.category === ${JSON.stringify(category)}).length`));
  }
  await click('.nav-item[href="#"]');
  await fill('#search', '二进制');
  check('Search has results', await evaluate('document.querySelectorAll(".guide-card").length > 0'));
  await fill('#search', '<img src=x onerror=alert(1)>');
  check('Search escaped and empty state shown', await evaluate('!document.querySelector("#result-description img") && !!document.querySelector(".empty-state")'));
  await click('#clear-search');
  await click('[data-view="list"]');
  await evaluate('scrollTo(0, 350)');
  await delay(100);
  const originalY = await evaluate('scrollY');
  await click('.guide-card');
  await waitFor('!!document.querySelector("article")');
  check('Article opens at top', await evaluate('scrollY === 0'));
  check('Readable desktop body', await evaluate('getComputedStyle(document.querySelector(".article-section p")).fontSize === "16px" && document.querySelector("article").getBoundingClientRect().width <= 681'));
  await click('[data-return-list]');
  await waitFor('!!document.querySelector(".list-view")');
  check('Internal return restores all list and view', await evaluate('location.hash === "" && document.querySelectorAll(".guide-card").length === window.GUIDES.length && !!document.querySelector(".list-view")'));
  check('Internal return restores scroll', Math.abs((await evaluate('scrollY')) - originalY) < 3);
  await click('.guide-card');
  await evaluate('history.back()');
  await waitFor('!!document.querySelector(".list-view")');
  await delay(100);
  check('Browser Back restores scroll', Math.abs((await evaluate('scrollY')) - originalY) < 3);
  await fill('#search', '二进制');
  await click('.guide-card');
  await S('Page.reload');
  await waitFor('!!document.querySelector("article")');
  await delay(100);
  await click('[data-return-list]');
  await waitFor('!!document.querySelector("#guide-results")');
  check('Query restored after article reload', await evaluate('document.querySelector("#search").value === "二进制"'));
  await fill('#search', '');
  await click('.filter-chip[href="#category/networks"]');
  await click('.guide-card');
  await waitFor('!!document.querySelector("article")');
  const articleURL = await evaluate('location.href');
  await viewport(1440, 560);
  await evaluate('scrollTo(0, document.documentElement.scrollHeight)');
  await delay(120);
  check('TOC highlights final section at bottom', await evaluate('document.querySelector(".article-toc a.active").dataset.section === Array.from(document.querySelectorAll(".article-section")).at(-1).id'));
  await evaluate('scrollTo(0,0)');
  await viewport(1440, 1000);
  await screenshot('v2-guide-desktop');
  await click('[data-article-practice]');
  await waitFor('typeof window.PracticeCore === "object" && !!document.querySelector("fieldset[data-question-id]")');
  check('Practice preselects article category', await evaluate('document.querySelector("[data-category=networks]").getAttribute("aria-pressed") === "true"'));
  check('Practice has source question data', await evaluate('window.PRACTICE_QUESTIONS.length > 0 && window.PracticeCore.validQuestions(window.PRACTICE_QUESTIONS)'));
  await screenshot('v2-practice-desktop');
  await click('#submit');
  check('Unselected submission prompts', await evaluate('/选择/.test(document.querySelector("#feedback").textContent)'));
  const firstId = await evaluate('document.querySelector("fieldset").dataset.questionId');
  const correct = await evaluate(`window.PRACTICE_QUESTIONS.find(q => q.id === ${JSON.stringify(firstId)}).answer`);
  const wrong = (correct + 1) % (await evaluate(`window.PRACTICE_QUESTIONS.find(q => q.id === ${JSON.stringify(firstId)}).options.length`));
  await click(`input[name=answer][value="${wrong}"]`);
  await click('#next');
  await click('#previous');
  check('Draft preserved when switching questions', await evaluate(`document.querySelector('input[name=answer]:checked').value === ${JSON.stringify(String(wrong))}`));
  await click('#submit');
  check('Wrong answer and original index persisted', await evaluate(`(() => { const records = JSON.parse(localStorage.getItem(window.PracticeCore.storageKey)); return records[${JSON.stringify(firstId)}].choice === ${wrong} && records[${JSON.stringify(firstId)}].correct === false; })()`));
  await click('#finish');
  check('Round summary visible', await evaluate('!document.querySelector("#summary").hidden && /1/.test(document.querySelector("#summary").textContent)'));
  await click('#retry-wrong');
  check('Wrong retry selects matching question', await evaluate(`document.querySelector('fieldset').dataset.questionId === ${JSON.stringify(firstId)}`));
  await click(`input[name=answer][value="${correct}"]`);
  await click('#submit');
  check('Shuffled option still grades correct', await evaluate(`JSON.parse(localStorage.getItem(window.PracticeCore.storageKey))[${JSON.stringify(firstId)}].correct === true`));
  await S('Page.reload');
  await waitFor('!!document.querySelector("fieldset[data-question-id]")');
  check('Record survives reload', await evaluate(`JSON.parse(localStorage.getItem(window.PracticeCore.storageKey))[${JSON.stringify(firstId)}].choice === ${correct}`));
  await click('[data-category="logic"]');
  check('Settings change clearly pending', await evaluate('document.querySelector("#settings-status").classList.contains("is-pending") && /网络/.test(document.querySelector("#round-category").textContent)'));
  await click('#start');
  check('New round category applied', await evaluate('/逻辑/.test(document.querySelector("#round-category").textContent)'));
  await click('#return-link');
  await waitFor('!!document.querySelector("article")');
  const returnedURL = await evaluate('location.href');
  check('Return from practice opens same guide', returnedURL.replace('/index.html', '/') === articleURL.replace('/index.html', '/'));
  await click('[data-return-list]');
  await waitFor('!!document.querySelector("#guide-results")');
  check('Origin category survives cross-page trip', await evaluate('location.hash === "#category/networks"'));

  for (const width of [320, 390, 768, 1024, 1440]) {
    await viewport(width);
    await go(base, '!!document.querySelector("#guide-results")');
    check(`Guide layout ${width}px`, await evaluate('document.documentElement.scrollWidth <= innerWidth'));
    if (width === 390) {
      await screenshot('v2-home-mobile', true);
      await click('#menu-toggle');
      check('Mobile drawer opens', await evaluate('document.body.classList.contains("drawer-open")'));
      await viewport(1440);
      check('Widening viewport clears scroll lock', await evaluate('!document.body.classList.contains("drawer-open") && getComputedStyle(document.body).overflow !== "hidden"'));
      await viewport(width);
    }
    await go(base + 'practice.html', '!!document.querySelector("fieldset[data-question-id]")');
    check(`Practice layout ${width}px`, await evaluate('document.documentElement.scrollWidth <= innerWidth'));
    if (width === 390) await screenshot('v2-practice-mobile', true);
  }
  await go(base + 'practice.html?returnTo=https%3A%2F%2Fevil.example', '!!window.PracticeCore');
  check('Unsafe return URL rejected', await evaluate('document.querySelector("#return-link").getAttribute("href") === "index.html"'));
  await click('#reset');
  check('Clear records works', await evaluate('!localStorage.getItem(window.PracticeCore.storageKey)'));
  await go(base + '#guide/does-not-exist', '!!document.querySelector("h1")');
  check('Missing guide handled', await evaluate('/还没有收录/.test(document.querySelector("h1").textContent)'));
  const fileBase = pathToFileURL(path.join(ROOT, 'index.html')).href;
  await go(fileBase, 'document.querySelectorAll(".guide-card").length > 0');
  check('Direct file guide works', await evaluate('document.querySelectorAll(".guide-card").length === window.GUIDES.length'));
  await click('[data-practice-link]');
  await waitFor('!!document.querySelector("fieldset[data-question-id]")');
  check('Direct file practice works', await evaluate('!!window.PracticeCore && location.protocol === "file:"'));
  // A browser may deny file:// storage; HTTP denial is explicitly emulated too.
  const injection = await S('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(window, 'localStorage', {get(){throw new DOMException('Denied', 'SecurityError')}});` });
  await go(base + 'practice.html', '!!document.querySelector("fieldset[data-question-id]")');
  check('Storage denial degrades to visible memory mode', await evaluate('/临时内存/.test(document.querySelector("#storage-state").textContent)'));
  await click('input[name=answer]');
  await click('#submit');
  check('Memory mode can still submit', await evaluate('document.querySelector("#submit").disabled'));
  await S('Page.removeScriptToEvaluateOnNewDocument', { identifier: injection.identifier });
  check('No uncaught browser exceptions', errors.length === 0, errors.join('; '));
} catch (error) {
  results.push({ name: 'Regression run completed', pass: false, detail: error.stack });
  process.exitCode = 1;
} finally {
  if (socket?.readyState === 1) {
    try { await send('Browser.close'); } catch { /* closing */ }
    socket.close();
  }
  browser.kill();
  await new Promise(resolve => server.close(resolve));
  // Only remove the exact temporary test profile after verifying its resolved parent and prefix.
  try {
    const resolved = fs.realpathSync(profile);
    if (path.dirname(resolved) === fs.realpathSync(os.tmpdir()) && path.basename(resolved).startsWith('catchup-v2-check-')) fs.rmSync(resolved, { recursive: true, force: true });
  } catch { /* browser may still be releasing profile handles */ }
  for (const item of results) console.log(`${item.pass ? 'PASS' : 'FAIL'} ${item.name}${item.detail ? '\n' + item.detail : ''}`);
  console.log(`\n${results.filter(item => item.pass).length}/${results.length} checks passed.`);
  if (shots) {
    fs.mkdirSync(shots, { recursive: true });
    fs.writeFileSync(path.join(shots, 'browser-check.json'), JSON.stringify(results, null, 2));
  }
}
