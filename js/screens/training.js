// 育成画面: レベル・ステータス振り分け・絆エピソード・称号・リーダーカード
import { h, btn, toast } from '../ui/dom.js';
import { DATA, portraitImg } from '../core/data.js';
import { store } from '../core/storage.js';
import { audio } from '../audio/audio.js';
import { voice } from '../audio/voice.js';
import { expToNext, BOND_THRESHOLDS, ownedChars, MAX_LEVEL } from '../game/progression.js';
import { SKILLS } from '../game/skills.js';
import { cardEl } from '../ui/cardView.js';
import { playStory } from '../ui/storyPlayer.js';
import { I18n } from '../core/i18n.js';

const STATS_DEF = [
  ['atk', 'train_stat_atk', 'train_stat_atk_desc'],
  ['def', 'train_stat_def', 'train_stat_def_desc'],
  ['ins', 'train_stat_ins', 'train_stat_ins_desc'],
  ['chr', 'train_stat_chr', 'train_stat_chr_desc'],
];
const TITLES = [
  [1, '駒姫見習い', 'Apprentice Komahime'],
  [5, '一歩前進', 'Step Forward'],
  [10, '盤上の華', 'Flower of the Board'],
  [20, '星を継ぐ者', 'Heir to the Stars'],
  [30, '駒姫の誇り', 'Komahime Pride'],
  [40, '星盤の守り手', 'Guardian of the Board'],
  [50, '極星の駒姫', 'Polaris Komahime']
];

export class TrainingScreen {
  constructor(app, params) { this.app = app; this.sel = params.char || DATA.cardMap[app.partnerCard()].char; }
  render() {
    audio.playBgm('collection');
    this.el = h('div', { class: 'screen training-screen' });
    this.draw();
    return this.el;
  }
  draw() {
    const chars = ownedChars();
    if (!chars.find((c) => c.id === this.sel)) this.sel = chars[0]?.id;
    const ch = DATA.charMap[this.sel];
    const cs = store.char(ch.id);
    const sk = I18n.skill(ch.skill, SKILLS[ch.skill]);
    const myCards = DATA.cards.filter((c) => c.char === ch.id && store.data.cards[c.id]);
    const chName = I18n.charName(ch.id, ch.name);
    const chTitle = I18n.charTitle(ch.id, ch.title);
    const chProfile = I18n.charProfile(ch.id, ch.profile);

    const tabs = h('div', { class: 'char-tabs' }, ...chars.map((c) => h('button', {
      class: `char-tab${c.id === this.sel ? ' sel' : ''}`,
      style: { '--c1': c.color },
      onClick: () => { this.sel = c.id; audio.play('select'); this.draw(); }
    }, portraitImg(c.id, 'default', 'tab-img'), h('span', {}, I18n.charName(c.id, c.name)))));

    const statRows = STATS_DEF.map(([k, labelKey, descKey]) => h('div', { class: 'stat-row' },
      h('div', { class: 'stat-label' }, I18n.t(labelKey), h('small', {}, I18n.t(descKey))),
      h('div', { class: 'stat-val' }, cs.stats[k] || 0),
      btn(I18n.t('train_btn_point'), () => {
        if (cs.points <= 0) { toast(I18n.t('train_points_short'), 'warn'); return; }
        cs.points--; cs.stats[k] = (cs.stats[k] || 0) + 1; store.save(); audio.play('levelup'); this.draw();
      }, 'mini'),
    ));

    const bonds = BOND_THRESHOLDS.map((t, i) => {
      const open = cs.affection >= t;
      return btn(open ? I18n.t('train_bond_ep', { num: i + 1 }) : I18n.t('train_bond_lock', { req: t }), () => open && this.bond(ch, i), open ? 'ghost' : 'ghost disabled');
    });

    const titles = TITLES.map(([lv, jaName, enName]) => h('span', { class: `title-chip${cs.level >= lv ? ' on' : ''}` }, `Lv${lv} ${I18n.lang === 'en' ? enName : jaName}`));
    const leader = store.data.partnerCard;
    this.el.innerHTML = '';
    this.el.append(
      h('div', { class: 'screen-head' }, btn(I18n.t('btn_back'), () => this.app.show('home'), 'ghost', 'back'), h('h2', {}, I18n.t('train_title'))),
      tabs,
      h('div', { class: 'train-body', style: { '--c1': ch.color, '--c2': ch.color2 } },
        h('div', { class: 'train-left' },
          h('div', { class: 'train-portrait', onClick: () => { const k = ['tap1', 'tap2', 'tap3'][Math.floor(Math.random() * 3)]; this.say(ch, k); } }, portraitImg(ch.id, 'smile', 'train-img')),
          this.bubble = h('div', { class: 'home-bubble' }, I18n.charLine(ch.id, 'greet', ch.lines.greet)),
        ),
        h('div', { class: 'train-right' },
          h('div', { class: 'train-name' }, chName, h('small', {}, `  ${chTitle}`)),
          h('div', { class: 'train-profile' }, chProfile),
          h('div', { class: 'train-lv' }, `Lv.${cs.level}${cs.level >= MAX_LEVEL ? ' (MAX)' : ''}`, h('div', { class: 'bar' }, h('div', { class: 'bar-fill', style: { width: `${(cs.exp / expToNext(cs.level)) * 100}%` } })), h('small', {}, `${cs.exp}/${expToNext(cs.level)} EXP`)),
          h('div', { class: 'train-aff' }, I18n.lang === 'en' ? '♥ Bond ' : '♥ 絆 ', h('b', {}, cs.affection), h('small', {}, `  ${I18n.t('train_stats_games_wins', { g: cs.games, w: cs.wins })}`)),
          h('h3', {}, I18n.lang === 'en' ? `Stats (Training Points: ${cs.points})` : `ステータス（育成ポイント: ${cs.points}）`), ...statRows,
          h('h3', {}, I18n.lang === 'en' ? 'Skill' : 'スキル'),
          h('div', { class: 'skill-box', style: { borderColor: sk.color || '#ff8ac4' } },
            h('b', {}, sk.name), I18n.lang === 'en' ? ` ${sk.desc} (Cost ${sk.cost})` : ` ${sk.desc}（Cost ${sk.cost}）`,
            h('div', { class: 'small' }, I18n.lang === 'en' ? 'Usable in Skill Battle mode' : 'スキルバトルモードで使用できます')),
          h('h3', {}, I18n.lang === 'en' ? 'Bond Stories' : '絆エピソード'), h('div', { class: 'row gap wrap' }, ...bonds),
          h('h3', {}, I18n.lang === 'en' ? 'Titles' : '称号'), h('div', { class: 'row gap wrap' }, ...titles),
          h('h3', {}, I18n.lang === 'en' ? 'Cards (Set as Leader to make your match partner)' : 'カード（リーダーに設定すると対局の相棒になります）'),
          h('div', { class: 'train-cards' }, ...myCards.map((c) => {
            const own = store.data.cards[c.id];
            const e = cardEl(c, { foil: own.foil > 0, lb: own.lb });
            return h('div', { class: `train-card${leader === c.id ? ' leader' : ''}` }, e,
              leader === c.id ? h('div', { class: 'leader-badge' }, I18n.t('train_leader')) : btn(I18n.t('train_set_leader'), () => { store.data.partnerCard = c.id; store.save(); audio.play('sparkle'); this.say(ch, 'greet'); this.draw(); }, 'mini'));
          })),
        ),
      ),
    );
  }
  say(ch, key) {
    this.bubble.textContent = I18n.charLine(ch.id, key, ch.lines[key]);
    voice.play(ch.id, key);
    audio.play('petal');
  }
  async bond(ch, i) {
    const key = `bond${i + 1}`;
    const chName = I18n.charName(ch.id, ch.name);
    const lines = [
      { s: 'narration', t: I18n.lang === 'en' ? `—— An afternoon after school with ${chName}.` : `—— ${ch.name}との、ある日の放課後。` },
      { s: ch.id, f: 'shy', t: I18n.charLine(ch.id, key, ch.lines[key]), v: key },
      { s: 'player', t: I18n.lang === 'en' ? '(Nodded gently and sat down beside her.)' : '（そっと頷いて、隣に座った。）' },
      { s: ch.id, f: 'smile', t: I18n.charLine(ch.id, 'tap3', ch.lines.tap3), v: 'tap3' },
    ];
    await playStory({ id: `${ch.id}_bond${i + 1}`, bg: 'bg_sakura', lines });
    const cs = store.char(ch.id);
    if (!cs.bondSeen.includes(i)) {
      cs.bondSeen.push(i); cs.points += 1; store.save();
      toast(I18n.lang === 'en' ? 'Bond Story First Clear Bonus: Training Point +1' : '絆エピソード初回ボーナス：育成ポイント +1', 'info');
    }
    audio.playBgm('collection');
    this.draw();
  }
}
