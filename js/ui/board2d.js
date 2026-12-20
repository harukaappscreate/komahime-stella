// ============================================================
//  2D 盤面ビュー（棋譜解析・詰将棋一覧のプレビュー用）
// ============================================================
import { h } from './dom.js';
import { pieceType, pieceColor, BLACK, WHITE, HI, KA, KI, GI, KE, KY, FU, PIECE_KANJI, OU } from '../shogi/constants.js';

const FACE = ['', '歩', '香', '桂', '銀', '金', '角', '飛', '玉', 'と', '杏', '圭', '全', '馬', '龍'];

export function board2d(pos, { flip = false, last = null, best = null, small = false } = {}) {
  const hand = (color) => h('div', { class: `b2-hand ${color === BLACK ? 'black' : 'white'}` },
    h('span', { class: 'b2-hand-mark' }, color === BLACK ? '☗' : '☖'),
    ...[HI, KA, KI, GI, KE, KY, FU].map((t) => {
      const n = pos.hand[color * 8 + t];
      return n ? h('span', { class: 'b2-hp' }, PIECE_KANJI[t], n > 1 ? h('sub', {}, n) : null) : null;
    }),
  );
  const grid = h('div', { class: 'b2-grid' });
  for (let i = 0; i < 81; i++) {
    const sq = flip ? 80 - i : i;
    const p = pos.board[sq];
    const cls = ['b2-sq'];
    if (last && (last.from === sq || last.to === sq)) cls.push('last');
    if (best && (best.from === sq || best.to === sq)) cls.push(best.to === sq ? 'best-to' : 'best-from');
    const cell = h('div', { class: cls.join(' ') });
    if (p) {
      const t = pieceType(p), c = pieceColor(p);
      let face = FACE[t];
      if (t === OU) face = c === BLACK ? '玉' : '王';
      const up = (c === WHITE) !== flip;
      cell.appendChild(h('span', { class: `b2-p${t >= 9 ? ' promo' : ''}${up ? ' rev' : ''}` }, face));
    }
    grid.appendChild(cell);
  }
  const files = h('div', { class: 'b2-files' }, ...(flip ? '１２３４５６７８９' : '９８７６５４３２１').split('').map((c) => h('span', {}, c)));
  const ranks = h('div', { class: 'b2-ranks' }, ...(flip ? '九八七六五四三二一' : '一二三四五六七八九').split('').map((c) => h('span', {}, c)));
  return h('div', { class: `b2${small ? ' small' : ''}` },
    hand(flip ? BLACK : WHITE),
    h('div', { class: 'b2-main' }, files, h('div', { class: 'b2-row' }, grid, ranks)),
    hand(flip ? WHITE : BLACK),
  );
}
