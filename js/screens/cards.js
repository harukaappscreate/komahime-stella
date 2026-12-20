// カードコレクション
import { h, btn, modal } from '../ui/dom.js';
import { DATA } from '../core/data.js';
import { store } from '../core/storage.js';
import { audio } from '../audio/audio.js';
import { voice } from '../audio/voice.js';
import { cardEl, cardInfo } from '../ui/cardView.js';

import { I18n } from '../core/i18n.js';

export class CardsScreen {
  constructor(app) { this.app = app; this.filter = 'all'; this.rar = 'all'; }
  render() {
    audio.playBgm('collection');
    this.grid = h('div', { class: 'card-grid' });
    const owned = Object.keys(store.data.cards).length;
    const chips = h('div', { class: 'filter-row' });
    const addChip = (label, key, val) => chips.appendChild(h('button', { class: `chip${this[key] === val ? ' on' : ''}`, onClick: () => { this[key] = val; audio.play('select'); this.refreshChips(chips, addChip); this.drawGrid(); } }, label));
    this.refreshChips(chips, addChip);
    this.drawGrid();
    return h('div', { class: 'screen cards-screen' },
      h('div', { class: 'screen-head' }, btn(I18n.t('btn_back'), () => this.app.show('home'), 'ghost', 'back'), h('h2', {}, I18n.t('cards_title')),
        h('div', { class: 'pill' }, I18n.t('cards_progress', { owned, total: DATA.cards.length, pct: Math.round((owned / DATA.cards.length) * 100) }))),
      chips, this.grid,
    );
  }
  refreshChips(chips, addChip) {
    chips.innerHTML = '';
    addChip(I18n.t('cards_filter_all'), 'filter', 'all');
    for (const c of DATA.characters) addChip(I18n.charName(c.id), 'filter', c.id);
    chips.appendChild(h('span', { class: 'sep' }));
    for (const r of ['all', 'UR', 'SSR', 'SR', 'R']) addChip(r === 'all' ? I18n.t('cards_filter_all_rar') : r, 'rar', r);
  }
  drawGrid() {
    this.grid.innerHTML = '';
    const order = { UR: 0, SSR: 1, SR: 2, R: 3 };
    const list = DATA.cards.filter((c) => (this.filter === 'all' || c.char === this.filter) && (this.rar === 'all' || c.rarity === this.rar))
      .sort((a, b) => order[a.rarity] - order[b.rarity]);
    for (const c of list) {
      const own = store.data.cards[c.id];
      const e = cardEl(c, { owned: !!own, foil: own?.foil > 0, lb: own?.lb || 0 });
      if (store.data.partnerCard === c.id) e.appendChild(h('div', { class: 'leader-badge' }, I18n.t('cards_badge_leader')));
      if (own) e.addEventListener('click', () => this.detail(c));
      this.grid.appendChild(e);
    }
  }
  detail(c) {
    audio.play('cardflip');
    const own = store.data.cards[c.id];
    const big = cardEl(c, { foil: own.foil > 0, lb: own.lb, big: true });
    const m = modal(h('div', { class: 'card-detail' },
      big,
      h('div', { class: 'col gap' },
        cardInfo(c),
        h('div', { class: 'small' }, I18n.t('cards_detail_owned', { count: own.count, foil: own.foil, lb: own.lb })),
        store.data.partnerCard === c.id ? h('div', { class: 'leader-badge static' }, I18n.t('cards_detail_current_leader'))
          : btn(I18n.t('cards_detail_set_leader'), () => { store.data.partnerCard = c.id; store.save(); audio.play('sparkle'); voice.play(c.char, 'greet'); m.close(); this.drawGrid(); }, 'primary'),
        btn(I18n.t('cards_detail_train'), () => { m.close(); this.app.show('training', { char: c.char }); }, 'ghost'),
      ),
    ), { cls: 'wide' });
  }
}
