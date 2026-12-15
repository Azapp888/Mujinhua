/**
 * 《木槿与砚》生产构建双端 E2E
 * ------------------------------------------------------------
 * 运行前提：npm run build 已生成 dist/；本脚本自行启动 Vite preview
 * （127.0.0.1:4180，strictPort）并在结束时关闭，不依赖外部服务。
 * 浏览器：本机 Edge（playwright-core，headless）。
 *
 * 覆盖：
 *  1. 手机 390×844（isMobile/hasTouch/DPR2）与桌面 1366×900 核心流程：
 *     标题→预警滚动→打字机（第一次补全/第二次推进）→历史滚动→设置持久化
 *     →槽 1 存读档恢复 scene/cast/history→刷新“继续上次”恢复 progress。
 *  2. 两条完整路线（独立 BrowserContext）：
 *     A 手机：我去吧 / 撑住 / 撑住（111 节点）
 *     B 桌面：让阿砚去→三段愧疚独白→forced 我去吧 / 假装痊愈 / 假装痊愈（114 节点）
 *     两条路线都走完 f_008 渐黑定格、原文终章独白与唯一 BAD ENDING。
 *  3. 360×640、320×568 小屏溢出；844×390 触屏横屏提示与竖回恢复。
 *  4. 生产预览 PWA：manifest 字段/图标加载、serviceWorker.ready、caches 预缓存。
 *
 * 所有 check 都写入 test-results/e2e/report.json；截图在 test-results/e2e/。
 * 不运行 git、不读取 .env、不调用任何外部 API。
 */
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { STORY, STORY_BY_ID } from '../src/story.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'test-results', 'e2e');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const HOST = '127.0.0.1';
const PORT = 4180;
const BASE_URL = `http://${HOST}:${PORT}/`;
const MOBILE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const DESKTOP = { viewport: { width: 1366, height: 900 } };
const QUICK_LABELS = ['历史', '自动', '快进', '存档', '读档', '设置'];

const qa = {
  startedAt: new Date().toISOString(),
  baseURL: BASE_URL,
  browser: 'Microsoft Edge (playwright-core headless)',
  checks: [],
  failures: [],
  consoleErrors: [],
  warnings: [],
  screenshots: [],
  routes: {},
  pwa: null,
  notes: [],
};
let currentSuite = 'general';
let browser = null;
let preview = null;
const startedAt = Date.now();

function section(title) {
  currentSuite = title;
  console.log(`\n===== ${title} =====`);
}

function check(name, condition, detail = '') {
  const passed = Boolean(condition);
  const text = detail === undefined || detail === null ? '' : String(detail);
  qa.checks.push({ suite: currentSuite, name, passed, detail: text });
  if (passed) {
    console.log(`  PASS  ${name}${text ? ` — ${text}` : ''}`);
  } else {
    console.log(`  FAIL  ${name}${text ? ` — ${text}` : ''}`);
    qa.failures.push(`${currentSuite} › ${name}${text ? ` — ${text}` : ''}`);
  }
  return passed;
}

function requireOk(condition, name, detail = '') {
  if (!check(name, condition, detail)) throw new Error(`${name}${detail ? ` — ${detail}` : ''}`);
}

async function runSuite(name, fn) {
  section(name);
  try {
    await fn();
  } catch (error) {
    const message = error?.message || String(error);
    qa.checks.push({ suite: name, name: 'suite completed without abort', passed: false, detail: message });
    qa.failures.push(`${name} › suite aborted — ${message}`);
    console.log(`  FAIL  [suite aborted] ${message}`);
    if (error?.stack) console.log(error.stack.split('\n').slice(0, 6).join('\n'));
  }
}

function attachErrorWatch(page, label) {
  const record = { label, errors: [], warnings: [] };
  page.on('pageerror', (error) => record.errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') record.errors.push(`console.error: ${message.text()}`);
    else if (message.type() === 'warning') record.warnings.push(message.text());
  });
  return record;
}

function recordErrors(record, prefix = '') {
  for (const warning of record.warnings) qa.warnings.push(`${record.label}: ${warning}`);
  for (const error of record.errors) qa.consoleErrors.push(`${record.label}: ${error}`);
  return check(
    `${prefix}${record.label}: 全程无 pageerror / console.error`,
    record.errors.length === 0,
    record.errors.length ? record.errors.join(' | ') : '0 errors',
  );
}

async function shot(page, name) {
  const file = path.join(OUT, name);
  await page.screenshot({ path: file });
  if (!qa.screenshots.includes(name)) qa.screenshots.push(name);
  console.log(`  SHOT  test-results/e2e/${name}`);
}

// ─────────────────────────── 静态预览服务 ───────────────────────────

function startPreview() {
  const viteBin = path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  if (!fs.existsSync(viteBin)) throw new Error(`找不到本地 Vite: ${viteBin}`);
  if (!fs.existsSync(path.join(ROOT, 'dist', 'index.html'))) {
    throw new Error('缺少 dist/index.html，请先执行 npm run build');
  }
  const logs = { stdout: '', stderr: '' };
  // 与 `npx vite preview --host 127.0.0.1 --port 4180 --strictPort` 同一 CLI/入口，直接由 Node 执行以避免 Windows .cmd 外壳。
  const child = spawn(
    process.execPath,
    [viteBin, 'preview', '--host', HOST, '--port', String(PORT), '--strictPort'],
    { cwd: ROOT, env: process.env, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true },
  );
  child.stdout.on('data', (chunk) => { logs.stdout += chunk.toString(); });
  child.stderr.on('data', (chunk) => { logs.stderr += chunk.toString(); });
  return { child, logs };
}

async function waitForPreview(handle, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (handle.child.exitCode !== null) {
      throw new Error(`Vite preview 提前退出 code=${handle.child.exitCode}\n${handle.logs.stderr}\n${handle.logs.stdout}`);
    }
    try {
      const response = await fetch(BASE_URL, { signal: AbortSignal.timeout(1500) });
      if (response.ok) return;
    } catch {
      // 尚未监听，继续轮询。
    }
    await sleep(160);
  }
  throw new Error(`Vite preview 在 ${timeoutMs}ms 内未就绪\n${handle.logs.stderr}\n${handle.logs.stdout}`);
}

async function stopPreview(handle) {
  if (!handle) return;
  const { child } = handle;
  if (child.exitCode === null) {
    child.kill();
    await Promise.race([once(child, 'exit'), sleep(4000)]);
    if (child.exitCode === null) {
      try { child.kill('SIGKILL'); } catch { /* 已退出 */ }
      await sleep(300);
    }
  }
  fs.writeFileSync(
    path.join(OUT, 'preview-4180.log'),
    `exitCode=${child.exitCode}\n--- stdout ---\n${handle.logs.stdout}\n--- stderr ---\n${handle.logs.stderr}`,
    'utf8',
  );
}

// ─────────────────────────── 页面状态与等待 ───────────────────────────

async function openFresh(page) {
  await page.goto(BASE_URL, { waitUntil: 'load', timeout: 20000 });
  await page.waitForSelector('#stage[data-screen="title"]', { timeout: 8000 });
  await page.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; });
  await page.waitForTimeout(220);
}

async function waitScreen(page, screen) {
  await page.waitForFunction((name) => document.querySelector('#stage')?.dataset.screen === name, screen, { timeout: 6000 });
}

async function waitNode(page, id, timeout = 6000) {
  await page.waitForFunction((expected) => {
    const stage = document.querySelector('#stage');
    return stage?.dataset.screen === 'game' && stage.dataset.nodeId === expected;
  }, id, { timeout });
}

async function waitComplete(page, id = null, timeout = 9000) {
  await page.waitForFunction((expected) => {
    const stage = document.querySelector('#stage');
    if (!stage || stage.dataset.screen !== 'game') return false;
    if (expected && stage.dataset.nodeId !== expected) return false;
    const dialogue = document.querySelector('#dialogue');
    const text = document.querySelector('#dialogue-text');
    return dialogue?.classList.contains('is-complete') && text?.getAttribute('aria-busy') === 'false' && text.textContent.length > 0;
  }, id, { timeout });
}

async function getState(page) {
  return page.evaluate(() => {
    const stage = document.querySelector('#stage');
    if (!stage) return null;
    const chooser = document.querySelector('#choice-layer');
    const dialogue = document.querySelector('#dialogue');
    const text = document.querySelector('#dialogue-text');
    const finale = document.querySelector('#finale-card');
    const scene = document.querySelector('#scene');
    const hud = document.querySelector('#hud');
    return {
      screen: stage.dataset.screen,
      node: stage.dataset.nodeId || null,
      sceneMode: scene?.dataset.mode || null,
      grade: scene?.dataset.grade || null,
      atmosphere: scene?.dataset.atmosphere || null,
      speaker: document.querySelector('#speaker')?.textContent || '',
      text: text?.textContent || '',
      busy: text?.getAttribute('aria-busy') || null,
      dialogueComplete: dialogue?.classList.contains('is-complete') || false,
      choiceVisible: chooser ? !chooser.hidden : false,
      choiceOpen: chooser ? !chooser.hidden && chooser.classList.contains('is-open') : false,
      choiceType: chooser?.dataset.type || null,
      choices: chooser ? [...chooser.querySelectorAll('.choice-btn')].map((button) => ({
        text: button.querySelector('.choice-text')?.textContent || '',
        forced: button.classList.contains('is-forced'),
        index: Number(button.dataset.choiceIndex),
      })) : [],
      finaleVisible: finale?.classList.contains('is-visible') || false,
      finaleHold: stage.classList.contains('finale-hold'),
      finaleMode: stage.classList.contains('finale-mode'),
      fadeOn: document.querySelector('#fade-layer')?.classList.contains('is-on') || false,
      hudHidden: hud?.classList.contains('is-hidden') || false,
      hudAria: hud?.getAttribute('aria-hidden') || null,
      phoneHidden: document.querySelector('#phone-card')?.hidden ?? true,
      phoneText: document.querySelector('#phone-card-msg')?.textContent || '',
      phoneIn: document.querySelector('#phone-card')?.classList.contains('is-in') || false,
    };
  });
}

async function overflowInfo(page) {
  return page.evaluate(() => ({
    vw: window.innerWidth,
    vh: window.innerHeight,
    htmlSW: document.documentElement.scrollWidth,
    htmlSH: document.documentElement.scrollHeight,
    bodySW: document.body.scrollWidth,
    bodySH: document.body.scrollHeight,
    scrollX: window.scrollX,
  }));
}

async function snapshotUi(page) {
  return page.evaluate(() => {
    const stage = document.querySelector('#stage');
    const activeBg = [...document.querySelectorAll('.bg-layer')].find((layer) => layer.classList.contains('is-active'));
    const slots = [...document.querySelectorAll('.sprite-slot')].map((slot) => ({
      classes: slot.className,
      actor: slot.dataset.actor || '',
      look: slot.dataset.look || '',
      key: slot.dataset.key || '',
      src: slot.querySelector('img')?.getAttribute('src') || '',
      hasSprite: slot.classList.contains('has-sprite'),
    }));
    return {
      screen: stage.dataset.screen,
      node: stage.dataset.nodeId || null,
      text: document.querySelector('#dialogue-text')?.textContent || '',
      speaker: document.querySelector('#speaker')?.textContent || '',
      progress: document.querySelector('#dialogue-progress')?.textContent || '',
      bgStyle: activeBg?.style.backgroundImage || '',
      grade: document.querySelector('#scene')?.dataset.grade || null,
      atmosphere: document.querySelector('#scene')?.dataset.atmosphere || null,
      mode: document.querySelector('#scene')?.dataset.mode || null,
      cast: slots.filter((slot) => slot.hasSprite).map(({ classes, ...rest }) => rest),
    };
  });
}

async function clickDialogueAndWait(page, previousNode) {
  await page.locator('#dialogue').click();
  await page.waitForFunction((previous) => {
    const stage = document.querySelector('#stage');
    if (!stage) return false;
    if (stage.dataset.screen === 'ending') return true;
    if (stage.dataset.nodeId !== previous) return true;
    const chooser = document.querySelector('#choice-layer');
    if (chooser && !chooser.hidden) return true;
    const dialogue = document.querySelector('#dialogue');
    const text = document.querySelector('#dialogue-text');
    return dialogue?.classList.contains('is-complete') && text?.getAttribute('aria-busy') === 'false';
  }, previousNode, { timeout: 4000 });
}

async function advanceByClicks(page, targetId, maxSteps = 260) {
  for (let step = 0; step < maxSteps; step += 1) {
    const state = await getState(page);
    if (state.screen === 'ending') throw new Error(`推进到 ${targetId} 前意外到达结局`);
    if (state.node === targetId) {
      await waitComplete(page, targetId);
      return;
    }
    if (state.choiceOpen) throw new Error(`推进到 ${targetId} 途中遇到未处理选项 @ ${state.node}`);
    await clickDialogueAndWait(page, state.node);
  }
  throw new Error(`经过 ${maxSteps} 步仍未抵达 ${targetId}`);
}

async function openQuick(page, id, expectedMode) {
  await page.locator(`[data-action="quick-${id}"]`).click();
  await page.waitForFunction((mode) => {
    const root = document.querySelector('#modal-root');
    const panel = document.querySelector('#modal-panel');
    return root && !root.hidden && root.classList.contains('is-open') && panel?.dataset.mode === mode;
  }, expectedMode || id, { timeout: 4000 });
  await page.waitForTimeout(340);
}

async function closeModalByButton(page) {
  await page.locator('.modal-close').click();
  await page.waitForFunction(() => document.querySelector('#modal-root')?.hidden === true, null, { timeout: 3000 });
  await page.waitForTimeout(120);
}

// ─────────────────────────── 几何与滚动 ───────────────────────────

function rectInside(inner, outer, tolerance = 1) {
  return inner.left >= outer.left - tolerance
    && inner.right <= outer.right + tolerance
    && inner.top >= outer.top - tolerance
    && inner.bottom <= outer.bottom + tolerance;
}

function rectsOverlap(a, b, tolerance = 0.5) {
  const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return width > tolerance && height > tolerance;
}

async function collectGeometry(page) {
  return page.evaluate(() => {
    const rect = (element) => {
      if (!element) return null;
      const r = element.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
    };
    const stage = document.querySelector('#stage');
    const dialogue = document.querySelector('#dialogue');
    const buttons = [...document.querySelectorAll('#quick-menu .quick-btn')].map((button) => ({
      action: button.dataset.action,
      label: button.querySelector('.quick-label')?.textContent || button.getAttribute('aria-label') || '',
      rect: rect(button),
      display: getComputedStyle(button).display,
      visibility: getComputedStyle(button).visibility,
    }));
    return {
      vw: window.innerWidth,
      vh: window.innerHeight,
      stage: rect(stage),
      dialogue: rect(dialogue),
      menu: rect(document.querySelector('#quick-menu')),
      buttons,
    };
  });
}

function checkMobileGeometry(prefix, geo, expectWidth = null, expectHeight = null) {
  const viewport = { left: 0, top: 0, right: geo.vw, bottom: geo.vh };
  if (expectWidth && expectHeight) {
    check(`${prefix} 视口尺寸为 ${expectWidth}×${expectHeight}`, geo.vw === expectWidth && geo.vh === expectHeight, `${geo.vw}×${geo.vh}`);
  }
  check(`${prefix} 对话区在视口内且为可见矩形`,
    Boolean(geo.dialogue) && geo.dialogue.width > 0 && geo.dialogue.height > 0 && rectInside(geo.dialogue, viewport, 1),
    geo.dialogue ? `dialogue=[${geo.dialogue.left.toFixed(1)},${geo.dialogue.top.toFixed(1)} → ${geo.dialogue.right.toFixed(1)},${geo.dialogue.bottom.toFixed(1)}]` : 'missing');
  const labels = geo.buttons.map((button) => button.label);
  check(`${prefix} 6 个菜单按钮齐备且可见`, geo.buttons.length === 6 && labels.join(',') === QUICK_LABELS.join(',')
    && geo.buttons.every((button) => button.display !== 'none' && button.visibility === 'visible' && button.rect.width > 0 && button.rect.height > 0),
  `${geo.buttons.length} 个 / ${labels.join(',')}`);
  check(`${prefix} 6 个菜单按钮均在视口与舞台内`,
    geo.buttons.every((button) => button.rect && rectInside(button.rect, viewport, 1) && rectInside(button.rect, geo.stage, 1)),
    geo.buttons.map((button) => `${button.label}:${Math.round(button.rect.left)}..${Math.round(button.rect.right)}`).join(' '));
  let overlap = '';
  let nonOverlap = true;
  for (let i = 0; i < geo.buttons.length; i += 1) {
    for (let j = i + 1; j < geo.buttons.length; j += 1) {
      if (rectsOverlap(geo.buttons[i].rect, geo.buttons[j].rect)) {
        nonOverlap = false;
        overlap += `${geo.buttons[i].label}×${geo.buttons[j].label} `;
      }
    }
  }
  check(`${prefix} 6 个菜单按钮两两不重叠`, geo.buttons.length === 6 && nonOverlap, overlap || '0 overlap');
  const overlapsDialogue = geo.buttons.filter((button) => rectsOverlap(button.rect, geo.dialogue));
  check(`${prefix} 对话区与 6 个菜单按钮不重叠`, Boolean(geo.dialogue) && overlapsDialogue.length === 0,
    overlapsDialogue.length ? overlapsDialogue.map((button) => button.label).join(',') : '0 overlap');
}

async function checkDesktopLayout(page, label) {
  const info = await page.evaluate(() => {
    const stage = document.querySelector('#stage');
    const r = stage.getBoundingClientRect();
    return {
      vw: window.innerWidth,
      vh: window.innerHeight,
      rect: { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height },
      htmlSW: document.documentElement.scrollWidth,
      htmlSH: document.documentElement.scrollHeight,
      bodySW: document.body.scrollWidth,
      bodySH: document.body.scrollHeight,
      stageScrollW: stage.scrollWidth,
      stageScrollH: stage.scrollHeight,
      stageClientW: stage.clientWidth,
      stageClientH: stage.clientHeight,
    };
  });
  const ratio = info.rect.width / info.rect.height;
  const centerX = (info.rect.left + info.rect.right) / 2;
  const centerY = (info.rect.top + info.rect.bottom) / 2;
  check(`${label}: 桌面舞台水平/垂直居中`, Math.abs(centerX - info.vw / 2) <= 1.5 && Math.abs(centerY - info.vh / 2) <= 1.5,
    `center=(${centerX.toFixed(2)},${centerY.toFixed(2)}) viewportCenter=(${info.vw / 2},${info.vh / 2})`);
  check(`${label}: 桌面舞台保持 9:16`, Math.abs(ratio - 9 / 16) < 0.01,
    `ratio=${ratio.toFixed(5)} target=${(9 / 16).toFixed(5)} box=${info.rect.width.toFixed(2)}×${info.rect.height.toFixed(2)}`);
  check(`${label}: 桌面舞台高度受视口约束（≤视口-48px 且 ≤960px）`,
    info.rect.height <= info.vh - 48 + 1 && info.rect.height <= 960 + 1,
    `height=${info.rect.height.toFixed(1)} vh=${info.vh}`);
  const inside = rectInside(info.rect, { left: 0, top: 0, right: info.vw, bottom: info.vh }, 1);
  check(`${label}: 桌面页面/舞台无溢出，舞台完整在视口内`,
    inside && info.htmlSW <= info.vw + 1 && info.bodySW <= info.vw + 1 && info.htmlSH <= info.vh + 1 && info.bodySH <= info.vh + 1,
    `html=${info.htmlSW}×${info.htmlSH} body=${info.bodySW}×${info.bodySH} viewport=${info.vw}×${info.vh}`);
}

async function scrollToBottomAndReach(page, containerSelector, targetSelector) {
  return page.evaluate(({ containerSelector, targetSelector }) => {
    const container = document.querySelector(containerSelector);
    const target = document.querySelector(targetSelector);
    if (!container || !target) return { missing: true };
    const style = getComputedStyle(container);
    const maxScroll = Math.max(0, container.scrollHeight - container.clientHeight);
    container.scrollTop = maxScroll;
    const cr = container.getBoundingClientRect();
    const tr = target.getBoundingClientRect();
    return {
      missing: false,
      overflowY: style.overflowY,
      clientHeight: container.clientHeight,
      scrollHeight: container.scrollHeight,
      maxScroll,
      scrollTop: container.scrollTop,
      buttonReachable: tr.width > 0 && tr.height > 0
        && tr.top >= cr.top - 1.5 && tr.bottom <= cr.bottom + 1.5
        && tr.left >= cr.left - 1.5 && tr.right <= cr.right + 1.5,
      targetRect: { top: tr.top, bottom: tr.bottom, width: tr.width, height: tr.height },
      containerRect: { top: cr.top, bottom: cr.bottom, left: cr.left, right: cr.right },
    };
  }, { containerSelector, targetSelector });
}

async function setRange(page, setting, value) {
  await page.locator(`[data-setting="${setting}"]`).evaluate((input, nextValue) => {
    input.value = String(nextValue);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
  await page.waitForTimeout(70);
}

// ─────────────────────────── 核心流程（双端） ───────────────────────────

async function runCore(label, options, isDesktop) {
  const name = `核心流程 ${label}${isDesktop ? ' 桌面' : ' 手机'}`;
  section(name);
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const watch = attachErrorWatch(page, `core-${label}`);
  try {
    await openFresh(page);
    let state = await getState(page);
    check(`${label}: 初始进入标题页且 HUD 隐藏`, state.screen === 'title' && state.hudHidden && state.hudAria === 'true', `screen=${state.screen}`);
    const continueHidden = await page.locator('#btn-continue').isHidden();
    check(`${label}: 首次进入“继续上次”隐藏`, continueHidden);
    let overflow = await overflowInfo(page);
    check(`${label}: 标题页无横向溢出`, overflow.htmlSW <= overflow.vw + 1 && overflow.bodySW <= overflow.vw + 1 && overflow.scrollX === 0,
      `htmlSW=${overflow.htmlSW} bodySW=${overflow.bodySW} vw=${overflow.vw}`);
    await shot(page, `${label}-title.png`);

    // 为稳定观察“打字机中间态 + 第一次点击补全”，先在标题设置 UI 把速度调到 8 字/秒；
    // 后续设置测试仍会改为 64 并验证持久化，不依赖默认速度下 Playwright 的调度快慢。
    await page.locator('#btn-title-settings').click();
    await page.waitForFunction(() => {
      const root = document.querySelector('#modal-root');
      return root && !root.hidden && root.classList.contains('is-open') && document.querySelector('#modal-panel')?.dataset.mode === 'settings';
    }, null, { timeout: 4000 });
    await page.waitForTimeout(340);
    await setRange(page, 'textSpeed', 8);
    const slowSpeedValue = await page.locator('[data-setting="textSpeed"]').inputValue();
    check(`${label}: 标题设置可将文字速度调为 8 字/秒（用于稳定观察逐字打字）`, slowSpeedValue === '8', `value=${slowSpeedValue}`);
    await closeModalByButton(page);

    await page.locator('#btn-start').click();
    await waitScreen(page, 'warning');
    await page.waitForTimeout(720);
    const warning = await page.evaluate(() => {
      const root = document.querySelector('#warning-screen');
      const inner = document.querySelector('.warning-inner');
      const button = document.querySelector('#btn-begin');
      const cs = getComputedStyle(inner);
      return {
        text: root.textContent.replace(/\s+/g, ' '),
        visibility: getComputedStyle(root).visibility,
        opacity: getComputedStyle(root).opacity,
        overflowY: cs.overflowY,
        clientHeight: inner.clientHeight,
        scrollHeight: inner.scrollHeight,
      };
    });
    check(`${label}: 预警页可见且含关键提示`,
      warning.visibility === 'visible' && ['内容预警', '家庭暴力', '创伤与歧视', '轻生与死亡', '求助', '你不必独自承受'].every((part) => warning.text.includes(part)),
      `${warning.visibility} / ${warning.text.length} chars`);
    check(`${label}: 预警屏为可滚动容器`, warning.overflowY === 'auto', `overflow-y=${warning.overflowY} content=${warning.scrollHeight}/${warning.clientHeight}`);
    await shot(page, `${label}-warning.png`);
    const warningScroll = await scrollToBottomAndReach(page, '.warning-inner', '#btn-begin');
    check(`${label}: 预警可滚动触底且“点击开始”按钮可达`,
      warningScroll.overflowY === 'auto' && warningScroll.buttonReachable
        && (warningScroll.maxScroll <= 1 || (warningScroll.maxScroll > 0 && warningScroll.scrollTop > 0 && warningScroll.scrollTop + warningScroll.clientHeight >= warningScroll.scrollHeight - 1.5)),
      `maxScroll=${warningScroll.maxScroll} scrollTop=${warningScroll.scrollTop} buttonReachable=${warningScroll.buttonReachable}`);

    // 开始前安装观察器：精确记录 p_001 的逐字增长。
    await page.evaluate(() => {
      window.__typeSamples = [];
      const text = document.querySelector('#dialogue-text');
      const observer = new MutationObserver(() => {
        window.__typeSamples.push({
          node: document.querySelector('#stage')?.dataset.nodeId || null,
          len: Array.from(text.textContent).length,
        });
      });
      observer.observe(text, { childList: true, characterData: true, subtree: true });
      window.__typeObserver = observer;
    });

    await page.locator('#btn-begin').click();
    await waitNode(page, 'p_001');
    const fullP001 = STORY_BY_ID.p_001.text;
    const fullP001Length = Array.from(fullP001).length;
    await page.waitForFunction(({ fullLength }) => {
      const stage = document.querySelector('#stage');
      const text = document.querySelector('#dialogue-text');
      const length = Array.from(text.textContent || '').length;
      const samples = (window.__typeSamples || [])
        .filter((sample) => sample.node === 'p_001')
        .map((sample) => sample.len);
      const distinctPartial = new Set(samples.filter((value) => value > 0 && value < fullLength));
      return stage?.dataset.screen === 'game' && stage.dataset.nodeId === 'p_001'
        && length >= 1 && length < fullLength && text.getAttribute('aria-busy') === 'true' && distinctPartial.size >= 2;
    }, { fullLength: fullP001Length }, { timeout: 3000, polling: 25 });
    const hudVisible = await page.locator('#hud').isVisible();
    const partial = await getState(page);
    check(`${label}: 进入 p_001 后 HUD 可见且菜单齐备`,
      hudVisible && !partial.hudHidden && partial.hudAria === 'false' && (await page.locator('#quick-menu .quick-btn').count()) === 6,
      `visible=${hudVisible} aria-hidden=${partial.hudAria}`);
    check(`${label}: 正文逐字出现（打字机中间态，非一次性全文）`,
      partial.busy === 'true' && partial.text.length >= 1 && partial.text.length < fullP001Length && fullP001.startsWith(partial.text) && !partial.dialogueComplete,
      `${Array.from(partial.text).length}/${fullP001Length} chars, busy=${partial.busy}`);

    // 第一次点击：只补全当前句，不推进。
    await page.locator('#dialogue').click();
    await waitComplete(page, 'p_001', 3500);
    const firstClick = await getState(page);
    const samples = await page.evaluate(() => window.__typeSamples.filter((sample) => sample.node === 'p_001').map((sample) => sample.len));
    const distinctPartial = [...new Set(samples.filter((length) => length > 0 && length < fullP001Length))];
    check(`${label}: 第一次点击补全当前句但不推进`,
      firstClick.node === 'p_001' && firstClick.text === fullP001 && firstClick.dialogueComplete && firstClick.busy === 'false',
      `node=${firstClick.node} chars=${Array.from(firstClick.text).length}`);
    check(`${label}: MutationObserver 观察到至少 2 个不同的中间文本长度并最终补全`,
      distinctPartial.length >= 2 && samples.at(-1) === fullP001Length,
      `observed partial lengths=${distinctPartial.slice(0, 10).join(',')} → final=${samples.at(-1)}`);

    // 第二次点击：推进到 p_002。
    await page.locator('#dialogue').click();
    await waitNode(page, 'p_002');
    const secondClick = await getState(page);
    check(`${label}: 第二次点击推进到下一节点 p_002`, secondClick.node === 'p_002' && secondClick.speaker === '旁白', `node=${secondClick.node}`);

    if (isDesktop) {
      await waitComplete(page, 'p_002');
      await page.keyboard.press('Enter');
      await waitNode(page, 'p_003');
      const afterEnter = await getState(page);
      check(`${label}: 桌面键盘 Enter 推进一句（p_002→p_003）`, afterEnter.node === 'p_003', `node=${afterEnter.node}`);
      await waitComplete(page, 'p_003');
      await page.keyboard.press('Space');
      await waitNode(page, 'p_004');
      const afterSpace = await getState(page);
      check(`${label}: 桌面键盘 Space 推进一句（p_003→p_004）`, afterSpace.node === 'p_004', `node=${afterSpace.node}`);
    }

    await advanceByClicks(page, 'c1_005');
    await page.waitForFunction(() => document.querySelector('.bg-layer.is-active')?.style.backgroundImage.includes('bg_home_night.webp'), null, { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(520);
    const c1State = await getState(page);
    check(`${label}: 抵达第一章 c1_005（含正文/立绘/对白完成态）`,
      c1State.node === 'c1_005' && c1State.dialogueComplete && c1State.text === STORY_BY_ID.c1_005.text,
      `node=${c1State.node} chars=${Array.from(c1State.text).length}`);
    const baseline = await snapshotUi(page);
    check(`${label}: c1_005 场景/立绘/历史进度基线正确`,
      baseline.grade === 'dread' && baseline.cast.length === 2
        && baseline.cast.some((cast) => cast.key === 'fangjin:teen:protective')
        && baseline.cast.some((cast) => cast.key === 'fangyan:child:cry')
        && baseline.progress === '015 · 第一章',
      `grade=${baseline.grade} cast=${baseline.cast.map((item) => item.key).join(' | ')} progress=${baseline.progress}`);
    await shot(page, `${label}-game-dialogue.png`);

    if (!isDesktop) {
      overflow = await overflowInfo(page);
      check(`${label}: 游戏页无横向滚动`, overflow.htmlSW <= overflow.vw + 1 && overflow.bodySW <= overflow.vw + 1 && overflow.scrollX === 0,
        `htmlSW=${overflow.htmlSW} bodySW=${overflow.bodySW} vw=${overflow.vw}`);
      const geo = await collectGeometry(page);
      checkMobileGeometry(`${label} 游戏页`, geo, 390, 844);
    } else {
      await checkDesktopLayout(page, label);
    }

    // 历史：15 句、初始在底部、可滚动到顶部，再关闭。
    await openQuick(page, 'history');
    const history = await page.evaluate(() => {
      const root = document.querySelector('#modal-root');
      const body = document.querySelector('#modal-body');
      const items = [...body.querySelectorAll('.backlog-item')];
      return {
        open: !root.hidden && root.classList.contains('is-open'),
        title: document.querySelector('#modal-title').textContent,
        count: items.length,
        first: items[0]?.querySelector('p')?.textContent || '',
        last: items.at(-1)?.querySelector('p')?.textContent || '',
        overflowY: getComputedStyle(body).overflowY,
        scrollTop: body.scrollTop,
        clientHeight: body.clientHeight,
        scrollHeight: body.scrollHeight,
      };
    });
    check(`${label}: 历史面板打开并含 15 句（首句与当前句正确）`,
      history.open && history.title === '历史回放' && history.count === 15 && history.first.startsWith('我叫方槿') && history.last === STORY_BY_ID.c1_005.text,
      `title=${history.title} items=${history.count}`);
    check(`${label}: 历史容器 overflow-y:auto 且打开时滚至底部`,
      history.overflowY === 'auto' && history.scrollTop + history.clientHeight >= history.scrollHeight - 2,
      `scrollTop=${history.scrollTop} client=${history.clientHeight} scroll=${history.scrollHeight}`);
    const historyScrollable = history.scrollHeight > history.clientHeight + 2;
    const historyScroll = await page.evaluate(() => {
      const body = document.querySelector('#modal-body');
      const initial = body.scrollTop;
      body.scrollTop = 0;
      const afterTop = body.scrollTop;
      body.scrollTop = body.scrollHeight;
      return { initial, afterTop, afterBottom: body.scrollTop, max: Math.max(0, body.scrollHeight - body.clientHeight) };
    });
    check(`${label}: 历史内容溢出并可实际往返滚动（顶部↔底部）`,
      historyScrollable && historyScroll.initial > 1 && historyScroll.afterTop === 0
        && Math.abs(historyScroll.afterBottom - historyScroll.max) <= 1,
      `overflow=${history.scrollHeight - history.clientHeight}px initial=${historyScroll.initial} top=${historyScroll.afterTop} bottom=${historyScroll.afterBottom}/${historyScroll.max}`);
    await shot(page, `${label}-history.png`);
    await closeModalByButton(page);
    check(`${label}: 历史关闭按钮生效`, await page.locator('#modal-root').isHidden());

    // 设置：调节文字速度 / BGM / SFX / 静音并断言 localStorage 持久化。
    await openQuick(page, 'settings');
    const settingsInitial = await page.evaluate(() => {
      const body = document.querySelector('#modal-body');
      return {
        title: document.querySelector('#modal-title').textContent,
        controls: document.querySelectorAll('#modal-body [data-setting]').length,
        overflowY: getComputedStyle(body).overflowY,
        clientHeight: body.clientHeight,
        scrollHeight: body.scrollHeight,
      };
    });
    check(`${label}: 设置面板打开（4 个控件、滚动容器）`,
      settingsInitial.title === '设置' && settingsInitial.controls === 4 && settingsInitial.overflowY === 'auto',
      `overflow-y=${settingsInitial.overflowY} content=${settingsInitial.scrollHeight}/${settingsInitial.clientHeight}`);
    await setRange(page, 'textSpeed', 64);
    await setRange(page, 'bgmVolume', 30);
    await setRange(page, 'sfxVolume', 40);
    await page.locator('.switch-row').click();
    await page.waitForTimeout(120);
    const settingsNow = await page.evaluate(() => {
      const storedRaw = localStorage.getItem('mjyy.v1:settings');
      return {
        outputs: Object.fromEntries([...document.querySelectorAll('#modal-body [data-output]')].map((output) => [output.dataset.output, output.textContent])),
        muted: document.querySelector('[data-setting="muted"]').checked,
        storedRaw,
        stored: JSON.parse(storedRaw || 'null'),
      };
    });
    check(`${label}: 设置 UI 输出已更新（64 字/秒、30%、40%、静音）`,
      settingsNow.outputs.textSpeed === '64 字/秒' && settingsNow.outputs.bgmVolume === '30%'
        && settingsNow.outputs.sfxVolume === '40%' && settingsNow.muted === true,
      `${JSON.stringify(settingsNow.outputs)} muted=${settingsNow.muted}`);
    check(`${label}: 设置写入 localStorage['mjyy.v1:settings'] 且值正确`,
      settingsNow.stored?.textSpeed === 64 && Math.abs(settingsNow.stored?.bgmVolume - 0.3) < 1e-6
        && Math.abs(settingsNow.stored?.sfxVolume - 0.4) < 1e-6 && settingsNow.stored?.muted === true,
      settingsNow.storedRaw);
    await shot(page, `${label}-settings.png`);
    await closeModalByButton(page);
    check(`${label}: 设置面板已关闭并返回游戏`, await page.locator('#modal-root').isHidden() && (await getState(page)).screen === 'game');

    // 槽 1 存档 → 继续数节点 → 读档回 c1_005，比较 scene/cast/history。
    const savedBaseline = await snapshotUi(page);
    await openQuick(page, 'save');
    const saveSlots = await page.evaluate(() => ({
      title: document.querySelector('#modal-title').textContent,
      count: document.querySelectorAll('.slot-card').length,
      firstFilled: document.querySelector('[data-action="save-slot"][data-slot="0"]')?.classList.contains('is-filled'),
    }));
    check(`${label}: 存档面板 4 槽，初始槽 1 为空`, saveSlots.title === '存档' && saveSlots.count === 4 && saveSlots.firstFilled === false, JSON.stringify(saveSlots));
    await page.locator('[data-action="save-slot"][data-slot="0"]').click();
    await page.waitForFunction(() => document.querySelector('[data-action="save-slot"][data-slot="0"]')?.classList.contains('is-filled') === true, null, { timeout: 3000 });
    const slotStored = await page.evaluate(() => {
      const slots = JSON.parse(localStorage.getItem('mjyy.v1:slots') || '{}');
      const label = document.querySelector('[data-action="save-slot"][data-slot="0"]')?.getAttribute('aria-label') || '';
      return { snapshot: slots['0']?.snapshot || null, label, auto: JSON.parse(localStorage.getItem('mjyy.v1:autosave') || 'null') };
    });
    check(`${label}: 槽 1 写入 c1_005（scene/cast/history/auto 快照完整）`,
      slotStored.snapshot?.nodeId === 'c1_005' && slotStored.snapshot.history?.length === 15
        && slotStored.snapshot.scene?.bg === 'home_night'
        && slotStored.snapshot.scene?.cast?.fangyan?.expr === 'cry'
        && slotStored.snapshot.scene?.cast?.fangjin?.expr === 'protective'
        && slotStored.label.includes('第 1 格') && slotStored.label.includes('第一章')
        && slotStored.auto?.nodeId === 'c1_005',
      `node=${slotStored.snapshot?.nodeId} history=${slotStored.snapshot?.history?.length} bg=${slotStored.snapshot?.scene?.bg} label=${slotStored.label}`);
    await closeModalByButton(page);

    await advanceByClicks(page, 'c1_008');
    const moved = await getState(page);
    check(`${label}: 存档后继续推进数节点到 c1_008（自动存档随之前进）`, moved.node === 'c1_008', `node=${moved.node}`);

    await openQuick(page, 'load');
    const loadSlotInfo = await page.evaluate(() => [...document.querySelectorAll('.slot-card')].map((card) => ({
      filled: card.classList.contains('is-filled'), disabled: card.disabled,
    })));
    check(`${label}: 读档面板槽 1 可读、其余空槽禁用`,
      loadSlotInfo.length === 4 && loadSlotInfo[0].filled && !loadSlotInfo[0].disabled && loadSlotInfo.slice(1).every((item) => !item.filled && item.disabled),
      JSON.stringify(loadSlotInfo));
    await page.locator('[data-action="load-slot"][data-slot="0"]').click();
    await waitNode(page, 'c1_005');
    await page.waitForFunction(() => document.querySelector('#modal-root')?.hidden === true, null, { timeout: 3000 });
    await waitComplete(page, 'c1_005');
    await page.waitForFunction(() => document.querySelector('.bg-layer.is-active')?.style.backgroundImage.includes('bg_home_night.webp'), null, { timeout: 5000 }).catch(() => {});
    const restored = await snapshotUi(page);
    check(`${label}: 读档回到 c1_005，对白/说话人/进度恢复`,
      restored.node === savedBaseline.node && restored.text === savedBaseline.text
        && restored.speaker === savedBaseline.speaker && restored.progress === savedBaseline.progress,
      `node=${restored.node} speaker=${restored.speaker} progress=${restored.progress} chars=${Array.from(restored.text).length}`);
    check(`${label}: 读档恢复 scene（背景图/grade/atmosphere/mode）`,
      restored.grade === savedBaseline.grade && restored.atmosphere === savedBaseline.atmosphere
        && restored.mode === savedBaseline.mode && restored.bgStyle === savedBaseline.bgStyle
        && restored.bgStyle.includes('bg_home_night.webp'),
      `grade=${restored.grade} atmosphere=${restored.atmosphere} mode=${restored.mode} bg=${restored.bgStyle.includes('bg_home_night.webp') ? 'bg_home_night.webp' : restored.bgStyle.slice(0, 48)}`);
    check(`${label}: 读档恢复 cast（两立绘 key/look/expr/src 完全一致）`,
      JSON.stringify(restored.cast) === JSON.stringify(savedBaseline.cast) && restored.cast.length === 2,
      restored.cast.map((item) => item.key).join(' | '));
    await page.waitForTimeout(200);
    await shot(page, `${label}-load-restored.png`);

    const autoAfterLoad = await page.evaluate(() => JSON.parse(localStorage.getItem('mjyy.v1:autosave') || 'null'));
    check(`${label}: 读档后自动存档同步回 c1_005 的 15 句历史`,
      autoAfterLoad?.nodeId === 'c1_005' && autoAfterLoad.history?.length === 15 && autoAfterLoad.scene?.bg === 'home_night',
      `node=${autoAfterLoad?.nodeId} history=${autoAfterLoad?.history?.length}`);
    await openQuick(page, 'history');
    const restoredHistory = await page.evaluate(() => {
      const items = [...document.querySelectorAll('#modal-body .backlog-item')];
      return { count: items.length, last: items.at(-1)?.querySelector('p')?.textContent || '', first: items[0]?.querySelector('p')?.textContent || '' };
    });
    check(`${label}: 读档后历史恢复到 15 句且首尾不丢`,
      restoredHistory.count === 15 && restoredHistory.last === STORY_BY_ID.c1_005.text && restoredHistory.first.startsWith('我叫方槿'),
      `count=${restoredHistory.count}`);
    await closeModalByButton(page);

    // 刷新：回到标题，“继续上次”可见并恢复 progress/设置。
    await page.reload({ waitUntil: 'load', timeout: 20000 });
    await page.waitForSelector('#stage[data-screen="title"]', { timeout: 8000 });
    await page.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; });
    await page.waitForTimeout(260);
    const afterReload = await getState(page);
    check(`${label}: 刷新后回到标题页`, afterReload.screen === 'title', `screen=${afterReload.screen}`);
    const continueButton = await page.locator('#btn-continue').evaluate((button) => ({
      hidden: button.hidden, text: button.textContent.trim(), visible: Boolean(button.getClientRects().length) && getComputedStyle(button).visibility !== 'hidden',
    }));
    check(`${label}: 刷新后标题“继续上次 · 第一章”可见`, !continueButton.hidden && continueButton.visible && continueButton.text.includes('继续上次') && continueButton.text.includes('第一章'),
      JSON.stringify(continueButton));
    await shot(page, `${label}-title-continue.png`);

    await page.locator('#btn-title-settings').click();
    await page.waitForFunction(() => {
      const root = document.querySelector('#modal-root');
      return root && !root.hidden && root.classList.contains('is-open') && document.querySelector('#modal-panel')?.dataset.mode === 'settings';
    }, null, { timeout: 3000 });
    await page.waitForTimeout(340);
    const persistedSettings = await page.evaluate(() => ({
      speed: document.querySelector('[data-setting="textSpeed"]').value,
      bgm: document.querySelector('[data-setting="bgmVolume"]').value,
      sfx: document.querySelector('[data-setting="sfxVolume"]').value,
      muted: document.querySelector('[data-setting="muted"]').checked,
    }));
    check(`${label}: 刷新后设置从本地存储恢复（64 / 30 / 40 / 静音）`,
      persistedSettings.speed === '64' && persistedSettings.bgm === '30' && persistedSettings.sfx === '40' && persistedSettings.muted === true,
      JSON.stringify(persistedSettings));
    await closeModalByButton(page);

    await page.locator('#btn-continue').click();
    await waitScreen(page, 'game');
    await waitNode(page, 'c1_005');
    await waitComplete(page, 'c1_005');
    const resumed = await snapshotUi(page);
    check(`${label}: “继续上次”恢复 progress 到 c1_005（对白/进度/场景/立绘）`,
      resumed.node === 'c1_005' && resumed.text === savedBaseline.text && resumed.progress === '015 · 第一章'
        && resumed.grade === savedBaseline.grade && resumed.cast.length === 2,
      `node=${resumed.node} progress=${resumed.progress} cast=${resumed.cast.length}`);
    await openQuick(page, 'history');
    const resumedHistory = await page.locator('#modal-body .backlog-item').count();
    check(`${label}: “继续上次”恢复 15 句历史`, resumedHistory === 15, `count=${resumedHistory}`);
    await closeModalByButton(page);

    recordErrors(watch);
  } finally {
    await context.close().catch(() => {});
  }
}

// ─────────────────────────── 两条完整剧情路线 ───────────────────────────

function expectedPath(decisions) {
  const ids = [];
  let node = STORY[0];
  let guard = 0;
  while (node) {
    if (guard++ > 200) throw new Error('expectedPath loop');
    ids.push(node.id);
    let nextId;
    if (node.choice) {
      const choice = node.choice.options.find((option) => option.text === decisions[node.id]);
      if (!choice) throw new Error(`决策表缺少 ${node.id} 的选项（${node.choice.options.map((option) => option.text).join('/')}）`);
      nextId = choice.next;
    } else {
      nextId = node.next;
    }
    node = nextId ? STORY_BY_ID[nextId] : null;
  }
  return ids;
}

async function installRouteObservers(page) {
  await page.evaluate(() => {
    window.__fxEvents = [];
    window.__finale = { enteredAt: null, visibleAt: null };
    const stage = document.querySelector('#stage');
    const flash = document.querySelector('#flash-layer');
    const card = document.querySelector('#finale-card');
    const scanFx = () => {
      const node = stage.dataset.nodeId || null;
      for (const className of stage.classList) {
        if (className.startsWith('fx-')) window.__fxEvents.push({ kind: 'stage', cls: className, node });
      }
      for (const className of flash.classList) {
        if (className === 'is-flash' || className === 'is-jolt') window.__fxEvents.push({ kind: 'flash', cls: className, node });
      }
    };
    const fxObserver = new MutationObserver(scanFx);
    fxObserver.observe(stage, { attributes: true, attributeFilter: ['class', 'data-node-id'], subtree: true });
    window.__fxObserver = fxObserver;
    const finaleObserver = new MutationObserver(() => {
      if (stage.dataset.nodeId === 'f_008' && window.__finale.enteredAt === null) {
        window.__finale.enteredAt = performance.now();
      }
      if (card.classList.contains('is-visible') && window.__finale.visibleAt === null) {
        window.__finale.visibleAt = performance.now();
      }
    });
    finaleObserver.observe(stage, { attributes: true, attributeFilter: ['class', 'data-node-id'], subtree: true });
    window.__finaleObserver = finaleObserver;
  });
}

async function handleChoiceNode(page, state, config, monologues, choicesSeen) {
  const key = config.key;
  const decision = config.decisions[state.node];
  const optionTexts = state.choices.map((choice) => choice.text);
  const expectedTexts = STORY_BY_ID[state.node].choice.options.map((option) => option.text);
  check(`[${key}] ${state.node} 选项层打开且文字/顺序为「${expectedTexts.join(' / ')}」`,
    state.choiceOpen && JSON.stringify(optionTexts) === JSON.stringify(expectedTexts) && state.choiceType === STORY_BY_ID[state.node].choice.type,
    `texts=${optionTexts.join(' / ')} type=${state.choiceType}`);
  if (state.node === 'c4_010') {
    check(`[${key}] 短信选项为「我去吧 / 让阿砚去」`,
      optionTexts.length === 2 && optionTexts[0] === '我去吧' && optionTexts[1] === '让阿砚去' && state.choiceType === 'pseudo',
      optionTexts.join(' / '));
    const phone = await page.evaluate(() => ({
      hidden: document.querySelector('#phone-card').hidden,
      text: document.querySelector('#phone-card-msg').textContent,
      in: document.querySelector('#phone-card').classList.contains('is-in'),
    }));
    check(`[${key}] c4_010 同时展示短信卡片「戒同所你们俩必须去一个」`,
      !phone.hidden && phone.text === '戒同所你们俩必须去一个' && phone.in,
      `hidden=${phone.hidden} text=${phone.text} is-in=${phone.in}`);
    const emptySlotAlts = await page.evaluate(() => [...document.querySelectorAll('.sprite-slot:not(.has-sprite) img')].map((img) => img.getAttribute('alt')));
    check(`[${key}] c4_010 空立绘槽已清空 alt，不在淡出期间显示破图替代文字`,
      emptySlotAlts.length >= 1 && emptySlotAlts.every((alt) => !alt),
      `emptySlots=${emptySlotAlts.length} alts=${JSON.stringify(emptySlotAlts)}`);
  }
  if (state.node === 'c5_006' || state.node === 'c5_012') {
    check(`[${key}] ${state.node} 选项层处于戒同所场景`, state.sceneMode === 'institution', `scene.mode=${state.sceneMode}`);
    check(`[${key}] ${state.node} 选项为「撑住 / 假装痊愈」`,
      optionTexts.length === 2 && optionTexts[0] === '撑住' && optionTexts[1] === '假装痊愈' && state.choiceType === 'pseudo',
      optionTexts.join(' / '));
  }
  if (state.node === 'c4_alt_3') {
    const forcedOnly = state.choices.length === 1 && state.choices[0].text === '我去吧' && state.choices[0].forced && state.choiceType === 'forced';
    const footnote = await page.locator('.choice-footnote').textContent().catch(() => '');
    check(`[${key}] 愧疚独白尽头只出现唯一强制按钮「我去吧」`,
      forcedOnly && footnote.includes('有些话，只是说给自己听'),
      `type=${state.choiceType} buttons=${state.choices.map((choice) => choice.text).join(' / ')} footnote=${footnote}`);
    const alt1 = monologues.get('c4_alt_1') || '';
    const alt2 = monologues.get('c4_alt_2') || '';
    const alt3 = monologues.get('c4_alt_3') || '';
    const joined = `${alt1}\n${alt2}\n${alt3}`;
    check(`[${key}] 选择「让阿砚去」后渲染三段愧疚独白（DOM 完整正文）`,
      [alt1, alt2, alt3].every((text) => text.length > 15)
        && joined.includes('他那么怕痛') && joined.includes('推到阿砚身上') && joined.includes('愧疚得抬不起头'),
      `alt1=${alt1.length} alt2=${alt2.length} alt3=${alt3.length} chars`);
  }
  await page.waitForTimeout(140);
  if (config.choiceShots[state.node]) {
    await shot(page, `${config.shotPrefix}-${config.choiceShots[state.node]}.png`);
  }
  const index = optionTexts.indexOf(decision);
  if (index < 0) throw new Error(`路线 [${key}] 在 ${state.node} 找不到选项「${decision}」`);
  choicesSeen.push({ node: state.node, options: optionTexts, picked: decision, choiceType: state.choiceType });
  await page.locator('.choice-btn').nth(index).click();
  await page.waitForFunction((previous) => document.querySelector('#stage')?.dataset.nodeId !== previous, state.node, { timeout: 5000 });
  // selectChoice 设 360ms 防误触保护；等待保护结束后再恢复点击推进。
  await page.waitForTimeout(430);
}

async function handleFinale(page, config, routeSummary) {
  const key = config.key;
  const prefix = config.shotPrefix;
  const hold = await getState(page);
  check(`[${key}] f_008 切入终局 hold：渐黑层开启、对话/标题卡尚未出现`,
    hold.node === 'f_008' && hold.finaleHold && hold.fadeOn && !hold.finaleVisible && hold.text === '' && !hold.dialogueComplete,
    `node=${hold.node} hold=${hold.finaleHold} fadeOn=${hold.fadeOn} cardVisible=${hold.finaleVisible}`);

  await page.waitForFunction(() => document.querySelector('#finale-card')?.classList.contains('is-visible') === true, null, { timeout: 9000, polling: 50 });
  await page.waitForFunction(() => document.querySelector('#stage')?.classList.contains('finale-mode') === true, null, { timeout: 1500 });
  const revealed = await page.evaluate(() => ({
    ...window.__finale,
    now: performance.now(),
    aria: document.querySelector('#finale-card').getAttribute('aria-hidden'),
    cardText: document.querySelector('#finale-card').textContent.replace(/\s+/g, ' ').trim(),
    stageMode: document.querySelector('#stage').classList.contains('finale-mode'),
    hold: document.querySelector('#stage').classList.contains('finale-hold'),
  }));
  const revealDelay = revealed.visibleAt - revealed.enteredAt;
  check(`[${key}] 终局按约 1.2s 渐黑 + 3s 定格（≈4.2s）后显现标题卡`,
    Number.isFinite(revealDelay) && revealDelay >= 4000 && revealDelay <= 6500,
    `enter→visible=${revealDelay.toFixed(1)}ms (timer nominal 4200ms)`);
  check(`[${key}] 标题卡显现（aria-hidden=false，finale-mode，hold 结束）`,
    revealed.aria === 'false' && revealed.stageMode && !revealed.hold
      && revealed.cardText.includes('木槿与砚') && revealed.cardText.includes('槿花朝开暮落'),
    `aria=${revealed.aria} mode=${revealed.stageMode} hold=${revealed.hold}`);

  await waitComplete(page, 'f_008', 10000);
  const finalState = await getState(page);
  const expectedFinal = STORY_BY_ID.f_008.text;
  const lines = [
    '我走上天台，毫不犹豫的跳了下去。',
    '我死了恐怕也没人为我哭泣吧。',
    '阿砚，对不起，我这也算是爱你一辈子了。',
  ];
  check(`[${key}] 终章最终独白逐字显示原文三行收尾`,
    finalState.node === 'f_008' && finalState.text === expectedFinal && lines.every((line) => finalState.text.includes(line)),
    `chars=${Array.from(finalState.text).length} lines=${finalState.text.split('\n').length}`);
  check(`[${key}] 最终独白期间标题卡保持显示`, finalState.finaleVisible && finalState.finaleMode, `visible=${finalState.finaleVisible}`);
  await shot(page, `${prefix}-finale-monologue.png`);

  await page.locator('#dialogue').click();
  await waitScreen(page, 'ending');
  await page.waitForTimeout(820);
  const ending = await page.evaluate(() => {
    const stage = document.querySelector('#stage');
    const screen = document.querySelector('#ending-screen');
    const cs = getComputedStyle(screen);
    const choices = document.querySelector('#choice-layer');
    return {
      screen: stage.dataset.screen,
      node: stage.dataset.nodeId ?? null,
      visible: cs.visibility === 'visible' && parseFloat(getComputedStyle(screen).opacity) > 0.95,
      endingSections: document.querySelectorAll('.ending-screen, [data-ending]').length,
      kickers: [...document.querySelectorAll('.ending-kicker')].map((el) => el.textContent.trim()),
      endingText: screen.textContent.replace(/\s+/g, ' ').trim(),
      choiceHidden: choices.hidden,
      choiceButtons: document.querySelectorAll('.choice-btn').length,
      auto: localStorage.getItem('mjyy.v1:autosave'),
      completed: localStorage.getItem('mjyy.v1:completed'),
    };
  });
  check(`[${key}] 点击最终独白后进入唯一 BAD ENDING 结局页`,
    ending.screen === 'ending' && ending.visible && ending.endingSections === 1
      && ending.kickers.length === 1 && ending.kickers[0] === 'BAD ENDING'
      && /BAD ENDING|\bBE\b/.test(ending.endingText) && ending.endingText.includes('槿花朝落'),
    `screen=${ending.screen} visible=${ending.visible} kicker=${ending.kickers.join(',')}`);
  check(`[${key}] 终点无其他选项/结局（自动存档已清、complete=true）`,
    ending.choiceHidden && ending.choiceButtons === 0 && ending.node === null
      && ending.endingSections === 1 && ending.kickers.length === 1 && ending.auto === null && ending.completed === 'true',
    `choiceHidden=${ending.choiceHidden} choiceButtons=${ending.choiceButtons} nodeId=${ending.node} auto=${ending.auto} completed=${ending.completed}`);
  await shot(page, `${prefix}-ending.png`);
  routeSummary.finale = {
    enteredAt: revealed.enteredAt,
    visibleAt: revealed.visibleAt,
    revealDelayMs: Number(revealDelay.toFixed(2)),
    finalText: finalState.text,
    ending,
  };
}

async function runRoute(config) {
  const { key, shotPrefix, contextOptions, decisions } = config;
  const suiteName = `完整剧情路线 ${key}`;
  section(suiteName);
  const expected = expectedPath(decisions);
  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();
  const watch = attachErrorWatch(page, `route-${key}`);
  const summary = {
    key, decisions, expectedLength: expected.length, visited: [], choices: [], fx: [],
    institution: null, rooftopNodes: [], rooftopModeConsistent: true, finale: null,
  };
  try {
    await openFresh(page);
    await installRouteObservers(page);
    await page.locator('#btn-start').click();
    await waitScreen(page, 'warning');
    await page.locator('#btn-begin').scrollIntoViewIfNeeded();
    await page.locator('#btn-begin').click();
    await waitNode(page, 'p_001');

    const visited = [];
    const monologues = new Map();
    const captured = new Set();
    let safety = 0;
    while (safety < 800) {
      safety += 1;
      const state = await getState(page);
      if (state.screen === 'ending') break;
      if (state.screen !== 'game') {
        await page.waitForTimeout(40);
        continue;
      }
      if (state.node && visited.at(-1) !== state.node) visited.push(state.node);

      if (state.node?.startsWith('f_')) {
        if (!summary.rooftopNodes.includes(state.node)) summary.rooftopNodes.push(state.node);
        if (state.sceneMode !== 'rooftop') summary.rooftopModeConsistent = false;
      }
      if (state.node === 'c5_001' && state.sceneMode === 'institution') {
        if (!summary.institution) summary.institution = { mode: state.sceneMode, node: state.node, dialogueVisible: false, text: '', speaker: '' };
        if (state.dialogueComplete && state.text.length > 0) {
          summary.institution.dialogueVisible = true;
          summary.institution.text = state.text;
          summary.institution.speaker = state.speaker;
        }
      }
      if (state.dialogueComplete && state.busy === 'false' && state.text.length > 0 && !monologues.has(state.node)) {
        if (state.node?.startsWith('c4_alt_') || state.choiceOpen) monologues.set(state.node, state.text);
      }
      if (state.node === 'f_008') {
        await handleFinale(page, config, summary);
        break;
      }
      if (state.node === 'c4_003' && config.captureSlap && !captured.has('slap')) {
        await shot(page, `${shotPrefix}-slap.png`);
        captured.add('slap');
      }
      if (state.dialogueComplete && state.busy === 'false' && state.node === 'c5_001' && config.captureInstitution && !captured.has('institution')) {
        await page.waitForTimeout(260);
        await shot(page, `${shotPrefix}-institution.png`);
        captured.add('institution');
      }
      if (state.dialogueComplete && state.busy === 'false' && state.node === 'f_001' && config.captureRooftop && !captured.has('rooftop')) {
        await page.waitForTimeout(260);
        await shot(page, `${shotPrefix}-rooftop.png`);
        captured.add('rooftop');
      }
      if (state.node?.startsWith('c4_alt_') && !state.choiceOpen && !(state.dialogueComplete && state.busy === 'false')) {
        // 愧疚独白：先点击补全，下一轮记录完整 DOM 正文；再点击前进（forced 节点补全时直接弹出按钮）。
        await clickDialogueAndWait(page, state.node);
        continue;
      }
      if (state.choiceOpen) {
        await handleChoiceNode(page, state, config, monologues, summary.choices);
        continue;
      }
      if (!state.node) throw new Error(`游戏进行中缺少 stage.dataset.nodeId（screen=${state.screen}）`);
      await clickDialogueAndWait(page, state.node);
    }
    if (safety >= 800) throw new Error('路线推进达到安全上限仍未结束');

    summary.visited = visited;
    const actualChoices = summary.choices.map((choice) => `${choice.node}:${choice.picked}`);
    const expectedChoices = Object.keys(decisions).map((id) => `${id}:${decisions[id]}`);
    check(`[${key}] 路线决策按计划触发（${expectedChoices.join(' → ')}）`,
      JSON.stringify(actualChoices) === JSON.stringify(expectedChoices), actualChoices.join(' → '));
    check(`[${key}] 实际经过节点序列与剧情图预期完全一致（${expected.length} 节点）`,
      JSON.stringify(visited) === JSON.stringify(expected), `visited=${visited.length}/${expected.length} last=${visited.at(-1)}`);
    check(`[${key}] 经过 institution：scene[data-mode=institution] 且有可见对话`,
      summary.institution?.mode === 'institution' && summary.institution?.dialogueVisible && summary.institution?.text.length > 0,
      JSON.stringify(summary.institution));
    check(`[${key}] 经过 rooftop：终章 f_001–f_008 全部为 rooftop 场景模式`,
      summary.rooftopNodes.length === 8 && summary.rooftopNodes[0] === 'f_001' && summary.rooftopNodes.at(-1) === 'f_008' && summary.rooftopModeConsistent,
      `nodes=${summary.rooftopNodes.length} [${summary.rooftopNodes[0]}..${summary.rooftopNodes.at(-1)}] consistent=${summary.rooftopModeConsistent}`);

    const fxEvents = await page.evaluate(() => window.__fxEvents || []);
    const uniqueFx = [...new Map(fxEvents.map((event) => [`${event.kind}:${event.cls}:${event.node}`, event])).values()];
    summary.fx = uniqueFx;
    check(`[${key}] 耳光节点 c4_003 触发震屏 fx-shake 与闪白层 is-flash（MutationObserver 捕获）`,
      uniqueFx.some((event) => event.kind === 'stage' && event.cls === 'fx-shake' && event.node === 'c4_003')
        && uniqueFx.some((event) => event.kind === 'flash' && event.cls === 'is-flash' && event.node === 'c4_003'),
      uniqueFx.map((event) => `${event.kind}.${event.cls}@${event.node}`).join(', '));

    recordErrors(watch);
    qa.routes[key] = summary;
  } finally {
    await context.close().catch(() => {});
  }
}

// ─────────────────────────── 小屏溢出检查 ───────────────────────────

async function runSmallViewport(width, height) {
  const name = `小屏快速溢出检查 ${width}×${height}`;
  const tag = `s${width}`;
  section(name);
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const watch = attachErrorWatch(page, `small-${width}`);
  try {
    await openFresh(page);
    let overflow = await overflowInfo(page);
    check(`[${width}×${height}] 标题页无横向溢出`, overflow.vw === width && overflow.vh === height && overflow.htmlSW <= width + 1 && overflow.bodySW <= width + 1,
      `htmlSW=${overflow.htmlSW} bodySW=${overflow.bodySW} vw=${overflow.vw} vh=${overflow.vh}`);
    const titleButtons = await page.evaluate(() => ['.title-content', '#btn-start', '#btn-title-load', '#btn-title-settings'].map((selector) => {
      const r = document.querySelector(selector).getBoundingClientRect();
      return { selector, left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    }));
    check(`[${width}×${height}] 标题内容与主操作按钮在视口内`,
      titleButtons.every((rect) => rect.right <= width + 1 && rect.left >= -1 && rect.bottom <= height + 1 && rect.top >= -1),
      titleButtons.map((rect) => `${rect.selector}:${Math.round(rect.left)}..${Math.round(rect.right)}/${Math.round(rect.top)}..${Math.round(rect.bottom)}`).join(' '));
    await shot(page, `${tag}-title.png`);

    await page.locator('#btn-start').click();
    await waitScreen(page, 'warning');
    await page.waitForTimeout(720);
    overflow = await overflowInfo(page);
    check(`[${width}×${height}] 预警页无横向溢出`, overflow.htmlSW <= width + 1 && overflow.bodySW <= width + 1, `htmlSW=${overflow.htmlSW} bodySW=${overflow.bodySW}`);
    await shot(page, `${tag}-warning.png`);
    const warningScroll = await scrollToBottomAndReach(page, '.warning-inner', '#btn-begin');
    check(`[${width}×${height}] 预警可滚动至底部并触达“点击开始”`,
      warningScroll.overflowY === 'auto' && warningScroll.buttonReachable && (warningScroll.maxScroll <= 1 || warningScroll.scrollTop > 0),
      `overflow=${warningScroll.maxScroll}px scrollTop=${warningScroll.scrollTop} reachable=${warningScroll.buttonReachable}`);
    await page.locator('#btn-begin').click();
    await waitNode(page, 'p_001');
    await waitComplete(page, 'p_001');
    await page.waitForTimeout(450);
    overflow = await overflowInfo(page);
    check(`[${width}×${height}] 游戏页无横向溢出`, overflow.htmlSW <= width + 1 && overflow.bodySW <= width + 1 && overflow.scrollX === 0,
      `htmlSW=${overflow.htmlSW} bodySW=${overflow.bodySW} scrollX=${overflow.scrollX}`);
    const geo = await collectGeometry(page);
    checkMobileGeometry(`[${width}×${height}] 游戏页`, geo, width, height);
    await shot(page, `${tag}-game.png`);

    await openQuick(page, 'settings');
    const settingTop = await page.evaluate(() => {
      const body = document.querySelector('#modal-body');
      const panel = document.querySelector('#modal-panel').getBoundingClientRect();
      return {
        overflowY: getComputedStyle(body).overflowY,
        clientHeight: body.clientHeight,
        scrollHeight: body.scrollHeight,
        panel: { left: panel.left, right: panel.right, top: panel.top, bottom: panel.bottom },
      };
    });
    check(`[${width}×${height}] 设置弹层在视口内且内容区可滚动`,
      settingTop.overflowY === 'auto' && settingTop.panel.left >= -1 && settingTop.panel.right <= width + 1 && settingTop.panel.top >= -1 && settingTop.panel.bottom <= height + 1
        && settingTop.scrollHeight > settingTop.clientHeight + 1,
      `overflow-y=${settingTop.overflowY} content=${settingTop.scrollHeight}/${settingTop.clientHeight}`);
    const settingsScroll = await scrollToBottomAndReach(page, '#modal-body', '[data-action="reset-progress"]');
    check(`[${width}×${height}] 设置可实际滚动到底部（危险区按钮进入滚动视口）`,
      settingsScroll.overflowY === 'auto' && settingsScroll.maxScroll > 0 && settingsScroll.scrollTop > 0
        && settingsScroll.scrollTop + settingsScroll.clientHeight >= settingsScroll.scrollHeight - 1.5 && settingsScroll.buttonReachable,
      `scrollTop=${settingsScroll.scrollTop}/${settingsScroll.maxScroll} reachable=${settingsScroll.buttonReachable}`);
    await shot(page, `${tag}-settings.png`);
    await closeModalByButton(page);
    recordErrors(watch);
  } finally {
    await context.close().catch(() => {});
  }
}

// ─────────────────────────── 横屏提示 ───────────────────────────

async function runLandscape() {
  section('手机横屏提示 844×390');
  const context = await browser.newContext(MOBILE);
  const page = await context.newPage();
  const watch = attachErrorWatch(page, 'landscape');
  try {
    await openFresh(page);
    await page.locator('#btn-start').click();
    await waitScreen(page, 'warning');
    await page.locator('#btn-begin').click();
    await waitNode(page, 'p_001');
    await waitComplete(page, 'p_001');
    const coarse = await page.evaluate(() => ({
      touchClass: document.documentElement.classList.contains('touch-device'),
      coarse: matchMedia('(pointer: coarse)').matches,
    }));
    check('触屏/粗指针环境已激活（html.touch-device）', coarse.touchClass && coarse.coarse, JSON.stringify(coarse));

    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(450);
    let hint = await page.evaluate(() => {
      const el = document.querySelector('#rotate-hint');
      const button = document.querySelector('#btn-rotate-dismiss');
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return {
        w: window.innerWidth, h: window.innerHeight,
        display: cs.display, visibility: cs.visibility, dismissed: el.classList.contains('is-dismissed'),
        rect: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
        buttonVisible: Boolean(button.getClientRects().length) && getComputedStyle(button).visibility !== 'hidden',
      };
    });
    check('横屏 844×390 时 rotate-hint 可见且含“继续横屏浏览”按钮',
      hint.w === 844 && hint.h === 390 && hint.display === 'flex' && hint.visibility === 'visible' && !hint.dismissed && hint.buttonVisible,
      JSON.stringify(hint));
    await shot(page, 'landscape-rotate-hint.png');
    await page.locator('#btn-rotate-dismiss').click();
    await page.waitForTimeout(200);
    hint = await page.evaluate(() => {
      const el = document.querySelector('#rotate-hint');
      return { display: getComputedStyle(el).display, dismissed: el.classList.contains('is-dismissed') };
    });
    check('点击“继续横屏浏览”后提示隐藏并标记 dismissed', hint.display === 'none' && hint.dismissed === true, JSON.stringify(hint));
    await shot(page, 'landscape-dismissed.png');
    const gameStillThere = await getState(page);
    check('横屏继续浏览后仍停留在游戏节点 p_001', gameStillThere.screen === 'game' && gameStillThere.node === 'p_001' && await page.locator('#dialogue').isVisible(), `screen=${gameStillThere.screen} node=${gameStillThere.node}`);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(450);
    let restored = await page.evaluate(() => {
      const el = document.querySelector('#rotate-hint');
      const stage = document.querySelector('#stage').getBoundingClientRect();
      return {
        vw: innerWidth, vh: innerHeight, display: getComputedStyle(el).display, dismissed: el.classList.contains('is-dismissed'),
        htmlSW: document.documentElement.scrollWidth, bodySW: document.body.scrollWidth,
        stage: { left: stage.left, top: stage.top, right: stage.right, bottom: stage.bottom },
      };
    });
    check('竖回 390×844 后提示不再显示，横屏 dismiss 状态已重置',
      restored.vw === 390 && restored.vh === 844 && restored.display === 'none' && restored.dismissed === false,
      JSON.stringify(restored));
    check('竖回后游戏舞台与正文恢复，无横向溢出',
      restored.stage.left === 0 && restored.stage.top === 0 && Math.abs(restored.stage.right - 390) < 1 && Math.abs(restored.stage.bottom - 844) < 1
        && restored.htmlSW <= 391 && restored.bodySW <= 391 && await page.locator('#dialogue').isVisible(),
      `stage=${JSON.stringify(restored.stage)} htmlSW=${restored.htmlSW}`);
    await shot(page, 'portrait-restored.png');

    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(450);
    const hintAgain = await page.evaluate(() => {
      const el = document.querySelector('#rotate-hint');
      return { display: getComputedStyle(el).display, dismissed: el.classList.contains('is-dismissed') };
    });
    check('再次横屏时提示重新可见（竖回恢复提示状态）', hintAgain.display === 'flex' && hintAgain.dismissed === false, JSON.stringify(hintAgain));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(300);
    recordErrors(watch);
  } finally {
    await context.close().catch(() => {});
  }
}

// ─────────────────────────── PWA 生产预览 ───────────────────────────

async function runPwa() {
  section('PWA 生产预览检查');
  const context = await browser.newContext(MOBILE);
  const page = await context.newPage();
  const watch = attachErrorWatch(page, 'pwa');
  const result = { manifest: null, icons: null, serviceWorker: null, caches: null };
  qa.pwa = result;
  try {
    await openFresh(page);

    const manifestFetch = await page.evaluate(async () => {
      const response = await fetch('./manifest.webmanifest', { cache: 'no-store' });
      const text = await response.text();
      return { status: response.status, ok: response.ok, contentType: response.headers.get('content-type'), text };
    });
    check('fetch manifest.webmanifest 返回 200', manifestFetch.status === 200 && manifestFetch.ok, `status=${manifestFetch.status} type=${manifestFetch.contentType}`);
    let manifest = null;
    try { manifest = JSON.parse(manifestFetch.text); } catch (error) { requireOk(false, 'manifest 内容为合法 JSON', error.message); }
    result.manifest = manifest;
    check('manifest 关键字段有效（名称/语言/standalone/portrait/作用域）',
      manifest?.name === '木槿与砚' && manifest?.short_name === '木槿与砚' && manifest?.lang === 'zh-CN'
        && manifest?.display === 'standalone' && manifest?.orientation === 'portrait-primary'
        && manifest?.start_url === './' && manifest?.scope === './' && manifest?.id === './'
        && manifest?.background_color === '#081013' && manifest?.theme_color === '#111a1c',
      JSON.stringify({ name: manifest?.name, display: manifest?.display, orientation: manifest?.orientation, start_url: manifest?.start_url, scope: manifest?.scope }));
    check('manifest 声明 3 个图标（含 192/512/maskable）',
      Array.isArray(manifest?.icons) && manifest.icons.length === 3
        && manifest.icons.some((icon) => icon.sizes === '192x192' && icon.type === 'image/png' && icon.purpose === 'any')
        && manifest.icons.some((icon) => icon.sizes === '512x512' && icon.type === 'image/png' && icon.purpose === 'any')
        && manifest.icons.some((icon) => icon.sizes === '512x512' && icon.type === 'image/png' && icon.purpose === 'maskable'),
      (manifest?.icons || []).map((icon) => `${icon.src}:${icon.sizes}:${icon.purpose}`).join(' | '));
    const icons = await page.evaluate(async (iconsList) => {
      const results = [];
      for (const icon of iconsList || []) {
        const url = new URL(icon.src, document.baseURI).href;
        try {
          const response = await fetch(url);
          const blob = await response.blob();
          const dimensions = await new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
            image.onerror = () => reject(new Error(`decode failed: ${icon.src}`));
            image.src = url;
          });
          results.push({ src: icon.src, url, status: response.status, ok: response.ok, contentType: response.headers.get('content-type'), bytes: blob.size, ...dimensions, declared: icon.sizes });
        } catch (error) {
          results.push({ src: icon.src, url, error: String(error) });
        }
      }
      return results;
    }, manifest?.icons || []);
    result.icons = icons;
    check('manifest 引用的 3 个图标均可请求、解码且尺寸与声明一致',
      icons.length === 3 && icons.every((icon) => icon.status === 200 && icon.ok && icon.contentType?.startsWith('image/png')
        && icon.bytes > 10000 && `${icon.width}x${icon.height}` === icon.declared),
      icons.map((icon) => icon.error || `${icon.src}:${icon.width}×${icon.height} ${icon.contentType} ${icon.bytes}B`).join(' | '));
    check('manifest 中图标均为本地相对路径', (manifest?.icons || []).every((icon) => icon.src.startsWith('assets/icons/') && !/^https?:/i.test(icon.src)));

    const sw = await page.evaluate(async () => {
      const out = {
        supported: 'serviceWorker' in navigator,
        secureContext: window.isSecureContext,
        controllerAtStart: Boolean(navigator.serviceWorker?.controller),
        timedOut: false,
        error: null,
        activeState: null,
        scope: null,
        scriptURL: null,
        controllerAfterReady: false,
        registration: null,
      };
      if (!out.supported) return out;
      try {
        let timer;
        const timeout = new Promise((_, reject) => {
          timer = setTimeout(() => {
            out.timedOut = true;
            reject(new Error('navigator.serviceWorker.ready 超时（15000ms）'));
          }, 15000);
        });
        const registration = await Promise.race([navigator.serviceWorker.ready, timeout]);
        clearTimeout(timer);
        out.activeState = registration.active?.state || null;
        out.scope = registration.scope || null;
        out.scriptURL = registration.active?.scriptURL || registration.waiting?.scriptURL || registration.installing?.scriptURL || null;
        out.registration = {
          installing: Boolean(registration.installing), waiting: Boolean(registration.waiting), active: Boolean(registration.active),
        };
        await new Promise((resolve) => setTimeout(resolve, 350));
        out.controllerAfterReady = Boolean(navigator.serviceWorker.controller);
      } catch (error) {
        out.error = String(error?.message || error);
      }
      return out;
    });
    result.serviceWorker = sw;
    check('生产预览 Service Worker navigator.serviceWorker.ready 就绪且 activated',
      sw.supported && sw.secureContext && !sw.timedOut && !sw.error && sw.activeState === 'activated'
        && typeof sw.scope === 'string' && sw.scope.startsWith(BASE_URL) && typeof sw.scriptURL === 'string' && sw.scriptURL.endsWith('/sw.js'),
      JSON.stringify(sw));

    let cachesInfo = null;
    if (sw.supported && !sw.timedOut && !sw.error) {
      cachesInfo = await page.evaluate(async () => {
        const names = await caches.keys();
        const detail = {};
        for (const name of names) {
          const cache = await caches.open(name);
          const requests = await cache.keys();
          const entries = [];
          for (const request of requests) {
            const response = await cache.match(request);
            entries.push({ url: request.url, pathname: new URL(request.url).pathname, status: response?.status ?? null, ok: response?.ok ?? false });
          }
          detail[name] = entries;
        }
        return { names, detail };
      });
    }
    result.caches = cachesInfo;
    const expectedCache = 'mujin-yuyan-v1.0.0';
    const expectedPaths = ['/', '/index.html', '/manifest.webmanifest', '/assets/icons/icon-192.png', '/assets/icons/icon-512.png', '/assets/icons/icon-maskable-512.png'];
    const cacheEntries = cachesInfo?.detail?.[expectedCache] || [];
    const cachedPaths = new Set(cacheEntries.map((entry) => entry.pathname));
    check(`caches 存在版本化缓存 ${expectedCache}`, Boolean(cachesInfo?.names?.includes(expectedCache)), (cachesInfo?.names || []).join(', ') || 'no caches');
    check('安装阶段预缓存页面壳、manifest 与 3 个图标（6 项，均 200）',
      expectedPaths.every((pathname) => cachedPaths.has(pathname)) && cacheEntries.every((entry) => entry.ok && entry.status === 200),
      `entries=${cacheEntries.length} paths=${[...cachedPaths].join(', ')}`);
    result.cacheSummary = { expectedCache, expectedPaths, cachedPaths: [...cachedPaths], entryCount: cacheEntries.length };

    recordErrors(watch);
  } finally {
    await context.close().catch(() => {});
  }
}

// ─────────────────────────── 主流程 ───────────────────────────

async function main() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  try {
    requireOk(fs.existsSync(EDGE), '本机 Edge 浏览器存在', EDGE);
    preview = startPreview();
    await waitForPreview(preview);
    qa.notes.push(`Vite preview 已启动: ${BASE_URL} (strictPort)`);
    browser = await chromium.launch({ executablePath: EDGE, headless: true, args: ['--mute-audio'] });
    qa.notes.push(`browser version: ${browser.version()}`);

    await runSuite('核心流程 m390 手机', () => runCore('m390', MOBILE, false));
    await runSuite('核心流程 d1366 桌面', () => runCore('d1366', DESKTOP, true));

    await runSuite('完整剧情路线 A（手机 390×844）', () => runRoute({
      key: 'A',
      shotPrefix: 'm390',
      contextOptions: MOBILE,
      decisions: { c4_010: '我去吧', c5_006: '撑住', c5_012: '撑住' },
      choiceShots: { c4_010: 'choice-phone', c5_006: 'choice-institution-1', c5_012: 'choice-institution-2' },
      captureInstitution: true,
      captureRooftop: true,
      captureSlap: true,
    }));
    await runSuite('完整剧情路线 B（桌面 1366×900）', () => runRoute({
      key: 'B',
      shotPrefix: 'd1366',
      contextOptions: DESKTOP,
      decisions: { c4_010: '让阿砚去', c4_alt_3: '我去吧', c5_006: '假装痊愈', c5_012: '假装痊愈' },
      choiceShots: { c4_010: 'choice-phone', c4_alt_3: 'forced-choice', c5_006: 'choice-institution', c5_012: 'choice-institution-2' },
      captureInstitution: true,
      captureRooftop: false,
      captureSlap: false,
    }));

    await runSuite('小屏 360×640', () => runSmallViewport(360, 640));
    await runSuite('小屏 320×568', () => runSmallViewport(320, 568));
    await runSuite('横屏 844×390 提示与恢复', runLandscape);
    await runSuite('PWA 生产预览', runPwa);
  } catch (error) {
    qa.fatal = String(error?.stack || error);
    check('E2E runner 正常启动并执行', false, error?.message || String(error));
    console.error(error?.stack || error);
  } finally {
    if (browser) await browser.close().catch(() => {});
    await stopPreview(preview).catch((error) => {
      qa.notes.push(`stopPreview error: ${error.message}`);
      console.error(error);
    });
    qa.durationMs = Date.now() - startedAt;
    qa.finishedAt = new Date().toISOString();
    qa.summary = {
      totalChecks: qa.checks.length,
      passed: qa.checks.filter((item) => item.passed).length,
      failed: qa.checks.filter((item) => !item.passed).length,
      failures: qa.failures.length,
      screenshots: qa.screenshots.length,
      consoleErrorCount: qa.consoleErrors.length,
      warningCount: qa.warnings.length,
      durationMs: qa.durationMs,
    };
    fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(qa, null, 2), 'utf8');
    console.log('\n===== E2E SUMMARY =====');
    console.log(JSON.stringify(qa.summary, null, 2));
    if (qa.routes.A) console.log(`Route A: ${qa.routes.A.visited.length} nodes, finale reveal ${qa.routes.A.finale?.revealDelayMs}ms`);
    if (qa.routes.B) console.log(`Route B: ${qa.routes.B.visited.length} nodes, finale reveal ${qa.routes.B.finale?.revealDelayMs}ms`);
    console.log(`Screenshots: ${path.relative(ROOT, OUT)}/ (${qa.screenshots.length})`);
    if (qa.failures.length) {
      console.log('FAILURES:');
      for (const failure of qa.failures) console.log(`  - ${failure}`);
    }
    process.exitCode = qa.summary.failed > 0 || qa.fatal ? 1 : 0;
  }
}

await main();
