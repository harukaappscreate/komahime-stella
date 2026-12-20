// ホーム画面（相棒・メニュー）
import { h, btn, toast } from '../ui/dom.js';
import { DATA, portraitImg, BG_FALLBACK } from '../core/data.js';
import { store } from '../core/storage.js';
import { audio } from '../audio/audio.js';
import { voice } from '../audio/voice.js';
import { expToNext, BOND_THRESHOLDS } from '../game/progression.js';
import { LEVELS, autoLevel } from '../ai/adaptive.js';
import { I18n } from '../core/i18n.js';

export class HomeScreen {
  constructor(app) { this.app = app; this.stageMode = 'hidden'; }
  render() {
    audio.playBgm('home');
    const d = store.data;
    const card = DATA.cardMap[this.app.partnerCard()];
    const ch = DATA.charMap[card.char];
    const cs = store.char(ch.id);
    this.ch = ch;
    const chName = I18n.charName(ch.id, ch.name);
    const bubbleText = I18n.charLine(ch.id, 'greet', ch.lines.greet);
    const bubble = h('div', { class: 'home-bubble' }, bubbleText);
    this.bubble = bubble;
    const portrait = h('div', { class: 'home-partner', onClick: () => this.tapPartner() }, portraitImg(ch.id, 'smile', 'home-partner-img'));
    this.portrait = portrait;
    voice.play(ch.id, 'greet');
    const menu = (icon, label, sub, fn, cls = '') => h('button', { class: `home-btn ${cls}`, onClick: () => { audio.play('ui'); fn(); } },
      h('span', { class: 'hb-icon' }, icon), h('span', { class: 'hb-label' }, label), sub ? h('span', { class: 'hb-sub' }, sub) : null);
    const cleared = d.story.cleared.length, total = DATA.story.chapters.length;
    const lvAuto = autoLevel(d.stats.rating);
    const el = h('div', { class: 'screen home-screen', style: { '--c1': ch.color, '--c2': ch.color2, background: BG_FALLBACK.bg_sakura } },
      h('div', { class: 'home-top' },
        h('div', { class: 'home-player' },
          h('div', { class: 'hp-name' }, d.player.name),
          h('div', { class: 'hp-title' }, I18n.playerTitle(d.player.title)),
        ),
        h('div', { class: 'home-stats' },
          h('div', { class: 'pill' }, I18n.t('rating_label'), h('b', {}, d.stats.rating)),
          h('div', { class: 'pill coin' }, '🪙 ', h('b', {}, d.coins.toLocaleString())),
        ),
      ),
      h('div', { class: 'home-body' },
        h('div', { class: 'home-left' },
          portrait, bubble,
          h('div', { class: 'home-partner-info' },
            h('div', { class: 'hpi-name' }, `${chName}`, h('small', {}, ` Lv.${cs.level}`)),
            h('div', { class: 'bar' }, h('div', { class: 'bar-fill', style: { width: `${(cs.exp / expToNext(cs.level)) * 100}%` } })),
            h('div', { class: 'hpi-aff' }, '♥ ', cs.affection, h('small', {}, `  ${I18n.t('next_bond', { val: BOND_THRESHOLDS.find((t) => t > cs.affection) ?? 'MAX' })}`)),
          ),
        ),
        h('div', { class: 'home-menu' },
          menu('📖', I18n.t('menu_story'), I18n.t('menu_story_sub', { cleared, total }), () => this.app.show('story'), 'big story'),
          menu('☗', I18n.t('menu_free'), I18n.t('menu_free_sub', { lv: lvAuto, name: I18n.levelName(lvAuto) }), () => this.app.show('setup', { mode: 'free' }), 'big free'),
          menu('✨', I18n.t('menu_special'), I18n.t('menu_special_sub'), () => this.app.show('setup', { mode: 'special' }), 'wide'),
          menu('🧩', I18n.t('menu_tsume'), I18n.t('menu_tsume_sub', { solved: d.stats.tsumeSolved.length, total: DATA.tsume.length }), () => this.app.show('tsume')),
          menu('🌸', I18n.t('menu_training'), I18n.t('menu_training_sub'), () => this.app.show('training')),
          menu('🃏', I18n.t('menu_cards'), I18n.t('menu_cards_sub', { owned: Object.keys(d.cards).length, total: DATA.cards.length }), () => this.app.show('cards')),
          menu('💎', I18n.t('menu_gacha'), I18n.t('menu_gacha_sub'), () => this.app.show('gacha')),
          menu('📊', I18n.t('menu_records'), I18n.t('menu_records_sub', { w: d.stats.wins, l: d.stats.losses }), () => this.app.show('records')),
          menu('⚙', I18n.t('menu_settings'), '', () => this.app.show('settings')),
          menu('✦', I18n.t('credits_title'), '', () => this.app.show('credits', { back: 'home' })),
        ),
      ),
    );
    return el;
  }
  tapPartner() {
    const ch = this.ch, cs = store.char(ch.id);
    const today = new Date().toDateString();
    const f = store.data.flags;
    if (f.tapDay !== today) { f.tapDay = today; f.taps = 0; }
    const keys = ['tap1', 'tap2', 'tap3'];
    BOND_THRESHOLDS.forEach((t, i) => { if (cs.affection >= t) keys.push(`bond${i + 1}`); });
    const key = keys[Math.floor(Math.random() * keys.length)];
    this.bubble.textContent = I18n.charLine(ch.id, key, ch.lines[key]);
    this.bubble.classList.remove('pop'); void this.bubble.offsetWidth; this.bubble.classList.add('pop');
    this.portrait.classList.remove('bounce'); void this.portrait.offsetWidth; this.portrait.classList.add('bounce');
    voice.play(ch.id, key);
    audio.play('petal');
    if (f.taps < 5) {
      f.taps++; cs.affection++; store.save();
      if (f.taps === 5) toast(I18n.lang === 'en' ? 'Daily bonding bonus limit reached' : '今日のふれあいボーナスは上限です', 'info');
    }
  }
}
