// ============================================================
//  ゲームデータ読み込み（JSON）とアセット解決
//  画像/音声は assets/manifest.json（tools/scan_assets.py で生成）に
//  載っているものだけ読み込み、無ければフォールバック（Canvas立ち絵・手続き生成音）
// ============================================================
import { chibiDataUrl } from '../ui/chibi.js';
import { OpeningBook } from '../shogi/book.js';

export const DATA = {
  characters: [], charMap: {}, cards: [], cardMap: {}, rarities: {}, foilRate: 0.1,
  story: null, tsume: [], book: null,
  manifest: { probe: false, images: [], bgm: [], sfx: [] }, imageSet: new Set(),
  voiceManifest: {},
};

async function json(url, fallback = null) {
  try { const r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); return await r.json(); }
  catch (e) { if (fallback !== null) return fallback; throw e; }
}

export async function loadAll(onProgress = () => {}) {
  const steps = [
    ['characters', async () => { const d = await json('data/characters.json'); DATA.characters = d.characters; d.characters.forEach((c) => (DATA.charMap[c.id] = c)); }],
    ['cards', async () => { const d = await json('data/cards.json'); DATA.cards = d.cards; DATA.rarities = d.rarities; DATA.foilRate = d.foilRate; d.cards.forEach((c) => (DATA.cardMap[c.id] = c)); }],
    ['story', async () => { DATA.story = await json('data/story.json'); }],
    ['tsume', async () => { DATA.tsume = (await json('data/tsume.json', { puzzles: [] })).puzzles; }],
    ['manifest', async () => {
      DATA.manifest = await json('assets/manifest.json', DATA.manifest);
      DATA.imageSet = new Set(DATA.manifest.images || []);
      DATA.voiceManifest = await json('assets/voices/manifest.json', {});
      DATA.voiceManifestEn = await json('assets/voices_en/manifest.json', {});
    }],
    ['book', async () => { DATA.book = await new OpeningBook().loadIndex('data/joseki/'); }],
  ];
  let i = 0;
  for (const [name, fn] of steps) {
    try { await fn(); } catch (e) { console.error('[data]', name, e); }
    onProgress(++i / steps.length, name);
  }
  return DATA;
}

export function hasImage(path) { return DATA.manifest.probe || DATA.imageSet.has(path); }

// キャラ立ち絵 URL（画像があれば画像、無ければ Canvas 描画）
export function portraitUrl(charId, face = 'default') {
  const ch = DATA.charMap[charId];
  if (!ch) return '';
  for (const p of [`assets/images/characters/${charId}_${face}.png`, `assets/images/characters/${charId}_default.png`]) {
    if (DATA.imageSet.has(p)) return p;
  }
  if (DATA.manifest.probe) return `assets/images/characters/${charId}_${face}.png`;
  return chibiDataUrl(ch, face);
}
export function fallbackPortrait(charId, face = 'default') {
  const ch = DATA.charMap[charId];
  return ch ? chibiDataUrl(ch, face) : '';
}
// <img> を作成（読み込み失敗時は Canvas 立ち絵に自動切替）
export function portraitImg(charId, face = 'default', cls = '') {
  const img = new Image();
  img.className = cls;
  img.alt = DATA.charMap[charId]?.name || '';
  img.draggable = false;
  img.onerror = () => { img.onerror = null; img.src = fallbackPortrait(charId, face); };
  img.src = portraitUrl(charId, face);
  return img;
}
export function cardArtUrl(card) {
  const p = `assets/images/cards/${card.id}.png`;
  if (DATA.imageSet.has(p)) return p;
  const faceByPose = { default: 'default', smile: 'smile', battle: 'battle', special: 'smile' };
  const ch = DATA.charMap[card.char];
  return portraitUrl(card.char, faceByPose[card.pose] || 'default') || chibiDataUrl(ch, 'default');
}
export function bgUrl(bgId) {
  const p = `assets/images/backgrounds/${bgId}.jpg`;
  if (DATA.imageSet.has(p)) return p;
  const p2 = `assets/images/backgrounds/${bgId}.png`;
  return DATA.imageSet.has(p2) ? p2 : null;
}

// 背景のCSSフォールバック
export const BG_FALLBACK = {
  bg_attic: 'radial-gradient(ellipse at 50% 20%, #6b4a2f 0%, #2d1d12 60%, #120a06 100%)',
  bg_starfield: 'radial-gradient(ellipse at 50% 30%, #2a3a8f 0%, #10143d 55%, #05061a 100%)',
  bg_sakura: 'radial-gradient(ellipse at 50% 30%, #ffe0ef 0%, #ff9cc8 55%, #b8508a 100%)',
  bg_forest: 'radial-gradient(ellipse at 50% 20%, #d8ffd9 0%, #4fb07a 50%, #173d2a 100%)',
  bg_bamboo: 'linear-gradient(90deg, #1d3b1f 0%, #4c7a3a 20%, #1d3b1f 40%, #5f8f47 60%, #1d3b1f 80%, #3e6a30 100%)',
  bg_ice: 'radial-gradient(ellipse at 50% 20%, #ffffff 0%, #bfe6ff 45%, #4a7fb8 100%)',
  bg_castle: 'radial-gradient(ellipse at 50% 25%, #fff3c4 0%, #e8b84a 50%, #7a5212 100%)',
  bg_fire: 'radial-gradient(ellipse at 50% 80%, #ffd36b 0%, #ff5a3a 45%, #5a1020 100%)',
  bg_moon: 'radial-gradient(circle at 70% 25%, #f5f7ff 0%, #b8c6f0 8%, #26306b 30%, #0a0d24 100%)',
  bg_throne: 'radial-gradient(ellipse at 50% 30%, #fff8dc 0%, #c8a0ff 40%, #2b1450 100%)',
};
