// ============================================================
//  カットイン・大文字演出・VS画面・スキル発動演出（DOM/CSS）
//  演出レベル(settings.fx) に応じて短縮・省略
// ============================================================
import { h, sleep } from './dom.js';
import { portraitImg, DATA } from '../core/data.js';
import { audio } from '../audio/audio.js';
import { voice } from '../audio/voice.js';
import { store } from '../core/storage.js';
import { I18n } from '../core/i18n.js';

function layer() {
  let l = document.getElementById('fx-layer');
  if (!l) { l = h('div', { id: 'fx-layer' }); document.body.appendChild(l); }
  return l;
}
const fxLevel = () => store.settings.fx; // high / normal / low

// 画面フラッシュ
export function flash(color = '#fff', ms = 350) {
  if (fxLevel() === 'low') return;
  const f = h('div', { class: 'fx-flash', style: { background: color, animationDuration: ms + 'ms' } });
  layer().appendChild(f); setTimeout(() => f.remove(), ms + 50);
}

// 大文字（「王手」「成」「対局開始」など）
export async function bigText(text, { color = '#fff', stroke = '#ff3b7a', sub = '', ms = 1100, cls = '' } = {}) {
  const el = h('div', { class: `fx-bigtext ${cls}` },
    h('div', { class: 'fx-bigtext-main', style: { color, '--stroke': stroke } }, ...[...text].map((ch, i) => h('span', { style: { animationDelay: `${i * 60}ms` } }, ch))),
    sub ? h('div', { class: 'fx-bigtext-sub' }, sub) : null,
  );
  layer().appendChild(el);
  const d = fxLevel() === 'low' ? ms * 0.6 : ms;
  await sleep(d);
  el.classList.add('out');
  await sleep(250);
  el.remove();
}

// カットイン用の顔寄せ立ち絵。--fy = 目の高さ（画像上端からの割合）
// Canvas立ち絵は 0.47、画像ファイルは characters.json の faceY（既定 0.28）
function facePortrait(charId, face) {
  const wrap = h('div', { class: 'fx-cutin-portrait' });
  const img = portraitImg(charId, face, 'fx-cutin-img');
  const setFy = () => wrap.style.setProperty('--fy', img.src.startsWith('data:') ? 0.47 : (DATA.charMap[charId]?.faceY ?? 0.28));
  img.addEventListener('load', setFy); setFy();
  wrap.appendChild(img);
  return wrap;
}

// キャラクターカットイン
// style: attack(王手等) / skill / promote / win / lose / capture
export async function cutIn({ charId, face = 'battle', text = '', voiceKey = null, title = '', style = 'attack', side = 'left', ms = 1500 }) {
  const ch = DATA.charMap[charId];
  if (!ch) return;
  const lvl = fxLevel();
  if (!store.settings.cutins || lvl === 'low') {
    if (voiceKey) voice.play(charId, voiceKey);
    if (text) await bigText(title || text.slice(0, 6), { ms: 700 });
    return;
  }
  audio.play('cutin');
  const band = h('div', { class: `fx-cutin fx-cutin-${style} from-${side}`, style: { '--c1': ch.color, '--c2': ch.color2 } },
    h('div', { class: 'fx-cutin-band' },
      h('div', { class: 'fx-speedlines' }),
      facePortrait(charId, face),
      h('div', { class: 'fx-cutin-text' },
        title ? h('div', { class: 'fx-cutin-title' }, title) : null,
        text ? h('div', { class: 'fx-cutin-line' }, text) : null,
        h('div', { class: 'fx-cutin-name' }, I18n.charName(charId, ch.name)),
      ),
    ),
  );
  layer().appendChild(band);
  const vp = voiceKey ? voice.play(charId, voiceKey) : Promise.resolve(false);
  const skip = new Promise((r) => band.addEventListener('pointerdown', r, { once: true }));
  await Promise.race([sleep(lvl === 'high' ? ms : ms * 0.7), skip]);
  band.classList.add('out');
  await sleep(300);
  band.remove();
  return vp;
}

// スキル発動: 全画面の派手な演出
export async function skillCutin(charId, skillName, desc) {
  const ch = DATA.charMap[charId];
  if (!ch) return;
  audio.play('skill');
  flash(ch.color2, 400);
  if (fxLevel() === 'low') { await bigText(skillName, { ms: 900, stroke: ch.color }); return; }
  const el = h('div', { class: 'fx-skill', style: { '--c1': ch.color, '--c2': ch.color2 } },
    h('div', { class: 'fx-skill-bg' }),
    h('div', { class: 'fx-skill-rays' }),
    h('div', { class: 'fx-skill-portrait' }, portraitImg(charId, 'battle', 'fx-skill-img')),
    h('div', { class: 'fx-skill-name' }, skillName),
    h('div', { class: 'fx-skill-desc' }, desc),
  );
  layer().appendChild(el);
  voice.play(charId, 'skill');
  const skip = new Promise((r) => el.addEventListener('pointerdown', r, { once: true }));
  await Promise.race([sleep(1900), skip]);
  el.classList.add('out'); await sleep(350); el.remove();
}

// VS 画面
export async function versus({ left, right, leftLabel, rightLabel, rule = '', ms = 2300 }) {
  const L = DATA.charMap[left], R = DATA.charMap[right];
  audio.play('impact');
  const el = h('div', { class: 'fx-vs' },
    h('div', { class: 'fx-vs-side left', style: { '--c1': L.color, '--c2': L.color2 } }, portraitImg(left, 'battle', 'fx-vs-img'), h('div', { class: 'fx-vs-name' }, leftLabel || I18n.charName(left, L.name))),
    h('div', { class: 'fx-vs-side right', style: { '--c1': R.color, '--c2': R.color2 } }, portraitImg(right, 'battle', 'fx-vs-img'), h('div', { class: 'fx-vs-name' }, rightLabel || I18n.charName(right, R.name))),
    h('div', { class: 'fx-vs-mark' }, 'VS'),
    rule ? h('div', { class: 'fx-vs-rule' }, rule) : null,
  );
  layer().appendChild(el);
  const skip = new Promise((r) => el.addEventListener('pointerdown', r, { once: true }));
  await Promise.race([sleep(fxLevel() === 'low' ? 900 : ms), skip]);
  el.classList.add('out'); await sleep(400); el.remove();
}

// 画面の揺れ
export function shakeScreen(power = 1) {
  if (fxLevel() === 'low') return;
  const app = document.getElementById('app');
  app.style.setProperty('--shake', power);
  app.classList.remove('shake'); void app.offsetWidth; app.classList.add('shake');
}

// 集中線などの短い効果
export function speedBurst(color = '#fff') {
  if (fxLevel() === 'low') return;
  const el = h('div', { class: 'fx-burst', style: { '--c': color } });
  layer().appendChild(el); setTimeout(() => el.remove(), 700);
}

// 画面全体に降るキラキラ（勝利・ガチャ）
export function sparkleRain(n = 40, colors = ['#fff', '#ffd6f0', '#fff3a0', '#a8f0ff']) {
  if (fxLevel() === 'low') n = Math.round(n / 3);
  const l = layer();
  for (let i = 0; i < n; i++) {
    const s = h('div', { class: 'fx-star', style: { left: Math.random() * 100 + 'vw', animationDelay: Math.random() * 1.2 + 's', color: colors[i % colors.length], fontSize: 10 + Math.random() * 22 + 'px' } }, '✦');
    l.appendChild(s); setTimeout(() => s.remove(), 3500);
  }
}
