// ============================================================
//  カード表示（レアリティ枠・キラ/ホロ・3Dチルト）
// ============================================================
import { h } from './dom.js';
import { DATA, cardArtUrl, fallbackPortrait } from '../core/data.js';
import { SKILLS } from '../game/skills.js';

export function cardEl(card, { owned = true, foil = false, lb = 0, big = false, tilt = true, isNew = false } = {}) {
  const ch = DATA.charMap[card.char];
  const rar = DATA.rarities[card.rarity];
  const kira = rar.kira || foil;
  const chName = window.I18n ? window.I18n.charName(card.char) : ch.name;
  const pieceName = window.I18n ? window.I18n.pieceName(ch.piece) : ch.piece;
  const cTitle = window.I18n ? window.I18n.cardTitle(card.id, card.title) : card.title;
  const foilMark = window.I18n && window.I18n.lang === 'en' ? 'FOIL' : 'キラ';
  const unknown = window.I18n && window.I18n.lang === 'en' ? '???' : '？？？';

  const art = new Image();
  art.className = 'card-art-img'; art.draggable = false; art.alt = chName;
  art.onerror = () => { art.onerror = null; art.src = fallbackPortrait(card.char, 'default'); };
  art.src = cardArtUrl(card);
  const el = h('div', {
    class: `kcard r-${card.rarity}${kira ? ' kira' : ''}${foil ? ' foil' : ''}${owned ? '' : ' locked'}${big ? ' big' : ''}`,
    style: { '--c1': ch.color, '--c2': ch.color2 },
  },
    h('div', { class: 'kcard-inner' },
      h('div', { class: 'kcard-bg' }),
      h('div', { class: 'kcard-art' }, owned ? art : h('div', { class: 'kcard-unknown' }, '？')),
      h('div', { class: 'kcard-rarity' }, card.rarity),
      h('div', { class: 'kcard-piece' }, pieceName),
      h('div', { class: 'kcard-bottom' },
        h('div', { class: 'kcard-title' }, owned ? (window.I18n?.lang === 'en' ? `[${cTitle}]` : `［${cTitle}］`) : unknown),
        h('div', { class: 'kcard-name' }, owned ? chName : unknown),
        h('div', { class: 'kcard-stars' }, '★'.repeat(rar.stars) + (lb ? `  +${lb}` : '')),
      ),
      kira && owned ? h('div', { class: 'kcard-holo' }) : null,
      kira && owned ? h('div', { class: 'kcard-glare' }) : null,
      isNew ? h('div', { class: 'kcard-new' }, 'NEW') : null,
      foil && !rar.kira ? h('div', { class: 'kcard-foilmark' }, foilMark) : null,
    ),
  );
  if (tilt && owned) attachTilt(el);
  return el;
}

export function attachTilt(el) {
  const inner = el.querySelector('.kcard-inner');
  const move = (e) => {
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width), y = ((e.clientY - r.top) / r.height);
    inner.style.transform = `rotateY(${(x - 0.5) * 22}deg) rotateX(${(0.5 - y) * 22}deg)`;
    el.style.setProperty('--mx', `${x * 100}%`); el.style.setProperty('--my', `${y * 100}%`);
    el.style.setProperty('--hue', `${Math.round(x * 360)}deg`);
  };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerleave', () => { inner.style.transform = ''; });
}

export function cardInfo(card) {
  const ch = DATA.charMap[card.char];
  const rar = DATA.rarities[card.rarity];
  const isEn = window.I18n && window.I18n.lang === 'en';
  const chName = window.I18n ? window.I18n.charName(card.char) : ch.name;
  const chTitle = window.I18n ? window.I18n.charTitle(card.char) : ch.title;
  const cFlavor = window.I18n ? window.I18n.cardFlavor(card.id, card.flavor) : card.flavor;
  const chProfile = (window.I18n ? window.I18n.char(card.char)?.profile : null) || ch.profile;
  const sk = window.I18n ? window.I18n.skill(ch.skill, SKILLS[ch.skill]) : SKILLS[ch.skill];
  const t = (k, p) => window.I18n ? window.I18n.t(k, p) : k;

  const skillText = isEn
    ? ` ${sk.name}: ${sk.desc} (Cost ${sk.cost})`
    : ` ${sk.name}：${sk.desc}（コスト${sk.cost}）`;

  return h('div', { class: 'card-info' },
    h('div', { class: 'ci-name' }, isEn ? `${chName} (${chTitle})` : `${chName}（${chTitle}）`),
    h('div', { class: 'ci-flavor' }, isEn ? `"${cFlavor}"` : `「${cFlavor}」`),
    h('div', { class: 'ci-row' }, h('b', {}, t('cards_skill_label')), skillText),
    h('div', { class: 'ci-row' }, h('b', {}, t('cards_bonus_label')), ` ${t('cards_bonus_desc', { exp: rar.bonus.exp, coin: rar.bonus.coin, gauge: rar.bonus.gauge })}`),
    h('div', { class: 'ci-row small' }, chProfile),
  );
}
