// ============================================================
//  立ち絵フォールバック: 画像が無いときに Canvas で描くアニメ調バストアップ
//  （外部画像ゼロでも遊べるように。ChatGPT で画像を用意すれば自動で差し替わる）
// ============================================================
const cache = new Map();
const SKIN = '#ffe9dc', SKIN_SH = '#f6c9b6', LINE = '#4a2a35';

export function chibiDataUrl(ch, face = 'default', opts = {}) {
  const key = `${ch.id}|${face}|${opts.w || 400}|${opts.bg ? 1 : 0}`;
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas');
  c.width = 400; c.height = 500;
  drawChibi(c.getContext('2d'), ch, face, opts);
  const url = c.toDataURL('image/png');
  cache.set(key, url);
  return url;
}

function ell(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); }
function grad(ctx, y0, y1, c0, c1) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; }

export function drawChibi(ctx, ch, face = 'default', opts = {}) {
  const hair = ch.hair, hairD = ch.hairDark || shade(ch.hair, -0.3), eyes = ch.eyes, main = ch.color, sub = ch.color2;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (opts.bg) {
    const g = ctx.createRadialGradient(200, 220, 20, 200, 250, 330);
    g.addColorStop(0, sub); g.addColorStop(1, main);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 400, 500);
    ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff';
    for (let i = 0; i < 26; i++) { const x = (i * 97) % 400, y = (i * 53) % 500; star(ctx, x, y, 4 + (i % 4) * 2); }
    ctx.globalAlpha = 1;
  }
  const hs = ch.hairStyle;
  const hairFill = grad(ctx, 60, 470, hair, hairD);

  // ---- 後ろ髪 ----
  ctx.fillStyle = hairFill;
  ell(ctx, 200, 195, 120, 124); ctx.fill();
  if (hs === 'long' || hs === 'wavy' || hs === 'straight' || hs === 'princess') {
    ctx.beginPath();
    ctx.moveTo(84, 190);
    if (hs === 'wavy') {
      ctx.bezierCurveTo(60, 300, 100, 360, 70, 470); ctx.lineTo(330, 470); ctx.bezierCurveTo(300, 360, 340, 300, 316, 190);
    } else {
      ctx.lineTo(78, 475); ctx.lineTo(322, 475); ctx.lineTo(316, 190);
    }
    ctx.closePath(); ctx.fill();
  } else if (hs === 'twintail') {
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(200 + s * 135, 330); ctx.rotate(s * 0.18);
      ell(ctx, 0, 0, 44, 140); ctx.fill(); ctx.restore();
    }
  } else if (hs === 'ponytail') {
    ctx.save(); ctx.translate(300, 290); ctx.rotate(0.35); ell(ctx, 0, 0, 48, 150); ctx.fill(); ctx.restore();
  } else if (hs === 'bob' || hs === 'fairy') {
    ctx.beginPath(); ctx.moveTo(82, 200); ctx.quadraticCurveTo(78, 330, 120, 335); ctx.lineTo(280, 335); ctx.quadraticCurveTo(322, 330, 318, 200); ctx.fill();
  } else if (hs === 'drill') {
    ctx.beginPath(); ctx.moveTo(84, 190); ctx.lineTo(90, 330); ctx.lineTo(310, 330); ctx.lineTo(316, 190); ctx.fill();
  }

  // ---- 体 ----
  ctx.fillStyle = SKIN; ctx.fillRect(178, 285, 44, 50);
  ctx.fillStyle = SKIN_SH; ctx.fillRect(178, 285, 44, 14);
  ctx.beginPath();
  ctx.moveTo(40, 500); ctx.quadraticCurveTo(58, 350, 150, 322); ctx.lineTo(250, 322); ctx.quadraticCurveTo(342, 350, 360, 500); ctx.closePath();
  ctx.fillStyle = grad(ctx, 320, 500, main, shade(main, -0.25)); ctx.fill();
  // 襟
  ctx.beginPath(); ctx.moveTo(150, 322); ctx.lineTo(200, 380); ctx.lineTo(250, 322); ctx.lineTo(232, 322); ctx.lineTo(200, 352); ctx.lineTo(168, 322); ctx.closePath();
  ctx.fillStyle = '#ffffff'; ctx.fill();
  // リボン
  ctx.fillStyle = sub;
  ctx.beginPath(); ctx.moveTo(200, 372); ctx.lineTo(165, 352); ctx.lineTo(168, 392); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(200, 372); ctx.lineTo(235, 352); ctx.lineTo(232, 392); ctx.closePath(); ctx.fill();
  ell(ctx, 200, 372, 10, 10); ctx.fillStyle = shade(sub, -0.15); ctx.fill();
  // 胸の駒エンブレム
  komaBadge(ctx, 275, 420, 34, ch.piece, main);

  // ---- 顔 ----
  ctx.beginPath();
  ctx.moveTo(98, 200); ctx.quadraticCurveTo(100, 268, 150, 298); ctx.quadraticCurveTo(200, 322, 250, 298); ctx.quadraticCurveTo(300, 268, 302, 200);
  ctx.quadraticCurveTo(300, 100, 200, 98); ctx.quadraticCurveTo(100, 100, 98, 200);
  ctx.fillStyle = SKIN; ctx.fill();
  // 頬
  const blush = face === 'shy' ? 0.75 : face === 'angry' ? 0.5 : 0.35;
  ctx.fillStyle = `rgba(255,120,150,${blush})`;
  ell(ctx, 138, 268, 24, 12); ctx.fill(); ell(ctx, 262, 268, 24, 12); ctx.fill();
  if (face === 'shy') {
    ctx.strokeStyle = 'rgba(230,80,110,0.8)'; ctx.lineWidth = 2.5;
    for (const bx of [124, 136, 148, 250, 262, 274]) { ctx.beginPath(); ctx.moveTo(bx + 5, 262); ctx.lineTo(bx - 1, 274); ctx.stroke(); }
  }

  // ---- 目 ----
  const lookX = face === 'shy' ? 8 : 0;
  for (const [ex, s] of [[156, -1], [244, 1]]) drawEye(ctx, ex, 236, s, face, eyes, lookX);
  // ---- 口 ----
  drawMouth(ctx, face);
  if (face === 'sad') { ctx.fillStyle = 'rgba(140,200,255,0.9)'; ctx.beginPath(); ctx.moveTo(262, 262); ctx.quadraticCurveTo(254, 280, 262, 286); ctx.quadraticCurveTo(270, 280, 262, 262); ctx.fill(); }

  // ---- 前髪 ----
  ctx.fillStyle = hairFill;
  ctx.beginPath();
  ctx.moveTo(90, 232);
  ctx.quadraticCurveTo(86, 90, 200, 80);
  ctx.quadraticCurveTo(314, 90, 310, 232);
  const tips = [[310, 232], [290, 170], [276, 212], [252, 160], [236, 204], [214, 158], [196, 200], [174, 156], [158, 206], [134, 164], [122, 214], [106, 172], [90, 232]];
  for (let i = 1; i < tips.length; i++) {
    const [x, y] = tips[i], [px, py] = tips[i - 1];
    ctx.quadraticCurveTo((x + px) / 2 + (i % 2 ? 4 : -4), (y + py) / 2, x, y);
  }
  ctx.fill();
  // サイドの触角
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(200 + s * 100, 170); ctx.quadraticCurveTo(200 + s * 118, 260, 200 + s * 104, (hs === 'straight' ? 350 : 318));
    ctx.quadraticCurveTo(200 + s * 94, 260, 200 + s * 86, 200); ctx.closePath(); ctx.fill();
  }
  // 天使の輪
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(200, 190, 92, Math.PI * 1.18, Math.PI * 1.55); ctx.stroke();
  ctx.beginPath(); ctx.arc(200, 190, 92, Math.PI * 1.65, Math.PI * 1.82); ctx.stroke();
  // 眉（前髪越し）
  drawBrows(ctx, face, hairD);

  // ---- アクセサリ ----
  if (hs === 'twintail') for (const s of [-1, 1]) ribbon(ctx, 200 + s * 112, 205, sub, main);
  if (hs === 'ponytail') ribbon(ctx, 292, 132, '#ffd35a', main);
  if (hs === 'drill') for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) { ell(ctx, 200 + s * 112, 250 + i * 42, 30 - i * 4, 24); ctx.fillStyle = i % 2 ? hairD : hair; ctx.fill(); }
  }
  if (hs === 'princess') crown(ctx, 200, 92);
  if (hs === 'fairy') { ctx.strokeStyle = hairD; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(200, 84); ctx.quadraticCurveTo(215, 40, 235, 30); ctx.stroke(); ctx.fillStyle = '#ffe36b'; star(ctx, 238, 28, 18); }
  // 駒のヘアピン
  if (hs !== 'princess' && hs !== 'fairy') komaBadge(ctx, 110, 150, 22, ch.piece, main, -0.35);
  if (face === 'angry') { ctx.strokeStyle = '#ff3355'; ctx.lineWidth = 4; const ax = 292, ay = 120; for (const [dx, dy] of [[-10, 0], [10, 0], [0, -10], [0, 10]]) { ctx.beginPath(); ctx.moveTo(ax + dx * 0.4, ay + dy * 0.4); ctx.lineTo(ax + dx * 1.3, ay + dy * 1.3); ctx.stroke(); } }
  ctx.restore();
}

function drawEye(ctx, x, y, s, face, color, lookX) {
  ctx.save();
  if (face === 'smile') {
    ctx.strokeStyle = LINE; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x, y + 8, 22, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.restore(); return;
  }
  const h = face === 'battle' ? 26 : face === 'surprise' ? 38 : 34;
  const w = 27;
  // 白目
  ell(ctx, x, y, w, h); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.save(); ell(ctx, x, y, w, h); ctx.clip();
  // 虹彩
  const ir = face === 'surprise' ? 16 : 21;
  const g = ctx.createLinearGradient(0, y - h, 0, y + h);
  g.addColorStop(0, shade(color, -0.45)); g.addColorStop(0.55, color); g.addColorStop(1, shade(color, 0.45));
  ell(ctx, x + lookX, y + 4, ir, ir * 1.28); ctx.fillStyle = g; ctx.fill();
  ell(ctx, x + lookX, y + 4, ir * 0.45, ir * 0.6); ctx.fillStyle = shade(color, -0.6); ctx.fill();
  // ハイライト
  ctx.fillStyle = '#fff';
  ell(ctx, x + lookX - 8, y - 8, 7, 8); ctx.fill();
  ell(ctx, x + lookX + 8, y + 14, 3.5, 3.5); ctx.fill();
  ctx.restore();
  // まつげ
  ctx.strokeStyle = LINE; ctx.lineWidth = 6;
  ctx.beginPath();
  if (face === 'battle') { ctx.moveTo(x - w - 3, y - h + 10 + (s < 0 ? -4 : 6)); ctx.quadraticCurveTo(x, y - h - 6, x + w + 3, y - h + 10 + (s < 0 ? 6 : -4)); }
  else { ctx.moveTo(x - w - 3, y - h + 12); ctx.quadraticCurveTo(x, y - h - 8, x + w + 3, y - h + 12); }
  ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + s * (w + 1), y - h + 12); ctx.lineTo(x + s * (w + 9), y - h + 6); ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(74,42,53,0.5)';
  ctx.beginPath(); ctx.arc(x, y - 4, w - 2, Math.PI * 0.25, Math.PI * 0.75); ctx.stroke();
  ctx.restore();
}

function drawBrows(ctx, face, color) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 4.5; ctx.globalAlpha = 0.85;
  const set = {
    battle: [[128, 188, 180, 200], [272, 188, 220, 200]],
    angry: [[128, 184, 182, 204], [272, 184, 218, 204]],
    sad: [[130, 196, 178, 186], [270, 196, 222, 186]],
    surprise: [[130, 180, 180, 176], [270, 180, 220, 176]],
  }[face] || [[130, 192, 180, 188], [270, 192, 220, 188]];
  for (const [x1, y1, x2, y2] of set) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 5, x2, y2); ctx.stroke(); }
  ctx.restore();
}

function drawMouth(ctx, face) {
  ctx.save(); ctx.strokeStyle = LINE; ctx.lineWidth = 3.5; ctx.fillStyle = '#c9455e';
  const x = 200, y = 282;
  ctx.beginPath();
  switch (face) {
    case 'smile':
      ctx.moveTo(x - 20, y - 4); ctx.quadraticCurveTo(x, y + 26, x + 20, y - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff8fa3'; ell(ctx, x, y + 9, 8, 5); ctx.fill(); break;
    case 'surprise': ell(ctx, x, y + 4, 9, 12); ctx.fill(); ctx.stroke(); break;
    case 'sad': ctx.moveTo(x - 12, y + 6); ctx.quadraticCurveTo(x, y - 4, x + 12, y + 6); ctx.stroke(); break;
    case 'battle': ctx.moveTo(x - 14, y); ctx.quadraticCurveTo(x + 2, y + 8, x + 16, y - 4); ctx.stroke(); break;
    case 'shy': ctx.moveTo(x - 12, y + 2); ctx.quadraticCurveTo(x - 6, y - 4, x, y + 2); ctx.quadraticCurveTo(x + 6, y + 8, x + 12, y + 2); ctx.stroke(); break;
    case 'angry': ctx.moveTo(x - 12, y + 6); ctx.lineTo(x, y); ctx.lineTo(x + 12, y + 6); ctx.stroke(); break;
    default: ctx.moveTo(x - 12, y); ctx.quadraticCurveTo(x, y + 10, x + 12, y); ctx.stroke();
  }
  ctx.restore();
}

function ribbon(ctx, x, y, c1, c2) {
  ctx.save(); ctx.fillStyle = c1; ctx.strokeStyle = shade(c2, -0.2); ctx.lineWidth = 2;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s * 30, y - 18); ctx.lineTo(x + s * 28, y + 18); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ell(ctx, x, y, 9, 9); ctx.fillStyle = c2; ctx.fill(); ctx.restore();
}
function crown(ctx, x, y) {
  ctx.save(); ctx.fillStyle = '#ffd84a'; ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 50, y + 10); ctx.lineTo(x - 42, y - 28); ctx.lineTo(x - 20, y - 6); ctx.lineTo(x, y - 38); ctx.lineTo(x + 20, y - 6); ctx.lineTo(x + 42, y - 28); ctx.lineTo(x + 50, y + 10); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b38cff'; ell(ctx, x, y - 6, 8, 8); ctx.fill(); ctx.restore();
}
export function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
}
function komaBadge(ctx, x, y, s, text, color, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.72, -s * 0.62); ctx.lineTo(s * 0.86, s); ctx.lineTo(-s * 0.86, s); ctx.lineTo(-s * 0.72, -s * 0.62); ctx.closePath();
  ctx.fillStyle = '#f7d9a0'; ctx.fill(); ctx.strokeStyle = shade(color, -0.3); ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#2b1a12'; ctx.font = `bold ${s * 1.05}px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, s * 0.18);
  ctx.restore();
}

export function shade(hex, amt) {
  const n = parseInt(hex.replace('#', ''), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (amt < 0) { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
  else { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
