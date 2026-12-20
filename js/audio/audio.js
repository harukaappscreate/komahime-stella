// ============================================================
//  AudioManager: マスター/BGM/SFX/ボイスのミキサー
//  - BGM: assets/audio/bgm/<theme>.(mp3|ogg) があれば再生、無ければ手続き生成
//  - SFX: assets/audio/sfx/<name>.(mp3|ogg|wav) があれば再生、無ければ合成音
//  - Voice: assets/voices/<charId>/<key>.mp3 （ElevenLabs 生成物）
// ============================================================
import { ProceduralBGM } from './bgm.js';
import { SynthSFX } from './sfx.js';
import { DATA } from '../core/data.js';

class AudioManager {
  constructor() {
    this.ctx = null;
    this.vol = { master: 1, bgm: 0.55, sfx: 0.8, voice: 1 };
    this.currentTheme = null;
    this.fileBgm = null;
    this.buffers = new Map();
    this.duckLevel = 1;
  }

  init() {
    if (this.ctx || !this.unlocked) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    const c = this.ctx;
    this.master = c.createGain();
    this.comp = c.createDynamicsCompressor();
    this.comp.threshold.value = -14; this.comp.ratio.value = 4;
    this.master.connect(this.comp).connect(c.destination);
    this.bgmGain = c.createGain(); this.bgmGain.connect(this.master);
    this.sfxGain = c.createGain(); this.sfxGain.connect(this.master);
    this.voiceGain = c.createGain(); this.voiceGain.connect(this.master);
    // 簡易リバーブ（BGM・SFX 共通の送り）
    this.reverb = c.createConvolver();
    this.reverb.buffer = this._impulse(2.2, 2.5);
    this.reverbGain = c.createGain(); this.reverbGain.gain.value = 0.22;
    this.reverb.connect(this.reverbGain).connect(this.master);
    this.bgm = new ProceduralBGM(c, this.bgmGain, this.reverb);
    this.sfx = new SynthSFX(c, this.sfxGain, this.reverb);
    this.applyVolumes();
  }

  unlock() {
    this.unlocked = true;
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    if (this.pendingTheme) { const t = this.pendingTheme; this.pendingTheme = null; this.currentTheme = null; this.playBgm(t); }
  }

  _impulse(sec, decay) {
    const c = this.ctx, len = c.sampleRate * sec;
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  setVolumes(v) { Object.assign(this.vol, v); this.applyVolumes(); }
  applyVolumes() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.vol.master, t, 0.05);
    this.bgmGain.gain.setTargetAtTime(this.vol.bgm * 0.5 * this.duckLevel, t, 0.08);
    this.sfxGain.gain.setTargetAtTime(this.vol.sfx * 0.9, t, 0.05);
    this.voiceGain.gain.setTargetAtTime(this.vol.voice, t, 0.05);
    if (this.fileBgm) this.fileBgm.volume = Math.min(1, this.vol.bgm * this.vol.master * this.duckLevel);
  }
  duck(on) { this.duckLevel = on ? 0.35 : 1; this.applyVolumes(); }

  _findFile(dir, name) {
    const list = DATA.manifest[dir] || [];
    for (const ext of ['mp3', 'ogg', 'wav', 'm4a']) {
      const p = `assets/audio/${dir}/${name}.${ext}`;
      if (list.includes(p)) return p;
    }
    return null;
  }

  playBgm(theme) {
    if (!this.unlocked) { this.pendingTheme = theme; return; }
    this.init();
    if (!this.ctx || this.currentTheme === theme) return;
    this.currentTheme = theme;
    const file = this._findFile('bgm', theme);
    if (this.fileBgm) { const old = this.fileBgm; fadeOutEl(old); this.fileBgm = null; }
    if (file) {
      this.bgm.stop();
      const a = new Audio(file); a.loop = true; a.volume = 0;
      a.play().catch(() => {});
      this.fileBgm = a;
      fadeInEl(a, Math.min(1, this.vol.bgm * this.vol.master));
    } else {
      this.bgm.play(theme);
    }
  }
  stopBgm() { this.currentTheme = null; this.bgm?.stop(); if (this.fileBgm) { fadeOutEl(this.fileBgm); this.fileBgm = null; } }
  // 一時的なジングル（勝利・敗北など）
  jingle(name) { this.init(); if (!this.ctx) return; this.bgm.jingle(name); }

  async play(name, opts = {}) {
    this.init();
    if (!this.ctx) return;
    const file = this._findFile('sfx', name);
    if (file) {
      try {
        let buf = this.buffers.get(file);
        if (!buf) { buf = await this.ctx.decodeAudioData(await (await fetch(file)).arrayBuffer()); this.buffers.set(file, buf); }
        const s = this.ctx.createBufferSource(); s.buffer = buf;
        const g = this.ctx.createGain(); g.gain.value = opts.vol ?? 1;
        s.connect(g).connect(this.sfxGain); s.start();
        return;
      } catch (e) { /* フォールバック */ }
    }
    this.sfx.play(name, opts);
  }
}

function fadeInEl(a, target) {
  let v = 0; const id = setInterval(() => { v = Math.min(target, v + target / 20); a.volume = v; if (v >= target) clearInterval(id); }, 50);
}
function fadeOutEl(a) {
  const id = setInterval(() => { a.volume = Math.max(0, a.volume - 0.06); if (a.volume <= 0) { clearInterval(id); a.pause(); } }, 50);
}

export const audio = new AudioManager();
