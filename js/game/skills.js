// ============================================================
//  駒姫スキル（スキルバトルモード）
//  apply(match, color) を実装すれば新スキルを追加できる
// ============================================================
import { FU, GI, KI } from '../shogi/constants.js';

export const SKILLS = {
  sakura_guide: {
    name: '桜花の導き', desc: '最善手を桜色の光で示す', cost: 60, color: '#ff8ac4',
    async apply(m, color) { await m.showBestMove(color, 0xff8ac4); },
  },
  moon_rewind: {
    name: '月影の巻き戻し', desc: '自分と相手の直前の手を1手ずつ戻す', cost: 80, color: '#8fb0ff',
    canUse: (m) => m.canUndo(), aiUsable: false,
    async apply(m) { await m.undoPair(); },
  },
  crimson_reinforce: {
    name: '紅蓮の援軍', desc: '持ち駒に「歩」を1枚追加', cost: 50, color: '#ff6a4a',
    async apply(m, color) { await m.addHand(color, FU, 1); },
  },
  wind_insight: {
    name: '翠風の見切り', desc: '相手の狙い（次の最善手）を矢印で表示', cost: 50, color: '#4fe0a0', aiUsable: false,
    async apply(m, color) { await m.showThreat(color); },
  },
  golden_guard: {
    name: '黄金の守護', desc: '持ち駒に「金」を1枚追加', cost: 100, color: '#ffc93a',
    async apply(m, color) { await m.addHand(color, KI, 1); },
  },
  silver_seal: {
    name: '銀氷の封印', desc: '相手は2手の間、駒を打てない', cost: 80, color: '#bfe3ff',
    async apply(m, color) { m.freezeDrops(color ^ 1, 2); },
  },
  lightning_focus: {
    name: '紫電の集中', desc: '相手AIの読みを3手の間鈍らせる', cost: 70, color: '#b98cff', aiUsable: false,
    async apply(m) { m.weakenAI(3); },
  },
  star_decree: {
    name: '星の勅命', desc: '持ち駒に「銀」と「歩」を追加', cost: 100, color: '#ffe27a',
    async apply(m, color) { await m.addHand(color, GI, 1); await m.addHand(color, FU, 1); },
  },
};

// ゲージの溜まり方
export const GAUGE = { move: 7, check: 14, captureDiv: 55, captured: 9 };
