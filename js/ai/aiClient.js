// ============================================================
//  AIClient: Worker とのやりとり（Promise化）。Worker が使えない環境では
//  メインスレッドで同じエンジンを動かすフォールバック付き。
// ============================================================
import { Position, usiToMove } from '../shogi/position.js';

export class AIClient {
  constructor() {
    this.seq = 0;
    this.pending = new Map();
    this.worker = null;
    try {
      this.worker = new Worker(new URL('./ai.worker.js', import.meta.url), { type: 'module' });
      this.worker.onmessage = (e) => this._onMessage(e.data);
      this.worker.onerror = (e) => { console.warn('[ai] worker error, fallback', e.message); this.worker = null; };
    } catch (e) {
      console.warn('[ai] worker unavailable', e);
    }
  }

  _onMessage(d) {
    const p = this.pending.get(d.id);
    if (!p) return;
    if (d.type === 'progress') { p.onProgress && p.onProgress(d.done, d.total); return; }
    this.pending.delete(d.id);
    if (d.type === 'error') p.reject(new Error(d.error)); else p.resolve(d.result);
  }

  _call(msg, onProgress) {
    if (!this.worker) return this._fallback(msg, onProgress);
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject, onProgress });
      this.worker.postMessage({ ...msg, id });
    });
  }

  async _fallback(msg, onProgress) {
    const { Engine, solveMate } = await import('./search.js');
    this._engine = this._engine || new Engine();
    const pos = new Position(msg.sfen);
    for (const u of msg.moves || []) pos.makeMove(usiToMove(u));
    await new Promise((r) => setTimeout(r, 30));
    if (msg.type === 'search') return this._engine.search(pos, msg.opts);
    if (msg.type === 'mate') return solveMate(pos, msg.maxPly, msg.timeMs);
    if (msg.type === 'analyze') {
      const p = new Position(msg.sfen); const out = [];
      for (let i = 0; i <= msg.moves.length; i++) {
        if (msg.positions && msg.positions[i]) p.setSfen(msg.positions[i]);
        else if (i > 0) p.makeMove(usiToMove(msg.moves[i - 1]));
        const r = p.hasLegalMove() ? this._engine.search(p, { maxDepth: msg.depth, timeMs: msg.timeMs }) : { score: -30000, pv: [] };
        out.push({ ply: i, side: p.side, score: r.bestScore ?? r.score, blackScore: p.side === 0 ? r.score : -r.score, best: r.bestUsi || null, pv: r.pv });
        onProgress && onProgress(i + 1, msg.moves.length + 1);
        await new Promise((res) => setTimeout(res, 0));
      }
      return out;
    }
    return null;
  }

  search(sfen, moves, opts) { return this._call({ type: 'search', sfen, moves, opts }); }
  analyze(sfen, moves, { timeMs = 350, depth = 4, positions = null } = {}, onProgress) {
    return this._call({ type: 'analyze', sfen, moves, timeMs, depth, positions }, onProgress);
  }
  mate(sfen, moves, maxPly = 7, timeMs = 3000) { return this._call({ type: 'mate', sfen, moves, maxPly, timeMs }); }
}

// 解析結果から各手の評価（損失）と分類を計算
export function classifyAnalysis(analysis, moves) {
  const res = [];
  for (let i = 0; i < moves.length; i++) {
    const a = analysis[i], b = analysis[i + 1];
    const best = a.score;            // 手番側視点の最善評価
    const played = -b.score;         // 指した後の相手視点評価を反転
    const MATE = 29000;
    let loss = Math.max(0, best - played);
    if (best > MATE && played > MATE) loss = 0;
    if (Math.abs(best) > MATE || Math.abs(played) > MATE) loss = Math.min(loss, 3000);
    let cls = 'good', label = '好手';
    if (a.best === moves[i] || loss < 8) { cls = 'best'; label = '最善'; }
    else if (loss < 80) { cls = 'good'; label = '好手'; }
    else if (loss < 250) { cls = 'ok'; label = '普通'; }
    else if (loss < 600) { cls = 'dubious'; label = '疑問手'; }
    else { cls = 'blunder'; label = '悪手'; }
    res.push({ ply: i + 1, side: a.side, loss, cls, label, best: a.best, bestPv: a.pv, blackScore: b.blackScore });
  }
  return res;
}
