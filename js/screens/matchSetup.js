// 対局設定（フリー対局・特殊ルール）
import { h, btn } from '../ui/dom.js';
import { DATA, portraitImg } from '../core/data.js';
import { store } from '../core/storage.js';
import { audio } from '../audio/audio.js';
import { autoLevel } from '../ai/adaptive.js';
import { MODES } from '../game/modes.js';
import { HANDICAPS } from '../shogi/constants.js';
import { I18n } from '../core/i18n.js';

export class MatchSetupScreen {
  constructor(app, params) { this.app = app; this.params = params; }
  render() {
    audio.playBgm('home');
    const s = store.settings;
    const special = this.params.mode === 'special';
    const partnerChar = DATA.cardMap[this.app.partnerCard()].char;
    const opps = DATA.characters.filter((c) => c.id !== partnerChar);
    const st = {
      mode: special ? 'skill' : 'free',
      opponent: (opps.find((c) => c.id === s.lastOpponent) || opps[0]).id,
      auto: s.aiMode === 'auto', level: s.aiLevel, side: s.playerSide, handicap: 'none',
    };
    const rec = autoLevel(store.data.stats.rating);
    const oppGrid = h('div', { class: 'opp-grid' });
    const drawOpps = () => {
      oppGrid.innerHTML = '';
      for (const c of opps) {
        const bo = store.data.stats.byOpponent[c.id];
        const cName = I18n.charName(c.id, c.name);
        const cTitle = I18n.charTitle(c.id, c.title);
        const cStyle = I18n.charStyle(c.style);
        const sep = I18n.lang === 'en' ? ' • ' : '・';
        oppGrid.appendChild(h('button', { class: `opp-card${st.opponent === c.id ? ' sel' : ''}`, style: { '--c1': c.color, '--c2': c.color2 }, onClick: () => { st.opponent = c.id; audio.play('select'); drawOpps(); } },
          portraitImg(c.id, 'default', 'opp-img'),
          h('div', { class: 'opp-name' }, cName),
          h('div', { class: 'opp-style' }, `${cTitle}${sep}${cStyle}`),
          bo ? h('div', { class: 'opp-rec' }, I18n.t('win_loss_fmt', { w: bo.w, l: bo.l })) : null,
        ));
      }
    };
    drawOpps();
    const modeBox = h('div', { class: 'mode-grid' });
    const drawModes = () => {
      modeBox.innerHTML = '';
      for (const k of ['skill', 'random', 'blitz', 'fever']) {
        const m = I18n.mode(k, MODES[k]);
        modeBox.appendChild(h('button', { class: `mode-card${st.mode === k ? ' sel' : ''}`, onClick: () => { st.mode = k; audio.play('select'); drawModes(); } },
          h('div', { class: 'mc-icon' }, MODES[k].icon),
          h('div', { class: 'mc-name' }, m.name),
          h('div', { class: 'mc-desc' }, m.desc),
          h('div', { class: 'mc-mul' }, I18n.t('setup_reward_mul', { val: MODES[k].rewardMul }))));
      }
    };
    if (special) drawModes();
    const lvLabel = h('span', { class: 'lv-label' });
    const lvRange = h('input', { type: 'range', min: 1, max: 10, step: 1, value: st.level, onInput: (e) => { st.level = +e.target.value; st.auto = false; syncLv(); } });
    const autoChk = h('input', { type: 'checkbox', onChange: (e) => { st.auto = e.target.checked; syncLv(); } }); autoChk.checked = st.auto;
    const syncLv = () => {
      autoChk.checked = st.auto;
      const lv = st.auto ? rec : st.level;
      lvRange.value = lv; lvRange.disabled = st.auto;
      lvLabel.textContent = `Lv.${lv} ${I18n.levelName(lv)}${st.auto ? ` ${I18n.t('setup_auto_label')}` : ''}`;
    };
    syncLv();
    const seg = (key, opts) => {
      const box = h('div', { class: 'seg' });
      const draw = () => { box.innerHTML = ''; for (const [v, l] of opts) box.appendChild(h('button', { class: st[key] === v ? 'on' : '', onClick: () => { st[key] = v; audio.play('select'); draw(); } }, l)); };
      draw(); return box;
    };
    return h('div', { class: 'screen setup-screen' },
      h('div', { class: 'screen-head' }, btn(I18n.t('btn_back'), () => this.app.show('home'), 'ghost', 'back'), h('h2', {}, I18n.t(special ? 'setup_title_special' : 'setup_title_free'))),
      h('div', { class: 'setup-body' },
        special ? h('section', {}, h('h3', {}, I18n.t('setup_modes')), modeBox) : null,
        h('section', {}, h('h3', {}, I18n.t('setup_opponents')), oppGrid),
        h('section', {}, h('h3', {}, I18n.t('setup_difficulty')),
          h('label', { class: 'row gap' }, autoChk, I18n.t('setup_auto_chk')),
          h('div', { class: 'row gap lv-row' }, lvRange), lvLabel),
        h('section', {}, h('h3', {}, I18n.t('setup_side')), seg('side', [
          ['black', I18n.t('setup_side_black')],
          ['white', I18n.t('setup_side_white')],
          ['random', I18n.t('setup_side_random')]
        ])),
        !special ? h('section', {}, h('h3', {}, I18n.t('setup_handicap')), seg('handicap', [
          ['none', I18n.handicap('none', '平手')],
          ...Object.entries(HANDICAPS).filter(([k]) => k !== 'none').map(([k, v]) => [k, I18n.handicap(k, v.name)])
        ]),
          h('p', { class: 'note' }, I18n.lang === 'en'
            ? 'In handicap matches, White removes pieces. "Self" handicaps give a disadvantage to the player. Handicap matches are unrated.'
            : '駒落ちは相手（上手）が駒を落とします。「自分が〜落ち」はあなたが落とすハンデ戦です。駒落ち戦は棋力レーティング対象外。')) : null,
      ),
      h('div', { class: 'setup-foot' }, btn(I18n.t('setup_start'), () => this.go(st), 'primary big', 'impact')),
    );
  }
  go(st) {
    const s = store.settings;
    s.lastOpponent = st.opponent; s.aiMode = st.auto ? 'auto' : 'fixed'; if (!st.auto) s.aiLevel = st.level; s.playerSide = st.side;
    store.save();
    const level = st.auto ? autoLevel(store.data.stats.rating) : st.level;
    let playerColor = st.side === 'white' ? 1 : st.side === 'random' ? (Math.random() < 0.5 ? 0 : 1) : 0;
    if (st.handicap !== 'none') playerColor = 0;
    this.app.startMatch({ mode: st.mode, opponent: st.opponent, level, auto: st.auto, playerColor, handicap: st.handicap });
  }
}
