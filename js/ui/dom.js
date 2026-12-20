// ============================================================
//  DOM ヘルパ / トースト / モーダル / 確認ダイアログ
// ============================================================
import { audio } from '../audio/audio.js';

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv; } }
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ボタン（クリック音付き）
export function btn(label, onClick, cls = '', sfx = 'ui') {
  return h('button', { class: `btn ${cls}`, onClick: (e) => { audio.play(sfx); onClick && onClick(e); } }, label);
}

export function toast(msg, kind = 'info', ms = 2200) {
  let box = $('#toasts');
  if (!box) { box = h('div', { id: 'toasts' }); document.body.appendChild(box); }
  const t = h('div', { class: `toast toast-${kind}` }, msg);
  box.appendChild(t);
  setTimeout(() => t.classList.add('show'), 20);
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, ms);
}

// モーダル: content は Node。戻り値 {el, close}
export function modal(content, { title = '', closable = true, cls = '' } = {}) {
  const layer = h('div', { class: `modal-layer ${cls}` });
  const box = h('div', { class: 'modal-box' },
    title ? h('div', { class: 'modal-title' }, title) : null,
    content,
  );
  if (closable) {
    const closeAria = (window.I18n && window.I18n.lang === 'en') ? 'Close' : '閉じる';
    box.appendChild(h('button', { class: 'modal-x', 'aria-label': closeAria, onClick: () => { audio.play('back'); close(); } }, '×'));
  }
  layer.appendChild(box);
  if (closable) layer.addEventListener('click', (e) => { if (e.target === layer) close(); });
  document.body.appendChild(layer);
  setTimeout(() => layer.classList.add('show'), 20);
  let onClose = null;
  function close() { layer.classList.remove('show'); setTimeout(() => layer.remove(), 250); onClose && onClose(); }
  return { el: box, close, set onClose(fn) { onClose = fn; } };
}

export function confirmDialog(msg, { ok = 'OK', cancel = null, danger = false } = {}) {
  const cancelText = cancel !== null ? cancel : ((window.I18n && window.I18n.lang === 'en') ? 'Cancel' : 'キャンセル');
  return new Promise((resolve) => {
    const m = modal(h('div', { class: 'confirm' },
      h('p', {}, msg),
      h('div', { class: 'row gap center' },
        btn(cancelText, () => { m.close(); resolve(false); }, 'ghost', 'back'),
        btn(ok, () => { m.close(); resolve(true); }, danger ? 'danger' : 'primary'),
      ),
    ), { closable: false });
  });
}

export function choiceDialog(title, options) {
  return new Promise((resolve) => {
    const m = modal(h('div', { class: 'choice' },
      ...options.map((o) => btn(o.label, () => { m.close(); resolve(o.value); }, o.cls || '')),
    ), { title, closable: false });
  });
}

export function fmtDate(t) {
  const d = new Date(t); const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function download(filename, text, mime = 'text/plain') {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const a = h('a', { href: URL.createObjectURL(blob), download: filename });
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

// 数値カウントアップ
export function countUp(el, from, to, ms = 800) {
  const t0 = performance.now();
  return new Promise((res) => {
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))).toLocaleString();
      if (k < 1) requestAnimationFrame(step); else res();
    };
    step();
  });
}
