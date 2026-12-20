// ============================================================
//  棋譜表記: 日本語表記 / KIF 入出力 / 戦型判定
// ============================================================
import {
  BLACK, WHITE, FU, KY, KE, GI, KI, KA, HI, OU, TO, NY, NK, NG, UM, RY,
  pieceType, pieceColor, PIECE_KANJI, ZEN_NUM, KAN_NUM, PROMOTE, START_SFEN,
  mFrom, mTo, mPromo, mIsDrop, mDropType, mkMove, mkDrop, fileOf, rankOf, rowOf, colOf, sqFromFileRank,
} from './constants.js';
import { Position, moveToUsi, usiToMove, STEP_TARGETS, SLIDE_DIRS, RAYS } from './position.js';

const GOLDISH = new Set([KI, TO, NY, NK, NG, GI]);

function canReach(pos, from, to) {
  const p = pos.board[from];
  const t = pieceType(p), c = pieceColor(p);
  if (STEP_TARGETS[c][t][from].includes(to)) return true;
  for (const d of SLIDE_DIRS[c][t]) {
    for (const s of RAYS[from][d]) {
      if (s === to) return true;
      if (pos.board[s]) break;
    }
  }
  return false;
}

// pos: 指す前の局面, prevTo: 直前の手の移動先（同 表記用, -1 で無効）
export function moveToJapanese(pos, m, prevTo = -1, { withMark = true, kifStyle = false } = {}) {
  const side = pos.side;
  const mark = withMark ? (side === BLACK ? '▲' : '△') : '';
  const to = mTo(m);
  let dest = (to === prevTo)
    ? (kifStyle ? '同　' : '同')
    : ZEN_NUM[fileOf(to)] + KAN_NUM[rankOf(to)];
  if (mIsDrop(m)) {
    const t = mDropType(m);
    // 盤上の同種駒が移動可能なら「打」を付ける（KIFでは常に付ける）
    let need = kifStyle;
    if (!need) {
      for (let s = 0; s < 81; s++) {
        const p = pos.board[s];
        if (p && pieceColor(p) === side && pieceType(p) === t && canReach(pos, s, to)) { need = true; break; }
      }
    }
    const name = PIECE_KANJI[t];
    if (to === prevTo && kifStyle && name.length > 1) dest = '同';
    return mark + dest + name + (need ? '打' : '');
  }
  const from = mFrom(m);
  const p = pos.board[from];
  const t = pieceType(p);
  let name = PIECE_KANJI[t];
  if (to === prevTo && kifStyle && name.length > 1) dest = '同';
  // 曖昧さ回避
  let suffix = '';
  if (!kifStyle) {
    const others = [];
    for (let s = 0; s < 81; s++) {
      if (s === from) continue;
      const q = pos.board[s];
      if (q === p && canReach(pos, s, to)) others.push(s);
    }
    if (others.length) suffix = disambiguate(side, t, from, to, others);
  }
  let promo = '';
  if (mPromo(m)) promo = '成';
  else if (PROMOTE[t]) {
    const inZone = (sq) => side === BLACK ? rowOf(sq) <= 2 : rowOf(sq) >= 6;
    if (inZone(from) || inZone(to)) promo = '不成';
  }
  return mark + dest + name + suffix + promo;
}

function disambiguate(side, t, from, to, others) {
  const fwd = (sq) => side === BLACK ? -rowOf(sq) : rowOf(sq);      // 大きいほど前
  const right = (sq) => side === BLACK ? colOf(sq) : 8 - colOf(sq);  // 大きいほど右
  const vert = (sq) => { const d = fwd(to) - fwd(sq); return d > 0 ? '上' : d < 0 ? '引' : '寄'; };
  const v = vert(from);
  const sameV = others.filter((s) => vert(s) === v);
  if (!sameV.length) return v;
  // 直（金銀系が真っすぐ上がる）
  if (GOLDISH.has(t) && colOf(from) === colOf(to) && v === '上') return '直';
  const all = [from, ...sameV];
  const rMax = Math.max(...all.map(right)), rMin = Math.min(...all.map(right));
  let h = '';
  if (right(from) === rMax) h = '右'; else if (right(from) === rMin) h = '左';
  if (!h) return v;
  // 3枚以上が同方向から来られる場合のみ「右上」等の複合表記
  return h + (all.length > 2 ? v : '');
}

// ---------- KIF 出力 ----------
export function toKif(record) {
  // record: {startSfen, moves:[usi], black, white, date, result:{winner, reason}, times:[sec]}
  const pos = new Position(record.startSfen || START_SFEN);
  const lines = [];
  lines.push('#KIF version=2.0 encoding=UTF-8');
  lines.push('# ---- 駒姫ステラ -KOMAHIME STELLA- 棋譜ファイル ----');
  const d = new Date(record.date || Date.now());
  const pad = (n) => String(n).padStart(2, '0');
  lines.push(`開始日時：${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`);
  if (record.mode) lines.push(`棋戦：${record.mode}`);
  const startIsStd = (record.startSfen || START_SFEN).split(' ').slice(0, 3).join(' ') === START_SFEN.split(' ').slice(0, 3).join(' ');
  if (startIsStd) lines.push('手合割：平手');
  else {
    lines.push('手合割：その他');
    lines.push(...boardDiagram(pos));
  }
  lines.push(`先手：${record.black || '先手'}`);
  lines.push(`後手：${record.white || '後手'}`);
  if (!startIsStd) lines.push(`#SFEN:${record.startSfen}`);
  lines.push('手数----指手---------消費時間--');
  let prevTo = -1, total = 0;
  record.moves.forEach((u, i) => {
    const m = usiToMove(u);
    let txt = moveToJapanese(pos, m, prevTo, { withMark: false, kifStyle: true });
    if (!mIsDrop(m)) txt += `(${fileOf(mFrom(m))}${rankOf(mFrom(m))})`;
    const sec = (record.times && record.times[i]) || 0;
    total += sec;
    const mm = Math.floor(sec / 60), ss = sec % 60;
    const th = Math.floor(total / 3600), tm = Math.floor(total / 60) % 60, ts = total % 60;
    lines.push(`${String(i + 1).padStart(4)} ${padKif(txt)} (${pad(mm)}:${pad(ss)}/${pad(th)}:${pad(tm)}:${pad(ts)})`);
    prevTo = mTo(m);
    pos.makeMove(m);
  });
  const n = record.moves.length + 1;
  const r = record.result || {};
  const endWord = { resign: '投了', mate: '詰み', timeout: '切れ負け', sennichite: '千日手', perpetual: '反則負け', maxmoves: '持将棋', abort: '中断' }[r.reason];
  if (endWord) lines.push(`${String(n).padStart(4)} ${endWord}`);
  if (r.summary) lines.push(`*${r.summary}`);
  return lines.join('\n') + '\n';
}
function padKif(s) {
  // 全角幅で揃える
  let w = 0; for (const ch of s) w += ch.charCodeAt(0) > 255 ? 2 : 1;
  return s + ' '.repeat(Math.max(1, 14 - w));
}
function boardDiagram(pos) {
  const HN = ['', '歩', '香', '桂', '銀', '金', '角', '飛', '玉', 'と', '杏', '圭', '全', '馬', '龍'];
  const handStr = (color) => {
    const out = [];
    for (const t of [HI, KA, KI, GI, KE, KY, FU]) {
      const n = pos.hand[color * 8 + t];
      if (n) out.push(PIECE_KANJI[t] + (n > 1 ? KAN_NUM[n] || n : ''));
    }
    return out.length ? out.join('　') : 'なし';
  };
  const L = [];
  L.push(`後手の持駒：${handStr(WHITE)}`);
  L.push('  ９ ８ ７ ６ ５ ４ ３ ２ １');
  L.push('+---------------------------+');
  for (let r = 0; r < 9; r++) {
    let row = '|';
    for (let c = 0; c < 9; c++) {
      const p = pos.board[r * 9 + c];
      if (!p) row += ' ・';
      else row += (pieceColor(p) === WHITE ? 'v' : ' ') + HN[pieceType(p)];
    }
    L.push(row + '|' + KAN_NUM[r + 1]);
  }
  L.push('+---------------------------+');
  L.push(`先手の持駒：${handStr(BLACK)}`);
  if (pos.side === WHITE) L.push('後手番');
  return L;
}

// ---------- KIF / USI 読み込み ----------
const ZEN2 = { '１': 1, '２': 2, '３': 3, '４': 4, '５': 5, '６': 6, '７': 7, '８': 8, '９': 9 };
const KAN2 = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };
const NAME2TYPE = { '歩': FU, '香': KY, '桂': KE, '銀': GI, '金': KI, '角': KA, '飛': HI, '玉': OU, '王': OU };

export function parseKifu(text) {
  text = text.replace(/\r/g, '');
  // USI 形式
  const usiM = text.match(/position\s+(startpos|sfen\s+([^m]+?))(?:\s+moves\s+(.*))?$/m);
  if (usiM) {
    const start = usiM[1] === 'startpos' ? START_SFEN : usiM[2].trim();
    const moves = (usiM[3] || '').trim().split(/\s+/).filter(Boolean);
    return validate(start, moves);
  }
  let start = START_SFEN;
  const sf = text.match(/#SFEN:(.+)/);
  if (sf) start = sf[1].trim();
  const handi = text.match(/手合割：(.+)/);
  const HANDI_MAP = {
    '香落ち': 'lnsgkgsn1/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL w - 1',
    '角落ち': 'lnsgkgsnl/1r7/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL w - 1',
    '飛車落ち': 'lnsgkgsnl/7b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL w - 1',
    '二枚落ち': 'lnsgkgsnl/9/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL w - 1',
  };
  if (!sf && handi && HANDI_MAP[handi[1].trim()]) start = HANDI_MAP[handi[1].trim()];
  const pos = new Position(start);
  const moves = [];
  let prevTo = -1;
  for (const line of text.split('\n')) {
    const mm = line.match(/^\s*(\d+)\s+(\S+)/);
    if (!mm) continue;
    let s = mm[2];
    if (/投了|詰み|中断|千日手|持将棋|切れ負け|反則/.test(s)) break;
    let to;
    if (s.startsWith('同')) { to = prevTo; s = s.replace(/^同[\s　]*/, ''); }
    else { to = sqFromFileRank(ZEN2[s[0]] || +s[0], KAN2[s[1]] || +s[1]); s = s.slice(2); }
    const fromM = line.match(/\((\d)(\d)\)/);
    const legal = pos.legalMoves();
    let move = 0;
    if (s.includes('打')) {
      const t = NAME2TYPE[s[0]];
      move = legal.find((m) => mIsDrop(m) && mDropType(m) === t && mTo(m) === to) || 0;
    } else if (fromM) {
      const from = sqFromFileRank(+fromM[1], +fromM[2]);
      const nm = s.split('(')[0].trim();
      const promo = nm.endsWith('成') && !nm.endsWith('不成') && !['成香', '成桂', '成銀'].includes(nm);
      move = legal.find((m) => !mIsDrop(m) && mFrom(m) === from && mTo(m) === to && !!mPromo(m) === promo) || 0;
    } else {
      const t = NAME2TYPE[s[0]];
      move = legal.find((m) => mTo(m) === to && (mIsDrop(m) ? mDropType(m) === t : pieceType(pos.board[mFrom(m)]) === t)) || 0;
    }
    if (!move) throw new Error(`棋譜の${mm[1]}手目を解釈できません: ${line.trim()}`);
    moves.push(moveToUsi(move));
    pos.makeMove(move);
    prevTo = to;
  }
  return { startSfen: start, moves };
}
function validate(start, moves) {
  const pos = new Position(start);
  for (const u of moves) {
    const m = usiToMove(u);
    if (!pos.legalMoves().includes(m)) throw new Error('不正な指し手: ' + u);
    pos.makeMove(m);
  }
  return { startSfen: start, moves };
}

// ---------- 戦型判定（盤面ヒューリスティック） ----------
// moves 実行後の各局面から、飛車の位置・角交換の有無で推定
export function detectStrategy(startSfen, moves, bookName = null) {
  const pos = new Position(startSfen || START_SFEN);
  const res = { black: '居飛車', white: '居飛車', opening: bookName || null, bishopExchange: false };
  const rookFileAt = (color) => {
    for (let s = 0; s < 81; s++) {
      const p = pos.board[s];
      if (p && pieceColor(p) === color && pieceType(p) === HI) return fileOf(s);
    }
    return 0;
  };
  const furi = { 5: '中飛車', 6: '四間飛車', 7: '三間飛車', 8: '向かい飛車' };
  const furiW = { 5: '中飛車', 4: '四間飛車', 3: '三間飛車', 2: '向かい飛車' };
  const upto = Math.min(moves.length, 40);
  for (let i = 0; i < upto; i++) {
    pos.makeMove(usiToMove(moves[i]));
    if (pos.hand[BLACK * 8 + KA] && pos.hand[WHITE * 8 + KA] && i < 30) res.bishopExchange = true;
    const bf = rookFileAt(BLACK), wf = rookFileAt(WHITE);
    if (furi[bf] && res.black === '居飛車') res.black = furi[bf];
    if (furiW[wf] && res.white === '居飛車') res.white = furiW[wf];
    // 石田流（三間飛車＋７五歩）
    if (bf === 7 && pos.board[sqFromFileRank(7, 5)] === FU) res.black = '石田流';
  }
  if (!res.opening) {
    if (res.black === '居飛車' && res.white === '居飛車') res.opening = res.bishopExchange ? '角換わり' : '相居飛車';
    else if (res.black !== '居飛車' && res.white !== '居飛車') res.opening = '相振り飛車';
    else res.opening = res.black !== '居飛車' ? `先手${res.black}` : `後手${res.white}`;
  }
  return res;
}
