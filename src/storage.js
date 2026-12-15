/**
 * localStorage 封装：设置 / 自动存档 / 4 槽手动存档 / 已读标记 / 结局标记
 * 所有读写都有 try-catch；无痕模式或禁写时自动回退到内存，不会阻塞游戏。
 */

const NS = 'mjyy.v1:';
const KEYS = {
  settings: `${NS}settings`,
  autosave: `${NS}autosave`,
  slots: `${NS}slots`,
  read: `${NS}read`,
  completed: `${NS}completed`,
};

export const SLOT_COUNT = 4;

export const DEFAULT_SETTINGS = Object.freeze({
  textSpeed: 32,
  bgmVolume: 0.56,
  sfxVolume: 0.72,
  muted: false,
});

const memory = new Map();
let backendOverride = null;

/** 仅测试使用：注入一个符合 Web Storage 接口的对象；传 null 恢复 */
export function __setStorageBackend(backend) {
  backendOverride = backend;
}

function backend() {
  if (backendOverride) return backendOverride;
  try {
    const ls = globalThis.localStorage;
    if (ls) return ls;
  } catch {
    /* 无痕模式或权限受限 */
  }
  return null;
}

function rawGet(key) {
  const b = backend();
  if (b) {
    try {
      const value = b.getItem(key);
      if (value !== null) return value;
    } catch {
      /* 读写受限时落到内存镜像 */
    }
  }
  return memory.has(key) ? memory.get(key) : null;
}

function rawSet(key, value) {
  memory.set(key, value);
  const b = backend();
  if (!b) return true;
  try {
    b.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function rawRemove(key) {
  memory.delete(key);
  const b = backend();
  if (!b) return;
  try {
    b.removeItem(key);
  } catch {
    /* ignore */
  }
}

function readJson(key, fallback = null) {
  const raw = rawGet(key);
  if (raw == null) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  return rawSet(key, JSON.stringify(value));
}

function clone(value) {
  if (value == null) return value;
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return null;
  }
}

// ─────────────────────────── 设置 ───────────────────────────

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const toNumber = (v, fallback) => (Number.isFinite(Number(v)) ? Number(v) : fallback);

export function sanitizeSettings(value = {}) {
  const src = value && typeof value === 'object' ? value : {};
  return {
    textSpeed: Math.round(clamp(toNumber(src.textSpeed, DEFAULT_SETTINGS.textSpeed), 8, 100)),
    bgmVolume: clamp(toNumber(src.bgmVolume, DEFAULT_SETTINGS.bgmVolume), 0, 1),
    sfxVolume: clamp(toNumber(src.sfxVolume, DEFAULT_SETTINGS.sfxVolume), 0, 1),
    muted: Boolean(src.muted),
  };
}

export function loadSettings() {
  return sanitizeSettings(readJson(KEYS.settings, DEFAULT_SETTINGS));
}

export function saveSettings(settings) {
  return writeJson(KEYS.settings, sanitizeSettings(settings));
}

// ─────────────────────────── 存档 ───────────────────────────

export function loadAuto() {
  return readJson(KEYS.autosave, null);
}

export function saveAuto(snapshot) {
  return writeJson(KEYS.autosave, { ...snapshot, savedAt: snapshot.savedAt ?? Date.now() });
}

export function clearAuto() {
  rawRemove(KEYS.autosave);
}

function readSlotsObject() {
  const obj = readJson(KEYS.slots, {});
  return obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : {};
}

/** 返回长度恒为 4 的数组；空槽为 null */
export function loadSlots() {
  const obj = readSlotsObject();
  return Array.from({ length: SLOT_COUNT }, (_, i) => {
    const entry = obj[String(i)];
    return entry && entry.snapshot && typeof entry.snapshot === 'object'
      ? clone(entry.snapshot)
      : null;
  });
}

/** slot 为 0~3；snapshot 必须包含 nodeId */
export function saveSlot(slot, snapshot) {
  if (!Number.isInteger(slot) || slot < 0 || slot >= SLOT_COUNT) return false;
  if (!snapshot || typeof snapshot.nodeId !== 'string') return false;
  const obj = readSlotsObject();
  obj[String(slot)] = {
    savedAt: Date.now(),
    snapshot: clone({ ...snapshot, savedAt: Date.now() }),
  };
  const ok = writeJson(KEYS.slots, obj);
  return ok;
}

export function loadSlot(slot) {
  if (!Number.isInteger(slot) || slot < 0 || slot >= SLOT_COUNT) return null;
  const entry = readSlotsObject()[String(slot)];
  return entry?.snapshot ? clone(entry.snapshot) : null;
}

// ─────────────────────────── 已读 / 完成 ───────────────────────────

export function loadRead() {
  const arr = readJson(KEYS.read, []);
  return new Set(Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : []);
}

/** 返回更新后的 Set；出错时也不会影响调用方 */
export function addRead(id) {
  const set = loadRead();
  if (set.has(id)) return set;
  set.add(id);
  writeJson(KEYS.read, [...set]);
  return set;
}

export function saveRead(set) {
  return writeJson(KEYS.read, [...set]);
}

export function clearRead() {
  rawRemove(KEYS.read);
}

export function getCompleted() {
  return readJson(KEYS.completed, false) === true;
}

export function setCompleted(value) {
  return writeJson(KEYS.completed, Boolean(value));
}

/** 重置进度：自动存档、4 个手动槽、已读、结局标记；保留偏好设置 */
export function clearProgress() {
  rawRemove(KEYS.autosave);
  rawRemove(KEYS.slots);
  rawRemove(KEYS.read);
  rawRemove(KEYS.completed);
  return true;
}

export { KEYS as STORAGE_KEYS };
