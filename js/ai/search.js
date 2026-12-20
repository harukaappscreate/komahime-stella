// ============================================================
//  探索エンジン: 反復深化 αβ (PVS) + 置換表 + 静止探索
//  + ヌルムーブ / LMR / キラー / ヒストリ
//  強さ調整用にルート手の「ゆらぎ(noise)」を持つ
// ============================================================
import {
  BLACK, FU, OU, PIECE_VALUE, mFrom, mTo, mPromo, mIsDrop, mDropType, DROP_BASE,
} from '../shogi/constants.js';
import { Position, moveToUsi } from '../shogi/position.js';
import { evaluate } from './evaluate.js';

export const MATE = 30000;
const INF = 32000;
const MAX_PLY = 64;
const TT_BITS = 19, TT_SIZE = 1 << TT_BITS, TT_MASK = TT_SIZE - 1;
const EXACT = 0, LOWER = 1, UPPER = 2;

class StopSearch extends Error {}

export class Engine {
  constructor() {
    this.ttKey = new Int32Array(TT_SIZE);
    this.ttMove = new Int32Array(TT_SIZE);
    this.ttScore = new Int32Array(TT_SIZE);
    this.ttDepth = new Int8Array(TT_SIZE);
    this.ttFlag = new Int8Array(TT_SIZE);
    this.moves = []; this.scores = [];
    for (let i = 0; i < MAX_PLY + 16; i++) { this.moves.push(new Int32Array(700)); this.scores.push(new Int32Array(700)); }
    this.killers = new Int32Array((MAX_PLY + 16) * 2);
    this.history = new Int32Array(128 * 81);
    this.nodes = 0;
    this.deadline = 0;
    this.stopped = false;
  }

  clearTT() { this.ttKey.fill(0); this.ttMove.fill(0); this.ttDepth.fill(0); }

  // opts: {maxDepth, timeMs, noise, noDrops, rng, onInfo}
  search(pos, opts = {}) {
    const maxDepth = opts.maxDepth || 4;
    const timeMs = opts.timeMs || 1500;
    const noise = opts.noise || 0;
    const rng = opts.rng || Math.random;
    this.nodes = 0; this.stopped = false;
    this.deadline = Date.now() + timeMs;
    this.history.fill(0); this.killers.fill(0);
    this.rootPly = pos.ply;
    this.pos = pos;

    // ルート合法手
    const buf = new Int32Array(700);
    const n = pos.generate(buf, false, false, !!opts.noDrops);
    let root = [];
    for (let i = 0; i < n; i++) {
      const m = buf[i];
      pos.makeMove(m);
      let ok = pos.isLegalAfterMake();
      if (ok && mIsDrop(m) && mDropType(m) === FU && pos.inCheck(pos.side) && !pos.hasLegalMove()) ok = false;
      pos.unmakeMove();
      if (ok) root.push({ m, score: -INF, exact: false });
    }
    if (!root.length) return { move: 0, usi: 'resign', score: -MATE, depth: 0, nodes: 0, pv: [] };
    const onlyMove = root.length === 1;

    // 初期並べ替え（静的）
    for (const r of root) r.order = this.orderScore(pos, r.m, 0, 0);
    root.sort((a, b) => b.order - a.order);

    let best = root[0], completedDepth = 0;
    const margin = Math.max(0, noise * 2.5);
    for (let depth = 1; depth <= maxDepth; depth++) {
      try {
        let alpha = -INF;
        for (let i = 0; i < root.length; i++) {
          const r = root[i];
          pos.makeMove(r.m);
          let s;
          const lower = i === 0 ? -INF : Math.max(-INF, alpha - margin);
          if (i === 0 || margin > 0) {
            s = -this.alphaBeta(pos, depth - 1, -INF, -lower, 1, true);
          } else {
            s = -this.alphaBeta(pos, depth - 1, -alpha - 1, -alpha, 1, true);
            if (s > alpha) s = -this.alphaBeta(pos, depth - 1, -INF, -alpha, 1, true);
          }
          pos.unmakeMove();
          r.score = s; r.exact = s > lower;
          if (s > alpha) alpha = s;
        }
        root.sort((a, b) => b.score - a.score);
        best = root[0];
        completedDepth = depth;
        if (opts.onInfo) opts.onInfo({ depth, score: best.score, nodes: this.nodes, usi: moveToUsi(best.m) });
        if (Math.abs(best.score) > MATE - 100) break; // 詰みを発見
        if (onlyMove && depth >= 3) break;
        if (Date.now() > this.deadline - (timeMs * 0.45)) break; // 次の深さは間に合わない見込み
      } catch (e) {
        if (!(e instanceof StopSearch)) throw e;
        // 途中打ち切り: 未完了の反復は捨てる
        while (pos.ply > this.rootPly) pos.unmakeMove();
        break;
      }
    }

    // ゆらぎ付き選択（弱いレベル用）
    let chosen = best;
    if (noise > 0 && Math.abs(best.score) < MATE - 100) {
      let bestNoisy = -Infinity;
      for (const r of root) {
        if (!r.exact && r !== best) continue;
        if (r.score < best.score - margin) continue;
        const g = gaussian(rng) * noise;
        const v = r.score + g;
        if (v > bestNoisy) { bestNoisy = v; chosen = r; }
      }
    }
    const pv = this.extractPV(pos, chosen.m);
    return {
      move: chosen.m, usi: moveToUsi(chosen.m), score: chosen.score, bestScore: best.score,
      bestUsi: moveToUsi(best.m), depth: completedDepth, nodes: this.nodes, pv,
    };
  }

  extractPV(pos, first) {
    const pv = [moveToUsi(first)];
    pos.makeMove(first);
    let count = 1;
    for (let i = 0; i < 8; i++) {
      const idx = pos.hashLo & TT_MASK;
      if (this.ttKey[idx] !== pos.hashHi || !this.ttMove[idx]) break;
      const m = this.ttMove[idx];
      if (!pos.legalMoves().includes(m)) break;
      pv.push(moveToUsi(m));
      pos.makeMove(m); count++;
    }
    while (count-- > 0) pos.unmakeMove();
    return pv;
  }

  orderScore(pos, m, ply, ttMove) {
    if (m === ttMove) return 1 << 24;
    const to = mTo(m);
    let s = 0;
    if (mIsDrop(m)) {
      s = 0;
    } else {
      const from = mFrom(m);
      const cap = pos.board[to];
      const att = pos.board[from];
      if (cap) s += 100000 + PIECE_VALUE[cap & 15] * 8 - (PIECE_VALUE[att & 15] >> 4);
      if (mPromo(m)) s += 60000 + PIECE_VALUE[att & 15];
    }
    if (s === 0) {
      const k = ply * 2;
      if (this.killers[k] === m) s = 50000; else if (this.killers[k + 1] === m) s = 49000;
      else s = this.history[(m & 127) * 81 + to];
    }
    return s;
  }

  checkTime() {
    if ((++this.nodes & 2047) === 0 && Date.now() > this.deadline) { this.stopped = true; throw new StopSearch(); }
  }

  alphaBeta(pos, depth, alpha, beta, ply, allowNull) {
    this.checkTime();
    const inCheck = pos.inCheck(pos.side);
    if (inCheck && ply < MAX_PLY - 8) depth++;
    if (depth <= 0) return this.quiesce(pos, alpha, beta, ply, 0);
    if (ply >= MAX_PLY - 4) return evaluate(pos);
    if (pos.isRepeated(Math.max(0, pos.ply - 24))) return 0;

    // 置換表
    const idx = pos.hashLo & TT_MASK;
    let ttMove = 0;
    if (this.ttKey[idx] === pos.hashHi) {
      ttMove = this.ttMove[idx];
      if (this.ttDepth[idx] >= depth) {
        const s = this.ttScore[idx], f = this.ttFlag[idx];
        if (f === EXACT) return s;
        if (f === LOWER && s >= beta) return s;
        if (f === UPPER && s <= alpha) return s;
      }
    }

    // ヌルムーブ枝刈り
    if (allowNull && !inCheck && depth >= 3 && beta < MATE - 200) {
      const stand = evaluate(pos);
      if (stand >= beta) {
        pos.makeNull();
        const s = -this.alphaBeta(pos, depth - 3, -beta, -beta + 1, ply + 1, false);
        pos.unmakeNull();
        if (s >= beta) return beta;
      }
    }

    const moves = this.moves[ply], scores = this.scores[ply];
    const n = pos.generate(moves, false);
    for (let i = 0; i < n; i++) scores[i] = this.orderScore(pos, moves[i], ply, ttMove);

    let legal = 0, bestScore = -INF, bestMove = 0;
    const origAlpha = alpha;
    for (let i = 0; i < n; i++) {
      // 選択ソート
      let bi = i;
      for (let j = i + 1; j < n; j++) if (scores[j] > scores[bi]) bi = j;
      const m = moves[bi]; moves[bi] = moves[i]; moves[i] = m;
      const sc = scores[bi]; scores[bi] = scores[i]; scores[i] = sc;

      const quiet = sc < 49000 && sc !== (1 << 24);
      pos.makeMove(m);
      if (!pos.isLegalAfterMake()) { pos.unmakeMove(); continue; }
      legal++;
      let s;
      if (legal === 1) {
        s = -this.alphaBeta(pos, depth - 1, -beta, -alpha, ply + 1, true);
      } else {
        let red = 0;
        if (quiet && depth >= 3 && legal > 4 && !inCheck) {
          red = legal > 12 ? 2 : 1;
          if (pos.inCheck(pos.side)) red = 0;
        }
        s = -this.alphaBeta(pos, depth - 1 - red, -alpha - 1, -alpha, ply + 1, true);
        if (s > alpha && (red || s < beta)) s = -this.alphaBeta(pos, depth - 1, -beta, -alpha, ply + 1, true);
      }
      pos.unmakeMove();
      if (s > bestScore) {
        bestScore = s; bestMove = m;
        if (s > alpha) {
          alpha = s;
          if (s >= beta) {
            if (quiet) {
              const k = ply * 2;
              if (this.killers[k] !== m) { this.killers[k + 1] = this.killers[k]; this.killers[k] = m; }
              this.history[(m & 127) * 81 + mTo(m)] += depth * depth;
            }
            break;
          }
        }
      }
    }
    if (!legal) {
      // 打ち歩詰めは反則 → 直前に歩を打った側の負け
      const lm = pos.lastMove();
      if (inCheck && lm && mIsDrop(lm) && mDropType(lm) === FU) return MATE - ply;
      return -MATE + ply;
    }
    this.ttKey[idx] = pos.hashHi; this.ttMove[idx] = bestMove; this.ttScore[idx] = bestScore;
    this.ttDepth[idx] = depth;
    this.ttFlag[idx] = bestScore >= beta ? LOWER : bestScore > origAlpha ? EXACT : UPPER;
    return bestScore;
  }

  quiesce(pos, alpha, beta, ply, qd) {
    this.checkTime();
    const stand = evaluate(pos);
    if (stand >= beta) return stand;
    if (stand > alpha) alpha = stand;
    if (qd >= 6 || ply >= MAX_PLY - 2) return stand;
    const moves = this.moves[ply], scores = this.scores[ply];
    const n = pos.generate(moves, false, true);
    for (let i = 0; i < n; i++) scores[i] = this.orderScore(pos, moves[i], ply, 0);
    for (let i = 0; i < n; i++) {
      let bi = i;
      for (let j = i + 1; j < n; j++) if (scores[j] > scores[bi]) bi = j;
      const m = moves[bi]; moves[bi] = moves[i]; moves[i] = m;
      const sc = scores[bi]; scores[bi] = scores[i]; scores[i] = sc;
      // デルタ枝刈り
      const cap = pos.board[mTo(m)];
      if (cap && stand + PIECE_VALUE[cap & 15] * 1.2 + 200 < alpha && !mPromo(m)) continue;
      if ((cap & 15) === OU) return MATE - ply;
      pos.makeMove(m);
      if (!pos.isLegalAfterMake()) { pos.unmakeMove(); continue; }
      const s = -this.quiesce(pos, -beta, -alpha, ply + 1, qd + 1);
      pos.unmakeMove();
      if (s >= beta) return s;
      if (s > alpha) alpha = s;
    }
    return alpha;
  }
}

function gaussian(rng) {
  let u = 0, v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// ============================================================
//  詰み探索（詰将棋・詰み判定用）: 王手のみを読む AND/OR 探索
// ============================================================
export function solveMate(pos, maxPly = 7, deadlineMs = 3000) {
  const deadline = Date.now() + deadlineMs;
  for (let d = 1; d <= maxPly; d += 2) {
    const line = [];
    const r = mateOr(pos, d, line, deadline);
    if (r) return { mate: true, ply: d, moves: line.map(moveToUsi) };
    if (Date.now() > deadline) break;
  }
  return { mate: false };
}
function checkMoves(pos) {
  const all = pos.legalMoves();
  const res = [];
  for (const m of all) {
    pos.makeMove(m);
    if (pos.inCheck(pos.side)) res.push(m);
    pos.unmakeMove();
  }
  return res;
}
function mateOr(pos, depth, line, deadline) {
  if (Date.now() > deadline) return false;
  for (const m of checkMoves(pos)) {
    pos.makeMove(m);
    const sub = [];
    const ok = mateAnd(pos, depth - 1, sub, deadline);
    pos.unmakeMove();
    if (ok) { line.length = 0; line.push(m, ...sub); return true; }
  }
  return false;
}
function mateAnd(pos, depth, line, deadline) {
  const evasions = pos.legalMoves();
  if (!evasions.length) return true;
  if (depth <= 0) return false;
  let longest = null;
  for (const m of evasions) {
    pos.makeMove(m);
    const sub = [];
    const ok = mateOr(pos, depth - 1, sub, deadline);
    pos.unmakeMove();
    if (!ok) return false;
    if (!longest || sub.length > longest.sub.length) longest = { m, sub };
  }
  line.push(longest.m, ...longest.sub);
  return true;
}

export { Position };
