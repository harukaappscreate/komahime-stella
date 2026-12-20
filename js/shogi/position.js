// ============================================================
//  Position: 盤面状態・合法手生成・指す/戻す・SFEN
//  UI / AI Worker の双方から import される純粋ロジック（DOM非依存）
// ============================================================
import {
  BLACK, WHITE, FU, KY, KE, GI, KI, KA, HI, OU, TO, NY, NK, NG, UM, RY,
  pieceType, pieceColor, makePiece, PROMOTE, UNPROMOTE, SFEN_CHAR,
  mkMove, mkDrop, mFrom, mTo, mPromo, mIsDrop, mDropType, DROP_BASE, START_SFEN,
} from './constants.js';

// ---------- 方向テーブル（先手視点 dr,dc） ----------
const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
const STEP_B = {
  [FU]: [[-1, 0]],
  [KE]: [[-2, -1], [-2, 1]],
  [GI]: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 1]],
  [KI]: [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, 0]],
  [OU]: [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]],
  [UM]: [[-1, 0], [1, 0], [0, -1], [0, 1]],
  [RY]: [[-1, -1], [-1, 1], [1, -1], [1, 1]],
};
STEP_B[TO] = STEP_B[NY] = STEP_B[NK] = STEP_B[NG] = STEP_B[KI];
// スライド方向 (DIRS index) 先手用
const SLIDE_B = { [KY]: [0], [KA]: [4, 5, 6, 7], [HI]: [0, 1, 2, 3], [UM]: [4, 5, 6, 7], [RY]: [0, 1, 2, 3] };
const OPP_DIR = [1, 0, 3, 2, 7, 6, 5, 4];

// STEP_TARGETS[color][type][sq] = number[]
export const STEP_TARGETS = [[], []];
// SLIDE_DIRS[color][type] = dirIndex[]
export const SLIDE_DIRS = [[], []];
// RAYS[sq][dir] = sq[]
export const RAYS = [];

for (let sq = 0; sq < 81; sq++) {
  const r = (sq / 9) | 0, c = sq % 9;
  RAYS[sq] = DIRS.map(([dr, dc]) => {
    const out = [];
    let rr = r + dr, cc = c + dc;
    while (rr >= 0 && rr < 9 && cc >= 0 && cc < 9) { out.push(rr * 9 + cc); rr += dr; cc += dc; }
    return out;
  });
}
for (let color = 0; color < 2; color++) {
  const s = color === BLACK ? 1 : -1;
  for (let t = 1; t <= 14; t++) {
    STEP_TARGETS[color][t] = [];
    const steps = STEP_B[t] || [];
    for (let sq = 0; sq < 81; sq++) {
      const r = (sq / 9) | 0, c = sq % 9;
      const list = [];
      for (const [dr, dc] of steps) {
        const rr = r + dr * s, cc = c + dc * s;
        if (rr >= 0 && rr < 9 && cc >= 0 && cc < 9) list.push(rr * 9 + cc);
      }
      STEP_TARGETS[color][t][sq] = list;
    }
    SLIDE_DIRS[color][t] = (SLIDE_B[t] || []).map((d) => (color === BLACK ? d : OPP_DIR[d]));
  }
}

// 利き判定用: ATTACK_STEP[by] = [{dr,dc,mask}]  攻撃側の移動ベクトルごとに該当駒種ビット
const ATTACK_STEP = [[], []];
for (let by = 0; by < 2; by++) {
  const s = by === BLACK ? 1 : -1;
  const map = new Map();
  for (const t of [FU, KE, GI, KI, OU, TO, NY, NK, NG, UM, RY]) {
    for (const [dr, dc] of STEP_B[t]) {
      const key = `${dr * s},${dc * s}`;
      map.set(key, (map.get(key) || 0) | (1 << t));
    }
  }
  for (const [k, mask] of map) {
    const [dr, dc] = k.split(',').map(Number);
    ATTACK_STEP[by].push({ dr, dc, mask });
  }
}
// スライド攻撃: 盤上 sq から dir 方向に歩いて最初に当たった駒が、逆方向へ走る駒か
// SLIDER_MASK[by][walkDir] = 攻撃可能駒種ビット
const SLIDER_MASK = [new Array(8).fill(0), new Array(8).fill(0)];
for (let by = 0; by < 2; by++) {
  for (const t of [KY, KA, HI, UM, RY]) {
    for (const moveDir of SLIDE_DIRS[by][t]) {
      SLIDER_MASK[by][OPP_DIR[moveDir]] |= 1 << t;
    }
  }
}

// ---------- Zobrist ----------
let seed = 0x9e3779b9;
function rnd32() { // xorshift32
  seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed | 0;
}
const Z_BOARD_LO = new Int32Array(81 * 32), Z_BOARD_HI = new Int32Array(81 * 32);
const Z_HAND_LO = new Int32Array(16 * 20), Z_HAND_HI = new Int32Array(16 * 20);
for (let i = 0; i < Z_BOARD_LO.length; i++) { Z_BOARD_LO[i] = rnd32(); Z_BOARD_HI[i] = rnd32(); }
for (let i = 0; i < Z_HAND_LO.length; i++) { Z_HAND_LO[i] = rnd32(); Z_HAND_HI[i] = rnd32(); }
const Z_SIDE_LO = rnd32(), Z_SIDE_HI = rnd32();

const MAX_PLY = 2048;

export class Position {
  constructor(sfen = START_SFEN) {
    this.board = new Int8Array(81);
    this.hand = new Int8Array(16); // color*8 + type
    this.side = BLACK;
    this.kingSq = [-1, -1];
    this.hashLo = 0; this.hashHi = 0;
    this.ply = 0;          // 探索・履歴用の手数
    this.moveNumber = 1;   // SFEN の手数
    // undo stack
    this._uMove = new Int32Array(MAX_PLY);
    this._uCap = new Int8Array(MAX_PLY);
    this._uLo = new Int32Array(MAX_PLY);
    this._uHi = new Int32Array(MAX_PLY);
    this.histLo = new Int32Array(MAX_PLY); // 千日手判定用ハッシュ履歴
    this.histHi = new Int32Array(MAX_PLY);
    this.histCheck = new Int8Array(MAX_PLY); // その局面で手番側が王手されていたか
    this.setSfen(sfen);
  }

  clone() {
    const p = new Position(this.toSfen());
    return p;
  }

  // ---------- SFEN ----------
  setSfen(sfen) {
    const parts = sfen.trim().split(/\s+/);
    const [boardStr, sideStr = 'b', handStr = '-', num = '1'] = parts;
    this.board.fill(0); this.hand.fill(0);
    this.kingSq = [-1, -1];
    const rows = boardStr.split('/');
    for (let r = 0; r < 9; r++) {
      let c = 0, promo = false;
      for (const ch of rows[r] || '') {
        if (ch === '+') { promo = true; continue; }
        if (/\d/.test(ch)) { c += +ch; continue; }
        const up = ch.toUpperCase();
        let t = SFEN_CHAR.indexOf(up);
        if (t <= 0) throw new Error('bad sfen piece ' + ch);
        if (promo) t = PROMOTE[t];
        const color = ch === up ? BLACK : WHITE;
        this.board[r * 9 + c] = makePiece(t, color);
        if (t === OU) this.kingSq[color] = r * 9 + c;
        c++; promo = false;
      }
    }
    this.side = sideStr === 'w' ? WHITE : BLACK;
    if (handStr !== '-') {
      let n = 0;
      for (const ch of handStr) {
        if (/\d/.test(ch)) { n = n * 10 + +ch; continue; }
        const up = ch.toUpperCase();
        const t = SFEN_CHAR.indexOf(up);
        const color = ch === up ? BLACK : WHITE;
        this.hand[color * 8 + t] += n || 1;
        n = 0;
      }
    }
    this.moveNumber = parseInt(num, 10) || 1;
    this.ply = 0;
    this._computeHash();
    this.histLo[0] = this.hashLo; this.histHi[0] = this.hashHi;
    this.histCheck[0] = this.inCheck(this.side) ? 1 : 0;
  }

  toSfen(withNumber = true) {
    let s = '';
    for (let r = 0; r < 9; r++) {
      let empty = 0;
      for (let c = 0; c < 9; c++) {
        const p = this.board[r * 9 + c];
        if (!p) { empty++; continue; }
        if (empty) { s += empty; empty = 0; }
        const t = pieceType(p);
        const base = UNPROMOTE[t];
        let ch = SFEN_CHAR[base];
        if (t >= TO) ch = '+' + ch;
        s += pieceColor(p) === BLACK ? ch : ch.toLowerCase();
      }
      if (empty) s += empty;
      if (r < 8) s += '/';
    }
    s += this.side === BLACK ? ' b ' : ' w ';
    let h = '';
    for (const color of [BLACK, WHITE]) {
      for (const t of [HI, KA, KI, GI, KE, KY, FU]) {
        const n = this.hand[color * 8 + t];
        if (!n) continue;
        const ch = color === BLACK ? SFEN_CHAR[t] : SFEN_CHAR[t].toLowerCase();
        h += (n > 1 ? n : '') + ch;
      }
    }
    s += h || '-';
    if (withNumber) s += ' ' + (this.moveNumber);
    return s;
  }

  // 局面キー（手数を除く）
  key() { return this.toSfen(false); }

  _computeHash() {
    let lo = 0, hi = 0;
    for (let sq = 0; sq < 81; sq++) {
      const p = this.board[sq];
      if (p) { lo ^= Z_BOARD_LO[sq * 32 + p]; hi ^= Z_BOARD_HI[sq * 32 + p]; }
    }
    for (let i = 0; i < 16; i++) {
      const n = this.hand[i];
      if (n) { lo ^= Z_HAND_LO[i * 20 + n]; hi ^= Z_HAND_HI[i * 20 + n]; }
    }
    if (this.side === WHITE) { lo ^= Z_SIDE_LO; hi ^= Z_SIDE_HI; }
    this.hashLo = lo; this.hashHi = hi;
  }

  // ---------- 利き ----------
  isAttacked(sq, by) {
    const b = this.board;
    const r = (sq / 9) | 0, c = sq % 9;
    const steps = ATTACK_STEP[by];
    for (let i = 0; i < steps.length; i++) {
      const st = steps[i];
      const rr = r - st.dr, cc = c - st.dc;
      if (rr < 0 || rr > 8 || cc < 0 || cc > 8) continue;
      const p = b[rr * 9 + cc];
      if (p && (p >> 4) === by && (st.mask >> (p & 15)) & 1) return true;
    }
    const rays = RAYS[sq], sm = SLIDER_MASK[by];
    for (let d = 0; d < 8; d++) {
      const mask = sm[d];
      if (!mask) continue;
      const ray = rays[d];
      for (let i = 0; i < ray.length; i++) {
        const p = b[ray[i]];
        if (p) {
          if ((p >> 4) === by && (mask >> (p & 15)) & 1) return true;
          break;
        }
      }
    }
    return false;
  }

  // sq に利いている by 側の駒の数（評価・UI用）
  countAttackers(sq, by) {
    let n = 0;
    const b = this.board;
    const r = (sq / 9) | 0, c = sq % 9;
    for (const st of ATTACK_STEP[by]) {
      const rr = r - st.dr, cc = c - st.dc;
      if (rr < 0 || rr > 8 || cc < 0 || cc > 8) continue;
      const p = b[rr * 9 + cc];
      if (p && (p >> 4) === by && (st.mask >> (p & 15)) & 1) n++;
    }
    const rays = RAYS[sq], sm = SLIDER_MASK[by];
    for (let d = 0; d < 8; d++) {
      if (!sm[d]) continue;
      for (const s of rays[d]) {
        const p = b[s];
        if (p) { if ((p >> 4) === by && (sm[d] >> (p & 15)) & 1) n++; break; }
      }
    }
    return n;
  }

  inCheck(color = this.side) {
    const k = this.kingSq[color];
    return k >= 0 && this.isAttacked(k, color ^ 1);
  }

  // ---------- 指し手生成（疑似合法） ----------
  // out: Int32Array / Array, returns count. full=true で不成も全て生成（UI用）
  generate(out, full = false, capturesOnly = false, noDrops = false) {
    const b = this.board, side = this.side;
    let n = 0;
    const enemyZoneMin = side === BLACK ? 0 : 6, enemyZoneMax = side === BLACK ? 2 : 8;
    for (let from = 0; from < 81; from++) {
      const p = b[from];
      if (!p || (p >> 4) !== side) continue;
      const t = p & 15;
      const fromRow = (from / 9) | 0;
      const fromInZone = fromRow >= enemyZoneMin && fromRow <= enemyZoneMax;
      const steps = STEP_TARGETS[side][t][from];
      for (let i = 0; i < steps.length; i++) {
        const to = steps[i];
        const q = b[to];
        if (q && (q >> 4) === side) continue;
        if (capturesOnly && !q) {
          // 捕獲のみモードでも成れる手は含める
          if (!PROMOTE[t]) continue;
          const toRow = (to / 9) | 0;
          if (!(fromInZone || (toRow >= enemyZoneMin && toRow <= enemyZoneMax))) continue;
        }
        n = this._addMoves(out, n, from, to, t, fromInZone, full, capturesOnly && !q);
      }
      const dirs = SLIDE_DIRS[side][t];
      for (let di = 0; di < dirs.length; di++) {
        const ray = RAYS[from][dirs[di]];
        for (let i = 0; i < ray.length; i++) {
          const to = ray[i];
          const q = b[to];
          if (q && (q >> 4) === side) break;
          if (!capturesOnly || q) n = this._addMoves(out, n, from, to, t, fromInZone, full, false);
          else if (PROMOTE[t]) {
            const toRow = (to / 9) | 0;
            if (fromInZone || (toRow >= enemyZoneMin && toRow <= enemyZoneMax)) n = this._addMoves(out, n, from, to, t, fromInZone, full, true);
          }
          if (q) break;
        }
      }
    }
    if (capturesOnly || noDrops) return n;
    // 打ち
    const hb = side * 8;
    let pawnFiles = 0;
    if (this.hand[hb + FU]) {
      for (let sq = 0; sq < 81; sq++) if (b[sq] === makePiece(FU, side)) pawnFiles |= 1 << (sq % 9);
    }
    for (let t = FU; t <= HI; t++) {
      if (!this.hand[hb + t]) continue;
      for (let to = 0; to < 81; to++) {
        if (b[to]) continue;
        const row = (to / 9) | 0;
        const rel = side === BLACK ? row : 8 - row; // 敵陣からの距離 (0=最奥)
        if ((t === FU || t === KY) && rel === 0) continue;
        if (t === KE && rel <= 1) continue;
        if (t === FU && (pawnFiles >> (to % 9)) & 1) continue;
        out[n++] = mkDrop(t, to);
      }
    }
    return n;
  }

  _addMoves(out, n, from, to, t, fromInZone, full, promoOnly) {
    const side = this.side;
    const toRow = (to / 9) | 0;
    const rel = side === BLACK ? toRow : 8 - toRow;
    const inZone = fromInZone || rel <= 2;
    if (PROMOTE[t] && inZone) {
      out[n++] = mkMove(from, to, true);
      if (promoOnly) return n;
      // 行き所のない駒は不成不可
      if ((t === FU || t === KY) && rel === 0) return n;
      if (t === KE && rel <= 1) return n;
      // 探索時は歩・角・飛の不成を省略（ほぼ常に損）
      if (!full && (t === FU || t === KA || t === HI)) return n;
      out[n++] = mkMove(from, to, false);
      return n;
    }
    if (promoOnly) return n;
    out[n++] = mkMove(from, to, false);
    return n;
  }

  // ---------- 指す / 戻す ----------
  makeMove(m) {
    const b = this.board, side = this.side;
    const ply = this.ply;
    this._uMove[ply] = m;
    this._uLo[ply] = this.hashLo; this._uHi[ply] = this.hashHi;
    let lo = this.hashLo, hi = this.hashHi;
    const to = (m >> 7) & 127;
    const from = m & 127;
    if (from >= DROP_BASE) {
      const t = from - DROP_BASE;
      const hi_ = side * 8 + t;
      const cnt = this.hand[hi_];
      lo ^= Z_HAND_LO[hi_ * 20 + cnt]; hi ^= Z_HAND_HI[hi_ * 20 + cnt];
      this.hand[hi_] = cnt - 1;
      if (cnt - 1) { lo ^= Z_HAND_LO[hi_ * 20 + cnt - 1]; hi ^= Z_HAND_HI[hi_ * 20 + cnt - 1]; }
      const p = t | (side << 4);
      b[to] = p;
      lo ^= Z_BOARD_LO[to * 32 + p]; hi ^= Z_BOARD_HI[to * 32 + p];
      this._uCap[ply] = 0;
    } else {
      const p = b[from];
      const cap = b[to];
      this._uCap[ply] = cap;
      lo ^= Z_BOARD_LO[from * 32 + p]; hi ^= Z_BOARD_HI[from * 32 + p];
      if (cap) {
        lo ^= Z_BOARD_LO[to * 32 + cap]; hi ^= Z_BOARD_HI[to * 32 + cap];
        const ct = UNPROMOTE[cap & 15];
        const hi_ = side * 8 + ct;
        const cnt = this.hand[hi_];
        if (cnt) { lo ^= Z_HAND_LO[hi_ * 20 + cnt]; hi ^= Z_HAND_HI[hi_ * 20 + cnt]; }
        this.hand[hi_] = cnt + 1;
        lo ^= Z_HAND_LO[hi_ * 20 + cnt + 1]; hi ^= Z_HAND_HI[hi_ * 20 + cnt + 1];
        if ((cap & 15) === OU) this.kingSq[side ^ 1] = -1;
      }
      const np = (m & 16384) ? (PROMOTE[p & 15] | (side << 4)) : p;
      b[from] = 0; b[to] = np;
      lo ^= Z_BOARD_LO[to * 32 + np]; hi ^= Z_BOARD_HI[to * 32 + np];
      if ((p & 15) === OU) this.kingSq[side] = to;
    }
    lo ^= Z_SIDE_LO; hi ^= Z_SIDE_HI;
    this.hashLo = lo; this.hashHi = hi;
    this.side = side ^ 1;
    this.ply = ply + 1;
    this.moveNumber++;
    this.histLo[this.ply] = lo; this.histHi[this.ply] = hi;
    this.histCheck[this.ply] = 0; // 必要時に setCheckFlag で更新
  }

  unmakeMove() {
    const ply = --this.ply;
    this.moveNumber--;
    const m = this._uMove[ply];
    const side = this.side ^ 1; // 指した側
    this.side = side;
    const b = this.board;
    const to = (m >> 7) & 127, from = m & 127;
    if (from >= DROP_BASE) {
      const t = from - DROP_BASE;
      this.hand[side * 8 + t]++;
      b[to] = 0;
    } else {
      const np = b[to];
      const cap = this._uCap[ply];
      const p = (m & 16384) ? (UNPROMOTE[np & 15] | (side << 4)) : np;
      b[from] = p; b[to] = cap;
      if (cap) {
        this.hand[side * 8 + UNPROMOTE[cap & 15]]--;
        if ((cap & 15) === OU) this.kingSq[side ^ 1] = to;
      }
      if ((p & 15) === OU) this.kingSq[side] = from;
    }
    this.hashLo = this._uLo[ply]; this.hashHi = this._uHi[ply];
  }

  // 探索用ヌルムーブ
  makeNull() {
    const ply = this.ply;
    this._uMove[ply] = 0; this._uCap[ply] = 0;
    this._uLo[ply] = this.hashLo; this._uHi[ply] = this.hashHi;
    this.hashLo ^= Z_SIDE_LO; this.hashHi ^= Z_SIDE_HI;
    this.side ^= 1; this.ply = ply + 1;
    this.histLo[this.ply] = this.hashLo ^ 0x5bd1e995; this.histHi[this.ply] = this.hashHi; // 反復判定に掛からないよう撹乱
  }
  unmakeNull() {
    const ply = --this.ply;
    this.side ^= 1;
    this.hashLo = this._uLo[ply]; this.hashHi = this._uHi[ply];
  }

  lastMove() { return this.ply > 0 ? this._uMove[this.ply - 1] : 0; }
  lastCaptured() { return this.ply > 0 ? this._uCap[this.ply - 1] : 0; }

  // 盤上の駒を直接書き換え（特殊ルール用）。ハッシュも更新。
  setPiece(sq, piece) {
    const old = this.board[sq];
    if (old) { this.hashLo ^= Z_BOARD_LO[sq * 32 + old]; this.hashHi ^= Z_BOARD_HI[sq * 32 + old]; }
    this.board[sq] = piece;
    if (piece) { this.hashLo ^= Z_BOARD_LO[sq * 32 + piece]; this.hashHi ^= Z_BOARD_HI[sq * 32 + piece]; }
    if (old && (old & 15) === OU) this.kingSq[old >> 4] = -1;
    if (piece && (piece & 15) === OU) this.kingSq[piece >> 4] = sq;
    this.histLo[this.ply] = this.hashLo; this.histHi[this.ply] = this.hashHi;
  }
  addHand(color, type, delta) {
    const i = color * 8 + type;
    const cnt = this.hand[i];
    const nc = Math.max(0, Math.min(18, cnt + delta));
    if (cnt) { this.hashLo ^= Z_HAND_LO[i * 20 + cnt]; this.hashHi ^= Z_HAND_HI[i * 20 + cnt]; }
    if (nc) { this.hashLo ^= Z_HAND_LO[i * 20 + nc]; this.hashHi ^= Z_HAND_HI[i * 20 + nc]; }
    this.hand[i] = nc;
    this.histLo[this.ply] = this.hashLo; this.histHi[this.ply] = this.hashHi;
  }

  rehash() { this._computeHash(); this.histLo[this.ply] = this.hashLo; this.histHi[this.ply] = this.hashHi; }

  // ---------- 合法手（UI用：完全チェック） ----------
  isLegalAfterMake() { // makeMove 直後に呼ぶ: 指した側の玉が取られないか
    return !this.inCheck(this.side ^ 1);
  }

  legalMoves(noDrops = false) {
    const buf = new Int32Array(1024);
    const n = this.generate(buf, true, false, noDrops);
    const res = [];
    for (let i = 0; i < n; i++) {
      const m = buf[i];
      this.makeMove(m);
      let ok = this.isLegalAfterMake();
      if (ok && mIsDrop(m) && mDropType(m) === FU && this.inCheck(this.side)) {
        // 打ち歩詰めチェック
        if (!this.hasLegalMove()) ok = false;
      }
      this.unmakeMove();
      if (ok) res.push(m);
    }
    return res;
  }

  hasLegalMove() {
    const buf = new Int32Array(1024);
    const n = this.generate(buf, true);
    for (let i = 0; i < n; i++) {
      this.makeMove(buf[i]);
      const ok = this.isLegalAfterMake();
      this.unmakeMove();
      if (ok) return true;
    }
    return false;
  }

  isLegal(m) { return this.legalMoves().includes(m); }

  isCheckmate() { return this.inCheck(this.side) && !this.hasLegalMove(); }

  // 千日手判定: 同一局面が4回 → {draw:true, perpetualLoser: color|-1}
  repetitionState() {
    const lo = this.hashLo, hi = this.hashHi;
    let count = 1;
    const idx = [];
    for (let i = this.ply - 2; i >= 0; i -= 2) {
      if (this.histLo[i] === lo && this.histHi[i] === hi) { count++; idx.push(i); }
    }
    if (count < 4) return null;
    // 連続王手の千日手: 最初の同一局面から現在までの一方の手が全て王手なら、その側の負け
    const first = idx[idx.length - 1];
    let blackAllChecks = true, whiteAllChecks = true;
    for (let i = first + 1; i <= this.ply; i++) {
      // histCheck[i] = 局面 i で手番側が王手されている → 直前に指した側が王手をかけた
      const moverColor = (this.side + (this.ply - i) + 1) & 1; // 局面 i の直前に指した側
      if (moverColor === BLACK && !this.histCheck[i]) blackAllChecks = false;
      if (moverColor === WHITE && !this.histCheck[i]) whiteAllChecks = false;
    }
    let loser = -1;
    if (blackAllChecks) loser = BLACK; else if (whiteAllChecks) loser = WHITE;
    return { draw: loser < 0, perpetualLoser: loser };
  }
  // 対局進行時（UI）に王手フラグを記録
  markCheckFlag() { this.histCheck[this.ply] = this.inCheck(this.side) ? 1 : 0; }

  // 探索用: 同一局面が履歴にあるか（2手ごと）
  isRepeated(limitPly = 0) {
    const lo = this.hashLo, hi = this.hashHi;
    for (let i = this.ply - 4; i >= limitPly; i -= 2) {
      if (this.histLo[i] === lo && this.histHi[i] === hi) return true;
    }
    return false;
  }
}

// ---------- USI 変換 ----------
const RANK_CH = 'abcdefghi';
export function sqToUsi(sq) { return `${9 - (sq % 9)}${RANK_CH[(sq / 9) | 0]}`; }
export function usiToSq(s) { return (RANK_CH.indexOf(s[1])) * 9 + (9 - +s[0]); }
export function moveToUsi(m) {
  if (!m) return 'resign';
  const to = mTo(m);
  if (mIsDrop(m)) return `${SFEN_CHAR[mDropType(m)]}*${sqToUsi(to)}`;
  return sqToUsi(mFrom(m)) + sqToUsi(to) + (mPromo(m) ? '+' : '');
}
export function usiToMove(s) {
  if (s[1] === '*') {
    const t = SFEN_CHAR.indexOf(s[0].toUpperCase());
    return mkDrop(t, usiToSq(s.slice(2, 4)));
  }
  return mkMove(usiToSq(s.slice(0, 2)), usiToSq(s.slice(2, 4)), s[4] === '+');
}

export { mkMove, mkDrop, mFrom, mTo, mPromo, mIsDrop, mDropType };
