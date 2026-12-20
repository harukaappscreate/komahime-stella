// ============================================================
//  対局モード定義（特殊ルール）。新モードはここに追加。
// ============================================================
import { START_SFEN, HANDICAPS } from '../shogi/constants.js';

export const MODES = {
  story:  { name: 'ストーリー',     icon: '📖', rated: true,  rewardMul: 1.0, desc: '駒姫たちと星の光を取り戻す物語。' },
  free:   { name: 'フリー対局',     icon: '☗', rated: true,  rewardMul: 1.0, undo: true, desc: '相手・強さ・手合を選んで自由に対局。' },
  skill:  { name: 'スキルバトル',   icon: '✨', rated: false, rewardMul: 1.2, skills: true, desc: '駒姫のスキルが使える！ゲージを溜めて一発逆転。' },
  random: { name: 'ランダム将棋',   icon: '🎲', rated: false, rewardMul: 1.2, desc: '一段目の駒がシャッフル！定跡の通じない力勝負。' },
  blitz:  { name: '早指しブリッツ', icon: '⚡', rated: true,  rewardMul: 1.3, timePerMove: 10, desc: '1手10秒！時間切れは負け。直感で指せ！' },
  fever:  { name: 'フィーバー将棋', icon: '🎉', rated: false, rewardMul: 1.25, events: true, desc: '8手ごとにイベント発生！「駒の雨」「スターマス」で大混戦。' },
  tsume:  { name: '詰将棋チャレンジ', icon: '🧩', rated: false, rewardMul: 0, desc: '王手の連続で玉を詰ませよう。' },
};

// ランダム将棋: 一段目（香桂銀金玉金銀桂香）を左右対称でなくシャッフルし、後手は点対称
export function randomStartSfen(rng = Math.random) {
  const back = ['L', 'N', 'S', 'G', 'K', 'G', 'S', 'N', 'L'];
  for (let i = back.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [back[i], back[j]] = [back[j], back[i]]; }
  // 玉は中央3筋（6〜4筋）に置く
  const k = back.indexOf('K');
  if (k < 3 || k > 5) { const t = 3 + Math.floor(rng() * 3); [back[k], back[t]] = [back[t], back[k]]; }
  const rookLeft = rng() < 0.5; // 飛角の入れ替え
  const blackRow2 = rookLeft ? '1R5B1' : '1B5R1';
  const whiteRow2 = rookLeft ? '1b5r1' : '1r5b1';
  const blackBack = back.join('');
  const whiteBack = [...back].reverse().join('').toLowerCase();
  return `${whiteBack}/${whiteRow2}/ppppppppp/9/9/9/PPPPPPPPP/${blackRow2}/${blackBack} b - 1`;
}

export function startSfenFor(cfg) {
  if (cfg.startSfen) return cfg.startSfen; // 任意局面から対局（拡張用）
  if (cfg.mode === 'tsume') return cfg.tsume.sfen;
  if (cfg.mode === 'random') return randomStartSfen();
  if (cfg.handicap && HANDICAPS[cfg.handicap]) return HANDICAPS[cfg.handicap].sfen;
  return START_SFEN;
}
