// ============================================================
//  合成効果音（Web Audio）。駒音・王手・成り・ガチャ等すべて本作オリジナル。
// ============================================================
export class SynthSFX {
  constructor(ctx, out, reverb) {
    this.ctx = ctx; this.out = out; this.reverb = reverb;
    const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noise = b;
  }
  _dest(wet = 0) {
    const g = this.ctx.createGain(); g.connect(this.out);
    if (wet > 0) { const s = this.ctx.createGain(); s.gain.value = wet; g.connect(s).connect(this.reverb); }
    return g;
  }
  _tone(type, f0, f1, t, dur, gain, dest, attack = 0.003) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(dest); o.start(t); o.stop(t + dur + 0.05);
  }
  _noise(t, dur, gain, type, f0, f1, q, dest) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = type; f.Q.value = q || 1;
    f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(dest); s.start(t, Math.random() * 0.4); s.stop(t + dur + 0.02);
  }
  play(name, opts = {}) {
    const c = this.ctx, t = c.currentTime + 0.005, v = opts.vol ?? 1;
    const fn = this[`_${name}`];
    if (fn) fn.call(this, t, v, opts); else this._click(t, v);
  }
  // --- 駒音「パチッ」: 木の打撃（ノイズのバンドパス＋低域の胴鳴り）
  _place(t, v, o) {
    const d = this._dest(0.15), p = o.power ?? 1;
    this._noise(t, 0.045, 0.9 * v * p, 'bandpass', 2600, 1800, 3, d);
    this._noise(t, 0.012, 0.6 * v * p, 'highpass', 5000, 0, 1, d);
    this._tone('sine', 210, 120, t, 0.09, 0.5 * v * p, d);
    this._tone('triangle', 820, 600, t, 0.03, 0.12 * v, d);
  }
  _drop(t, v) { this._place(t, v * 0.8, { power: 0.8 }); }
  _select(t, v) { const d = this._dest(0.1); this._tone('sine', 1200, 1500, t, 0.06, 0.12 * v, d); this._noise(t, 0.02, 0.15 * v, 'bandpass', 3000, 0, 2, d); }
  _cancel(t, v) { const d = this._dest(); this._tone('sine', 700, 450, t, 0.08, 0.1 * v, d); }
  _click(t, v) { const d = this._dest(); this._tone('square', 900, 700, t, 0.04, 0.05 * v, d); }
  _ui(t, v) { const d = this._dest(0.1); this._tone('sine', 880, 1320, t, 0.07, 0.12 * v, d); }
  _back(t, v) { const d = this._dest(0.1); this._tone('sine', 900, 600, t, 0.08, 0.1 * v, d); }
  _error(t, v) { const d = this._dest(); this._tone('square', 220, 180, t, 0.15, 0.08 * v, d); this._tone('square', 180, 150, t + 0.12, 0.15, 0.08 * v, d); }
  _capture(t, v) {
    this._place(t, v * 1.1, { power: 1.2 });
    const d = this._dest(0.3);
    this._noise(t + 0.02, 0.35, 0.25 * v, 'bandpass', 600, 4000, 2, d);
    this._tone('triangle', 400, 900, t + 0.05, 0.25, 0.08 * v, d);
  }
  _promote(t, v) {
    const d = this._dest(0.5);
    this._noise(t, 0.6, 0.3 * v, 'bandpass', 400, 6000, 3, d);
    [0, 4, 7, 12, 16].forEach((s, i) => this._tone('sine', 523 * Math.pow(2, s / 12), 0, t + 0.08 * i, 0.7, 0.12 * v, d));
    this._tone('triangle', 1046, 2093, t + 0.4, 0.5, 0.06 * v, d);
  }
  _check(t, v) {
    const d = this._dest(0.35);
    this._tone('sine', 140, 45, t, 0.5, 0.8 * v, d);
    this._noise(t, 0.3, 0.4 * v, 'lowpass', 1200, 200, 1, d);
    this._tone('sawtooth', 311, 300, t + 0.02, 0.35, 0.08 * v, d);
    this._tone('sawtooth', 440, 430, t + 0.02, 0.35, 0.07 * v, d);
  }
  _cutin(t, v) {
    const d = this._dest(0.3);
    this._noise(t, 0.35, 0.35 * v, 'bandpass', 300, 5000, 1.5, d);
    this._tone('sine', 100, 50, t + 0.3, 0.35, 0.6 * v, d);
    this._noise(t + 0.3, 0.2, 0.3 * v, 'lowpass', 2000, 300, 1, d);
  }
  _skill(t, v) {
    const d = this._dest(0.6);
    [0, 3, 7, 10, 12, 15, 19, 24].forEach((s, i) => this._tone('triangle', 392 * Math.pow(2, s / 12), 0, t + i * 0.05, 0.5, 0.08 * v, d));
    this._noise(t, 0.8, 0.15 * v, 'highpass', 3000, 9000, 1, d);
  }
  _sparkle(t, v) {
    const d = this._dest(0.6);
    for (let i = 0; i < 6; i++) this._tone('sine', 1800 + Math.random() * 2400, 0, t + i * 0.045, 0.25, 0.05 * v, d);
  }
  _coin(t, v) { const d = this._dest(0.2); this._tone('square', 988, 0, t, 0.08, 0.06 * v, d); this._tone('square', 1319, 0, t + 0.08, 0.25, 0.06 * v, d); }
  _levelup(t, v) {
    const d = this._dest(0.5);
    [0, 4, 7, 12].forEach((s, i) => this._tone('square', 523 * Math.pow(2, s / 12), 0, t + i * 0.09, 0.3, 0.05 * v, d));
    this._sparkle(t + 0.35, v);
  }
  _cardflip(t, v) { const d = this._dest(0.2); this._noise(t, 0.18, 0.3 * v, 'bandpass', 1500, 5000, 1, d); }
  _rare(t, v) {
    const d = this._dest(0.7);
    for (let i = 0; i < 12; i++) this._tone('sine', 1046 * Math.pow(2, ((i * 5) % 24) / 12), 0, t + i * 0.06, 0.6, 0.06 * v, d);
    this._tone('sine', 130, 65, t, 0.8, 0.5 * v, d);
  }
  _gacha(t, v) {
    const d = this._dest(0.4);
    for (let i = 0; i < 14; i++) this._tone('triangle', 300 + i * 60, 0, t + i * 0.07, 0.08, 0.06 * v, d);
  }
  _whoosh(t, v) { const d = this._dest(0.2); this._noise(t, 0.4, 0.3 * v, 'bandpass', 500, 3000, 1, d); }
  _tick(t, v) { const d = this._dest(); this._tone('square', 1500, 0, t, 0.03, 0.05 * v, d); }
  _impact(t, v) {
    const d = this._dest(0.4);
    this._tone('sine', 90, 35, t, 0.7, 0.9 * v, d);
    this._noise(t, 0.5, 0.5 * v, 'lowpass', 3000, 100, 1, d);
  }
  _win(t, v) { this._sparkle(t, v); this._impact(t, v * 0.6); }
  _lose(t, v) { const d = this._dest(0.4); this._tone('sawtooth', 220, 110, t, 0.9, 0.08 * v, d); }
  _petal(t, v) { const d = this._dest(0.6); this._tone('sine', 2200, 2600, t, 0.2, 0.03 * v, d); }
  _typing(t, v) { const d = this._dest(); this._tone('square', 1200 + Math.random() * 300, 0, t, 0.02, 0.015 * v, d); }
}
