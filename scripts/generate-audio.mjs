#!/usr/bin/env node
/**
 * 《木槿与砚》本地 BGM 合成器 —— 纯 Node 代码，无额外 npm 依赖、不请求任何外部 API
 * ------------------------------------------------------------------------------
 * 六段 24–32 秒的可循环配乐，合成 22050Hz 单声道 Float→16bit WAV，
 * 再调用本机 ffmpeg（libmp3lame）编码为 MP3 到 public/assets/audio/bgm/。
 *
 * 循环无缝的做法：
 *   - 乐音、噪声床全部“环形”写入：越过循环终点的余音/尾音折回开头叠加；
 *   - 持续音（drone / pad / 噪声）使用整数周期频率与环形滤波、环形混响，
 *     使文件首尾在相位与能量上连续，而不是靠淡入淡出制造假循环。
 *
 * ffmpeg 查找顺序：process.env.FFMPEG_PATH → PATH 中的 ffmpeg → C:\venu\ffmpeg.exe
 * 用法：node scripts/generate-audio.mjs [--only=bgm_rooftop,...] [--keep-wav]
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const OUT_DIR = path.join(ROOT, 'public', 'assets', 'audio', 'bgm');
const SR = 22050;
const TAU = Math.PI * 2;
const BITRATE = '128k';
const MAX_TOTAL_BYTES = 8 * 1024 * 1024;
const DURATION_MIN = 24;
const DURATION_MAX = 32;

// ─────────────────────────── 基础工具 ───────────────────────────

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const smooth = (x) => {
  x = clamp(x, 0, 1);
  return x * x * (3 - 2 * x);
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const makeTrack = (seconds) => new Float64Array(Math.round(seconds * SR));
const startIndex = (n, sec) => ((Math.round(sec * SR) % n) + n) % n;

// ─────────────────────────── 乐器（全部环形写入） ───────────────────────────

/** 柔和的毡感钢琴：非谐分音叠加 + 轻微合唱 + 指数衰减 */
const PIANO_PARTIALS = [[1, 1], [2, 0.42], [3, 0.19], [4, 0.09], [5, 0.045], [6, 0.022], [7, 0.012], [8, 0.006]];
function addPiano(buf, startSec, freq, { vel = 1, decay = 2.8, mellow = 0.4, bright = 0.9, chorus = 0.5 } = {}) {
  const n = buf.length;
  const s = startIndex(n, startSec);
  const comps = [];
  const push = (w, amp, d) => {
    if (amp > 1e-4 && w < TAU * SR * 0.42) comps.push({ w: w % TAU, amp, dec: Math.exp(-1 / (SR * d)) });
  };
  for (const [k, a] of PIANO_PARTIALS) {
    const amp = a * bright * Math.pow(k, -mellow) * vel;
    if (amp < 1e-4) continue;
    const fk = freq * k * Math.sqrt(1 + 0.0004 * k * k);
    const d = decay / (1 + 0.55 * (k - 1));
    push(TAU * fk, amp, d);
    if (chorus && k <= 2) push(TAU * fk * (1 + 0.0007 * chorus), amp * 0.42, d);
  }
  const len = Math.min(n, Math.round((decay * 5.5 + 0.2) * SR));
  const atkDec = Math.exp(-1 / (SR * 0.005));
  let e = 1;
  for (let i = 0; i < len; i++) {
    e *= atkDec;
    let v = 0;
    for (let j = 0; j < comps.length; j++) {
      const c = comps[j];
      v += c.amp * Math.sin(c.w * i);
      c.amp *= c.dec;
    }
    buf[(s + i) % n] += v * (1 - e);
  }
}

/** 八音盒：明亮的基频 + 非谐泛音 + 第二根微失谐琴齿的拍频 */
const MB_PARTIALS = [[1, 1, 0.85], [2.005, 0.3, 0.5], [3.01, 0.13, 0.32], [4.16, 0.08, 0.22], [5.43, 0.045, 0.15], [6.79, 0.025, 0.1]];
function addMusicBox(buf, startSec, freq, { vel = 1 } = {}) {
  const n = buf.length;
  const s = startIndex(n, startSec);
  const comps = [];
  for (const [r, a, d] of MB_PARTIALS) {
    const w = TAU * freq * r;
    if (w < TAU * SR * 0.45) comps.push({ w: w % TAU, amp: a * vel, dec: Math.exp(-1 / (SR * d)) });
  }
  comps.push({ w: (TAU * freq * 2.004) % TAU, amp: 0.22 * vel, dec: Math.exp(-1 / (SR * 0.42)) });
  const len = Math.min(n, Math.round(3.0 * SR));
  const atkDec = Math.exp(-1 / (SR * 0.0018));
  let e = 1;
  for (let i = 0; i < len; i++) {
    e *= atkDec;
    let v = 0;
    for (const c of comps) {
      v += c.amp * Math.sin(c.w * i);
      c.amp *= c.dec;
    }
    buf[(s + i) % n] += v * (1 - e);
  }
}

/** 朦胧的玻璃钟音（用于浪漫段落的旋律与回声） */
function addBell(buf, startSec, freq, { vel = 1, decay = 2.2, chorus = 0.35 } = {}) {
  const n = buf.length;
  const s = startIndex(n, startSec);
  const parts = [[1, 1, 1], [2.0, 0.16, 0.6], [3.0, 0.055, 0.4], [4.03, 0.022, 0.25]];
  const comps = [];
  for (const [r, a, dm] of parts) {
    const w = TAU * freq * r;
    if (w < TAU * SR * 0.44) comps.push({ w: w % TAU, amp: a * vel, dec: Math.exp(-1 / (SR * decay * dm)) });
  }
  comps.push({ w: (TAU * freq * 1.003) % TAU, amp: chorus * vel, dec: Math.exp(-1 / (SR * decay * 1.1)) });
  const len = Math.min(n, Math.round((decay * 4.2 + 0.2) * SR));
  const atkDec = Math.exp(-1 / (SR * 0.018));
  let e = 1;
  for (let i = 0; i < len; i++) {
    e *= atkDec;
    let v = 0;
    for (const c of comps) {
      v += c.amp * Math.sin(c.w * i);
      c.amp *= c.dec;
    }
    buf[(s + i) % n] += v * (1 - e);
  }
}

/** 朦胧的暖垫音：三个微失谐声部，缓起缓落 */
function addPad(buf, startSec, dur, freq, { vel = 0.1, attack = 2.0, release = 2.5, bright = 0.3, detune = 6 } = {}) {
  const n = buf.length;
  const s = startIndex(n, startSec);
  const len = Math.min(Math.round(dur * SR), n);
  const comps = [];
  const harm = [[1, 1], [2, bright], [3, bright * bright * 0.35]];
  for (const cents of [-detune, 0, detune]) {
    const f0 = freq * Math.pow(2, cents / 1200);
    for (const [k, a] of harm) {
      const w = TAU * f0 * k;
      if (w < TAU * SR * 0.42) comps.push({ w: w % TAU, amp: (a * vel) / 3, ph: cents * 0.02 * k });
    }
  }
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    let env = smooth(t / attack);
    if (release > 0) env *= 1 - smooth((t - (dur - release)) / release);
    let v = 0;
    for (const c of comps) v += c.amp * Math.sin(c.w * i + c.ph);
    buf[(s + i) % n] += v * env;
  }
}

/** 弦乐群奏（加法合成锯齿感，微失谐、轻微揉弦） */
function addStrings(buf, startSec, dur, freq, { vel = 0.1, attack = 1.0, release = 1.2, harmonics = 10, tilt = 1.25, detune = 7, vibDepth = 0.0025, vibRate = 5.1 } = {}) {
  const n = buf.length;
  const s = startIndex(n, startSec);
  const len = Math.min(Math.round(dur * SR), n);
  const comps = [];
  for (const cents of [-detune, 0, detune]) {
    const f0 = freq * Math.pow(2, cents / 1200);
    for (let k = 1; k <= harmonics; k++) {
      const w = TAU * f0 * k;
      if (w > TAU * SR * 0.42) break;
      comps.push({ w: w % TAU, amp: (vel / 3) * Math.pow(k, -tilt) * (1 + 0.12 * Math.sin(k * 1.3)), ph: cents * 0.03 + k * 0.4 });
    }
  }
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const env = smooth(t / attack) * (1 - smooth((t - (dur - release)) / release));
    const pm = vibDepth ? 1 + vibDepth * Math.sin(TAU * vibRate * t) : 1;
    let v = 0;
    for (let j = 0; j < comps.length; j++) {
      const c = comps[j];
      v += c.amp * Math.sin(c.w * i * pm + c.ph);
    }
    buf[(s + i) % n] += v * env;
  }
}

// ─────────────────────────── 噪声与效果 ───────────────────────────

function noiseArray(n, rand) {
  const a = new Float64Array(n);
  for (let i = 0; i < n; i++) a[i] = rand() * 2 - 1;
  return a;
}

/** 环形一阶低通（首尾接续，多跑几圈达到周期稳态） */
function lpCirc(input, fc) {
  const n = input.length;
  const a = Math.exp(-TAU * fc / SR);
  const out = new Float64Array(n);
  let y = 0;
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < n; i++) {
      y = (1 - a) * input[i] + a * y;
      out[i] = y;
    }
  }
  return out;
}

/** 环形带通：lp(hi) − lp(lo) */
function bandCirc(input, lo, hi) {
  const h = lpCirc(input, hi);
  const l = lo > 0 ? lpCirc(input, lo) : null;
  const out = new Float64Array(input.length);
  for (let i = 0; i < input.length; i++) out[i] = h[i] - (l ? l[i] : 0);
  return out;
}

/** 环形混响：4 路并联阻尼梳状延迟（反馈在循环内闭合，尾音折回开头） */
function applyReverb(buf, { wet = 0.2, rt60 = 2.6, damp = 0.35 } = {}) {
  const n = buf.length;
  const delaysMs = [29.7, 37.1, 41.1, 43.7];
  const acc = new Float64Array(n);
  for (const ms of delaysMs) {
    const D = Math.max(1, Math.round((ms / 1000) * SR));
    const g = Math.pow(10, (-3 * (D / SR)) / rt60);
    const comb = new Float64Array(n);
    let lp = 0;
    for (let lap = 0; lap < 3; lap++) {
      for (let i = 0; i < n; i++) {
        const fb = comb[(i - D + n) % n];
        lp = (1 - damp) * fb + damp * lp;
        comb[i] = 0.25 * buf[i] + g * lp;
      }
    }
    for (let i = 0; i < n; i++) acc[i] += comb[i];
  }
  const gain = wet / delaysMs.length;
  for (let i = 0; i < n; i++) buf[i] += gain * acc[i];
}

/** 去直流 + 峰值归一 */
function finalize(buf, peakTarget) {
  const n = buf.length;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += buf[i];
  const mean = sum / n;
  let peak = 0;
  for (let i = 0; i < n; i++) {
    buf[i] -= mean;
    const a = Math.abs(buf[i]);
    if (a > peak) peak = a;
  }
  const g = peak > 0 ? peakTarget / peak : 1;
  for (let i = 0; i < n; i++) buf[i] *= g;
  return g;
}

function pcmStats(buf) {
  const n = buf.length;
  let sq = 0;
  let peak = 0;
  for (let i = 0; i < n; i++) {
    const v = buf[i];
    sq += v * v;
    const a = Math.abs(v);
    if (a > peak) peak = a;
  }
  return {
    rmsDb: 10 * Math.log10(sq / n + 1e-12),
    peakDb: 20 * Math.log10(peak + 1e-12),
  };
}

// ─────────────────────────── 1. bgm_childhood「八音盒里的旧院」 ───────────────────────────
// 30.0s · 96BPM · G 大调 · 温柔钢琴分解和弦 + 八音盒旋律 + 极轻的弦乐暖垫

function buildChildhood() {
  const T = 30;
  const beat = 0.625;
  const bar = beat * 4;
  const buf = makeTrack(T);
  const rand = mulberry32(101);
  const chords = {
    G: { lh: [43, 50, 55, 59, 62, 59, 55, 50], pad: [55, 59, 62], root: 43 },
    Em: { lh: [40, 47, 52, 55, 59, 55, 52, 47], pad: [52, 55, 59, 64], root: 40 },
    C: { lh: [48, 52, 55, 60, 64, 60, 55, 52], pad: [55, 60, 64, 67], root: 48 },
    D: { lh: [50, 57, 62, 66, 69, 66, 62, 57], pad: [57, 62, 66], root: 50 },
    Bm: { lh: [47, 54, 59, 62, 66, 62, 59, 54], pad: [54, 59, 62, 66], root: 47 },
  };
  const prog = ['G', 'Em', 'C', 'D', 'G', 'Bm', 'C', 'D', 'Em', 'C', 'D', 'G'];
  const lhVel = [0.40, 0.26, 0.30, 0.25, 0.34, 0.25, 0.27, 0.22];
  prog.forEach((name, b) => {
    const c = chords[name];
    const t0 = b * bar;
    c.lh.forEach((m, j) => {
      addPiano(buf, t0 + (j * beat) / 2 + (rand() - 0.5) * 0.012, mtof(m), {
        vel: lhVel[j] * (0.94 + rand() * 0.12), decay: 2.8, mellow: 0.4, bright: 0.9, chorus: 0.5,
      });
    });
    // 温暖的中音和弦
    c.pad.forEach((m, j) => {
      addPiano(buf, t0 + (j % 2) * beat * 2 + j * 0.006, mtof(m), {
        vel: 0.15 + (j === c.pad.length - 1 ? 0.02 : 0), decay: 3.2, mellow: 0.5, bright: 0.8, chorus: 0.4,
      });
    });
    // 柔和弦乐铺底
    addPad(buf, t0 - 0.12, bar + 0.7, mtof(c.root + 12), { vel: 0.075, attack: 0.9, release: 1.4, bright: 0.22, detune: 5 });
    addPad(buf, t0 - 0.12, bar + 0.7, mtof(c.root + 19), { vel: 0.05, attack: 1.1, release: 1.5, bright: 0.18, detune: 5 });
  });

  // 八音盒旋律：[拍, MIDI, 力度]，共 48 拍
  const melody = [
    [0, 71, 0.5], [1, 74, 0.48], [2, 79, 0.56], [3, 76, 0.46],
    [4, 76, 0.46], [5, 74, 0.42], [6, 71, 0.44], [6.5, 69, 0.36], [7, 71, 0.42],
    [8, 72, 0.48], [9, 76, 0.46], [10, 79, 0.54], [11, 76, 0.42],
    [12, 74, 0.46], [13, 69, 0.4], [14, 66, 0.4], [15, 69, 0.4],
    [16, 71, 0.48], [17, 74, 0.46], [18, 79, 0.54], [19, 83, 0.5],
    [20, 81, 0.5], [21, 78, 0.44], [22, 74, 0.42], [23, 78, 0.42],
    [24, 76, 0.46], [25, 79, 0.46], [26, 84, 0.5], [27, 79, 0.42],
    [28, 78, 0.46], [29, 74, 0.42], [30, 69, 0.38], [31, 74, 0.4],
    [32, 76, 0.46], [33, 79, 0.46], [34, 83, 0.5], [34.5, 81, 0.4], [35, 79, 0.42],
    [36, 76, 0.44], [37, 72, 0.4], [38, 76, 0.42], [39, 79, 0.44],
    [40, 74, 0.44], [41, 78, 0.42], [42, 81, 0.46], [43, 78, 0.4],
    [44, 79, 0.46], [45, 74, 0.4], [46, 71, 0.4], [47, 74, 0.42],
  ];
  for (const [bt, midi, vel] of melody) {
    addMusicBox(buf, bt * beat + (rand() - 0.5) * 0.008, mtof(midi), { vel: vel * 0.62 });
    if (bt % 2 === 0) addPiano(buf, bt * beat, mtof(midi - 12), { vel: vel * 0.16, decay: 1.8, mellow: 0.5, bright: 0.7, chorus: 0.3 });
  }
  applyReverb(buf, { wet: 0.2, rt60: 2.4, damp: 0.36 });
  return { buf, T };
}

// ─────────────────────────── 2. bgm_abuse「门后的低弦」 ───────────────────────────
// 28.0s · 低沉的次低频与低弦持续音、下行的低音线条、被压低的心跳般脉动、克制的冷色不协和

function buildAbuse() {
  const T = 28;
  const n = Math.round(T * SR);
  const buf = makeTrack(T);
  const rand = mulberry32(202);
  const wf = (f) => Math.round(f * T) / T; // 令持续音在一个循环内完成整数周期

  // 次低频: D1(≈36.75Hz) 与 D2，缓慢的呼吸式起伏
  const d1 = TAU * wf(36.75);
  const d2 = TAU * wf(73.5);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const p = (t / T) * TAU;
    const sw = 0.6 + 0.26 * Math.sin(p - 1.1) + 0.14 * Math.sin(3 * p + 0.5);
    buf[i] += 0.26 * sw * (Math.sin(d1 * i) + 0.32 * Math.sin(d2 * i) + 0.08 * Math.sin(2 * d2 * i));
  }
  // 低弦铺底
  addStrings(buf, 0, T, mtof(38), { vel: 0.26, attack: 2.6, release: 3.2, harmonics: 11, tilt: 1.12, detune: 9, vibDepth: 0.003, vibRate: 4.7 });
  addStrings(buf, 0, T, mtof(50), { vel: 0.12, attack: 3.5, release: 3.5, harmonics: 9, tilt: 1.2, detune: 8, vibDepth: 0.002, vibRate: 5.1 });
  addStrings(buf, 0, T, mtof(45), { vel: 0.13, attack: 3.2, release: 3.4, harmonics: 9, tilt: 1.25, detune: 7, vibDepth: 0.002, vibRate: 4.9 });
  // 不协和的低音提琴簇：慢慢挤进来又退去
  addStrings(buf, 7.0, 13.5, mtof(51), { vel: 0.085, attack: 3.6, release: 4.2, harmonics: 8, tilt: 1.3, detune: 8, vibDepth: 0.0035, vibRate: 5.5 });
  addStrings(buf, 11.0, 11.0, mtof(57), { vel: 0.05, attack: 3.2, release: 4.0, harmonics: 7, tilt: 1.35, detune: 8, vibDepth: 0.003, vibRate: 5.2 });
  // 大提琴式的下行低音线
  const line = [[0, 38, 5.4, 0.24], [5.2, 36, 5.2, 0.22], [10.1, 34, 5.3, 0.22], [15.2, 33, 5.9, 0.23], [20.8, 38, 7.2, 0.24]];
  for (const [t0, midi, dur, vel] of line) {
    addStrings(buf, t0, dur, mtof(midi), { vel, attack: 0.75, release: 1.3, harmonics: 10, tilt: 1.15, detune: 7, vibDepth: 0.004, vibRate: 5.0 });
    addStrings(buf, t0 + 0.05, dur, mtof(midi + 12), { vel: vel * 0.3, attack: 1.0, release: 1.4, harmonics: 6, tilt: 1.4, detune: 9, vibDepth: 0.002, vibRate: 5.3 });
  }
  // 被压低的心跳般压迫（每 1.6 秒一次，渐起渐落）
  for (let k = 0; k < 18; k++) {
    const w = 0.3 + 0.7 * Math.sin((Math.PI * (k + 0.5)) / 18);
    for (const [off, amp, f, tau] of [[0, 0.22, 50, 0.2], [0.31, 0.13, 44, 0.16]]) {
      const len = Math.round(0.75 * SR);
      const s = startIndex(n, k * 1.6 + off);
      for (let i = 0; i < len; i++) {
        const t = i / SR;
        const env = (1 - Math.exp(-t / 0.012)) * Math.exp(-t / tau);
        buf[(s + i) % n] += amp * w * env * (Math.sin(TAU * f * t) + 0.28 * Math.sin(TAU * f * 2 * t));
      }
    }
  }
  // 深色的空气噪声
  const wn = noiseArray(n, rand);
  const air = bandCirc(wn, 80, 460);
  const hiss = bandCirc(wn, 2400, 4800);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const p = (t / T) * TAU;
    buf[i] += air[i] * (0.42 + 0.3 * Math.sin(p * 2 + 0.6) + 0.12 * Math.sin(p * 5 + 1.3));
    buf[i] += hiss[i] * 0.09 * (0.5 + 0.5 * Math.sin(p * 3 + 2.0));
  }
  // 低音区孤零的钢琴音（D3 / Eb3 / D3）
  addPiano(buf, 0.1, mtof(50), { vel: 0.18, decay: 5.0, mellow: 0.65, bright: 0.7, chorus: 0.3 });
  addPiano(buf, 13.6, mtof(51), { vel: 0.13, decay: 4.6, mellow: 0.68, bright: 0.65, chorus: 0.3 });
  addPiano(buf, 21.0, mtof(50), { vel: 0.15, decay: 5.0, mellow: 0.65, bright: 0.7, chorus: 0.3 });
  // 极轻的高处不协和长音
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const p = (t / T) * TAU;
    const sw = Math.pow(0.5 + 0.5 * Math.sin(p * 2 - 1.2), 1.6);
    buf[i] += 0.022 * sw * (0.66 + 0.34 * Math.sin(TAU * 5.5 * t)) * (Math.sin(TAU * 587.33 * t) + 0.8 * Math.sin(TAU * 622.25 * t));
  }
  applyReverb(buf, { wet: 0.24, rt60: 3.6, damp: 0.42 });
  return { buf, T };
}

// ─────────────────────────── 3. bgm_siblings「那碗没有吃完的饭」 ───────────────────────────
// 30.0s · 80BPM · C 大调/A 小调 · 忧伤而温暖的毡感钢琴，左手分解和弦 + 右手歌唱性旋律 + 极轻弦乐

function buildSiblings() {
  const T = 30;
  const beat = 0.75;
  const bar = 3;
  const buf = makeTrack(T);
  const rand = mulberry32(303);
  const bars = [
    { lh: [48, 55, 60, 64, 67, 64, 60, 55], pad: [48, 52, 55] }, // C
    { lh: [47, 55, 62, 67, 71, 67, 62, 55], pad: [47, 50, 55] }, // G/B
    { lh: [45, 52, 60, 64, 67, 64, 60, 52], pad: [45, 52, 57, 60] }, // Am7
    { lh: [41, 48, 57, 60, 64, 60, 57, 48], pad: [41, 48, 52] }, // Fmaj7
    { lh: [40, 48, 55, 60, 64, 60, 55, 48], pad: [40, 48, 52, 55] }, // C/E
    { lh: [38, 45, 53, 57, 60, 57, 53, 50], pad: [38, 45, 50, 53] }, // Dm7
    { lh: [41, 48, 57, 60, 64, 60, 57, 53], pad: [41, 48, 53] }, // Fmaj7
    { lh: [43, 50, 55, 59, 62, 59, 55, 50], pad: [43, 50, 55] }, // G
    { lh: [45, 52, 57, 60, 64, 60, 57, 52], pad: [45, 52, 57, 60] }, // Am7
    { lh: [43, 50, 55, 60, 62, 60, 55, 50], pad: [43, 50, 55, 60] }, // Gsus4 → 回到 C
  ];
  const lhVel = [0.40, 0.26, 0.30, 0.24, 0.33, 0.25, 0.27, 0.22];
  bars.forEach((b, bi) => {
    const t0 = bi * bar;
    b.lh.forEach((m, j) => {
      addPiano(buf, t0 + (j * beat) / 2 + (rand() - 0.5) * 0.02, mtof(m), {
        vel: lhVel[j] * (0.92 + rand() * 0.14), decay: 3.0, mellow: 0.42, bright: 0.9, chorus: 0.55,
      });
    });
    b.pad.forEach((m, j) => {
      addPiano(buf, t0 + (j === 0 ? 0 : beat) + j * 0.01 + (rand() - 0.5) * 0.02, mtof(m), {
        vel: 0.14, decay: 3.4, mellow: 0.5, bright: 0.78, chorus: 0.5,
      });
    });
    // 温暖弦乐垫底
    addStrings(buf, t0 - 0.1, bar + 0.6, mtof(b.pad[0] + 12), { vel: 0.06, attack: 1.0, release: 1.4, harmonics: 6, tilt: 1.75, detune: 5, vibDepth: 0.0015, vibRate: 4.6 });
    addStrings(buf, t0 - 0.1, bar + 0.6, mtof(b.pad[b.pad.length - 1] + 12), { vel: 0.04, attack: 1.2, release: 1.5, harmonics: 5, tilt: 1.85, detune: 5, vibDepth: 0.0015, vibRate: 4.8 });
  });
  // 右手旋律：[拍, MIDI, 力度]，共 40 拍
  const melody = [
    [0, 76, 0.6], [1.5, 74, 0.5], [2, 72, 0.56], [3.5, 67, 0.42],
    [4, 74, 0.58], [5.5, 76, 0.5], [6, 74, 0.54], [7, 71, 0.46],
    [8, 72, 0.56], [9.5, 71, 0.46], [10, 69, 0.52], [11.5, 64, 0.4],
    [12, 69, 0.54], [13.5, 72, 0.48], [14, 76, 0.58], [15.5, 74, 0.44],
    [16, 76, 0.58], [17.5, 79, 0.52], [18, 79, 0.54], [19, 76, 0.46],
    [20, 77, 0.58], [21.5, 76, 0.48], [22, 74, 0.52], [23, 69, 0.44],
    [24, 72, 0.54], [25.5, 69, 0.46], [26, 72, 0.48], [27, 74, 0.52],
    [28, 74, 0.56], [29.5, 71, 0.46], [30, 67, 0.46], [31, 71, 0.46],
    [32, 72, 0.54], [33.5, 76, 0.48], [34, 76, 0.52], [35, 74, 0.46],
    [36, 74, 0.54], [37.5, 72, 0.44], [38, 71, 0.5],
  ];
  for (const [bt, midi, vel] of melody) {
    addPiano(buf, bt * beat + (rand() - 0.5) * 0.022, mtof(midi), { vel: vel * 0.88, decay: 3.2, mellow: 0.45, bright: 0.98, chorus: 0.85 });
    if (bt % 8 === 0) addPiano(buf, bt * beat + 0.01, mtof(midi - 12), { vel: vel * 0.3, decay: 3.2, mellow: 0.5, bright: 0.8, chorus: 0.6 });
  }
  applyReverb(buf, { wet: 0.24, rt60: 2.9, damp: 0.36 });
  return { buf, T };
}

// ─────────────────────────── 4. bgm_romance「十八岁的晚霞」 ───────────────────────────
// 30.0s · 80BPM · F 大调 · 朦胧的暖垫和弦（Fmaj9–Dm9–Bbmaj7–C6/9）+ 带回声的玻璃钟音旋律

function buildRomance() {
  const T = 30;
  const beat = 0.75;
  const chordDur = 7.5;
  const buf = makeTrack(T);
  const rand = mulberry32(404);
  const chords = [
    { bass: 41, pad: [53, 57, 60, 64, 67] }, // Fmaj9
    { bass: 38, pad: [50, 53, 57, 60, 64] }, // Dm9
    { bass: 46, pad: [46, 50, 53, 57, 60] }, // Bbmaj7
    { bass: 48, pad: [48, 52, 55, 57, 62] }, // C6/9 → 回到 F
  ];
  chords.forEach((c, ci) => {
    const t0 = ci * chordDur;
    addPad(buf, t0 - 0.35, chordDur + 0.9, mtof(c.bass), { vel: 0.2, attack: 1.6, release: 2.0, bright: 0.35, detune: 4 });
    c.pad.forEach((m, j) => {
      addPad(buf, t0 - 0.35 + j * 0.06, chordDur + 0.9, mtof(m), {
        vel: 0.072 + 0.012 * Math.sin((j + ci) * 0.9), attack: 2.1 + j * 0.12, release: 2.4, bright: 0.32, detune: 6,
      });
    });
    addPad(buf, t0 - 0.35, chordDur + 0.9, mtof(c.pad[3] + 12), { vel: 0.03, attack: 2.8, release: 2.6, bright: 0.2, detune: 8 });
  });
  // 玻璃钟音旋律（[和弦内拍, MIDI, 力度]）
  const motif = [
    [[0.5, 69, 0.5], [1.5, 72, 0.48], [2.5, 76, 0.52], [3.5, 79, 0.55], [5, 76, 0.46], [6, 72, 0.44], [7.25, 69, 0.4], [8.25, 67, 0.36]],
    [[0.5, 74, 0.48], [1.5, 77, 0.5], [2.5, 81, 0.52], [3.5, 76, 0.44], [5, 74, 0.46], [6, 72, 0.42], [7.25, 69, 0.4], [8.25, 65, 0.36]],
    [[0.5, 74, 0.46], [1.5, 77, 0.48], [2.5, 81, 0.52], [3.5, 77, 0.44], [5, 74, 0.44], [6.25, 72, 0.42], [7.25, 69, 0.4], [8.25, 70, 0.38]],
    [[0.5, 76, 0.48], [1.5, 79, 0.5], [2.5, 81, 0.52], [3.5, 76, 0.42], [5, 74, 0.44], [6, 72, 0.42], [7.25, 67, 0.38], [8.25, 64, 0.34]],
  ];
  motif.forEach((notes, ci) => {
    const t0 = ci * chordDur;
    for (const [bt, midi, vel] of notes) {
      const t = t0 + bt * beat + (rand() - 0.5) * 0.03;
      addBell(buf, t, mtof(midi), { vel: vel * 0.5, decay: 2.3 });
      addBell(buf, t + 0.46, mtof(midi), { vel: vel * 0.5 * 0.34, decay: 2.0 });
      addBell(buf, t + 0.92, mtof(midi), { vel: vel * 0.5 * 0.15, decay: 1.8 });
      addBell(buf, t + 1.38, mtof(midi), { vel: vel * 0.5 * 0.07, decay: 1.6 });
    }
  });
  // 朦胧的高频气息与暖色空气
  const wn = noiseArray(Math.round(T * SR), rand);
  const air = bandCirc(wn, 1600, 4200);
  const warm = bandCirc(wn, 160, 600);
  for (let i = 0; i < wn.length; i++) {
    const t = i / SR;
    const p = (t / T) * TAU;
    buf[i] += air[i] * 0.1 * (0.6 + 0.25 * Math.sin(p * 5 + 0.4) + 0.15 * Math.sin(p * 11 + 1.7));
    buf[i] += warm[i] * 0.16 * (0.65 + 0.25 * Math.sin(p * 2 + 1.0));
  }
  applyReverb(buf, { wet: 0.34, rt60: 3.4, damp: 0.3 });
  return { buf, T };
}

// ─────────────────────────── 5. bgm_institution「白房间的嗡鸣」 ───────────────────────────
// 28.0s · 50Hz 市电嗡鸣与拍频、98/147Hz 的三全音机械 drone、通风与电流嘶声、静电噼啪、远处冷提示音

function buildInstitution() {
  const T = 28;
  const n = Math.round(T * SR);
  const buf = makeTrack(T);
  const rand = mulberry32(505);
  const wf = (f) => Math.round(f * T) / T;

  // 电流嗡鸣：50Hz 及泛音 + 50.25Hz 拍频 + 极慢的起伏
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const p = (t / T) * TAU;
    const lfo = 0.78 + 0.13 * Math.sin(p * 2 + 0.3) + 0.06 * Math.sin(p * 5 + 1.1);
    const hum =
      Math.sin(TAU * wf(50) * t) +
      0.42 * Math.sin(TAU * wf(100) * t + 0.4) +
      0.18 * Math.sin(TAU * wf(150) * t + 1.2) +
      0.08 * Math.sin(TAU * wf(200) * t) +
      0.32 * Math.sin(TAU * wf(50.25) * t + 0.9) +
      0.1 * Math.sin(TAU * wf(300) * t + 0.3);
    buf[i] += 0.17 * lfo * hum;
  }
  // 机械 drone：98Hz 与 147Hz 的冷色三全音，加法合成带凹陷的锯齿感
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const p = (t / T) * TAU;
    let v = 0;
    for (let k = 1; k <= 9; k++) {
      const a = Math.pow(k, -1.15) * (0.7 + 0.3 * Math.sin(k * 1.7));
      v += a * Math.sin(TAU * wf(98 * k) * t + k * 0.8);
      if (k <= 7) v += 0.55 * a * Math.sin(TAU * wf(147 * k) * t + k * 0.5 + 1.3);
    }
    const sw = 0.6 + 0.22 * Math.sin(p * 2 - 0.6) + 0.12 * Math.sin(p * 7 + 0.9);
    buf[i] += 0.052 * sw * v;
  }
  // 通风管噪声与电流嘶声
  const wn = noiseArray(n, rand);
  const vent = bandCirc(wn, 280, 1500);
  const hiss = bandCirc(wn, 3000, 6400);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const p = (t / T) * TAU;
    buf[i] += vent[i] * 0.5 * (0.72 + 0.22 * Math.sin(p * 3 + 0.2) + 0.06 * Math.sin(p * 13));
    buf[i] += hiss[i] * (0.1 + 0.03 * Math.sin(p * 9 + 1.4)) * (0.72 + 0.2 * Math.sin(TAU * wf(7.333) * t));
  }
  // 荧光灯管般的高频细鸣
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const p = (t / T) * TAU;
    buf[i] += 0.012 * (0.6 + 0.4 * Math.sin(p * 3 + 0.5)) * Math.sin(TAU * wf(2380) * t);
    buf[i] += 0.006 * (0.5 + 0.5 * Math.sin(p * 4 + 1.9)) * Math.sin(TAU * wf(4720) * t);
  }
  // 静电噼啪：稀疏的短促噪点
  for (let e = 0; e < 34; e++) {
    const t0 = rand() * T;
    const len = Math.round((0.002 + rand() * 0.012) * SR);
    const s = startIndex(n, t0);
    const amp = 0.03 + rand() * 0.1;
    const tau = 0.0015 + rand() * 0.004;
    const sign = rand() > 0.5 ? 1 : -1;
    let hp = 0;
    let prev = 0;
    for (let i = 0; i < len; i++) {
      const x = rand() * 2 - 1;
      hp = 0.72 * (hp + x - prev);
      prev = x;
      buf[(s + i) % n] += sign * amp * hp * Math.exp(-(i / SR) / tau);
    }
  }
  // 三次短促的电流脉冲（克制、不刺耳）
  for (const [t0, dur, amp] of [[6.4, 0.16, 0.1], [14.9, 0.22, 0.085], [22.3, 0.12, 0.07]]) {
    const len = Math.round(dur * SR);
    const s = startIndex(n, t0);
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const env = (1 - Math.exp(-t / 0.006)) * Math.exp(-t / (dur * 0.45));
      const buzz = Math.sin(TAU * 100 * t) + 0.5 * Math.sin(TAU * 200 * t) + 0.3 * Math.sign(Math.sin(TAU * 50 * t));
      const flut = 0.6 + 0.4 * Math.sin(TAU * 37 * t);
      buf[(s + i) % n] += amp * env * flut * buzz;
    }
  }
  // 远处冰冷的金属提示音
  for (const [t0, f, v] of [[3.75, 392, 0.075], [17.3, 392, 0.06], [17.85, 466.16, 0.045]]) {
    addBell(buf, t0, f, { vel: v, decay: 2.0, chorus: 0.6 });
    addBell(buf, t0 + 0.003, f * 2.76, { vel: v * 0.35, decay: 1.2, chorus: 0.2 });
  }
  applyReverb(buf, { wet: 0.18, rt60: 1.8, damp: 0.45 });
  return { buf, T };
}

// ─────────────────────────── 6. bgm_rooftop「风停之后」 ───────────────────────────
// 30.0s · 灰白天空里的空旷风声（四层带通噪声 + 低鸣）+ 极简钢琴，一个乐句比一个乐句更轻

function buildRooftop() {
  const T = 30;
  const n = Math.round(T * SR);
  const buf = makeTrack(T);
  const rand = mulberry32(606);
  const wn = noiseArray(n, rand);
  const layers = [
    { band: bandCirc(wn, 55, 360), level: 0.5, gust: [3, 5, 9], phase: 0.2, power: 1.4 },
    { band: bandCirc(wn, 360, 1300), level: 0.36, gust: [4, 7, 11], phase: 1.4, power: 1.9 },
    { band: bandCirc(wn, 480, 820), level: 0.22, gust: [2, 5, 8], phase: 2.6, power: 2.4 },
    { band: bandCirc(wn, 1500, 4200), level: 0.1, gust: [6, 10, 15], phase: 0.9, power: 2.0 },
  ];
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const q = t / T;
    let v = 0;
    for (const l of layers) {
      const g =
        0.5 +
        0.3 * Math.sin(TAU * q * l.gust[0] + l.phase) +
        0.15 * Math.sin(TAU * q * l.gust[1] + l.phase * 1.7) +
        0.07 * Math.sin(TAU * q * l.gust[2] + l.phase * 2.3);
      const gg = Math.pow(clamp(g, 0.04, 1), l.power);
      v += l.band[i] * l.level * (0.22 + 0.78 * gg);
    }
    buf[i] += v;
  }
  // 风的低鸣（空心感的窄带哨音）
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const p = (t / T) * TAU;
    const g = Math.pow(clamp(0.5 + 0.3 * Math.sin(p * 3 + 0.7) + 0.18 * Math.sin(p * 7 + 1.9) + 0.08 * Math.sin(p * 11 + 0.4), 0, 1), 2.2);
    buf[i] += 0.028 * g * Math.sin(TAU * 523.25 * t) * (1 + 0.004 * Math.sin(TAU * 4.7 * t));
    buf[i] += 0.02 * g * Math.sin(TAU * 784.0 * t + 0.5);
  }
  // 极低音量的和声垫：A2 + E3 + E4
  addPad(buf, 0, T, mtof(45), { vel: 0.045, attack: 4.0, release: 4.0, bright: 0.22, detune: 5 });
  addPad(buf, 0, T, mtof(52), { vel: 0.03, attack: 5.0, release: 4.0, bright: 0.18, detune: 6 });
  addPad(buf, 0, T, mtof(64), { vel: 0.018, attack: 6.0, release: 4.5, bright: 0.15, detune: 8 });
  // 低音：[秒, MIDI, 力度]
  const bass = [[0.4, 45, 0.34], [8.0, 41, 0.27], [13.4, 48, 0.24], [16.6, 43, 0.22], [21.4, 45, 0.2], [26.8, 40, 0.16]];
  for (const [t0, midi, vel] of bass) addPiano(buf, t0, mtof(midi), { vel, decay: 4.6, mellow: 0.52, bright: 0.76, chorus: 0.5 });
  // 极简钢琴，越走越轻、越疏
  const melody = [
    [0.5, 69, 0.42], [1.9, 76, 0.36], [3.3, 72, 0.38], [4.6, 74, 0.34], [6.1, 71, 0.32],
    [8.0, 69, 0.30], [9.6, 67, 0.28], [11.3, 64, 0.28],
    [13.2, 72, 0.26], [14.8, 71, 0.24], [16.5, 69, 0.23], [18.2, 76, 0.21], [19.7, 74, 0.19], [21.5, 72, 0.18], [23.3, 71, 0.15], [25.1, 69, 0.13], [26.9, 67, 0.11], [28.3, 64, 0.10],
  ];
  for (const [t0, midi, vel] of melody) {
    addPiano(buf, t0 + (rand() - 0.5) * 0.03, mtof(midi), { vel: vel * 0.9, decay: 3.6, mellow: 0.5, bright: 0.85, chorus: 0.75 });
    addPiano(buf, t0 + 0.34 + (rand() - 0.5) * 0.03, mtof(midi - 12), { vel: vel * 0.2, decay: 2.6, mellow: 0.55, bright: 0.7, chorus: 0.4 });
  }
  applyReverb(buf, { wet: 0.3, rt60: 3.2, damp: 0.35 });
  return { buf, T };
}

// ─────────────────────────── 曲目表 ───────────────────────────

const TRACKS = [
  { name: 'bgm_childhood', title: '八音盒里的旧院', build: buildChildhood, peak: 0.82 },
  { name: 'bgm_abuse', title: '门后的低弦', build: buildAbuse, peak: 0.84 },
  { name: 'bgm_siblings', title: '那碗没有吃完的饭', build: buildSiblings, peak: 0.82 },
  { name: 'bgm_romance', title: '十八岁的晚霞', build: buildRomance, peak: 0.8 },
  { name: 'bgm_institution', title: '白房间的嗡鸣', build: buildInstitution, peak: 0.78 },
  { name: 'bgm_rooftop', title: '风停之后', build: buildRooftop, peak: 0.78 },
];

// ─────────────────────────── WAV / ffmpeg ───────────────────────────

function encodeWav16(buf, sampleRate) {
  const n = buf.length;
  const out = Buffer.alloc(44 + n * 2);
  out.write('RIFF', 0, 'ascii');
  out.writeUInt32LE(36 + n * 2, 4);
  out.write('WAVE', 8, 'ascii');
  out.write('fmt ', 12, 'ascii');
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20); // PCM
  out.writeUInt16LE(1, 22); // mono
  out.writeUInt32LE(sampleRate, 24);
  out.writeUInt32LE(sampleRate * 2, 28);
  out.writeUInt16LE(2, 32);
  out.writeUInt16LE(16, 34);
  out.write('data', 36, 'ascii');
  out.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    let v = Math.round(buf[i] * 32767);
    if (v > 32767) v = 32767;
    if (v < -32768) v = -32768;
    out.writeInt16LE(v, 44 + i * 2);
  }
  return out;
}

function resolveFfmpeg() {
  const candidates = [];
  if (process.env.FFMPEG_PATH) candidates.push({ label: 'FFMPEG_PATH', cmd: process.env.FFMPEG_PATH });
  candidates.push({ label: 'PATH', cmd: 'ffmpeg' });
  candidates.push({ label: 'fallback', cmd: 'C:\\venu\\ffmpeg.exe' });
  const tried = [];
  for (const c of candidates) {
    if (!c.cmd) continue;
    try {
      if (path.isAbsolute(c.cmd) && !fs.existsSync(c.cmd)) {
        tried.push(`${c.label}=${c.cmd} (不存在)`);
        continue;
      }
      const r = spawnSync(c.cmd, ['-hide_banner', '-version'], { encoding: 'utf8', windowsHide: true });
      if (r.status === 0) return { cmd: c.cmd, via: c.label, version: (r.stdout || '').split(/\r?\n/)[0] };
      tried.push(`${c.label}=${c.cmd} (exit ${r.status}${r.error ? `, ${r.error.message}` : ''})`);
    } catch (err) {
      tried.push(`${c.label}=${c.cmd} (${err.message})`);
    }
  }
  throw new Error(`找不到可用的 ffmpeg。已尝试：${tried.join('；')}`);
}

function encodeMp3(ffmpeg, wavPath, mp3Path, title) {
  const args = [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-i', wavPath,
    '-map_metadata', '-1',
    '-codec:a', 'libmp3lame', '-b:a', BITRATE, '-ar', String(SR), '-ac', '1',
    '-id3v2_version', '3',
    '-metadata', `title=${title}`,
    '-metadata', 'artist=木槿与砚',
    '-metadata', 'album=木槿与砚 · 本地合成原声',
    mp3Path,
  ];
  const r = spawnSync(ffmpeg, args, { encoding: 'utf8', windowsHide: true });
  if (r.status !== 0) throw new Error(`ffmpeg 编码失败（exit ${r.status}）：${(r.stderr || r.error?.message || '').toString().trim()}`);
}

function probeMp3(ffmpeg, mp3Path) {
  const r = spawnSync(ffmpeg, ['-hide_banner', '-nostats', '-i', mp3Path, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true });
  const err = r.stderr || '';
  const dm = err.match(/Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/);
  const duration = dm ? Number(dm[1]) * 3600 + Number(dm[2]) * 60 + Number(dm[3]) : NaN;
  const mm = err.match(/max_volume:\s*(-?[\d.]+)\s*dB/);
  const nm = err.match(/mean_volume:\s*(-?[\d.]+)\s*dB/);
  const km = err.match(/bitrate:\s*(\d+)\s*kb\/s/);
  const am = err.match(/Audio:\s*([^,\n]+).*?(\d+)\s*Hz,\s*([^,\n]+)/);
  return {
    duration,
    maxVolumeDb: mm ? Number(mm[1]) : NaN,
    meanVolumeDb: nm ? Number(nm[1]) : NaN,
    bitrateKbps: km ? Number(km[1]) : NaN,
    audio: am ? `${am[1].trim()} ${am[2]}Hz ${am[3].trim()}` : '',
  };
}

// ─────────────────────────── 主流程 ───────────────────────────

function main() {
  const argv = process.argv.slice(2);
  const keepWav = argv.includes('--keep-wav');
  const onlyArg = argv.find((a) => a.startsWith('--only='));
  let tracks = TRACKS;
  let onlyMode = false;
  if (onlyArg) {
    onlyMode = true;
    const wanted = onlyArg.slice('--only='.length).split(',').map((s) => s.trim()).filter(Boolean);
    for (const w of wanted) if (!TRACKS.some((t) => t.name === w)) throw new Error(`未知曲目: ${w}（可用: ${TRACKS.map((t) => t.name).join(', ')}）`);
    tracks = TRACKS.filter((t) => wanted.includes(t.name));
  }

  const ff = resolveFfmpeg();
  console.log(`ffmpeg: ${ff.cmd}（来源 ${ff.via}）`);
  console.log(`${ff.version}\n`);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mujin-bgm-'));
  const results = [];
  let failed = false;

  try {
    for (const track of tracks) {
      const t0 = Date.now();
      const { buf, T } = track.build();
      const gain = finalize(buf, track.peak);
      const stats = pcmStats(buf);
      const wavPath = path.join(tmpDir, `${track.name}.wav`);
      const mp3Path = path.join(OUT_DIR, `${track.name}.mp3`);
      fs.writeFileSync(wavPath, encodeWav16(buf, SR));
      encodeMp3(ff.cmd, wavPath, mp3Path, track.title);
      const probe = probeMp3(ff.cmd, mp3Path);
      const bytes = fs.statSync(mp3Path).size;
      if (!keepWav) fs.rmSync(wavPath, { force: true });
      // 首尾接缝的连续性指标（原始 PCM：末样本→首样本的跳变 vs 相邻样本平均跳变）
      let stepSum = 0;
      for (let i = 1; i < buf.length; i++) stepSum += Math.abs(buf[i] - buf[i - 1]);
      const avgStep = stepSum / (buf.length - 1);
      const seamStep = Math.abs(buf[0] - buf[buf.length - 1]);
      const res = { ...track, ...probe, bytes, synthSeconds: T, gain, rmsDb: stats.rmsDb, peakDb: stats.peakDb, seamStep, avgStep, ms: Date.now() - t0 };
      results.push(res);
      console.log(
        `✓ ${track.name}.mp3  「${track.title}」  ${probe.duration.toFixed(2)}s  ${(bytes / 1024).toFixed(1)} KB  ` +
          `ffmpeg峰值 ${probe.maxVolumeDb.toFixed(1)} dB / 均值 ${probe.meanVolumeDb.toFixed(1)} dB  ` +
          `接缝跳变 ${seamStep.toFixed(4)}（相邻均值 ${avgStep.toFixed(4)}）  [${(res.ms / 1000).toFixed(1)}s]`
      );
    }
  } finally {
    if (keepWav) console.log(`\n[--keep-wav] 临时 WAV 保留在: ${tmpDir}`);
    else fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log('\n── 六段本地 BGM 汇总 ──');
  for (const r of results) {
    const problems = [];
    if (!(r.duration >= DURATION_MIN && r.duration <= DURATION_MAX)) problems.push(`时长 ${r.duration}s 超出 ${DURATION_MIN}–${DURATION_MAX}s`);
    if (!(r.maxVolumeDb <= -0.1)) problems.push(`ffmpeg 峰值 ${r.maxVolumeDb} dB 可能过载`);
    if (!(r.seamStep <= Math.max(0.02, r.avgStep * 6))) problems.push(`首尾跳变偏大 ${r.seamStep.toFixed(4)}`);
    if (problems.length) {
      failed = true;
      console.error(`  [不合格] ${r.name}: ${problems.join('；')}`);
    }
  }
  // 以磁盘上全部六段为准统计总大小/数量
  let totalBytes = 0;
  let found = 0;
  for (const t of TRACKS) {
    const p = path.join(OUT_DIR, `${t.name}.mp3`);
    if (fs.existsSync(p)) {
      found++;
      totalBytes += fs.statSync(p).size;
    }
  }
  console.log(`  磁盘现有 ${found}/${TRACKS.length} 段，合计 ${(totalBytes / 1024).toFixed(1)} KB（${(totalBytes / 1024 / 1024).toFixed(2)} MB）`);
  if (!onlyMode) {
    if (found !== TRACKS.length) {
      failed = true;
      console.error(`  [不合格] 曲目数量不足: ${found}/${TRACKS.length}`);
    }
    if (!(totalBytes < MAX_TOTAL_BYTES)) {
      failed = true;
      console.error(`  [不合格] 总大小 ${totalBytes} 字节超过 8MB`);
    }
    if (!failed) console.log('  [校验通过] 每段 24–32s、峰值不过载、总大小 < 8MB、临时 WAV 已清理。');
  } else {
    console.log('  [--only 模式] 已生成所选曲目；报告仅作本次输出参考。');
  }
  if (failed) process.exit(1);
}

try {
  main();
} catch (err) {
  console.error(`[error] ${err.message}`);
  process.exit(1);
}
