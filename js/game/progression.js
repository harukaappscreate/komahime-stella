// ============================================================
//  育成・報酬・カード入手・ガチャ
// ============================================================
import { store } from '../core/storage.js';
import { DATA } from '../core/data.js';

export const MAX_LEVEL = 50;
export const expToNext = (lv) => 80 + (lv - 1) * 35;
export const BOND_THRESHOLDS = [15, 40, 80];

export function playerTitle(rating) {
  let title = '見習い指し手';
  if (rating >= 1800) title = '星詠みの名人';
  else if (rating >= 1500) title = '星盤の達人';
  else if (rating >= 1200) title = '熟練の指し手';
  else if (rating >= 900) title = '一人前の指し手';
  else if (rating >= 600) title = '駆け出し指し手';
  return (typeof window !== 'undefined' && window.I18n) ? window.I18n.playerTitle(title) : title;
}

// リーダーカードのボーナス（％）
export function cardBonus(cardId) {
  const card = DATA.cardMap[cardId];
  if (!card) return { exp: 0, coin: 0, gauge: 0 };
  const r = DATA.rarities[card.rarity].bonus;
  const own = store.data.cards[cardId] || { lb: 0, foil: 0 };
  const lb = (own.lb || 0) * 2, foil = own.foil ? 3 : 0;
  return { exp: r.exp + lb + foil, coin: r.coin + lb + foil, gauge: r.gauge + lb };
}
export function isKira(cardId, foil = false) {
  const c = DATA.cardMap[cardId];
  return !!(c && (DATA.rarities[c.rarity].kira || foil));
}

export function grantExp(charId, amount) {
  const c = store.char(charId);
  const ups = [];
  c.exp += amount;
  while (c.level < MAX_LEVEL && c.exp >= expToNext(c.level)) {
    c.exp -= expToNext(c.level); c.level++; c.points += 3; c.affection += 2;
    ups.push(c.level);
  }
  if (c.level >= MAX_LEVEL) c.exp = 0;
  return ups;
}

// 対局報酬
export function computeRewards({ outcome, level, mode, partnerCharId, partnerCardId, modeMul = 1, firstClear = null }) {
  const b = cardBonus(partnerCardId);
  const ch = store.char(partnerCharId);
  const charm = ch.stats.chr || 0;
  let exp, coins;
  if (outcome === 'win') { exp = 60 + level * 14; coins = 80 + level * 22; }
  else if (outcome === 'draw') { exp = 35 + level * 6; coins = 50 + level * 8; }
  else { exp = 22 + level * 4; coins = 25; }
  exp = Math.round(exp * modeMul * (1 + b.exp / 100));
  coins = Math.round(coins * modeMul * (1 + (b.coin + charm) / 100));
  const affection = outcome === 'win' ? 4 : 2;
  const rewards = { exp, coins, affection, cards: [], levelUps: [], newBond: null };
  if (firstClear) {
    rewards.coins += firstClear.coins || 0;
    if (firstClear.card) rewards.cards.push({ id: firstClear.card, foil: false, story: true });
  } else if (outcome === 'win' && Math.random() < 0.18 + level * 0.01) {
    const pool = DATA.cards.filter((c) => c.rarity === 'R' || (level >= 6 && c.rarity === 'SR'));
    rewards.cards.push({ id: pool[Math.floor(Math.random() * pool.length)].id, foil: Math.random() < 0.08 });
  }
  void mode;
  return rewards;
}

export function applyRewards(rewards, partnerCharId) {
  const d = store.data;
  d.coins += rewards.coins;
  const ch = store.char(partnerCharId);
  const beforeAff = ch.affection;
  ch.affection += rewards.affection;
  rewards.levelUps = grantExp(partnerCharId, rewards.exp);
  for (const t of BOND_THRESHOLDS) if (beforeAff < t && ch.affection >= t) rewards.newBond = t;
  rewards.cardResults = rewards.cards.map((c) => ({ ...c, ...addCard(c.id, c.foil) }));
  store.save();
  return rewards;
}

export function addCard(cardId, foil = false) {
  const d = store.data;
  const own = d.cards[cardId];
  if (!own) { d.cards[cardId] = { count: 1, foil: foil ? 1 : 0, lb: 0, obtained: Date.now() }; return { isNew: true, lbUp: false }; }
  own.count++; if (foil) own.foil++;
  const lbUp = own.lb < 4;
  if (lbUp) own.lb++;
  return { isNew: false, lbUp };
}

// 所持カードに含まれるキャラ（育成可能キャラ）
export function ownedChars() {
  const set = new Set(Object.keys(store.data.cards).map((id) => DATA.cardMap[id]?.char).filter(Boolean));
  return DATA.characters.filter((c) => set.has(c.id));
}

// ---------- ガチャ ----------
export const GACHA_COST = { 1: 100, 10: 900 };
export function rollGacha(n) {
  const d = store.data;
  const results = [];
  const pool = (r) => DATA.cards.filter((c) => c.rarity === r && !c.storyRewardOnly);
  for (let i = 0; i < n; i++) {
    d.gacha.pulls++; d.gacha.pity++;
    let x = Math.random(), rar = 'R', acc = 0;
    for (const [k, v] of Object.entries(DATA.rarities)) { acc += v.rate; if (x < acc) { rar = k; break; } }
    // 10連の最後は SR 以上確定、50連で SSR 以上確定（天井）
    if (n === 10 && i === 9 && !results.some((r) => r.rarity !== 'R') && rar === 'R') rar = 'SR';
    if (d.gacha.pity >= 50 && (rar === 'R' || rar === 'SR')) rar = 'SSR';
    if (rar === 'SSR' || rar === 'UR') d.gacha.pity = 0;
    const p = pool(rar);
    const card = p[Math.floor(Math.random() * p.length)];
    const foil = !DATA.rarities[rar].kira && Math.random() < DATA.foilRate;
    const res = addCard(card.id, foil);
    results.push({ ...card, foil, ...res });
  }
  store.save();
  return results;
}
