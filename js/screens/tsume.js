// 詰将棋チャレンジ一覧
import { h, btn } from '../ui/dom.js';
import { DATA } from '../core/data.js';
import { store } from '../core/storage.js';
import { audio } from '../audio/audio.js';
import { Position } from '../shogi/position.js';
import { board2d } from '../ui/board2d.js';

import { I18n } from '../core/i18n.js';

export class TsumeScreen {
  constructor(app) { this.app = app; }
  render() {
    audio.playBgm('story');
    const solved = store.data.stats.tsumeSolved;
    const groups = {};
    for (const t of DATA.tsume) (groups[t.ply] = groups[t.ply] || []).push(t);
    return h('div', { class: 'screen tsume-screen' },
      h('div', { class: 'screen-head' }, btn(I18n.t('btn_back'), () => this.app.show('home'), 'ghost', 'back'), h('h2', {}, I18n.t('tsume_title')), h('div', { class: 'pill' }, I18n.t('tsume_solved_progress', { solved: solved.length, total: DATA.tsume.length }))),
      h('p', { class: 'note center' }, I18n.t('tsume_guide')),
      ...Object.entries(groups).map(([ply, list]) => h('section', {}, h('h3', {}, I18n.t('tsume_ply_header', { ply })),
        h('div', { class: 'tsume-grid' }, ...list.map((t) => h('div', { class: `tsume-card${solved.includes(t.id) ? ' solved' : ''}` },
          board2d(new Position(t.sfen), { small: true }),
          h('div', { class: 'row gap center' }, h('b', {}, t.id), solved.includes(t.id) ? h('span', { class: 'badge best' }, I18n.t('tsume_solved_badge')) : null),
          btn(I18n.t('tsume_btn_play'), () => this.app.startMatch({ mode: 'tsume', tsume: t, opponent: 'stella', level: 10, auto: false, playerColor: 0 }), 'primary small'),
        ))),
      )),
    );
  }
}
