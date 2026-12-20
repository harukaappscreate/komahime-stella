// リザルト（報酬・レベルアップ・カード獲得・ストーリー続き）
import { h, btn, sleep, countUp, modal } from '../ui/dom.js';
import { DATA, portraitImg } from '../core/data.js';
import { store } from '../core/storage.js';
import { audio } from '../audio/audio.js';
import { voice } from '../audio/voice.js';
import { expToNext, BOND_THRESHOLDS } from '../game/progression.js';
import { cardEl } from '../ui/cardView.js';
import { playStory } from '../ui/storyPlayer.js';
import { sparkleRain, flash } from '../ui/cutscene.js';
import { I18n } from '../core/i18n.js';

export class ResultScreen {
  constructor(app, params) { this.app = app; this.p = params; this.stageMode = 'backdrop'; }
  render() {
    const { record, rewards } = this.p;
    audio.playBgm('result');
    const win = record.outcome === 'win', draw = record.outcome === 'draw';
    const ch = DATA.charMap[record.partner];
    const cs = store.char(record.partner);
    const partnerName = I18n.charName(record.partner, ch.name);
    this.expFill = h('div', { class: 'bar-fill' });
    this.lvEl = h('b', {}, `Lv.${cs.level - rewards.levelUps.length}`);
    this.coinEl = h('b', {}, '0');
    this.expEl = h('b', {}, '0');
    this.cardsBox = h('div', { class: 'result-cards' });
    this.extra = h('div', { class: 'result-extra' });

    const bannerText = win
      ? (record.mode === 'tsume' ? I18n.t('res_clear') : I18n.t('res_victory'))
      : draw ? I18n.t('res_draw') : I18n.t('res_defeat');

    const reasonText = I18n.reason(record.result.reason);
    const movesText = I18n.t('res_moves_count', { moves: record.moves.length });
    const sep = I18n.lang === 'en' ? ' • ' : '・';
    const openText = record.opening ? `${sep}${I18n.strategy(record.opening)}` : '';

    const el = h('div', { class: `screen result-screen ${win ? 'win' : draw ? 'draw' : 'lose'}`, style: { '--c1': ch.color, '--c2': ch.color2 } },
      h('div', { class: 'result-banner' }, bannerText),
      h('div', { class: 'result-sub' }, `${reasonText}${sep}${movesText}${openText}`),
      h('div', { class: 'result-body' },
        h('div', { class: 'result-partner' }, portraitImg(record.partner, win ? 'smile' : draw ? 'default' : 'sad', 'result-img')),
        h('div', { class: 'result-panel' },
          record.ratingDelta !== undefined ? h('div', { class: 'result-row' }, I18n.t('res_rating'), h('b', {}, `${record.ratingAfter}`), h('span', { class: record.ratingDelta >= 0 ? 'up' : 'down' }, ` (${record.ratingDelta >= 0 ? '+' : ''}${record.ratingDelta})`)) : null,
          h('div', { class: 'result-row' }, I18n.t('res_coins'), this.coinEl),
          h('div', { class: 'result-row' }, I18n.t('res_exp', { name: partnerName }), this.expEl),
          h('div', { class: 'result-row lv' }, this.lvEl, h('div', { class: 'bar' }, this.expFill)),
          h('div', { class: 'result-row' }, I18n.t('res_bond'), h('b', {}, `♥ ${cs.affection}`), h('small', {}, ` (+${rewards.affection})`)),
          this.cardsBox, this.extra,
        ),
      ),
      h('div', { class: 'result-foot' },
        record.mode !== 'tsume' ? btn(I18n.t('res_btn_analysis'), () => this.app.show('analysis', { id: record.id }), 'ghost') : null,
        btn(I18n.t('res_btn_again'), () => this.again(), 'ghost'),
        this.storyBtn = (record.mode === 'story') ? btn(I18n.t('res_btn_story'), () => this.app.show('story'), 'primary') : btn(I18n.t('res_btn_home'), () => this.app.show('home'), 'primary'),
      ),
    );
    return el;
  }
  async afterRender() {
    const { record, rewards } = this.p;
    await sleep(500);
    audio.play('coin');
    countUp(this.coinEl, 0, rewards.coins, 900);
    await countUp(this.expEl, 0, rewards.exp, 900);
    // EXPバー（レベルアップ演出）
    const cs = store.char(record.partner);
    let lv = cs.level - rewards.levelUps.length;
    for (const up of rewards.levelUps) {
      this.expFill.style.width = '100%';
      await sleep(450);
      lv = up; this.lvEl.textContent = `Lv.${lv}`;
      audio.play('levelup'); flash('#fff6c8', 300); sparkleRain(20);
      this.lvEl.classList.remove('pop'); void this.lvEl.offsetWidth; this.lvEl.classList.add('pop');
      this.expFill.style.transition = 'none'; this.expFill.style.width = '0%'; void this.expFill.offsetWidth; this.expFill.style.transition = '';
    }
    this.expFill.style.width = `${(cs.exp / expToNext(cs.level)) * 100}%`;
    if (rewards.levelUps.length) {
      voice.play(record.partner, 'levelup');
      const lvUpMsg = I18n.t('res_levelup_msg', { pts: rewards.levelUps.length * 3 });
      this.extra.appendChild(h('div', { class: 'result-note' }, lvUpMsg));
    }
    if (rewards.newBond) {
      const bondMsg = I18n.t('res_bond_unlocked');
      this.extra.appendChild(h('div', { class: 'result-note bond' }, bondMsg));
    }
    // カード
    for (const c of rewards.cardResults || []) {
      await sleep(400);
      const card = DATA.cardMap[c.id];
      audio.play(card.rarity === 'SSR' || card.rarity === 'UR' ? 'rare' : 'cardflip');
      const e = cardEl(card, { foil: c.foil, isNew: c.isNew });
      e.classList.add('reveal');
      const badge = c.isNew ? 'NEW!' : c.lbUp ? (I18n.lang === 'en' ? 'Limit Break!' : '限界突破！') : (I18n.lang === 'en' ? 'Duplicate' : '重複');
      this.cardsBox.appendChild(h('div', { class: 'result-card' }, e, h('div', { class: 'small' }, badge)));
    }
    // ストーリー進行
    if (record.mode === 'story') await this.storyAfter(record);
  }
  async storyAfter(record) {
    const c = DATA.story.chapters.find((x) => x.id === record.chapter);
    if (!c) return;
    await sleep(900);
    const win = record.outcome === 'win';
    await playStory({ id: `${c.id}_${win ? 'win' : 'lose'}`, bg: c.bg, lines: win ? c.win : c.lose });
    if (win && c.final && !store.data.story.endingSeen) {
      await playStory(DATA.story.ending, { bgm: 'ending' });
      store.data.story.endingSeen = true;
      // エンディング報酬: こはるUR
      const own = store.data.cards.koharu_ur;
      if (!own) store.data.cards.koharu_ur = { count: 1, foil: 0, lb: 0, obtained: Date.now() };
      store.data.coins += 3000;
      store.save();
      await this.endingReward();
      this.app.show('credits', { back: 'home', roll: true });
      return;
    }
    audio.playBgm('result');
  }
  endingReward() {
    return new Promise((resolve) => {
      audio.play('rare'); sparkleRain(80); flash('#ffe6f6', 600);
      const card = DATA.cardMap.koharu_ur;
      const m = modal(h('div', { class: 'col gap center ending-reward' },
        h('div', { class: 'er-title' }, I18n.lang === 'en' ? '★ Part 1 Clear Reward ★' : '★ 第一部クリア報酬 ★'),
        cardEl(card, { big: true, isNew: true }),
        h('div', {}, I18n.lang === 'en' ? 'UR [Radiance of Tokin] Koharu Harusaki + 3000 Coins' : 'UR［と金の輝き］春咲こはる ＋ 3000コイン'),
        h('div', { class: 'small' }, I18n.lang === 'en' ? 'Congratulations! Keep enjoying Free Matches, Special Rules, and Training!' : 'おめでとう！ これからもフリー対局・特殊ルール・育成を楽しんでね。'),
        btn(I18n.lang === 'en' ? 'Claim' : '受け取る', () => { m.close(); resolve(); }, 'primary'),
      ), { closable: false, title: I18n.lang === 'en' ? 'Ending Rewards' : 'エンディング報酬' });
    });
  }
  again() {
    const cfg = { ...this.p.cfg };
    if (cfg.mode === 'story') { this.app.show('story'); return; }
    this.app.startMatch(cfg);
  }
}
