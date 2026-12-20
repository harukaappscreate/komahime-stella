// ガチャ（駒姫召喚）
import { h, btn, sleep, toast } from '../ui/dom.js';
import { DATA } from '../core/data.js';
import { store } from '../core/storage.js';
import { audio } from '../audio/audio.js';
import { GACHA_COST, rollGacha } from '../game/progression.js';
import { cardEl } from '../ui/cardView.js';
import { flash, sparkleRain } from '../ui/cutscene.js';

import { I18n } from '../core/i18n.js';

export class GachaScreen {
  constructor(app) { this.app = app; }
  render() {
    audio.playBgm('collection');
    this.coinEl = h('b', {}, store.data.coins.toLocaleString());
    const rates = Object.entries(DATA.rarities).map(([k, v]) => `${k} ${(v.rate * 100).toFixed(0)}%`).join(' / ');
    this.el = h('div', { class: 'screen gacha-screen' },
      h('div', { class: 'screen-head' }, btn(I18n.t('btn_back'), () => this.app.show('home'), 'ghost', 'back'), h('h2', {}, I18n.t('gacha_title')), h('div', { class: 'pill coin' }, '🪙 ', this.coinEl)),
      h('div', { class: 'gacha-stage' },
        h('div', { class: 'gacha-orb' }, h('div', { class: 'orb-core' }), h('div', { class: 'orb-ring' }), h('div', { class: 'orb-ring r2' })),
        h('div', { class: 'gacha-title' }, I18n.t('gacha_altar')),
        h('div', { class: 'gacha-desc' }, I18n.t('gacha_rates', { rates, foil: (DATA.foilRate * 100).toFixed(0) })),
        h('div', { class: 'gacha-desc small' }, I18n.t('gacha_pity', { left: Math.max(0, 50 - store.data.gacha.pity) })),
        h('div', { class: 'row gap center' },
          btn(I18n.t('gacha_pull_1', { cost: GACHA_COST[1] }), () => this.pull(1), 'primary big'),
          btn(I18n.t('gacha_pull_10', { cost: GACHA_COST[10] }), () => this.pull(10), 'primary big gold'),
        ),
        h('p', { class: 'note' }, I18n.t('gacha_note')),
      ),
    );
    return this.el;
  }
  async pull(n) {
    if (this.busy) return;
    const cost = GACHA_COST[n];
    if (store.data.coins < cost) { toast(I18n.t('gacha_no_coins'), 'warn'); audio.play('error'); return; }
    this.busy = true;
    store.data.coins -= cost;
    const results = rollGacha(n);
    this.coinEl.textContent = store.data.coins.toLocaleString();
    const best = results.reduce((a, c) => (['R', 'SR', 'SSR', 'UR'].indexOf(c.rarity) > ['R', 'SR', 'SSR', 'UR'].indexOf(a) ? c.rarity : a), 'R');
    await this.animate(best, results);
    this.busy = false;
  }
  async animate(best, results) {
    const color = { R: '#8fd3ff', SR: '#ffd84a', SSR: '#ff7ed1', UR: 'rainbow' }[best];
    const ov = h('div', { class: `gacha-overlay g-${best}` });
    const orb = h('div', { class: 'go-orb', style: { '--gc': color === 'rainbow' ? '#fff' : color } });
    const skip = h('button', { class: 'go-skip' }, 'SKIP');
    ov.append(h('div', { class: 'go-rays' }), orb, skip);
    document.body.appendChild(ov);
    let skipped = false;
    skip.addEventListener('click', (e) => { e.stopPropagation(); skipped = true; });
    audio.play('gacha');
    await sleep(skipped ? 0 : 1400);
    orb.classList.add('burst');
    flash(color === 'rainbow' ? '#fff' : color, 500);
    audio.play(best === 'SSR' || best === 'UR' ? 'rare' : 'sparkle');
    if (best === 'SSR' || best === 'UR') sparkleRain(70);
    await sleep(skipped ? 100 : 700);
    orb.remove();
    const grid = h('div', { class: `go-grid n${results.length}` });
    ov.appendChild(grid);
    for (const r of results) {
      const slot = h('div', { class: 'go-slot' }, h('div', { class: `go-back r-${r.rarity}` }, '✦'));
      grid.appendChild(slot);
    }
    const slots = [...grid.children];
    for (let i = 0; i < results.length; i++) {
      const r = results[i];
      if (!skipped) await sleep(results.length > 1 ? 220 : 400);
      const e = cardEl(r, { foil: r.foil, isNew: r.isNew });
      slots[i].innerHTML = ''; slots[i].appendChild(e);
      const dupLabel = r.lbUp ? (I18n.lang === 'en' ? 'Limit Break!' : '限界突破！') : (I18n.lang === 'en' ? 'Duplicate' : '重複');
      if (!r.isNew) slots[i].appendChild(h('div', { class: 'go-dup' }, dupLabel));
      e.classList.add('reveal');
      audio.play(r.rarity === 'SSR' || r.rarity === 'UR' ? 'rare' : 'cardflip');
    }
    const close = btn('OK', () => ov.remove(), 'primary big');
    ov.appendChild(h('div', { class: 'go-foot' }, close));
    skip.remove();
  }
}
