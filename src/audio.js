/**
 * 音频引擎
 * ------------------------------------------------------------
 * BGM：播放 public/assets/audio/bgm/ 下的六段本地 MP3 循环，双轨交叉淡入淡出。
 *      缺失或解码失败 → 静默（不抛错、不阻塞剧情）。
 * SFX：全部由 Web Audio API 实时程序化合成，无外部文件依赖。
 *      耳光 / 手机消息 / 电流 / 风 / 心跳 / 关门 / 行李箱轮子 / 噪点。
 * 环境声：天台风（可随节点渐强）、戒同所低频烘鸣（low hum）。
 * 浏览器自动播放策略：首次用户手势时由主流程调用 unlock()。
 */

import { BGM, bgmUrl } from './assets-manifest.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const nowMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.sfxBus = null;
    this.noiseBuffer = null;
    this.unlocked = false;
    this.hidden = false;
    this.muted = false;
    this.bgmVolume = 0.56;
    this.sfxVolume = 0.72;

    // BGM 状态
    this.currentName = null;
    this.currentAudio = null;
    this.players = new Map(); // Audio -> { gain, timer }
    this.missingBgm = new Set();

    // 环境声
    this.ambienceMode = 'none';
    this.windLevel = 0;
    this.ambient = { wind: null, hum: null };
  }

  // ───────────────────────── 初始化 / 解锁 ─────────────────────────

  async unlock() {
    this.unlocked = true;
    this.ensureContext();
    if (this.ctx) {
      try {
        if (this.ctx.state === 'suspended') await this.ctx.resume();
      } catch {
        /* 某些浏览器在没有输出设备时会拒绝 resume；忽略即可 */
      }
    }
    this.applySfxGain();
    this.applyAmbientGains();
    if (this.currentAudio) this.playAudio(this.currentAudio);
  }

  ensureContext() {
    if (this.ctx) return this.ctx;
    try {
      const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = this.muted ? 0 : this.sfxVolume;
      this.sfxBus.connect(this.ctx.destination);
      this.noiseBuffer = this.makeNoiseBuffer(this.ctx);
      this.createAmbientNodes();
    } catch {
      this.ctx = null;
      this.sfxBus = null;
    }
    return this.ctx;
  }

  makeNoiseBuffer(ctx) {
    const length = Math.floor(ctx.sampleRate * 2);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  // ───────────────────────── 音量 / 静音 ─────────────────────────

  setBgmVolume(volume) {
    this.bgmVolume = clamp(Number(volume) || 0, 0, 1);
    for (const audio of this.players.keys()) this.applyPlayerVolume(audio);
  }

  setSfxVolume(volume) {
    this.sfxVolume = clamp(Number(volume) || 0, 0, 1);
    this.applySfxGain();
    this.applyAmbientGains();
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this.applySfxGain();
    for (const audio of this.players.keys()) this.applyPlayerVolume(audio);
    this.applyAmbientGains();
  }

  applySfxGain() {
    if (!this.sfxBus || !this.ctx) return;
    try {
      this.sfxBus.gain.setTargetAtTime(this.muted ? 0 : this.sfxVolume, this.ctx.currentTime, 0.03);
    } catch {
      /* ignore */
    }
  }

  // ───────────────────────── BGM ─────────────────────────

  /**
   * 切换 BGM，带交叉淡入淡出。name 传 null 或 'silent' 表示淡出静音。
   * 同名重复调用是幂等的。
   */
  setBgm(name, fadeMs = 1400) {
    const next = name && name !== 'silent' && BGM[name] ? name : null;
    if (next === this.currentName) {
      // 之前可能因自动播放被拦截而没有真正播放
      if (this.currentAudio) this.playAudio(this.currentAudio);
      return;
    }

    this.currentName = next;
    const old = this.currentAudio;
    this.currentAudio = null;
    if (old) this.fadePlayer(old, 0, fadeMs, () => this.disposePlayer(old));
    if (!next) return;
    if (this.missingBgm.has(next)) return;

    const audio = this.createPlayer(next);
    if (!audio) return;
    this.currentAudio = audio;
    this.players.set(audio, { gain: 0, timer: null });
    this.playAudio(audio);
    this.fadePlayer(audio, 1, Math.max(50, fadeMs));
  }

  createPlayer(name) {
    const url = bgmUrl(name);
    if (!url) return null;
    try {
      const audio = new Audio();
      audio.src = url;
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      audio.addEventListener('error', () => {
        // 本地音频缺失 / 解码失败：记入静默名单，本局不再重试
        this.missingBgm.add(name);
        if (this.currentAudio === audio) this.currentAudio = null;
        this.disposePlayer(audio);
      }, { once: true });
      this.players.set(audio, { gain: 0, timer: null });
      return audio;
    } catch {
      return null;
    }
  }

  playAudio(audio) {
    if (!this.unlocked || this.hidden || this.muted === undefined) return;
    try {
      const result = audio.play();
      if (result && typeof result.catch === 'function') {
        result.catch(() => {
          /* 自动播放被拦截或文件不可用：保持静默，等待下一次手势 / 切换 */
        });
      }
    } catch {
      /* ignore */
    }
  }

  fadePlayer(audio, targetGain, duration, onDone) {
    const entry = this.players.get(audio);
    if (!entry) {
      if (onDone) onDone();
      return;
    }
    if (entry.timer) {
      clearInterval(entry.timer);
      entry.timer = null;
    }
    const startGain = entry.gain;
    const startAt = nowMs();
    const dur = Math.max(1, duration);
    entry.timer = setInterval(() => {
      const current = this.players.get(audio);
      if (!current) return;
      const t = clamp((nowMs() - startAt) / dur, 0, 1);
      const eased = t * t * (3 - 2 * t);
      current.gain = startGain + (targetGain - startGain) * eased;
      this.applyPlayerVolume(audio);
      if (t >= 1) {
        clearInterval(current.timer);
        current.timer = null;
        if (onDone) onDone();
      }
    }, 32);
  }

  applyPlayerVolume(audio) {
    const entry = this.players.get(audio);
    if (!entry) return;
    try {
      audio.volume = clamp(entry.gain * this.bgmVolume * (this.muted ? 0 : 1), 0, 1);
    } catch {
      /* ignore */
    }
  }

  disposePlayer(audio) {
    const entry = this.players.get(audio);
    if (entry?.timer) clearInterval(entry.timer);
    this.players.delete(audio);
    try {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    } catch {
      /* ignore */
    }
    if (this.currentAudio === audio) this.currentAudio = null;
  }

  /** 页面切后台：暂停 BGM / AudioContext；回前台恢复 */
  setPageVisible(visible) {
    this.hidden = !visible;
    if (!visible) {
      for (const audio of this.players.keys()) {
        try {
          audio.pause();
        } catch {
          /* ignore */
        }
      }
      if (this.ctx?.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    } else if (this.unlocked) {
      if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
      if (this.currentAudio) this.playAudio(this.currentAudio);
    }
    this.applyAmbientGains();
  }

  // ───────────────────────── 环境声 ─────────────────────────

  createAmbientNodes() {
    if (!this.ctx || !this.noiseBuffer) return;
    const makeLoop = (type, frequency, q) => {
      const source = this.ctx.createBufferSource();
      source.buffer = this.noiseBuffer;
      source.loop = true;
      const filter = this.ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = frequency;
      filter.Q.value = q;
      const gain = this.ctx.createGain();
      gain.gain.value = 0;
      source.connect(filter).connect(gain).connect(this.ctx.destination);
      try {
        source.start();
      } catch {
        /* ignore */
      }
      return { source, filter, gain };
    };
    this.ambient.wind = makeLoop('lowpass', 480, 0.7);
    this.ambient.hum = makeLoop('lowpass', 130, 1.4);
  }

  setAmbienceMode(mode) {
    this.ambienceMode = mode === 'rooftop' || mode === 'institution' ? mode : 'none';
    this.applyAmbientGains();
  }

  setWind(level) {
    this.windLevel = clamp(Number(level) || 0, 0, 1);
    this.applyAmbientGains();
  }

  applyAmbientGains() {
    if (!this.ctx || !this.ambient.wind || !this.ambient.hum) return;
    const active = this.unlocked && !this.muted && !this.hidden;
    let windTarget = 0;
    let humTarget = 0;
    if (active && this.ambienceMode === 'rooftop') {
      windTarget = (0.1 + this.windLevel * 0.36) * this.sfxVolume;
    } else if (active && this.ambienceMode === 'institution') {
      humTarget = 0.34 * this.sfxVolume;
    }
    const t = this.ctx.currentTime;
    try {
      this.ambient.wind.gain.gain.setTargetAtTime(windTarget, t, 0.3);
      this.ambient.hum.gain.gain.setTargetAtTime(humTarget, t, 0.45);
      if (this.ambient.wind.filter) {
        this.ambient.wind.filter.frequency.setTargetAtTime(
          420 + this.windLevel * 520,
          t,
          0.35,
        );
      }
    } catch {
      /* ignore */
    }
  }

  // ───────────────────────── SFX 合成基础件 ─────────────────────────

  tone({
    type = 'sine',
    freq = 220,
    to = null,
    dur = 0.2,
    start = 0,
    gain = 0.2,
    attack = 0.008,
    filterType = null,
    filterFreq = 0,
    q = 0.8,
  }) {
    const ctx = this.ctx;
    const t = ctx.currentTime + start;
    const end = t + Math.max(0.02, dur);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(1, freq), t);
    if (to != null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), end);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + Math.max(0.002, attack));
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    let node = osc;
    if (filterType) {
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.value = filterFreq;
      filter.Q.value = q;
      node.connect(filter);
      node = filter;
    }
    node.connect(g).connect(this.sfxBus);
    osc.start(t);
    osc.stop(end + 0.04);
  }

  noise({
    dur = 0.2,
    start = 0,
    gain = 0.2,
    type = 'bandpass',
    freq = 900,
    freqTo = null,
    q = 0.8,
    attack = 0.006,
  }) {
    const ctx = this.ctx;
    const t = ctx.currentTime + start;
    const end = t + Math.max(0.02, dur);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(Math.max(20, freq), t);
    if (freqTo != null) filter.frequency.exponentialRampToValueAtTime(Math.max(20, freqTo), end);
    filter.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + Math.max(0.002, attack));
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    src.connect(filter).connect(g).connect(this.sfxBus);
    src.start(t, Math.random() * 1.4);
    src.stop(end + 0.04);
  }

  /** 播放合成音效；任何失败都静默吞掉，绝不阻塞剧情 */
  sfx(name) {
    if (!this.unlocked || this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    try {
      switch (name) {
        case 'tap':
          this.tone({ type: 'sine', freq: 880, to: 520, dur: 0.045, gain: 0.07 });
          break;

        case 'slap':
          // 爆音 = 高频掌风 + 中频裂响 + 低频重击
          this.noise({ dur: 0.075, gain: 0.8, type: 'highpass', freq: 2200 });
          this.noise({ dur: 0.2, gain: 0.85, type: 'bandpass', freq: 1500, freqTo: 320, q: 0.6 });
          this.tone({ type: 'sine', freq: 168, to: 44, dur: 0.34, gain: 1.1, attack: 0.004 });
          break;

        case 'message':
          // 两声短促的震动
          [0, 0.21].forEach((offset) => {
            this.tone({
              type: 'square', freq: 138, dur: 0.14, start: offset, gain: 0.14,
              filterType: 'lowpass', filterFreq: 520, q: 1.2,
            });
            this.tone({ type: 'sine', freq: 69, dur: 0.14, start: offset, gain: 0.22 });
          });
          break;

        case 'electric':
          this.tone({
            type: 'sawtooth', freq: 96, to: 118, dur: 0.46, gain: 0.14,
            filterType: 'bandpass', filterFreq: 880, q: 0.8,
          });
          this.tone({
            type: 'square', freq: 982, to: 1100, dur: 0.3, start: 0.02, gain: 0.035,
            filterType: 'bandpass', filterFreq: 2100, q: 1.2,
          });
          this.noise({ dur: 0.5, gain: 0.3, type: 'bandpass', freq: 2900, freqTo: 1700, q: 1.1 });
          this.noise({ dur: 0.16, gain: 0.16, type: 'highpass', freq: 3600, start: 0.36 });
          break;

        case 'wind':
          this.noise({ dur: 2.3, gain: 0.35, type: 'lowpass', freq: 280, freqTo: 1150, q: 0.7, attack: 0.8 });
          break;

        case 'heartbeat':
          this.tone({ type: 'sine', freq: 70, to: 43, dur: 0.18, gain: 0.62, attack: 0.008 });
          this.tone({ type: 'sine', freq: 62, to: 39, dur: 0.22, start: 0.27, gain: 0.46, attack: 0.008 });
          this.tone({ type: 'sine', freq: 66, to: 41, dur: 0.15, start: 0.8, gain: 0.32, attack: 0.01 });
          break;

        case 'door':
          this.tone({ type: 'sine', freq: 96, to: 37, dur: 0.38, gain: 0.7, attack: 0.004 });
          this.noise({ dur: 0.1, gain: 0.35, type: 'lowpass', freq: 680, q: 0.7 });
          this.tone({
            type: 'sawtooth', freq: 190, to: 92, dur: 0.42, start: 0.05, gain: 0.08,
            filterType: 'bandpass', filterFreq: 760, q: 2.2,
          });
          break;

        case 'suitcase':
          for (let i = 0; i < 14; i += 1) {
            this.noise({
              dur: 0.05, gain: 0.14 + (i % 3) * 0.02, start: i * 0.082,
              type: 'bandpass', freq: 330 + (i % 4) * 55, q: 1.6, attack: 0.004,
            });
          }
          this.tone({
            type: 'triangle', freq: 92, to: 74, dur: 1.18, gain: 0.075,
            filterType: 'lowpass', filterFreq: 360, q: 0.6, attack: 0.05,
          });
          break;

        case 'static':
          this.noise({ dur: 0.65, gain: 0.2, type: 'bandpass', freq: 3100, freqTo: 2500, q: 0.5 });
          for (let i = 0; i < 4; i += 1) {
            this.noise({ dur: 0.035, gain: 0.12, start: 0.08 + i * 0.13, type: 'highpass', freq: 4200 });
          }
          break;

        default:
          break;
      }
    } catch {
      /* 合成失败：静默 */
    }
  }
}

export { BGM };
