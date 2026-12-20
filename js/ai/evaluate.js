// ============================================================
//  静的評価関数（手番側から見た評価値）
//  駒割 + 駒の働き + 玉の安全度。軽量さ優先の手作り評価。
//  ※ 拡張: evaluate() を差し替えれば NNUE 等にも置換可能
// ============================================================
import {
  BLACK, WHITE, FU, KY, KE, GI, KI, KA, HI, OU, TO, NY, NK, NG, UM, RY,
  PIECE_VALUE, HAND_VALUE,
} from '../shogi/constants.js';

const DIST = new Int8Array(81 * 81);
for (let a = 0; a < 81; a++) for (let b = 0; b < 81; b++) {
  DIST[a * 81 + b] = Math.max(Math.abs(((a / 9) | 0) - ((b / 9) | 0)), Math.abs((a % 9) - (b % 9)));
}
export { DIST };

// 玉周辺への攻め駒の重み
const ATK_W = [0, 3, 4, 6, 9, 9, 10, 12, 0, 9, 9, 9, 9, 16, 18];
const DEF_W = [0, 1, 1, 1, 7, 9, 3, 2, 0, 5, 5, 5, 6, 8, 5];

export function evaluate(pos) {
  const b = pos.board;
  const kB = pos.kingSq[BLACK], kW = pos.kingSq[WHITE];
  let mat = 0, posi = 0;
  let atkOnW = 0, atkOnB = 0, defB = 0, defW = 0;
  for (let sq = 0; sq < 81; sq++) {
    const p = b[sq];
    if (!p) continue;
    const t = p & 15, c = p >> 4;
    const row = (sq / 9) | 0;
    const rel = c === BLACK ? row : 8 - row; // 0 = 敵陣最奥
    const sgn = c === BLACK ? 1 : -1;
    if (t !== OU) mat += sgn * PIECE_VALUE[t];
    const ownK = c === BLACK ? kB : kW, oppK = c === BLACK ? kW : kB;
    let v = 0;
    switch (t) {
      case FU: v += (6 - rel) * 3; break;
      case KY: case KE: v += rel <= 2 ? 8 : 0; break;
      case GI: case KI:
        if (ownK >= 0) { const d = DIST[sq * 81 + ownK]; if (d <= 2) v += 28 - d * 6; }
        break;
      case KA: v += 10; break;
      case HI: v += rel <= 2 ? 40 : 0; break;
      case OU: {
        // 序中盤は自陣奥・端寄りを好む
        v += (rel - 5) * 14;
        const col = sq % 9;
        v += Math.abs(col - 4) * 6;
        break;
      }
      default: // 成駒・馬龍
        if (oppK >= 0) v += (9 - DIST[sq * 81 + oppK]) * (t >= UM ? 9 : 5);
    }
    if (oppK >= 0 && t !== OU) {
      const d = DIST[sq * 81 + oppK];
      if (d <= 2) { const w = ATK_W[t] * (3 - d); if (c === BLACK) atkOnW += w; else atkOnB += w; }
    }
    if (ownK >= 0 && t !== OU) {
      const d = DIST[sq * 81 + ownK];
      if (d <= 2) { const w = DEF_W[t] * (3 - d); if (c === BLACK) defB += w; else defW += w; }
    }
    posi += sgn * v;
  }
  // 持ち駒
  let handB = 0, handW = 0;
  for (let t = FU; t <= HI; t++) {
    const nb = pos.hand[BLACK * 8 + t], nw = pos.hand[WHITE * 8 + t];
    if (nb) handB += HAND_VALUE[t] * (t === FU ? Math.min(nb, 6) + Math.max(0, nb - 6) * 0.5 : nb);
    if (nw) handW += HAND_VALUE[t] * (t === FU ? Math.min(nw, 6) + Math.max(0, nw - 6) * 0.5 : nw);
  }
  mat += handB - handW;
  // 玉の危険度: 攻め駒の圧力 × (1 + 持ち駒) − 守り
  let safety = 0;
  if (kW >= 0) {
    const pressure = atkOnW * (1 + handB / 2500);
    safety += Math.max(0, pressure - defW * 0.8) * 2.2;
  }
  if (kB >= 0) {
    const pressure = atkOnB * (1 + handW / 2500);
    safety -= Math.max(0, pressure - defB * 0.8) * 2.2;
  }
  const score = mat + posi + safety;
  return (pos.side === BLACK ? score : -score) | 0;
}
