/**
 * CatchUp CS101 white-blue theme and enhanced-module regression checks.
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
  // Current repository includes four pages: theme assertions plus new model tests.
  await viewport(1600, 1000);
  await go(base, 'document.querySelectorAll(".guide-card").length > 0');
  check('All three sidebar feature links retained', await evaluate('["practice.html","interact.html","dashboard.html"].every(href => !!document.querySelector(`.practice-nav[href="${href}"]`))'));
  check('White page, sky cards, pale-blue sidebar', await evaluate('getComputedStyle(document.body).backgroundColor === "rgb(255, 255, 255)" && getComputedStyle(document.querySelector(".guide-card")).backgroundColor === "rgb(230, 242, 251)" && getComputedStyle(document.querySelector(".sidebar")).backgroundColor === "rgb(237, 246, 252)"'));
  check('Blue hero and yellow primary action', await evaluate('getComputedStyle(document.querySelector(".hero")).backgroundColor === "rgb(13, 0, 178)" && getComputedStyle(document.querySelector(".hero .primary-button")).backgroundColor === "rgb(255, 242, 4)"'));
  await screenshot('home-white-blue-full', true);
  await go(base + 'practice.html', '!!window.PracticeCore');
  check('Practice retains lab and dashboard links', await evaluate('["interact.html","dashboard.html"].every(href => !!document.querySelector(`.header-nav a[href="${href}"]`))'));
  check('Practice panels use sky tint', await evaluate('getComputedStyle(document.querySelector(".panel")).backgroundColor === "rgb(230, 242, 251)"'));
  await go(base + 'interact.html', 'document.querySelectorAll("#bs-bar .cell").length === 16');
  check('Four interactive models retained', await evaluate('document.querySelectorAll(".tab").length === 4 && !document.querySelector("#pane-bs").hidden'));
  check('Lab panels use sky tint', await evaluate('getComputedStyle(document.querySelector(".panel")).backgroundColor === "rgb(230, 242, 251)"'));
  for (let i=0; i<5; i++) await click('#bs-step');
  check('Binary search finds 13', await evaluate('/13/.test(document.querySelector(".cell.found").textContent) && /找到了/.test(document.querySelector("#bs-readout").textContent)'));
  await screenshot('lab-binary-desktop', true);
  await click('#bs-reset');
  check('Binary reset clears comparison log', await evaluate('document.querySelector("#bs-log").children.length === 0 && !document.querySelector(".cell.found")'));
  await fill('#bs-target', '1');
  await evaluate('document.querySelector("#bs-target").dispatchEvent(new Event("change", {bubbles:true}))');
  await click('#bs-auto');
  await waitFor('!!document.querySelector(".cell.found")', 'binary automatic playback');
  check('Binary autoplay can find boundary target 1', await evaluate('/^1lowhigh$|^1low$|^1high$|^1$/.test(document.querySelector(".cell.found").textContent)'));
  await click('#bs-reset');
  await click('[data-tab="cpu"]');
  check('Model tabs update selected and hidden states', await evaluate('document.querySelector("#pane-bs").hidden && !document.querySelector("#pane-cpu").hidden && document.querySelector("[data-tab=cpu]").getAttribute("aria-selected") === "true"'));
  for (let i=0; i<4; i++) await click('#cpu-step');
  check('CPU stores 12 at memory address 20 and halts', await evaluate('document.querySelector("#cpu-a").textContent === "12" && /地址20=12/.test(document.querySelector("#cpu-readout").textContent)'));
  check('CPU HALT renders without undefined', await evaluate('!document.querySelector("#cpu-mem").textContent.includes("undefined")'));
  await screenshot('lab-cpu-desktop', true);
  await click('#cpu-reset');
  check('CPU reset restores zero state', await evaluate('document.querySelector("#cpu-a").textContent === "0" && document.querySelector("#cpu-pc").textContent === "0" && document.querySelector("#cpu-log").children.length === 0'));
  await click('[data-tab="net"]');
  await click('#net-reset');
  await click('#net-step');
  check('First network step is DNS, not TCP', await evaluate('document.querySelector("#net-route .node.active").dataset.i === "0" && /第 1 步/.test(document.querySelector("#net-readout").textContent)'));
  for (let i=0; i<5; i++) await click('#net-step');
  check('Network journey reaches render step', await evaluate('document.querySelector("#net-route .node.active").dataset.i === "5" && /渲染/.test(document.querySelector("#net-readout").textContent)'));
  await fill('#net-host', '<img src=x onerror=alert(1)>');
  await evaluate('document.querySelector("#net-host").dispatchEvent(new Event("change", {bubbles:true}))');
  await click('#net-step');
  check('Hostname participates as text, never HTML', await evaluate('document.querySelector("#net-readout").textContent.includes("<img") && !document.querySelector("#net-route img") && !document.querySelector("#net-readout img")'));
  await fill('#net-host', 'example.org');
  await evaluate('document.querySelector("#net-host").dispatchEvent(new Event("change", {bubbles:true}))');
  await click('#net-play');
  await click('#net-play');
  await click('#net-reset');
  await delay(1450);
  check('Reset cancels network autoplay including repeated play', await evaluate('!document.querySelector("#net-route .node.active") && /准备就绪/.test(document.querySelector("#net-readout").textContent)'));
  await click('#net-play');
  await waitFor('document.querySelector("#net-route .node.active")?.dataset.i === "5"', 'network full playback');
  check('Network full playback reaches sixth step', await evaluate('/第 6 步/.test(document.querySelector("#net-readout").textContent)'));
  await screenshot('lab-network-desktop', true);
  await click('[data-tab="pipe"]');
  await fill('#pipe-a', '12'); await fill('#pipe-b', '5'); await fill('#pipe-in', '7');
  check('Pipeline starts with B bottleneck and rising queue', await evaluate('document.querySelector("#st-b").classList.contains("bottleneck") && document.querySelector("#pipe-q").style.width !== "0%"'));
  await fill('#pipe-a', '30');
  check('Increasing fast station leaves 5/min cap unchanged', await evaluate('document.querySelector("#pipe-readout").textContent.includes("5 件/分")'));
  await fill('#pipe-b', '15');
  check('Raising bottleneck improves cap and stabilizes queue', await evaluate('document.querySelector("#pipe-readout").textContent.includes("15 件/分") && document.querySelector("#pipe-q").style.width === "0%"'));
  await fill('#pipe-a', '3');
  check('Changing sliders moves bottleneck to A', await evaluate('document.querySelector("#st-a").classList.contains("bottleneck") && document.querySelector("#pipe-q").style.width !== "0%"'));
  await screenshot('lab-pipeline-desktop', true);

  await evaluate('localStorage.removeItem("catchup-practice-v2")');
  await go(base + 'dashboard.html', 'document.querySelectorAll("#radar svg").length === 1');
  check('No records explicitly displays demo mode', await evaluate('!document.querySelector("#demo-notice").hidden'));
  check('Dashboard demo never writes sample records to storage', await evaluate('!localStorage.getItem("catchup-practice-v2")'));
  check('Radar has five labels, four large guide rings', await evaluate('document.querySelectorAll("#radar text").length === 5 && (() => {const p = document.querySelectorAll("#radar polygon")[3].getAttribute("points").split(" ")[0].split(",").map(Number); return Math.abs(p[0]-150)<1 && Math.abs(p[1]-40)<1})()'));
  check('Reading paths match current guide data', await evaluate('document.querySelectorAll("#path .guide").length === window.GUIDES.length && [...document.querySelectorAll("#path .guide")].every(link => window.GUIDES.some(g => link.getAttribute("href") === "index.html#guide/"+encodeURIComponent(g.id)))'));
  check('Achievement badges retained', await evaluate('document.querySelectorAll("#badges .badge").length === 5'));
  check('Dashboard panels use sky tint', await evaluate('getComputedStyle(document.querySelector(".panel")).backgroundColor === "rgb(230, 242, 251)"'));
  await screenshot('dashboard-demo-desktop', true);
  const records = await evaluate('(() => {const first = window.PRACTICE_QUESTIONS[0], second = window.PRACTICE_QUESTIONS[1]; return {[first.id]:{choice:first.answer,correct:false,attempts:1},[second.id]:{choice:(second.answer+1)%second.options.length,correct:true,attempts:1},"removed-question":{choice:0,correct:true},[window.PRACTICE_QUESTIONS[2].id]:{choice:999,correct:true}}})()');
  await evaluate(`localStorage.setItem('catchup-practice-v2', ${JSON.stringify(JSON.stringify(records))})`);
  await go(base + 'dashboard.html', '!!document.querySelector("#radar svg")');
  check('Actual submitted records replace demo', await evaluate('document.querySelector("#demo-notice").hidden && document.querySelector("#k-done").textContent === "2"'));
  check('Dashboard validates choices and recomputes correctness', await evaluate('document.querySelector("#k-correct").textContent === "1" && document.querySelector("#k-acc").textContent === "50%"'));
  check('Dashboard leaves persisted records unmodified', await evaluate(`localStorage.getItem('catchup-practice-v2') === ${JSON.stringify(JSON.stringify(records))}`));
  check('Progress uses current question bank', await evaluate('document.querySelector("#p-all-label").textContent.includes("2 / "+window.PRACTICE_QUESTIONS.length)'));
  await screenshot('dashboard-records-desktop', true);
  await click('#path .guide');
  await waitFor('!!document.querySelector("article")');
  check('Reading path reaches actual guide', await evaluate('location.hash.startsWith("#guide/") && !!document.querySelector("[data-article-practice]")'));

  for (const width of [320,390,768,1024,1440]) {
    await viewport(width, 1000);
    await go(base + 'interact.html', 'document.querySelectorAll("#bs-bar .cell").length === 16');
    check(`Lab initial layout ${width}px`, await evaluate('document.documentElement.scrollWidth <= innerWidth'));
    for (const tab of ['bs','cpu','net','pipe']) {
      await click(`[data-tab="${tab}"]`);
      check(`Lab ${tab} layout ${width}px`, await evaluate('document.documentElement.scrollWidth <= innerWidth'));
      if (width === 390 && tab === 'bs') await screenshot('lab-mobile', true);
    }
    await go(base + 'dashboard.html', '!!document.querySelector("#radar svg")');
    check(`Dashboard layout ${width}px`, await evaluate('document.documentElement.scrollWidth <= innerWidth'));
    if(width === 390) await screenshot('dashboard-mobile', true);
  }
  const fileLab = pathToFileURL(path.join(ROOT,'interact.html')).href;
  await go(fileLab, 'document.querySelectorAll("#bs-bar .cell").length === 16');
  check('Direct-file lab works', await evaluate('!!document.querySelector("#pipe-readout").textContent'));
  const fileDash = pathToFileURL(path.join(ROOT,'dashboard.html')).href;
  await go(fileDash, '!!document.querySelector("#radar svg")');
  check('Direct-file dashboard loads both data sources', await evaluate('window.GUIDES.length === document.querySelectorAll("#path .guide").length && window.PRACTICE_QUESTIONS.length > 0'));
  const injection=await S('Page.addScriptToEvaluateOnNewDocument',{source:"Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Denied','SecurityError')}});"});
  await go(base + 'dashboard.html', '!!document.querySelector("#radar svg")');
  check('Dashboard storage denial safely displays demo', await evaluate('!document.querySelector("#demo-notice").hidden && document.querySelectorAll("#cats .cat").length === 5'));
  await S('Page.removeScriptToEvaluateOnNewDocument',{identifier:injection.identifier});
  if (args.includes('--live')) {
    const live='https://yy6605.github.io/CatchUp-CS101/';
    await viewport(1440,1000);
    await go(live, 'document.querySelectorAll(".guide-card").length > 0');
    check('Existing Pages URL serves all current feature links', await evaluate('["practice.html","interact.html","dashboard.html"].every(href => !!document.querySelector(`a[href="${href}"]`))'));
    await screenshot('live-pages-before-theme');
  }
  check('No uncaught browser exceptions',errors.length===0,errors.join('; '));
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
    fs.writeFileSync(path.join(shots, 'enhanced-check.json'), JSON.stringify(results, null, 2));
  }
}
