// ============================================================
//  AI Web Worker: 探索・棋譜解析・詰み探索をメインスレッド外で実行
// ============================================================
import { Position, usiToMove, moveToUsi } from '../shogi/position.js';
import { Engine, solveMate, MATE } from './search.js';
import { START_SFEN } from '../shogi/constants.js';

const engine = new Engine();

function build(sfen, moves) {
  const pos = new Position(sfen || START_SFEN);
  for (const u of moves || []) pos.makeMove(usiToMove(u));
  return pos;
}

self.onmessage = (e) => {
  const { type, id } = e.data;
  try {
    if (type === 'search') {
      const pos = build(e.data.sfen, e.data.moves);
      const r = engine.search(pos, e.data.opts || {});
      self.postMessage({ type: 'result', id, result: r });
    } else if (type === 'analyze') {
      const { sfen, moves, timeMs = 400, depth = 4, positions = null } = e.data;
      let pos = new Position(sfen || START_SFEN);
      const out = [];
      engine.clearTT();
      for (let i = 0; i <= moves.length; i++) {
        if (positions && positions[i]) pos = new Position(positions[i]);
        else if (i > 0) pos.makeMove(usiToMove(moves[i - 1]));
        let r;
        if (!pos.hasLegalMove()) r = { score: -MATE, bestUsi: null, pv: [] };
        else r = engine.search(pos, { maxDepth: depth, timeMs });
        // score は手番側視点 → 先手視点に変換
        const blackScore = pos.side === 0 ? r.score : -r.score;
        out.push({ ply: i, side: pos.side, score: r.bestScore ?? r.score, blackScore, best: r.bestUsi || r.usi || null, pv: r.pv || [] });
        self.postMessage({ type: 'progress', id, done: i + 1, total: moves.length + 1 });
      }
      self.postMessage({ type: 'result', id, result: out });
    } else if (type === 'mate') {
      const pos = build(e.data.sfen, e.data.moves);
      self.postMessage({ type: 'result', id, result: solveMate(pos, e.data.maxPly || 7, e.data.timeMs || 3000) });
    } else if (type === 'clear') {
      engine.clearTT();
      self.postMessage({ type: 'result', id, result: true });
    }
  } catch (err) {
    self.postMessage({ type: 'error', id, error: String(err && err.stack || err) });
  }
};
