// ============================================================
//  ストーリー（ノベル）再生: 背景・立ち絵・名前・タイプライター・ボイス
//  オート / スキップ / ログ対応。ボイスは <話者>/story_<シーン>_<行> を自動再生
// ============================================================
import { h, sleep } from './dom.js';
import { DATA, portraitImg, bgUrl, BG_FALLBACK } from '../core/data.js';
import { store } from '../core/storage.js';
import { voice } from '../audio/voice.js';
import { audio } from '../audio/audio.js';
import { I18n } from '../core/i18n.js';

export function storyVoiceKey(sceneId, index) { return `story_${sceneId}_${String(index + 1).padStart(2, '0')}`; }

export function playStory(scene, { bgm = 'story' } = {}) {
  return new Promise((resolve) => {
    audio.playBgm(bgm);
    const root = h('div', { class: 'story-layer' });
    const bgEl = h('div', { class: 'story-bg' });
    const stage = h('div', { class: 'story-stage' });
    const nameEl = h('div', { class: 'story-name' });
    const textEl = h('div', { class: 'story-text' });
    const nextMark = h('div', { class: 'story-next' }, '▼');
    const box = h('div', { class: 'story-box' }, nameEl, textEl, nextMark);
    const log = [];
    let auto = false, skipping = false;
    const autoBtn = h('button', { class: 'story-ctl', onClick: (e) => { e.stopPropagation(); auto = !auto; autoBtn.classList.toggle('on', auto); if (auto && !typing) advance(); } }, 'AUTO');
    const skipBtn = h('button', { class: 'story-ctl', onClick: (e) => { e.stopPropagation(); skipping = true; finish(); } }, 'SKIP');
    const logBtn = h('button', { class: 'story-ctl', onClick: (e) => { e.stopPropagation(); showLog(); } }, 'LOG');
    const ctl = h('div', { class: 'story-ctls' }, logBtn, autoBtn, skipBtn);
    root.append(bgEl, stage, box, ctl);
    document.body.appendChild(root);
    setTimeout(() => root.classList.add('show'), 20);

    const portraits = new Map(); // charId -> element
    let idx = -1, typing = false, fullText = '', typeTimer = null, autoTimer = null;

    function setBg(id) {
      const url = bgUrl(id);
      bgEl.style.background = url ? `center/cover no-repeat url("${url}")` : (BG_FALLBACK[id] || BG_FALLBACK.bg_starfield);
      bgEl.classList.remove('bg-in'); void bgEl.offsetWidth; bgEl.classList.add('bg-in');
    }
    setBg(scene.bg || 'bg_starfield');

    function showPortrait(charId, face) {
      for (const [id, el] of portraits) el.classList.toggle('dim', id !== charId);
      let el = portraits.get(charId);
      if (!el) {
        if (portraits.size >= 2) { const [firstId, firstEl] = portraits.entries().next().value; firstEl.classList.add('leave'); setTimeout(() => firstEl.remove(), 300); portraits.delete(firstId); }
        el = h('div', { class: 'story-portrait enter' });
        stage.appendChild(el); portraits.set(charId, el);
        setTimeout(() => el.classList.remove('enter'), 30);
      }
      el.innerHTML = ''; el.appendChild(portraitImg(charId, face || 'default', 'story-img'));
      el.classList.add('talk'); setTimeout(() => el.classList.remove('talk'), 300);
      // 並び
      let i = 0; for (const e of portraits.values()) { e.style.setProperty('--slot', portraits.size === 1 ? 0 : (i === 0 ? -1 : 1)); i++; }
    }

    function render(line) {
      const isEn = I18n.lang === 'en';
      const player = store.data.player.name || (isEn ? 'Player' : '指し手');
      const rawText = I18n.storyLine ? I18n.storyLine(scene.id, idx, line.t) : line.t;
      fullText = rawText.replaceAll('{player}', player);
      if (line.bg) setBg(line.bg);
      if (line.s === 'narration') { nameEl.textContent = ''; nameEl.style.display = 'none'; box.classList.add('narration'); for (const e of portraits.values()) e.classList.add('dim'); }
      else if (line.s === 'player') { nameEl.style.display = ''; nameEl.textContent = player; nameEl.style.setProperty('--c', '#7aa8ff'); box.classList.remove('narration'); for (const e of portraits.values()) e.classList.add('dim'); }
      else {
        const ch = DATA.charMap[line.s];
        const chName = I18n.charName ? I18n.charName(line.s) : (ch ? ch.name : line.s);
        nameEl.style.display = ''; nameEl.textContent = chName; nameEl.style.setProperty('--c', ch ? ch.color : '#fff');
        box.classList.remove('narration');
        showPortrait(line.s, line.f);
        voice.play(line.s, line.v || storyVoiceKey(scene.id, idx));
      }
      log.push({ name: nameEl.textContent, text: fullText });
      typing = true; textEl.textContent = ''; nextMark.style.opacity = 0;
      let i = 0;
      const speed = 28 / (store.settings.textSpeed || 1);
      clearInterval(typeTimer);
      typeTimer = setInterval(() => {
        i++; textEl.textContent = fullText.slice(0, i);
        if (i % 3 === 0) audio.play('typing');
        if (i >= fullText.length) endTyping();
      }, speed);
    }
    function endTyping() {
      clearInterval(typeTimer); typing = false; textEl.textContent = fullText; nextMark.style.opacity = 1;
      if (auto) { clearTimeout(autoTimer); autoTimer = setTimeout(advance, 1200 + fullText.length * 60); }
    }
    function advance() {
      if (typing) { endTyping(); return; }
      clearTimeout(autoTimer);
      idx++;
      if (idx >= scene.lines.length) { finish(); return; }
      render(scene.lines[idx]);
    }
    function finish() {
      clearInterval(typeTimer); clearTimeout(autoTimer);
      voice.stop();
      root.classList.remove('show');
      setTimeout(() => { root.remove(); resolve({ skipped: skipping }); }, 400);
    }
    function showLog() {
      const colon = I18n.lang === 'en' ? ': ' : '：';
      const lg = h('div', { class: 'story-log', onClick: (e) => { e.stopPropagation(); lg.remove(); } },
        h('div', { class: 'story-log-inner' }, ...log.map((l) => h('div', { class: 'story-log-line' }, l.name ? h('b', {}, l.name + colon) : null, l.text))),
      );
      root.appendChild(lg);
    }
    root.addEventListener('click', () => { audio.unlock(); advance(); });
    window.addEventListener('keydown', function onKey(e) {
      if (!document.body.contains(root)) { window.removeEventListener('keydown', onKey); return; }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); advance(); }
    });
    setTimeout(advance, 450);
  });
}
