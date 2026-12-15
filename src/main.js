import '@fontsource-variable/noto-serif-sc';
import './style.css';
import { STORY, STORY_BY_ID, CHAPTERS } from './story.js';
import {
  BACKGROUNDS,
  BGM,
  SPRITES,
  resolveSprite,
  backgroundUrl,
  backgroundFallback,
  spriteFallback,
} from './assets-manifest.js';
import { AudioEngine } from './audio.js';
import * as storage from './storage.js';

// ─────────────────────────── 常量与 DOM ───────────────────────────

const SPEAKER_NAMES = {
  narrator: '旁白',
  fangjin: '方槿',
  fangyan: '阿砚',
  mom: '妈妈',
  dad: '爸爸',
};

const QUICK_ITEMS = [
  {
    id: 'history',
    label: '历史',
    icon: '<svg viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4.2h4.2"/><path d="M12 8.2V12l2.6 1.6"/></svg>',
  },
  {
    id: 'auto',
    label: '自动',
    toggle: true,
    icon: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.4-5.8"/><path d="M20 4.5v4.7h-4.7"/><path d="M10.2 9l5 3-5 3z"/></svg>',
  },
  {
    id: 'skip',
    label: '快进',
    toggle: true,
    icon: '<svg viewBox="0 0 24 24"><path d="M4.5 6.2l6.2 5.8-6.2 5.8z"/><path d="M12.3 6.2l6.2 5.8-6.2 5.8z"/></svg>',
  },
  {
    id: 'save',
    label: '存档',
    icon: '<svg viewBox="0 0 24 24"><path d="M12 4v10"/><path d="M8.2 10.4L12 14.2l3.8-3.8"/><path d="M5 19h14"/></svg>',
  },
  {
    id: 'load',
    label: '读档',
    icon: '<svg viewBox="0 0 24 24"><path d="M4.5 19V5.5h5l2 2h8V19z"/><path d="M12 16v-6.2"/><path d="M9 12.7l3-3 3 3"/></svg>',
  },
  {
    id: 'settings',
    label: '设置',
    icon: '<svg viewBox="0 0 24 24"><path d="M4 7h8"/><path d="M16 7h4"/><circle cx="14" cy="7" r="2"/><path d="M4 17h3"/><path d="M11 17h9"/><circle cx="9" cy="17" r="2"/></svg>',
  },
];

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const dom = {
  stage: $('#stage'),
  scene: $('#scene'),
  hud: $('#hud'),
  bgLayers: $$('.bg-layer'),
  weather: $('#weather'),
  sprites: $('#sprites'),
  spriteSlots: $$('.sprite-slot'),
  chapterSeal: $('#chapter-seal'),
  chapterIndex: $('#chapter-index'),
  chapterTitle: $('#chapter-title'),
  quickMenu: $('#quick-menu'),
  phoneCard: $('#phone-card'),
  phoneCardMsg: $('#phone-card-msg'),
  choiceLayer: $('#choice-layer'),
  dialogue: $('#dialogue'),
  dialogueBody: $('.dialogue-body'),
  dialogueText: $('#dialogue-text'),
  speaker: $('#speaker'),
  dialogueProgress: $('#dialogue-progress'),
  continueGlyph: $('#continue-glyph'),
  titlePetals: $('.title-petals'),
  finaleCard: $('#finale-card'),
  fadeLayer: $('#fade-layer'),
  flashLayer: $('#flash-layer'),
  modalRoot: $('#modal-root'),
  modalPanel: $('#modal-panel'),
  modalKicker: $('#modal-kicker'),
  modalTitle: $('#modal-title'),
  modalBody: $('#modal-body'),
  toast: $('#toast'),
  rotateHint: $('#rotate-hint'),
  btnStart: $('#btn-start'),
  btnContinue: $('#btn-continue'),
  btnTitleLoad: $('#btn-title-load'),
  btnTitleSettings: $('#btn-title-settings'),
  btnBegin: $('#btn-begin'),
  btnWarningBack: $('#btn-warning-back'),
  btnEndingRestart: $('#btn-ending-restart'),
  btnEndingTitle: $('#btn-ending-title'),
  btnRotateDismiss: $('#btn-rotate-dismiss'),
  endingStats: $('#ending-stats'),
};

const audio = new AudioEngine();

const state = {
  screen: 'title',
  nodeId: null,
  currentNodeId: null,
  node: null,
  history: [],
  choices: {},
  read: storage.loadRead(),
  scene: { bg: null, bgm: null, cast: {}, wind: 0, mode: 'normal' },
  settings: storage.loadSettings(),
  typing: false,
  textComplete: false,
  text: '',
  typedCount: 0,
  auto: false,
  skip: false,
  hidden: false,
  modalOpen: false,
  modalMode: null,
  choiceOpen: false,
  finaleLock: false,
  resetArmed: false,
};

let typeChars = [];
let typeRaf = 0;
let visualBg = null;
let activeBgLayer = 0;
let bgLoadToken = 0;
let modalPrevFocus = null;
let toastTimer = 0;
let resetArmTimer = 0;
let choiceGuardUntil = 0;
let choiceShowToken = 0;
let phoneShowToken = 0;
let modalToken = 0;
let autoDeadline = 0;
let autoRemaining = null;
let fitTimer = 0;
const timers = {
  auto: 0,
  skip: 0,
  finaleReveal: 0,
  phone: 0,
  shake: 0,
  flash: 0,
  jolt: 0,
  bloom: 0,
};

const FINALE_FADE_MS = 1200;
const FINALE_HOLD_MS = 3000;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function deepClone(value) {
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return null;
  }
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function getChapter(chapterId) {
  return CHAPTERS.find((c) => c.id === chapterId) || CHAPTERS[0];
}

function parsePairs(value) {
  const result = {};
  if (!value || typeof value !== 'string') return result;
  for (const part of value.split('|')) {
    const idx = part.indexOf(':');
    if (idx <= 0) continue;
    result[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return result;
}

function splitEffects(value) {
  return String(value || '').split(/\s+/).filter(Boolean);
}

// ─────────────────────────── 提示 ───────────────────────────

function toast(message, duration = 1900) {
  if (!message) return;
  dom.toast.textContent = message;
  dom.toast.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => dom.toast.classList.remove('is-show'), duration);
}

function formatTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}月${d.getDate()}日 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function excerpt(text, max = 44) {
  const flat = String(text || '').replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max)}…` : flat;
}

// ─────────────────────────── 界面装饰 ───────────────────────────

function buildQuickMenu() {
  dom.quickMenu.innerHTML = QUICK_ITEMS.map((item) => `
    <button type="button" class="quick-btn" data-action="quick-${item.id}" aria-label="${item.label}" title="${item.label}"${item.toggle ? ' aria-pressed="false"' : ''}>
      <span class="quick-icon">${item.icon}</span>
      <span class="quick-label">${item.label}</span>
    </button>
  `).join('');
}

function buildTitlePetals() {
  if (!dom.titlePetals) return;
  const lcg = (() => {
    let seed = 20240817;
    return () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  })();
  dom.titlePetals.innerHTML = Array.from({ length: 11 }, (_, i) => `
    <span class="title-petal" style="--x:${Math.round(6 + lcg() * 88)}%;--size:${Math.round(12 + lcg() * 15)}px;--delay:${(-lcg() * 18).toFixed(1)}s;--dur:${(14 + lcg() * 13).toFixed(1)}s;--drift:${Math.round((lcg() - 0.5) * 180)}px;--op:${(0.24 + lcg() * 0.36).toFixed(2)}"></span>
  `).join('');
}

function buildWeather(kind) {
  if (!dom.weather) return;
  const type = kind || 'none';
  dom.weather.dataset.kind = type;
  if (type === 'none') {
    dom.weather.innerHTML = '';
    return;
  }
  const count = type === 'rain' ? 26 : type === 'petals' ? 12 : 14;
  const lcg = (() => {
    let seed = 99173;
    return () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  })();
  dom.weather.innerHTML = Array.from({ length: count }, () => {
    const x = (lcg() * 100).toFixed(2);
    const delay = (-lcg() * (type === 'rain' ? 1.4 : type === 'petals' ? 18 : 14)).toFixed(2);
    const dur = (type === 'rain' ? 0.8 + lcg() * 0.7 : 12 + lcg() * 12).toFixed(2);
    const drift = Math.round((lcg() - 0.5) * (type === 'rain' ? 70 : 210));
    const size = (type === 'rain' ? 0.65 + lcg() * 0.7 : 0.45 + lcg() * 0.65).toFixed(2);
    const op = (type === 'rain' ? 0.24 + lcg() * 0.3 : 0.3 + lcg() * 0.35).toFixed(2);
    return `<span class="weather-particle" style="--x:${x}%;--delay:${delay}s;--dur:${dur}s;--drift:${drift}px;--size:${size};--op:${op}"></span>`;
  }).join('');
}

// ─────────────────────────── 场景控制 ───────────────────────────

function setBackground(id, { force = false } = {}) {
  const key = BACKGROUNDS[id] ? id : 'title';
  if (!force && visualBg === key) return;
  visualBg = key;
  state.scene.bg = key;
  const cfg = BACKGROUNDS[key];
  const active = dom.bgLayers[activeBgLayer];
  const nextIndex = 1 - activeBgLayer;
  const next = dom.bgLayers[nextIndex];
  activeBgLayer = nextIndex;
  const token = ++bgLoadToken;

  // 先铺上本地渐变剪影占位，真实图片加载完成后再无闪烁替换
  next.style.backgroundImage = `url("${backgroundFallback(key)}")`;
  next.style.backgroundColor = cfg.palette[0];
  next.classList.add('is-active');
  active.classList.remove('is-active');
  dom.scene.dataset.grade = cfg.grade;
  dom.scene.dataset.atmosphere = cfg.atmosphere;
  buildWeather(cfg.atmosphere);
  updateModeFromScene();

  if (typeof Image === 'undefined') return;
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    if (token !== bgLoadToken) return;
    next.style.backgroundImage = `url("${backgroundUrl(key)}")`;
  };
  img.onerror = () => {
    if (token !== bgLoadToken) return;
    // 缺图：保持本地渐变 + 剪影 SVG 占位
    next.style.backgroundImage = `url("${backgroundFallback(key)}")`;
  };
  img.src = backgroundUrl(key);
}

function updateModeFromScene() {
  const bg = state.scene.bg || 'title';
  const mode = bg.startsWith('facility_') ? 'institution' : bg.startsWith('rooftop') ? 'rooftop' : 'normal';
  state.scene.mode = mode;
  dom.scene.dataset.mode = mode;
  audio.setAmbienceMode(mode === 'normal' ? 'none' : mode);
  if (mode === 'rooftop') audio.setWind(state.scene.wind || 0);
}

function renderCast() {
  const entries = Object.entries(state.scene.cast);
  dom.sprites.dataset.count = String(entries.length);
  const speaker = state.node?.speaker;
  const activeActor = entries.some(([actor]) => actor === speaker) ? speaker : null;
  const slots = dom.spriteSlots;

  const paint = (slot, entry, index) => {
    const img = $('img', slot);
    if (!entry) {
      slot.classList.remove('has-sprite', 'is-solo', 'is-active', 'is-dim');
      slot.dataset.key = '';
      slot.dataset.actor = '';
      if (img) {
        img.removeAttribute('src');
        // 空槽仍会参与 0.55s 的淡出过渡；清掉 alt，避免去掉 src 后浏览器把
        // 上一个角色的图片替代文字画在舞台顶部（淡出期间出现破图残影）。
        img.alt = '';
      }
      return;
    }
    const [actor, data] = entry;
    const isSolo = entries.length === 1;
    const isActive = activeActor === actor;
    const isDim = Boolean(activeActor && activeActor !== actor);
    slot.classList.add('has-sprite');
    slot.classList.toggle('is-solo', isSolo);
    slot.classList.toggle('is-active', isActive);
    slot.classList.toggle('is-dim', isDim);
    slot.dataset.actor = actor;
    slot.dataset.look = data.look || '';
    slot.dataset.slotName = index === 0 ? 'left' : 'right';
    const res = resolveSprite(actor, data.look, data.expr);
    const key = res ? `${actor}:${data.look}:${res.expression}` : `missing:${actor}:${data.look}`;
    if (slot.dataset.key === key) return;
    slot.dataset.key = key;
    if (!img) return;
    const fallback = spriteFallback(actor);
    if (!res) {
      img.onerror = null;
      img.src = fallback;
      img.alt = `${SPRITES[actor]?.name || actor}（立绘占位）`;
      return;
    }
    img.onerror = () => {
      img.onerror = null;
      img.src = fallback;
      img.alt = `${SPRITES[actor]?.name || actor}（立绘占位）`;
    };
    img.alt = res.label;
    img.src = res.url;
  };

  paint(slots[0], entries[0], 0);
  paint(slots[1], entries[1], 1);
}

function applyCastOverrides(node) {
  if (node.sprite) {
    state.scene.cast = {};
    if (node.sprite !== 'none') {
      for (const [actor, look] of Object.entries(parsePairs(node.sprite))) {
        if (SPRITES[actor]?.looks?.[look]) state.scene.cast[actor] = { look, expr: null };
      }
    }
  }
  if (node.expression) {
    for (const [actor, expr] of Object.entries(parsePairs(node.expression))) {
      const target = state.scene.cast[actor];
      if (!target) continue;
      if (expr === 'default') delete target.expr;
      else target.expr = expr;
    }
  }
}

// ─────────────────────────── 特效 ───────────────────────────

function restartFlash(kind) {
  dom.flashLayer.classList.remove('is-flash', 'is-jolt');
  void dom.flashLayer.offsetWidth;
  dom.flashLayer.classList.add(kind);
}

function triggerSlapVisuals() {
  clearTimeout(timers.shake);
  clearTimeout(timers.flash);
  dom.stage.classList.remove('fx-shake', 'fx-jolt');
  void dom.stage.offsetWidth;
  dom.stage.classList.add('fx-shake');
  restartFlash('is-flash');
  timers.shake = window.setTimeout(() => {
    dom.stage.classList.remove('fx-shake');
    timers.shake = 0;
  }, 680);
  timers.flash = window.setTimeout(() => {
    dom.flashLayer.classList.remove('is-flash');
    timers.flash = 0;
  }, 430);
}

function triggerJolt() {
  clearTimeout(timers.jolt);
  dom.stage.classList.remove('fx-jolt');
  void dom.stage.offsetWidth;
  dom.stage.classList.add('fx-jolt');
  restartFlash('is-jolt');
  timers.jolt = window.setTimeout(() => {
    dom.stage.classList.remove('fx-jolt');
    dom.flashLayer.classList.remove('is-jolt');
    timers.jolt = 0;
  }, 620);
}

function triggerBloom() {
  clearTimeout(timers.bloom);
  dom.stage.classList.remove('fx-bloom');
  void dom.stage.offsetWidth;
  dom.stage.classList.add('fx-bloom');
  timers.bloom = window.setTimeout(() => {
    dom.stage.classList.remove('fx-bloom');
    timers.bloom = 0;
  }, 1800);
}

function showPhoneCard(text) {
  clearTimeout(timers.phone);
  ++phoneShowToken;
  dom.phoneCardMsg.textContent = text;
  dom.phoneCard.hidden = false;
  dom.phoneCard.classList.remove('is-in');
  void dom.phoneCard.offsetWidth;
  dom.phoneCard.classList.add('is-in');
}

function hidePhoneCard() {
  ++phoneShowToken;
  clearTimeout(timers.phone);
  dom.phoneCard.classList.remove('is-in');
  dom.phoneCard.hidden = true;
}

// ─────────────────────────── HUD / 打字机 ───────────────────────────

function updateHud(node) {
  const chapter = getChapter(node.chapter);
  const textLength = Array.from(node.text || '').length;
  dom.chapterSeal.textContent = chapter.seal;
  dom.chapterIndex.textContent = chapter.index;
  dom.chapterTitle.textContent = chapter.title;
  dom.dialogue.dataset.speaker = node.speaker;
  dom.speaker.textContent = SPEAKER_NAMES[node.speaker] || node.speaker;
  dom.dialogueProgress.textContent = `${String(state.history.length).padStart(3, '0')} · ${chapter.index}`;
  dom.dialogue.classList.toggle('is-long', textLength > 68);
  dom.dialogue.classList.toggle('is-xlong', textLength > 110);
  dom.dialogue.classList.remove('is-overflow');
  dom.dialogue.classList.remove('is-complete');
  dom.dialogueText.style.removeProperty('font-size');
  dom.dialogueText.textContent = '';
  dom.dialogueText.setAttribute('aria-busy', 'false');
}

function cancelTyping() {
  if (typeRaf) cancelAnimationFrame(typeRaf);
  typeRaf = 0;
  state.typing = false;
  dom.dialogueText.setAttribute('aria-busy', 'false');
}

/** 对话框高度固定为舞台的约 31%，长句在测量后逐级收小字号；极端超长时才允许框内滚动 */
function fitDialogueText() {
  if (state.screen !== 'game' || !state.node || !state.text) return;
  const textEl = dom.dialogueText;
  const body = dom.dialogueBody;
  if (!textEl || !body) return;
  const full = state.text;
  const prefix = state.typing ? typeChars.slice(0, state.typedCount).join('') : full;
  textEl.style.removeProperty('font-size');
  // 测量期间禁用字号过渡，确保每次读到的 scrollHeight 都对应新的目标字号
  textEl.style.transition = 'none';
  dom.dialogue.classList.remove('is-overflow');
  textEl.textContent = full;
  const available = body.clientHeight - 5;
  const baseSize = parseFloat(window.getComputedStyle(textEl).fontSize) || 17;
  let size = baseSize;
  if (available > 0) {
    const minSize = 11.5;
    let guard = 0;
    while (textEl.scrollHeight > available && size > minSize && guard < 60) {
      size = Math.max(minSize, size - 0.5);
      textEl.style.fontSize = `${size}px`;
      guard += 1;
    }
    if (textEl.scrollHeight > available + 1) dom.dialogue.classList.add('is-overflow');
  }
  if (size === baseSize) textEl.style.removeProperty('font-size');
  textEl.style.removeProperty('transition');
  textEl.textContent = prefix;
}

function scheduleFit() {
  clearTimeout(fitTimer);
  fitTimer = window.setTimeout(() => {
    fitTimer = 0;
    fitDialogueText();
  }, 70);
}

function startTypewriter(text) {
  cancelTyping();
  const value = String(text ?? '');
  typeChars = Array.from(value);
  state.text = value;
  state.typedCount = 0;
  state.textComplete = false;
  state.typing = true;
  dom.dialogue.classList.remove('is-complete');
  dom.dialogueText.textContent = '';
  dom.dialogueText.setAttribute('aria-busy', 'true');
  fitDialogueText();

  // 快进已读：立绘/场景先呈现，文本直接完成，再由 syncPlayback 推进
  if (state.skip && state.node && state.read.has(state.node.id)) {
    finishTypewriter();
    return;
  }

  const startAt = performance.now();
  const step = (now) => {
    if (!state.typing) return;
    const speed = Math.max(8, state.settings.textSpeed || 32);
    const count = Math.min(typeChars.length, Math.floor(((now - startAt) / 1000) * speed) + 1);
    if (count > state.typedCount) {
      state.typedCount = count;
      dom.dialogueText.textContent = typeChars.slice(0, count).join('');
    }
    if (state.typedCount >= typeChars.length) {
      finishTypewriter();
    } else {
      typeRaf = requestAnimationFrame(step);
    }
  };
  typeRaf = requestAnimationFrame(step);
}

function finishTypewriter() {
  if (!state.typing && state.textComplete) return;
  cancelTyping();
  state.textComplete = true;
  state.typedCount = typeChars.length;
  dom.dialogueText.textContent = typeChars.join('');
  dom.dialogueText.setAttribute('aria-busy', 'false');
  dom.dialogue.classList.add('is-complete');

  const node = state.node;
  if (node && state.screen === 'game' && !state.read.has(node.id)) {
    state.read.add(node.id);
    storage.saveRead(state.read);
  }

  if (node?.choice && !state.finaleLock) showChoice(node);
  syncPlayback();
}

function showChoice(node) {
  const choice = node.choice;
  if (!choice) return;
  ++choiceShowToken;
  state.choiceOpen = true;
  const isForced = choice.type === 'forced';
  dom.choiceLayer.dataset.type = choice.type || 'pseudo';
  dom.choiceLayer.innerHTML = `
    <p class="choice-label"><span></span>${esc(choice.label || '选择')}<span></span></p>
    <div class="choice-options">
      ${choice.options.map((opt, index) => `
        <button type="button" class="choice-btn${isForced ? ' is-forced' : ''}" data-choice-index="${index}">
          <span class="choice-flower" aria-hidden="true">${isForced ? '◆' : '槿'}</span>
          <span class="choice-text">${esc(opt.text)}</span>
          <span class="choice-arrow" aria-hidden="true">→</span>
        </button>
      `).join('')}
    </div>
    ${isForced ? '<p class="choice-footnote">有些话，只是说给自己听。</p>' : ''}
  `;
  dom.choiceLayer.hidden = false;
  dom.choiceLayer.classList.remove('is-open');
  void dom.choiceLayer.offsetWidth;
  dom.choiceLayer.classList.add('is-open');
}

function hideChoice() {
  ++choiceShowToken;
  dom.choiceLayer.classList.remove('is-open');
  dom.choiceLayer.hidden = true;
  dom.choiceLayer.innerHTML = '';
  state.choiceOpen = false;
}

function selectChoice(index) {
  if (!state.choiceOpen || state.finaleLock) return;
  const node = state.node;
  const option = node?.choice?.options?.[index];
  if (!option) return;
  state.choices[node.id] = index;
  choiceGuardUntil = performance.now() + 360;
  hideChoice();
  audio.sfx('tap');
  enterNode(option.next);
}

// ─────────────────────────── 自动 / 快进 ───────────────────────────

function clearPlaybackTimers({ pauseAuto = false } = {}) {
  if (pauseAuto && state.auto) {
    if (timers.auto && autoDeadline) {
      autoRemaining = Math.max(0, autoDeadline - performance.now());
    }
  } else if (!pauseAuto) {
    autoRemaining = null;
  }
  clearTimeout(timers.auto);
  clearTimeout(timers.skip);
  timers.auto = 0;
  timers.skip = 0;
  autoDeadline = 0;
}

function updateQuickStates() {
  const autoBtn = $('[data-action="quick-auto"]', dom.quickMenu);
  const skipBtn = $('[data-action="quick-skip"]', dom.quickMenu);
  if (autoBtn) {
    autoBtn.classList.toggle('is-active', state.auto);
    autoBtn.setAttribute('aria-pressed', String(state.auto));
  }
  if (skipBtn) {
    skipBtn.classList.toggle('is-active', state.skip);
    skipBtn.setAttribute('aria-pressed', String(state.skip));
  }
}

function stopSkip(message) {
  if (!state.skip) return;
  state.skip = false;
  clearTimeout(timers.skip);
  timers.skip = 0;
  updateQuickStates();
  if (message) toast(message);
}

function scheduleSkip() {
  if (!state.skip || state.screen !== 'game' || state.modalOpen || state.hidden || state.finaleLock) return;
  const node = state.node;
  if (!node) return;
  if (node.effect && splitEffects(node.effect).includes('rooftop-final')) return;
  if (!state.read.has(node.id)) {
    stopSkip('已到未读内容，快进停止');
    return;
  }
  if (node.choice) {
    stopSkip('前方有抉择，快进停止');
    return;
  }
  if (state.typing) {
    timers.skip = window.setTimeout(() => {
      timers.skip = 0;
      if (!state.skip || state.screen !== 'game' || state.modalOpen || state.hidden || state.finaleLock) return;
      if (state.node?.id === node.id && state.typing) finishTypewriter();
    }, 70);
    return;
  }
  if (!state.textComplete) return;
  timers.skip = window.setTimeout(() => {
    timers.skip = 0;
    if (!state.skip || state.screen !== 'game' || state.modalOpen || state.hidden || state.finaleLock) return;
    const current = state.node;
    if (!current || state.node !== node || state.typing || !state.textComplete) return;
    if (current.choice) {
      stopSkip('前方有抉择，快进停止');
      return;
    }
    if (current.next) enterNode(current.next);
    else finishStory();
  }, 150);
}

function syncPlayback({ resume = false } = {}) {
  if (!resume) autoRemaining = null;
  clearTimeout(timers.auto);
  clearTimeout(timers.skip);
  timers.auto = 0;
  timers.skip = 0;
  autoDeadline = 0;
  if (state.screen !== 'game' || state.modalOpen || state.hidden || state.finaleLock || !state.node) return;
  if (state.skip) {
    scheduleSkip();
    return;
  }
  if (state.auto && state.textComplete && !state.typing && !state.choiceOpen) {
    const node = state.node;
    if (node.choice) return;
    const base = clamp(1700 + Array.from(node.text || '').length * 58, 2200, 6800);
    const delay = resume && autoRemaining != null ? autoRemaining : base;
    autoRemaining = null;
    if (delay <= 0) {
      advanceNode();
      return;
    }
    autoDeadline = performance.now() + delay;
    timers.auto = window.setTimeout(() => {
      timers.auto = 0;
      autoDeadline = 0;
      autoRemaining = null;
      if (
        state.auto && state.screen === 'game' && !state.modalOpen && !state.hidden &&
        !state.finaleLock && state.textComplete && !state.choiceOpen && !state.typing &&
        state.node === node
      ) {
        advanceNode();
      }
    }, delay);
  }
}

function toggleAuto() {
  if (state.screen !== 'game') return;
  state.auto = !state.auto;
  if (state.auto) state.skip = false;
  updateQuickStates();
  audio.sfx('tap');
  toast(state.auto ? '自动播放已开启' : '自动播放已关闭');
  syncPlayback();
}

function toggleSkip() {
  if (state.screen !== 'game') return;
  if (state.skip) {
    stopSkip(null);
    toast('快进已读已关闭');
    return;
  }
  state.skip = true;
  state.auto = false;
  updateQuickStates();
  audio.sfx('tap');
  toast('快进已读已开启');
  syncPlayback();
}

// ─────────────────────────── 剧情推进 ───────────────────────────

function resetNodeRuntime() {
  cancelTyping();
  clearPlaybackTimers();
  clearTimeout(timers.finaleReveal);
  clearTimeout(timers.shake);
  clearTimeout(timers.flash);
  clearTimeout(timers.jolt);
  clearTimeout(timers.bloom);
  timers.finaleReveal = 0;
  timers.shake = 0;
  timers.flash = 0;
  timers.jolt = 0;
  timers.bloom = 0;
  dom.stage.classList.remove('finale-hold', 'finale-mode', 'fx-shake', 'fx-jolt', 'fx-bloom');
  dom.finaleCard.classList.remove('is-visible');
  dom.finaleCard.setAttribute('aria-hidden', 'true');
  dom.fadeLayer.classList.remove('is-on');
  dom.flashLayer.classList.remove('is-flash', 'is-jolt');
  dom.dialogue.classList.remove('is-overflow');
  dom.dialogueText.style.removeProperty('font-size');
  dom.dialogueText.setAttribute('aria-busy', 'false');
  hideChoice();
  hidePhoneCard();
  state.finaleLock = false;
  state.choiceOpen = false;
  state.typing = false;
  state.textComplete = false;
  state.text = '';
  state.typedCount = 0;
  typeChars = [];
}

function normalizeSavedScene(scene) {
  const raw = scene && typeof scene === 'object' ? scene : {};
  const bg = typeof raw.bg === 'string' && BACKGROUNDS[raw.bg] ? raw.bg : 'home_dusk';
  const cast = {};
  if (raw.cast && typeof raw.cast === 'object') {
    for (const [actor, data] of Object.entries(raw.cast)) {
      const lookCfg = SPRITES[actor]?.looks?.[data?.look];
      if (!lookCfg) continue;
      const expr = typeof data.expr === 'string' && (lookCfg.expressions?.[data.expr] || data.expr === 'default')
        ? data.expr
        : null;
      cast[actor] = { look: data.look, expr };
    }
  }
  const bgm = typeof raw.bgm === 'string' && BGM[raw.bgm] ? raw.bgm : null;
  const wind = clamp(Number(raw.wind) || 0, 0, 1);
  return { bg, bgm, cast, wind, mode: 'normal' };
}

function makeSnapshot() {
  return {
    version: 1,
    nodeId: state.currentNodeId,
    scene: deepClone(state.scene),
    history: deepClone(state.history) || [],
    choices: { ...state.choices },
    savedAt: Date.now(),
  };
}

function saveAutoSnapshot() {
  if (state.screen !== 'game' || !state.currentNodeId) return;
  storage.saveAuto(makeSnapshot());
}

function applyNodePresentation(node, { restore = false } = {}) {
  if (node.bg) setBackground(node.bg);

  if (node.bgm !== null && node.bgm !== undefined) {
    const nextBgm = node.bgm === 'silent' ? null : (BGM[node.bgm] ? node.bgm : null);
    state.scene.bgm = nextBgm;
    audio.setBgm(nextBgm, 1500);
  }

  if (node.sprite || node.expression) {
    applyCastOverrides(node);
    renderCast();
  }

  const tokens = splitEffects(node.effect);
  for (const token of tokens) {
    if (token.startsWith('wind:')) {
      const level = clamp(Number(token.slice(5)) || 0, 0, 1);
      state.scene.wind = level;
      if (state.scene.mode === 'rooftop') audio.setWind(level);
    }
  }
  // 读档 / 继续上次只恢复持久场景，不重放耳光、闪白、手机卡片等瞬时演出
  if (restore) return;
  if (node.sfx) audio.sfx(node.sfx);
  if (tokens.includes('phone')) showPhoneCard(node.text);
  if (tokens.includes('jolt')) triggerJolt();
  if (tokens.includes('petals')) triggerBloom();
  if (tokens.includes('slap')) triggerSlapVisuals();
}

function enterNode(id, { restore = false, snapshot = null } = {}) {
  const node = STORY_BY_ID[id];
  if (!node) {
    finishStory();
    return;
  }
  resetNodeRuntime();
  state.node = node;
  state.currentNodeId = id;
  state.textComplete = false;
  state.typing = false;
  dom.stage.dataset.nodeId = id;
  if (state.skip && !restore && !state.read.has(node.id)) {
    stopSkip('已到未读内容，快进停止');
  }

  if (restore && snapshot) {
    state.history = Array.isArray(snapshot.history)
      ? snapshot.history
        .filter((h) => h && typeof h.id === 'string' && typeof h.text === 'string')
        .map((h) => ({ id: h.id, speaker: h.speaker, text: h.text }))
      : [];
    state.choices = snapshot.choices && typeof snapshot.choices === 'object' ? { ...snapshot.choices } : {};
    state.read = storage.loadRead();
    const saved = normalizeSavedScene(snapshot.scene);
    state.scene = saved;
    if (saved.bg) setBackground(saved.bg, { force: true });
    updateModeFromScene();
    audio.setBgm(saved.bgm, 400);
    renderCast();
  } else {
    state.history.push({ id: node.id, speaker: node.speaker, text: node.text });
    if (state.history.length > 400) state.history.splice(0, state.history.length - 400);
  }

  updateHud(node);
  applyNodePresentation(node, { restore });
  renderCast();
  saveAutoSnapshot();

  if (splitEffects(node.effect).includes('rooftop-final')) {
    startFinale(node);
    return;
  }
  startTypewriter(node.text);
}

function advanceNode() {
  if (state.screen !== 'game' || state.modalOpen || state.hidden || state.finaleLock) return;
  const node = state.node;
  if (!node) return;
  if (node.choice) {
    if (!state.choiceOpen) showChoice(node);
    return;
  }
  if (node.next) enterNode(node.next);
  else finishStory();
}

/** 用户点击 / 空格推进：第一次补全当前句，第二次进入下一句 */
function onAdvance() {
  if (state.screen !== 'game' || state.modalOpen || state.hidden || state.finaleLock) return;
  if (performance.now() < choiceGuardUntil) return;
  const node = state.node;
  if (!node) return;
  if (state.typing) {
    finishTypewriter();
    return;
  }
  if (!state.textComplete) return;
  if (node.choice) return;
  if (node.next) enterNode(node.next);
  else finishStory();
}

function startFinale(node) {
  clearPlaybackTimers();
  cancelTyping();
  state.typing = false;
  state.textComplete = false;
  state.text = '';
  state.typedCount = 0;
  typeChars = [];
  state.finaleLock = true;
  dom.dialogue.classList.remove('is-complete', 'is-overflow');
  dom.dialogueText.style.removeProperty('font-size');
  dom.dialogueText.textContent = '';
  dom.dialogueText.setAttribute('aria-busy', 'false');
  hideChoice();
  hidePhoneCard();
  dom.finaleCard.classList.remove('is-visible');
  dom.finaleCard.setAttribute('aria-hidden', 'true');
  dom.stage.classList.remove('finale-mode');
  dom.stage.classList.add('finale-hold');
  dom.fadeLayer.classList.add('is-on');
  audio.setBgm(null, 3200);
  audio.setAmbienceMode('none');

  // 渐黑 1.2s + 黑屏定格 3s 后，显示标题并开始最终独白
  timers.finaleReveal = window.setTimeout(() => {
    timers.finaleReveal = 0;
    if (state.screen !== 'game' || state.node?.id !== node.id) return;
    dom.finaleCard.classList.add('is-visible');
    dom.finaleCard.setAttribute('aria-hidden', 'false');
    dom.stage.classList.remove('finale-hold');
    dom.stage.classList.add('finale-mode');
    state.finaleLock = false;
    startTypewriter(node.text);
  }, FINALE_FADE_MS + FINALE_HOLD_MS);
}

function finishStory() {
  clearPlaybackTimers();
  cancelTyping();
  clearTimeout(timers.finaleReveal);
  timers.finaleReveal = 0;
  state.finaleLock = false;
  state.auto = false;
  state.skip = false;
  state.choiceOpen = false;
  state.textComplete = false;
  state.typing = false;
  state.node = null;
  state.currentNodeId = null;
  delete dom.stage.dataset.nodeId;
  hideChoice();
  hidePhoneCard();
  updateQuickStates();
  storage.clearAuto();
  storage.setCompleted(true);
  dom.stage.classList.remove('finale-hold', 'finale-mode', 'fx-shake', 'fx-jolt', 'fx-bloom');
  dom.finaleCard.classList.remove('is-visible');
  dom.finaleCard.setAttribute('aria-hidden', 'true');
  dom.fadeLayer.classList.remove('is-on');
  dom.flashLayer.classList.remove('is-flash', 'is-jolt');
  audio.setBgm(null, 1600);
  audio.setAmbienceMode('none');
  dom.endingStats.textContent = `已读 ${state.read.size} / ${STORY.length} 节点`;
  setScreen('ending');
  refreshTitleState();
}

// ─────────────────────────── 恢复与标题 ───────────────────────────

function restoreSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== 'object' || !STORY_BY_ID[snapshot.nodeId]) {
    toast('这份存档已失效');
    return false;
  }
  audio.unlock();
  state.auto = false;
  state.skip = false;
  state.modalOpen = false;
  state.hidden = Boolean(document.hidden);
  choiceGuardUntil = 0;
  updateQuickStates();
  setScreen('game');
  enterNode(snapshot.nodeId, { restore: true, snapshot });
  focusStage();
  return true;
}

function refreshTitleState() {
  const snap = storage.loadAuto();
  const valid = Boolean(snap && STORY_BY_ID[snap.nodeId]);
  dom.btnContinue.hidden = !valid;
  if (valid) {
    const chapter = getChapter(STORY_BY_ID[snap.nodeId].chapter);
    dom.btnContinue.textContent = `继续上次 · ${chapter.index}`;
  }
  const completed = storage.getCompleted();
  const small = $('.btn-title-small', dom.btnStart);
  if (small) small.textContent = completed ? '结局已阅 · 重新翻阅' : '翻开旧事';
}

function enterTitle() {
  resetNodeRuntime();
  state.auto = false;
  state.skip = false;
  state.node = null;
  state.currentNodeId = null;
  state.history = [];
  state.choices = {};
  state.scene = { bg: null, bgm: null, cast: {}, wind: 0, mode: 'normal' };
  delete dom.stage.dataset.nodeId;
  dom.dialogueText.textContent = '';
  dom.dialogue.classList.remove('is-complete');
  dom.dialogue.removeAttribute('data-speaker');
  dom.dialogueText.setAttribute('aria-busy', 'false');
  audio.setBgm(null, 700);
  audio.setAmbienceMode('none');
  audio.setWind(0);
  setBackground('title', { force: true });
  renderCast();
  updateQuickStates();
  setScreen('title');
  refreshTitleState();
}

function startNewGame() {
  audio.unlock();
  resetNodeRuntime();
  state.auto = false;
  state.skip = false;
  state.history = [];
  state.choices = {};
  state.node = null;
  state.currentNodeId = null;
  state.scene = { bg: null, bgm: null, cast: {}, wind: 0, mode: 'normal' };
  state.read = storage.loadRead();
  state.hidden = Boolean(document.hidden);
  choiceGuardUntil = 0;
  updateQuickStates();
  setScreen('game');
  enterNode('p_001');
  focusStage();
}

function setScreen(name) {
  state.screen = name;
  dom.stage.dataset.screen = name;
  document.body.dataset.screen = name;
  const hidden = name !== 'game';
  dom.hud.classList.toggle('is-hidden', hidden);
  dom.hud.setAttribute('aria-hidden', String(hidden));
  try {
    dom.stage.focus({ preventScroll: true });
  } catch {
    /* ignore */
  }
}

function focusStage() {
  if (state.screen !== 'game' || state.modalOpen) return;
  try {
    dom.stage.focus({ preventScroll: true });
  } catch {
    /* 某些环境不支持对 main 聚焦；键盘事件仍会落到 body */
  }
}

// ─────────────────────────── 设置与面板 ───────────────────────────

function updateSettingOutputs() {
  for (const output of $$('[data-output]', dom.modalBody)) {
    const key = output.dataset.output;
    if (key === 'textSpeed') output.textContent = `${state.settings.textSpeed} 字/秒`;
    else if (key === 'bgmVolume') output.textContent = `${Math.round(state.settings.bgmVolume * 100)}%`;
    else if (key === 'sfxVolume') output.textContent = `${Math.round(state.settings.sfxVolume * 100)}%`;
  }
}

function applySettings({ persist = true, updateUI = true } = {}) {
  state.settings = storage.sanitizeSettings(state.settings);
  audio.setBgmVolume(state.settings.bgmVolume);
  audio.setSfxVolume(state.settings.sfxVolume);
  audio.setMuted(state.settings.muted);
  if (persist) storage.saveSettings(state.settings);
  if (updateUI) updateSettingOutputs();
}

function renderSlots(mode) {
  const slots = storage.loadSlots();
  return `
    <div class="slot-intro">${mode === 'save'
      ? '选择一格写入当前进度。已有内容会被覆盖。'
      : '选择一格读取。读取后自动存档会同步到该进度。'}</div>
    <div class="slot-list">
      ${slots.map((snap, i) => {
        const node = snap ? STORY_BY_ID[snap.nodeId] : null;
        const valid = Boolean(node);
        const chapter = valid ? getChapter(node.chapter) : null;
        const last = valid && Array.isArray(snap.history) && snap.history.length
          ? snap.history[snap.history.length - 1].text
          : node?.text || '';
        const disabled = mode === 'load' && !valid;
        const slotLabel = valid
          ? `第 ${i + 1} 格，${chapter.index} ${chapter.title}，${mode === 'save' ? '覆盖存档' : '读取存档'}，存档于 ${formatTime(snap.savedAt)}`
          : `第 ${i + 1} 格，空存档位，${mode === 'save' ? '写入存档' : '不可读取'}`;
        return `
          <button type="button" class="slot-card${valid ? ' is-filled' : ' is-empty'}" data-action="${mode === 'save' ? 'save-slot' : 'load-slot'}" data-slot="${i}" aria-label="${esc(slotLabel)}" ${disabled ? 'disabled' : ''}>
            <span class="slot-no">0${i + 1}</span>
            <span class="slot-main">
              <span class="slot-title">${valid ? `${esc(chapter.index)} · ${esc(chapter.title)}` : '尚未落墨'}</span>
              <span class="slot-excerpt">${valid ? esc(excerpt(last, 46)) : (mode === 'save' ? '在此处保存此刻的旧事' : '空存档位')}</span>
              <span class="slot-time">${valid ? `存档于 ${esc(formatTime(snap.savedAt))} · 已读 ${Array.isArray(snap.history) ? snap.history.length : 0} 句` : '—'}</span>
            </span>
            <span class="slot-op">${mode === 'save' ? (valid ? '覆盖' : '写入') : (valid ? '读取' : '空')}</span>
          </button>`;
      }).join('')}
    </div>`;
}

function renderBacklog() {
  if (!state.history.length) {
    return '<div class="empty-state"><span>卷</span><p>故事还没有开始。<br />每一句读过的对白，都会收在这里。</p></div>';
  }
  return `
    <div class="backlog">
      ${state.history.map((entry, i) => `
        <article class="backlog-item" data-speaker="${esc(entry.speaker || 'narrator')}">
          <div class="backlog-meta">
            <span>${esc(SPEAKER_NAMES[entry.speaker] || '旁白')}</span>
            <small>${String(i + 1).padStart(3, '0')}</small>
          </div>
          <p>${esc(entry.text).replace(/\n/g, '<br />')}</p>
        </article>
      `).join('')}
      <div class="backlog-end"><span></span>已至当前页<span></span></div>
    </div>`;
}

function renderSettings() {
  const s = state.settings;
  return `
    <div class="settings-wrap">
      <div class="settings-list">
        <div class="setting-row">
          <label for="set-speed"><strong>文字速度</strong><small>每秒显示的字数</small></label>
          <div class="setting-control">
            <input id="set-speed" type="range" data-setting="textSpeed" min="8" max="100" step="1" value="${s.textSpeed}" />
            <output for="set-speed" data-output="textSpeed">${s.textSpeed} 字/秒</output>
          </div>
        </div>
        <div class="setting-row">
          <label for="set-bgm"><strong>BGM 音量</strong><small>钢琴、弦乐与环境配乐</small></label>
          <div class="setting-control">
            <input id="set-bgm" type="range" data-setting="bgmVolume" min="0" max="100" step="1" value="${Math.round(s.bgmVolume * 100)}" />
            <output for="set-bgm" data-output="bgmVolume">${Math.round(s.bgmVolume * 100)}%</output>
          </div>
        </div>
        <div class="setting-row">
          <label for="set-sfx"><strong>音效音量</strong><small>合成音效、心跳与天台风声</small></label>
          <div class="setting-control">
            <input id="set-sfx" type="range" data-setting="sfxVolume" min="0" max="100" step="1" value="${Math.round(s.sfxVolume * 100)}" />
            <output for="set-sfx" data-output="sfxVolume">${Math.round(s.sfxVolume * 100)}%</output>
          </div>
        </div>
        <label class="setting-row switch-row">
          <span><strong>静音</strong><small>关闭全部 BGM、环境声与音效，不改动各级音量</small></span>
          <input type="checkbox" class="switch-input" role="switch" aria-label="静音" data-setting="muted" ${s.muted ? 'checked' : ''} />
          <span class="switch" aria-hidden="true"></span>
        </label>
      </div>

      <div class="settings-tools">
        <button type="button" class="btn-outline" data-action="reset-settings">恢复默认设置</button>
        ${state.screen === 'game' && state.currentNodeId ? '<button type="button" class="btn-outline" data-action="back-to-title">返回标题（保留进度）</button>' : ''}
      </div>

      <div class="danger-zone">
        <h3>重置阅读进度</h3>
        <p>清除自动存档、4 格手动存档、已读记录与结局标记。音量、文字速度等设置会保留。</p>
        <button type="button" class="btn-danger${state.resetArmed ? ' is-armed' : ''}" data-action="reset-progress">
          ${state.resetArmed ? '再次点击确认重置' : '重置进度'}
        </button>
      </div>
    </div>`;
}

function renderModal(mode) {
  const titles = {
    history: ['卷宗', '历史回放'],
    save: ['ARCHIVE', '存档'],
    load: ['ARCHIVE', '读档'],
    settings: ['PREFERENCES', '设置'],
  };
  const [kicker, title] = titles[mode] || ['', ''];
  dom.modalKicker.textContent = kicker;
  dom.modalTitle.textContent = title;
  dom.modalPanel.dataset.mode = mode;
  if (mode === 'history') dom.modalBody.innerHTML = renderBacklog();
  else if (mode === 'save' || mode === 'load') dom.modalBody.innerHTML = renderSlots(mode);
  else dom.modalBody.innerHTML = renderSettings();
  dom.modalBody.scrollTop = 0;
}

function focusModalControl(selector) {
  const target = selector ? $(selector, dom.modalBody) : null;
  const el = target && !target.disabled ? target : $('.modal-close', dom.modalPanel);
  try {
    el?.focus({ preventScroll: true });
  } catch {
    /* ignore */
  }
}

function openModal(mode) {
  if (mode === 'history' && state.screen !== 'game') {
    toast('历史记录只能在阅读时查看');
    return;
  }
  if (mode === 'save' && (state.screen !== 'game' || !state.currentNodeId)) {
    toast('请先开始阅读');
    return;
  }
  if (state.modalOpen) closeModal({ restoreFocus: false, silent: true });
  state.modalOpen = true;
  state.modalMode = mode;
  state.resetArmed = false;
  modalPrevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  clearPlaybackTimers({ pauseAuto: true });
  renderModal(mode);
  dom.modalRoot.hidden = false;
  if (mode === 'history') dom.modalBody.scrollTop = dom.modalBody.scrollHeight;
  const token = ++modalToken;
  requestAnimationFrame(() => {
    if (token !== modalToken || !state.modalOpen || state.modalMode !== mode) return;
    dom.modalRoot.classList.add('is-open');
    const target = $('button:not([disabled]), input:not([disabled])', dom.modalBody) || $('.modal-close', dom.modalPanel);
    try {
      target?.focus({ preventScroll: true });
    } catch {
      /* ignore */
    }
    if (mode === 'history') dom.modalBody.scrollTop = dom.modalBody.scrollHeight;
  });
  document.body.classList.add('modal-open');
}

function closeModal({ restoreFocus = true, silent = false } = {}) {
  if (!state.modalOpen) return;
  ++modalToken;
  state.modalOpen = false;
  state.modalMode = null;
  state.resetArmed = false;
  clearTimeout(resetArmTimer);
  resetArmTimer = 0;
  dom.modalRoot.classList.remove('is-open');
  dom.modalRoot.hidden = true;
  document.body.classList.remove('modal-open');
  const prev = modalPrevFocus;
  modalPrevFocus = null;
  if (restoreFocus && prev && prev.isConnected) {
    let usable = true;
    try {
      usable = !prev.closest('[hidden]') && prev.getClientRects().length > 0;
    } catch {
      usable = false;
    }
    if (usable) {
      try {
        prev.focus({ preventScroll: true });
      } catch {
        /* ignore */
      }
    } else {
      focusStage();
    }
  }
  if (!silent) syncPlayback({ resume: true });
}

function armOrResetProgress(button) {
  if (!state.resetArmed) {
    state.resetArmed = true;
    if (button) {
      button.classList.add('is-armed');
      button.textContent = '再次点击确认重置';
    }
    clearTimeout(resetArmTimer);
    resetArmTimer = window.setTimeout(() => {
      state.resetArmed = false;
      const el = $('[data-action="reset-progress"]', dom.modalBody);
      if (el) {
        el.classList.remove('is-armed');
        el.textContent = '重置进度';
      }
    }, 5000);
    return;
  }
  clearTimeout(resetArmTimer);
  state.resetArmed = false;
  storage.clearProgress();
  state.read = new Set();
  state.auto = false;
  state.skip = false;
  closeModal({ restoreFocus: false, silent: true });
  enterTitle();
  toast('阅读进度已重置');
}

function saveToSlot(slotIndex) {
  if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex > 3) return;
  if (!state.currentNodeId) {
    toast('当前没有可保存的进度');
    return;
  }
  const ok = storage.saveSlot(slotIndex, makeSnapshot());
  // 无痕模式 / 配额不足时 storage 会回退到内存镜像并返回 false；只要本会话内可读回就照常显示
  const stored = ok || Boolean(storage.loadSlot(slotIndex));
  if (stored) {
    toast(ok ? `已存入第 ${slotIndex + 1} 格` : `本地存储不可用，第 ${slotIndex + 1} 格仅在本次会话有效`);
    renderModal('save');
    dom.modalBody.scrollTop = 0;
    focusModalControl(`[data-action="save-slot"][data-slot="${slotIndex}"]`);
  } else {
    toast('本地存储空间不足，未能写入');
  }
}

function loadFromSlot(slotIndex) {
  if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex > 3) return;
  const snap = storage.loadSlot(slotIndex);
  if (!snap) {
    toast('这一格还是空的');
    return;
  }
  closeModal({ restoreFocus: false, silent: true });
  audio.unlock();
  if (restoreSnapshot(snap)) toast(`已读取第 ${slotIndex + 1} 格`);
}

// ─────────────────────────── 交互分发 ───────────────────────────

function handleAction(action, element, detail = 0) {
  // 鼠标 / 触摸点按轻菜单后把焦点交还舞台，让空格、回车继续用于推进正文；
  // 键盘激活（Enter/Space 触发的 click，detail 为 0）保留焦点。
  if (detail > 0 && action.startsWith('quick-') && element && typeof element.blur === 'function') {
    element.blur();
  }
  switch (action) {
    case 'quick-history':
      openModal('history');
      break;
    case 'quick-auto':
      toggleAuto();
      break;
    case 'quick-skip':
      toggleSkip();
      break;
    case 'quick-save':
      openModal('save');
      break;
    case 'quick-load':
      openModal('load');
      break;
    case 'quick-settings':
      openModal('settings');
      break;
    case 'save-slot':
      saveToSlot(Number(element?.dataset.slot));
      break;
    case 'load-slot':
      loadFromSlot(Number(element?.dataset.slot));
      break;
    case 'reset-settings':
      state.settings = { ...storage.DEFAULT_SETTINGS };
      applySettings();
      renderModal('settings');
      focusModalControl('[data-action="reset-settings"]');
      toast('已恢复默认设置');
      break;
    case 'reset-progress':
      armOrResetProgress(element);
      break;
    case 'back-to-title':
      closeModal({ restoreFocus: false, silent: true });
      enterTitle();
      toast('已返回标题，自动存档已保留');
      break;
    default:
      break;
  }
}

function onStageClick(event) {
  const choiceButton = event.target.closest('[data-choice-index]');
  if (choiceButton) {
    if (performance.now() < choiceGuardUntil) return;
    selectChoice(Number(choiceButton.dataset.choiceIndex));
    return;
  }
  const closeTrigger = event.target.closest('[data-close-modal]');
  if (closeTrigger) {
    closeModal();
    return;
  }
  const actionEl = event.target.closest('[data-action]');
  if (actionEl) {
    handleAction(actionEl.dataset.action, actionEl, event.detail);
    return;
  }
  if (event.target.closest('button, a, input, label, select, textarea, .modal-root, .rotate-hint')) return;
  if (state.screen === 'game') onAdvance();
}

function onModalInput(event) {
  const input = event.target.closest('[data-setting]');
  if (!input || !dom.modalBody.contains(input)) return;
  const key = input.dataset.setting;
  if (key === 'muted') {
    state.settings.muted = Boolean(input.checked);
  } else if (key === 'textSpeed') {
    state.settings.textSpeed = clamp(Number(input.value) || 32, 8, 100);
  } else if (key === 'bgmVolume' || key === 'sfxVolume') {
    state.settings[key] = clamp((Number(input.value) || 0) / 100, 0, 1);
  }
  applySettings();
}

function isRotateHintShowing() {
  if (!dom.rotateHint || dom.rotateHint.classList.contains('is-dismissed')) return false;
  return window.getComputedStyle(dom.rotateHint).display !== 'none';
}

function dismissRotateHint() {
  dom.rotateHint.classList.add('is-dismissed');
  try {
    dom.stage.focus({ preventScroll: true });
  } catch {
    /* ignore */
  }
}

function trapModalFocus(event) {
  const focusables = $$(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    dom.modalPanel,
  ).filter((el) => el.getClientRects().length > 0);
  if (!focusables.length) {
    event.preventDefault();
    return;
  }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement;
  if (event.shiftKey) {
    if (active === first || !dom.modalPanel.contains(active)) {
      event.preventDefault();
      last.focus({ preventScroll: true });
    }
  } else if (active === last || !dom.modalPanel.contains(active)) {
    event.preventDefault();
    first.focus({ preventScroll: true });
  }
}

function onKeyDown(event) {
  if (event.key === 'Escape') {
    if (state.modalOpen) {
      event.preventDefault();
      closeModal();
      return;
    }
    if (isRotateHintShowing()) {
      event.preventDefault();
      dismissRotateHint();
    }
    return;
  }
  if (state.modalOpen) {
    if (event.key === 'Tab') trapModalFocus(event);
    return;
  }
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.target.closest?.('button, a, input, textarea, select, [contenteditable="true"]')) return;
  if (event.key === ' ' || event.key === 'Enter') {
    if (state.screen !== 'game') return;
    event.preventDefault();
    if (event.repeat) return;
    onAdvance();
  }
}

function onVisibilityChange() {
  const visible = !document.hidden;
  state.hidden = !visible;
  try {
    audio.setPageVisible(visible);
  } catch {
    /* 音频不可用时不影响阅读 */
  }
  if (!visible) {
    clearPlaybackTimers({ pauseAuto: true });
  } else {
    scheduleFit();
    syncPlayback({ resume: true });
  }
}

function bindEvents() {
  dom.stage.addEventListener('click', onStageClick);
  dom.modalBody.addEventListener('input', onModalInput);
  window.addEventListener('keydown', onKeyDown);
  document.addEventListener('visibilitychange', onVisibilityChange);

  dom.btnStart.addEventListener('click', () => {
    audio.unlock();
    audio.sfx('tap');
    if (state.screen === 'title') setScreen('warning');
  });
  dom.btnWarningBack.addEventListener('click', () => {
    audio.sfx('tap');
    setScreen('title');
    refreshTitleState();
  });
  dom.btnBegin.addEventListener('click', () => {
    audio.unlock();
    audio.sfx('tap');
    startNewGame();
  });
  dom.btnContinue.addEventListener('click', () => {
    audio.unlock();
    const snap = storage.loadAuto();
    if (!snap || !STORY_BY_ID[snap.nodeId]) {
      toast('暂无可继续的进度');
      refreshTitleState();
      return;
    }
    restoreSnapshot(snap);
  });
  dom.btnTitleLoad.addEventListener('click', () => {
    audio.unlock();
    openModal('load');
  });
  dom.btnTitleSettings.addEventListener('click', () => {
    audio.unlock();
    openModal('settings');
  });
  dom.btnEndingRestart.addEventListener('click', () => {
    audio.unlock();
    audio.sfx('tap');
    enterTitle();
    setScreen('warning');
  });
  dom.btnEndingTitle.addEventListener('click', () => {
    audio.sfx('tap');
    enterTitle();
  });
  dom.btnRotateDismiss.addEventListener('click', dismissRotateHint);

  const onViewportChange = () => {
    scheduleFit();
    if (window.innerHeight > window.innerWidth) dom.rotateHint.classList.remove('is-dismissed');
  };
  window.addEventListener('resize', onViewportChange);
  window.addEventListener('orientationchange', () => {
    onViewportChange();
    window.setTimeout(onViewportChange, 260);
  });
}

// ─────────────────────────── 启动 ───────────────────────────

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* 不支持或被禁用的环境静默忽略；不影响单机阅读 */
    });
  });
}

function init() {
  const coarse = window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window;
  if (coarse) document.documentElement.classList.add('touch-device');
  state.hidden = Boolean(document.hidden);
  buildQuickMenu();
  buildTitlePetals();
  bindEvents();
  applySettings({ persist: true, updateUI: false });
  enterTitle();
  window.addEventListener('pointerdown', () => {
    try {
      audio.unlock();
    } catch {
      /* ignore */
    }
  }, { once: true, passive: true });
  try {
    audio.setPageVisible(!document.hidden);
  } catch {
    /* ignore */
  }
  if (document.fonts?.ready?.then) {
    document.fonts.ready.then(() => scheduleFit()).catch(() => {});
  }
  if (import.meta.env.PROD) registerServiceWorker();
}

init();
