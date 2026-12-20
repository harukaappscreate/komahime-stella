// ============================================================
//  強さ設定 & プレイヤー棋力に応じた自動調整（Elo 風レーティング）
// ============================================================
export const LEVELS = [
  null,
  { lv: 1, name: 'ひよこ',     depth: 1, time: 250,  noise: 260, rating: 400 },
  { lv: 2, name: '見習い',     depth: 2, time: 350,  noise: 170, rating: 560 },
  { lv: 3, name: '駆け出し',   depth: 2, time: 500,  noise: 110, rating: 720 },
  { lv: 4, name: '中級',       depth: 3, time: 700,  noise: 70,  rating: 880 },
  { lv: 5, name: '上級',       depth: 3, time: 900,  noise: 45,  rating: 1040 },
  { lv: 6, name: '達人',       depth: 4, time: 1200, noise: 25,  rating: 1220 },
  { lv: 7, name: '名人候補',   depth: 4, time: 1700, noise: 12,  rating: 1400 },
  { lv: 8, name: '星見',       depth: 5, time: 2300, noise: 5,   rating: 1580 },
  { lv: 9, name: '星詠み',     depth: 6, time: 3200, noise: 0,   rating: 1760 },
  { lv: 10, name: '星盤の主',  depth: 8, time: 4800, noise: 0,   rating: 1950 },
];

export const DEFAULT_RATING = 700;

export function expected(rA, rB) { return 1 / (1 + Math.pow(10, (rB - rA) / 400)); }

// 対局結果でプレイヤーのレーティングを更新
export function updateRating(stats, aiLevel, score /* 1 win, 0.5 draw, 0 loss */) {
  const R = stats.rating ?? DEFAULT_RATING;
  const games = stats.ratedGames ?? 0;
  const K = games < 10 ? 60 : games < 30 ? 36 : 24;
  const opp = LEVELS[aiLevel].rating;
  const next = Math.round(R + K * (score - expected(R, opp)));
  stats.rating = Math.max(100, Math.min(2600, next));
  stats.ratedGames = games + 1;
  stats.ratingHistory = (stats.ratingHistory || []).concat([{ t: Date.now(), r: stats.rating }]).slice(-200);
  return stats.rating - R;
}

// 棋譜解析の平均損失からの棋力推定をブレンド
export function blendAnalysis(stats, avgLoss) {
  const est = Math.max(200, Math.min(2200, 2100 - avgLoss * 5.5));
  const R = stats.rating ?? DEFAULT_RATING;
  stats.rating = Math.round(R * 0.85 + est * 0.15);
  return est;
}

// 自動設定: プレイヤーより少しだけ強い相手を選ぶ
export function autoLevel(rating, bias = 60) {
  const target = (rating ?? DEFAULT_RATING) + bias;
  let best = 1, bd = Infinity;
  for (let i = 1; i < LEVELS.length; i++) {
    const d = Math.abs(LEVELS[i].rating - target);
    if (d < bd) { bd = d; best = i; }
  }
  return best;
}

// 対局中の動的調整（おまかせモード）
// aiEval: AI 視点の評価値。大差で勝っている時は手加減、負けそうなら本気に。
export class DynamicStrength {
  constructor(level, auto) {
    this.base = level; this.auto = auto;
    this.mood = 0; // -2(本気) .. +2(手加減)
    this.weakenTurns = 0; // スキル効果
  }
  observe(aiEval) {
    if (!this.auto) return;
    if (aiEval > 1800) this.mood = Math.min(2, this.mood + 1);
    else if (aiEval > 900) this.mood = Math.min(1, this.mood + 0.5);
    else if (aiEval < -900) this.mood = Math.max(-2, this.mood - 1);
    else this.mood *= 0.7;
  }
  params() {
    let lv = this.base;
    if (this.weakenTurns > 0) { lv = Math.max(1, lv - 3); this.weakenTurns--; }
    const L = LEVELS[lv];
    const p = { maxDepth: L.depth, timeMs: L.time, noise: L.noise, level: lv };
    if (this.auto) {
      if (this.mood > 0.4) { p.noise += 70 * this.mood; p.maxDepth = Math.max(1, p.maxDepth - (this.mood > 1.4 ? 1 : 0)); }
      if (this.mood < -0.4) { p.noise = Math.max(0, p.noise - 40); p.maxDepth += 1; p.timeMs *= 1.3; }
    }
    return p;
  }
  describe() {
    if (!this.auto) return '';
    if (this.mood > 1.2) return '手加減中';
    if (this.mood > 0.4) return 'やや手加減';
    if (this.mood < -1.2) return '本気モード';
    if (this.mood < -0.4) return '集中モード';
    return '互角調整';
  }
}
