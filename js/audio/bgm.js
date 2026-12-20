// ============================================================
//  手続き生成BGM（Web Audio シーケンサ）
//  すべて本作オリジナル。和風ペンタトニック＋ポップなビート。
//  テーマ定義を追加すれば曲を増やせる。
// ============================================================
const NOTE = (m) => 440 * Math.pow(2, (m - 69) / 12);

// 音階（ルートからの半音）
const SCALES = {
  yo: [0, 2, 5, 7, 9],        // 陽音階
  in: [0, 1, 5, 7, 8],        // 陰音階（緊張）
  major: [0, 2, 4, 7, 9],     // メジャーペンタ
  minor: [0, 3, 5, 7, 10],    // マイナーペンタ
};

export const THEMES = {
  title:   { bpm: 88,  root: 62, scale: 'yo',    prog: [0, 5, 3, 4], lead: 'koto',  drums: 'soft',  pad: true,  density: 0.45, seed: 11 },
  home:    { bpm: 104, root: 65, scale: 'major', prog: [0, 3, 4, 0], lead: 'bell',  drums: 'pop',   pad: true,  density: 0.5,  seed: 23 },
  story:   { bpm: 76,  root: 60, scale: 'yo',    prog: [0, 3, 5, 4], lead: 'flute', drums: 'none',  pad: true,  density: 0.35, seed: 31 },
  battle:  { bpm: 128, root: 62, scale: 'minor', prog: [0, 5, 3, 4], lead: 'koto',  drums: 'taiko', pad: true,  density: 0.6,  seed: 47 },
  climax:  { bpm: 146, root: 61, scale: 'in',    prog: [0, 1, 0, 3], lead: 'saw',   drums: 'taiko2',pad: true,  density: 0.72, seed: 59 },
  boss:    { bpm: 136, root: 57, scale: 'in',    prog: [0, 3, 1, 4], lead: 'saw',   drums: 'taiko2',pad: true,  density: 0.65, seed: 71 },
  collection: { bpm: 96, root: 67, scale: 'major', prog: [0, 4, 5, 3], lead: 'bell', drums: 'pop', pad: true, density: 0.4, seed: 83 },
  result:  { bpm: 112, root: 64, scale: 'major', prog: [0, 3, 4, 4], lead: 'bell',  drums: 'pop',   pad: true,  density: 0.5,  seed: 97 },
  ending:  { bpm: 72,  root: 60, scale: 'yo',    prog: [0, 5, 3, 4], lead: 'flute', drums: 'soft',  pad: true,  density: 0.4,  seed: 101 },
};

function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }

export class ProceduralBGM {
  constructor(ctx, out, reverb) {
    this.ctx = ctx; this.out = out; this.reverb = reverb;
    this.timer = null; this.theme = null; this.step = 0; this.nextTime = 0;
    this.bus = null;
    this.noise = this._noiseBuf();
  }
  _noiseBuf() {
    const b = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
    const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b;
  }

  play(name) {
    const th = THEMES[name] || THEMES.home;
    this.stop(0.6);
    this.theme = this._compose(th);
    this.step = 0;
    this.bus = this.ctx.createGain(); this.bus.gain.value = 0;
    this.bus.connect(this.out);
    const send = this.ctx.createGain(); send.gain.value = 0.5; this.bus.connect(send).connect(this.reverb);
    this.bus.gain.linearRampToValueAtTime(1, this.ctx.currentTime + 1.2);
    this.nextTime = this.ctx.currentTime + 0.1;
    this.timer = setInterval(() => this._schedule(), 25);
  }
  stop(fade = 0.5) {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    if (this.bus) {
      const b = this.bus, t = this.ctx.currentTime;
      b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value, t); b.gain.linearRampToValueAtTime(0, t + fade);
      setTimeout(() => b.disconnect(), fade * 1000 + 200);
      this.bus = null;
    }
  }

  // 4小節ループを作曲（シード固定で毎回同じ曲）
  _compose(th) {
    const r = rng(th.seed);
    const sc = SCALES[th.scale];
    const deg = (d, oct = 0) => th.root + sc[((d % 5) + 5) % 5] + 12 * (Math.floor(d / 5) + oct);
    const steps = 64; // 16分 × 4小節
    const melody = new Array(steps).fill(null);
    let cur = 5;
    // モチーフ（1小節）を作り、変形して4小節に
    const motif = [];
    for (let i = 0; i < 16; i++) {
      if (r() < th.density * (i % 4 === 0 ? 1.4 : i % 2 === 0 ? 0.9 : 0.5)) {
        cur += Math.round((r() - 0.5) * 3.2); cur = Math.max(2, Math.min(11, cur));
        motif.push({ i, d: cur, len: r() < 0.3 ? 4 : r() < 0.5 ? 2 : 1 });
      }
    }
    for (let bar = 0; bar < 4; bar++) {
      const shift = bar === 1 ? 1 : bar === 2 ? -1 : bar === 3 ? 2 : 0;
      for (const n of motif) {
        if (bar === 3 && n.i > 11) continue;
        melody[bar * 16 + n.i] = { m: deg(n.d + shift, 0) + 12, len: n.len };
      }
      if (bar === 3) melody[bar * 16 + 12] = { m: deg(th.prog[0] + 5, 1), len: 4 };
    }
    return { ...th, melody, deg, steps, arpSeed: r };
  }

  _schedule() {
    const th = this.theme; if (!th) return;
    const spb = 60 / th.bpm / 4; // 16分音符
    while (this.nextTime < this.ctx.currentTime + 0.12) {
      this._playStep(this.step, this.nextTime, spb);
      this.step = (this.step + 1) % th.steps;
      this.nextTime += spb;
    }
  }

  _playStep(s, t, spb) {
    const th = this.theme;
    const bar = (s / 16) | 0, i = s % 16;
    const chordDeg = th.prog[bar % th.prog.length];
    const root = th.deg(chordDeg, -1);
    // パッド（小節頭）
    if (th.pad && i === 0) {
      for (const k of [0, 2, 4]) this._pad(th.deg(chordDeg + k, 0) - 12 + 12, t, spb * 16);
    }
    // ベース
    if (th.drums === 'taiko' || th.drums === 'taiko2') {
      if (i % 4 === 0 || i === 14) this._bass(root - 12, t, spb * 1.6);
      if (i % 4 === 2 && th.drums === 'taiko2') this._bass(root, t, spb);
    } else if (th.drums !== 'none') {
      if (i === 0 || i === 6 || i === 8 || i === 11) this._bass(root - 12, t, spb * 2);
    } else if (i === 0) this._bass(root - 12, t, spb * 12);
    // アルペジオ（キラキラ）
    if (i % 2 === 0) {
      const k = [0, 2, 4, 2, 5, 4, 2, 4][(i / 2) % 8];
      this._pluck(th.deg(chordDeg + k, 1), t, 0.05, 'sine', 0.35);
    }
    // メロディ
    const n = th.melody[s];
    if (n) this._lead(th.lead, n.m, t, spb * n.len);
    // ドラム
    this._drums(th.drums, i, t);
  }

  _osc(type, freq, t, dur, gain, dest, attack = 0.005, release = 0.1) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.setTargetAtTime(0, t + Math.max(attack, dur - release), release / 3);
    o.connect(g).connect(dest || this.bus);
    o.start(t); o.stop(t + dur + release + 0.1);
    return o;
  }
  _pad(m, t, dur) {
    const c = this.ctx, f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.Q.value = 0.5;
    f.connect(this.bus);
    for (const det of [-7, 7]) { const o = this._osc('sawtooth', NOTE(m), t, dur, 0.022, f, 0.4, 0.8); o.detune.value = det; }
  }
  _bass(m, t, dur) { this._osc('triangle', NOTE(m), t, dur, 0.16, null, 0.01, 0.08); this._osc('sine', NOTE(m - 12), t, dur, 0.1, null, 0.01, 0.08); }
  _pluck(m, t, gain, type = 'triangle', dur = 0.25) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(NOTE(m), t);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.bus); o.start(t); o.stop(t + dur + 0.05);
  }
  _lead(kind, m, t, dur) {
    const c = this.ctx;
    if (kind === 'koto') {
      // 箏風: 鋭い立ち上がり＋わずかなピッチベンド
      const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
      o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(600, t + 0.4);
      o.frequency.setValueAtTime(NOTE(m) * 1.02, t); o.frequency.exponentialRampToValueAtTime(NOTE(m), t + 0.05);
      g.gain.setValueAtTime(0.13, t); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.5, dur * 1.5));
      o.connect(f).connect(g).connect(this.bus); o.start(t); o.stop(t + dur * 1.5 + 0.6);
    } else if (kind === 'bell') {
      this._pluck(m, t, 0.12, 'sine', 0.6); this._pluck(m + 12, t, 0.04, 'sine', 0.3);
    } else if (kind === 'flute') {
      const o = this._osc('sine', NOTE(m), t, dur, 0.1, null, 0.06, 0.2);
      const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5; lg.gain.value = 6;
      lfo.connect(lg).connect(o.frequency); lfo.start(t); lfo.stop(t + dur + 0.4);
    } else {
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400; f.connect(this.bus);
      this._osc('sawtooth', NOTE(m), t, dur, 0.06, f, 0.01, 0.1);
      this._osc('square', NOTE(m + 12), t, dur, 0.025, f, 0.01, 0.1);
    }
  }
  _noise(t, dur, gain, type, freq, q = 1) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.bus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  _kick(t, gain = 0.5, f0 = 120) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.18);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    o.connect(g).connect(this.bus); o.start(t); o.stop(t + 0.45);
  }
  _drums(kind, i, t) {
    if (kind === 'none') return;
    if (kind === 'soft') { if (i === 0 || i === 10) this._kick(t, 0.25, 90); if (i % 4 === 2) this._noise(t, 0.05, 0.03, 'highpass', 7000); return; }
    if (kind === 'pop') {
      if (i === 0 || i === 7 || i === 10) this._kick(t, 0.35);
      if (i === 4 || i === 12) { this._noise(t, 0.12, 0.12, 'bandpass', 1800, 0.8); }
      if (i % 2 === 0) this._noise(t, 0.04, 0.035, 'highpass', 8000);
      return;
    }
    // 太鼓系
    if (i === 0 || i === 8 || (kind === 'taiko2' && (i === 6 || i === 14))) this._kick(t, 0.55, 150);
    if (i === 4 || i === 12) { this._kick(t, 0.25, 260); this._noise(t, 0.1, 0.1, 'bandpass', 1400, 1); }
    if (i % 2 === 0 || kind === 'taiko2') this._noise(t, 0.03, 0.04, 'highpass', 9000);
    if (i === 15 && kind === 'taiko2') this._noise(t, 0.2, 0.08, 'bandpass', 700, 2);
  }

  // 単発ジングル
  jingle(name) {
    const c = this.ctx, t = c.currentTime + 0.05;
    const bus = c.createGain(); bus.gain.value = 1; bus.connect(this.out);
    const send = c.createGain(); send.gain.value = 0.6; bus.connect(send).connect(this.reverb);
    const saved = this.bus; this.bus = bus;
    const seqs = {
      win: [[72, 0, 0.15], [76, 0.15, 0.15], [79, 0.3, 0.15], [84, 0.45, 0.6], [79, 0.75, 0.15], [84, 0.9, 1.0]],
      lose: [[69, 0, 0.35], [65, 0.35, 0.35], [62, 0.7, 0.35], [57, 1.05, 1.2]],
      levelup: [[76, 0, 0.1], [79, 0.1, 0.1], [83, 0.2, 0.1], [88, 0.3, 0.5]],
      chapter: [[67, 0, 0.2], [72, 0.2, 0.2], [74, 0.4, 0.2], [79, 0.6, 0.8]],
    };
    for (const [m, dt, d] of seqs[name] || []) { this._lead('bell', m, t + dt, d); this._pluck(m - 12, t + dt, 0.08, 'triangle', d + 0.3); }
    if (name === 'win') { this._kick(t, 0.5); this._kick(t + 0.45, 0.5); this._kick(t + 0.9, 0.6); }
    this.bus = saved;
    setTimeout(() => bus.disconnect(), 4000);
  }
}
