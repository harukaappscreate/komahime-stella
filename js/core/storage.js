// ============================================================
//  セーブデータ（localStorage）。バージョン管理・エクスポート/インポート対応
// ============================================================
const KEY = 'komahime-stella-save-v1';
export const SAVE_VERSION = 1;

export function defaultSave() {
  return {
    version: SAVE_VERSION,
    player: { name: '指し手', created: Date.now(), title: '見習い指し手' },
    coins: 500,
    settings: {
      lang: 'auto',          // 言語: auto / en / ja
      bgm: 0.55, sfx: 0.8, voice: 1.0, master: 1.0,
      fx: 'high',            // 演出: high / normal / low
      quality: 'auto',       // 描画: auto / high / mid / low
      aiMode: 'auto',        // auto(おまかせ) / fixed
      aiLevel: 3,
      playerSide: 'black',   // black / white / random
      showCoords: true, moveHints: true, evalBar: false, commentary: true,
      animSpeed: 1, textSpeed: 1, cutins: true, autoCamera: true,
    },
    partnerCard: 'koharu_r',
    cards: { koharu_r: { count: 1, foil: 0, lb: 0, obtained: Date.now() } },
    chars: {},
    story: { seenPrologue: false, cleared: [], endingSeen: false },
    stats: {
      rating: 700, ratedGames: 0, ratingHistory: [],
      games: 0, wins: 0, losses: 0, draws: 0, streak: 0, bestStreak: 0,
      byOpponent: {}, byMode: {}, tsumeSolved: [],
      moves: 0, checks: 0, promotions: 0, captures: 0, skillsUsed: 0,
    },
    games: [],
    gacha: { pulls: 0, pity: 0 },
    flags: {},
  };
}

function deepMerge(base, over) {
  if (Array.isArray(base)) return Array.isArray(over) ? over : base;
  if (typeof base !== 'object' || base === null) return over === undefined ? base : over;
  const out = { ...base };
  for (const k of Object.keys(over || {})) {
    out[k] = (k in base) ? deepMerge(base[k], over[k]) : over[k];
  }
  return out;
}

export class Store {
  constructor() { this.data = this.load(); }
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultSave();
      return this.migrate(deepMerge(defaultSave(), JSON.parse(raw)));
    } catch (e) {
      console.warn('[save] load failed', e);
      return defaultSave();
    }
  }
  migrate(d) { d.version = SAVE_VERSION; return d; }
  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { console.warn('[save] failed', e); }
  }
  reset() { this.data = defaultSave(); this.save(); }
  exportJson() { return JSON.stringify(this.data, null, 1); }
  importJson(text) { this.data = this.migrate(deepMerge(defaultSave(), JSON.parse(text))); this.save(); }

  char(id) {
    if (!this.data.chars[id]) {
      this.data.chars[id] = { level: 1, exp: 0, affection: 0, points: 0, stats: { atk: 0, def: 0, ins: 0, chr: 0 }, bondSeen: [], wins: 0, games: 0 };
    }
    return this.data.chars[id];
  }
  get settings() { return this.data.settings; }
}

export const store = new Store();
