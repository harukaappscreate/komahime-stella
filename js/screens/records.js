// 戦歴・棋譜一覧
import { h, btn, modal, toast, fmtDate } from '../ui/dom.js';
import { DATA, portraitImg } from '../core/data.js';
import { store } from '../core/storage.js';
import { audio } from '../audio/audio.js';
import { MODES } from '../game/modes.js';
import { LEVELS } from '../ai/adaptive.js';
import { parseKifu } from '../shogi/notation.js';

import { I18n } from '../core/i18n.js';

export class RecordsScreen {
  constructor(app) { this.app = app; }
  render() {
    audio.playBgm('collection');
    const st = store.data.stats;
    const total = st.wins + st.losses + st.draws;
    const tile = (label, value, sub = '') => h('div', { class: 'stat-tile' }, h('div', { class: 'st-label' }, label), h('div', { class: 'st-value' }, value), sub ? h('div', { class: 'st-sub' }, sub) : null);
    this.canvas = h('canvas', { class: 'rating-chart', width: 800, height: 260 });
    const oppRows = DATA.characters.map((c) => {
      const r = st.byOpponent[c.id]; if (!r) return null;
      const n = r.w + r.l + r.d;
      const cName = I18n.charName(c.id);
      return h('tr', {}, h('td', {}, h('span', { class: 'dot', style: { background: c.color } }), cName), h('td', {}, n), h('td', {}, r.w), h('td', {}, r.l), h('td', {}, r.d), h('td', {}, n ? `${Math.round((r.w / n) * 100)}%` : '-'));
    }).filter(Boolean);
    const modeRows = Object.entries(st.byMode).map(([k, r]) => h('tr', {}, h('td', {}, I18n.mode(k)?.name || k), h('td', {}, r.w + r.l + r.d), h('td', {}, r.w), h('td', {}, r.l), h('td', {}, r.d)));
    const games = store.data.games.map((g) => {
      const oppName = I18n.charName(g.opponent);
      const res = g.outcome === 'win' ? (I18n.lang === 'en' ? 'Win' : '勝ち') : g.outcome === 'lose' ? (I18n.lang === 'en' ? 'Loss' : '負け') : (I18n.lang === 'en' ? 'Draw' : '引分');
      const handicapLabel = g.handicap && g.handicap !== 'none' ? (I18n.lang === 'en' ? ` (${I18n.handicap(g.handicap)})` : '（駒落ち）') : '';
      const sep = I18n.lang === 'en' ? ' • ' : '・';
      const space = I18n.lang === 'en' ? '  ' : '　';
      const strat = g.opening ? `${sep}${I18n.strategy(g.opening)}` : '';
      const anLabel = g.analysis ? `${sep}${I18n.t('rec_analyzed')}` : '';
      return h('div', { class: `game-row ${g.outcome}` },
        h('div', { class: 'gr-av' }, portraitImg(g.opponent, 'default', 'gr-img')),
        h('div', { class: 'gr-info' },
          h('div', {}, h('b', { class: 'gr-res' }, res), ` vs ${oppName}${space}${I18n.mode(g.mode)?.name || g.mode}${handicapLabel}`),
          h('div', { class: 'small' }, `${fmtDate(g.date)}${sep}${I18n.t('res_moves_count', { moves: g.moves.length })}${sep}Lv.${g.level}${strat}${anLabel}`),
        ),
        g.mode !== 'tsume' ? btn(I18n.t('rec_btn_analyze'), () => this.app.show('analysis', { id: g.id }), 'mini') : null,
      );
    });
    const gamesSub = I18n.lang === 'en' ? `${st.wins}W ${st.losses}L ${st.draws}D` : `${st.wins}勝 ${st.losses}敗 ${st.draws}分`;
    const el = h('div', { class: 'screen records-screen' },
      h('div', { class: 'screen-head' }, btn(I18n.t('btn_back'), () => this.app.show('home'), 'ghost', 'back'), h('h2', {}, I18n.t('rec_title')),
        btn(I18n.t('rec_btn_import'), () => this.importKifu(), 'ghost small')),
      h('div', { class: 'records-body' },
        h('div', { class: 'tiles' },
          tile(I18n.t('rec_tile_rating'), st.rating, I18n.playerTitle(st.rating)),
          tile(I18n.t('rec_tile_games'), total, gamesSub),
          tile(I18n.t('rec_tile_winrate'), total ? `${Math.round((st.wins / total) * 100)}%` : '-'),
          tile(I18n.t('rec_tile_streak'), st.streak, I18n.t('rec_tile_best_streak', { val: st.bestStreak })),
          tile(I18n.t('rec_tile_checks'), st.checks), tile(I18n.t('rec_tile_promos'), st.promotions), tile(I18n.t('rec_tile_caps'), st.captures), tile(I18n.t('rec_tile_tsume'), `${st.tsumeSolved.length}/${DATA.tsume.length}`),
        ),
        h('section', {}, h('h3', {}, I18n.t('rec_chart_rating')), this.canvas),
        h('div', { class: 'two-col' },
          h('section', {}, h('h3', {}, I18n.t('rec_by_opponent')), h('table', { class: 'tbl' }, h('tr', {}, ...['rec_th_opp', 'rec_th_games', 'rec_th_win', 'rec_th_lose', 'rec_th_draw', 'rec_th_winrate'].map((k) => h('th', {}, I18n.t(k)))), ...oppRows)),
          h('section', {}, h('h3', {}, I18n.t('rec_by_mode')), h('table', { class: 'tbl' }, h('tr', {}, ...['rec_th_mode', 'rec_th_games', 'rec_th_win', 'rec_th_lose', 'rec_th_draw'].map((k) => h('th', {}, I18n.t(k)))), ...modeRows)),
        ),
        h('section', {}, h('h3', {}, I18n.t('rec_recent', { count: games.length })), games.length ? h('div', { class: 'game-list' }, ...games) : h('p', { class: 'note' }, I18n.t('rec_no_games'))),
      ),
    );
    return el;
  }
  afterRender() { drawRating(this.canvas, store.data.stats.ratingHistory); }
  importKifu() {
    const ta = h('textarea', { class: 'kifu-input', placeholder: I18n.t('rec_import_placeholder') });
    const m = modal(h('div', { class: 'col gap' }, ta, btn(I18n.t('rec_import_btn'), () => {
      try {
        const k = parseKifu(ta.value);
        m.close();
        this.app.show('analysis', { imported: { ...k, id: 'import', date: Date.now(), playerColor: 0, opponent: 'stella', mode: 'free', level: 0 } });
      } catch (e) { toast(e.message, 'warn', 4000); }
    }, 'primary')), { title: I18n.t('rec_btn_import'), cls: 'wide' });
  }
}

export function drawRating(canvas, hist) {
  const g = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  g.clearRect(0, 0, W, H);
  const css = getComputedStyle(document.body);
  const fg = css.getPropertyValue('--fg') || '#fff';
  g.strokeStyle = 'rgba(255,255,255,0.15)'; g.lineWidth = 1;
  g.font = '20px sans-serif'; g.fillStyle = 'rgba(255,255,255,0.6)';
  if (!hist || hist.length < 2) {
    const emptyMsg = I18n.lang === 'en' ? 'Play matches to see your rating progression' : '対局するとレーティングの推移が表示されます';
    g.fillText(emptyMsg, 20, H / 2);
    return;
  }
  const rs = hist.map((x) => x.r);
  const min = Math.min(...rs) - 40, max = Math.max(...rs) + 40;
  for (let i = 0; i <= 4; i++) {
    const y = 20 + (H - 40) * i / 4; g.beginPath(); g.moveTo(50, y); g.lineTo(W - 10, y); g.stroke();
    g.fillText(Math.round(max - (max - min) * i / 4), 2, y + 6);
  }
  const x = (i) => 50 + (W - 60) * i / (hist.length - 1);
  const y = (r) => 20 + (H - 40) * (1 - (r - min) / (max - min));
  const grd = g.createLinearGradient(0, 0, W, 0); grd.addColorStop(0, '#ff7ec8'); grd.addColorStop(1, '#7ecbff');
  g.strokeStyle = grd; g.lineWidth = 4; g.beginPath();
  hist.forEach((p, i) => (i ? g.lineTo(x(i), y(p.r)) : g.moveTo(x(i), y(p.r)))); g.stroke();
  g.fillStyle = '#fff'; hist.forEach((p, i) => { g.beginPath(); g.arc(x(i), y(p.r), 4, 0, 7); g.fill(); });
  void fg; void LEVELS;
}
