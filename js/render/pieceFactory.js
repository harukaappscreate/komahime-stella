// ============================================================
//  3D駒・盤のジオメトリ／テクスチャ生成（すべて手続き生成・画像不要）
// ============================================================
import * as THREE from 'three';
import { FU, KY, KE, GI, KI, KA, HI, OU, TO, NY, NK, NG, UM, RY, PROMOTE, UNPROMOTE } from '../shogi/constants.js';

export const CW = 1.0;   // マス幅 (x)
export const CH = 1.1;   // マス奥行 (z)
export const BOARD_W = CW * 9, BOARD_H = CH * 9;

// 駒サイズ [幅, 長さ, 厚み]
const SIZE = {
  [OU]: [0.88, 0.98, 0.3], [HI]: [0.84, 0.94, 0.28], [KA]: [0.84, 0.94, 0.28],
  [KI]: [0.8, 0.9, 0.27], [GI]: [0.8, 0.9, 0.27], [KE]: [0.76, 0.86, 0.26],
  [KY]: [0.72, 0.85, 0.25], [FU]: [0.7, 0.8, 0.24],
};
export const pieceSize = (base) => SIZE[base] || SIZE[FU];

const FACE_CHAR = { [FU]: '歩', [KY]: '香', [KE]: '桂', [GI]: '銀', [KI]: '金', [KA]: '角', [HI]: '飛', [OU]: '玉' };
const PROMO_CHAR = { [FU]: 'と', [KY]: '杏', [KE]: '圭', [GI]: '全', [KA]: '馬', [HI]: '龍' };
const FONT = '"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif JP","MS Mincho",serif';

// ---------- 木目テクスチャ ----------
function woodCanvas(w, h, base, dark, seed = 1, rings = 26) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  let s = seed;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < rings * 3; i++) {
    const y = r() * h, amp = 2 + r() * 6, freq = 0.004 + r() * 0.01, alpha = 0.04 + r() * 0.1;
    g.strokeStyle = dark; g.globalAlpha = alpha; g.lineWidth = 0.6 + r() * 2.2;
    g.beginPath();
    for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * freq + i) * amp + Math.sin(x * freq * 3.1) * amp * 0.3);
    g.stroke();
  }
  g.globalAlpha = 1;
  return c;
}

let _woodTex = null;
export function pieceWoodTexture() {
  if (_woodTex) return _woodTex;
  const t = new THREE.CanvasTexture(woodCanvas(256, 256, '#e9c98b', '#9a6a2c', 7));
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return (_woodTex = t);
}

// ---------- 駒の形状 ----------
function pieceShape(w, h) {
  const s = new THREE.Shape();
  s.moveTo(0, h / 2);
  s.lineTo(w * 0.4, h * 0.3);
  s.lineTo(w / 2, -h / 2);
  s.lineTo(-w / 2, -h / 2);
  s.lineTo(-w * 0.4, h * 0.3);
  s.closePath();
  return s;
}

const geoCache = new Map();
export function pieceGeometries(base) {
  if (geoCache.has(base)) return geoCache.get(base);
  const [w, h, t] = pieceSize(base);
  const bevel = 0.03;
  const body = new THREE.ExtrudeGeometry(pieceShape(w, h), { depth: t, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 1 });
  body.rotateX(-Math.PI / 2);
  body.translate(0, -t / 2, 0);
  body.computeVertexNormals();
  // 上面（文字）
  const fw = w * 0.96, fh = h * 0.96;
  const face = new THREE.ShapeGeometry(pieceShape(fw, fh));
  const uv = face.attributes.uv, pos = face.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + fw / 2) / fw, (pos.getY(i) + fh / 2) / fh);
  face.rotateX(-Math.PI / 2);
  face.translate(0, t / 2 + bevel + 0.002, 0);
  const back = face.clone(); back.rotateZ(Math.PI); // 裏面（成り）
  const g = { body, face, back, w, h, t: t + bevel * 2 };
  geoCache.set(base, g);
  return g;
}

// ---------- 文字テクスチャ ----------
const faceTexCache = new Map();
export function faceTexture(char, red, w, h, kira = false) {
  const key = `${char}|${red}|${kira}`;
  if (faceTexCache.has(key)) return faceTexCache.get(key);
  const W = 256, H = Math.round(256 * h / w);
  const c = woodCanvas(W, H, '#f0d49b', '#b07f3e', char.charCodeAt(0), 18);
  const g = c.getContext('2d');
  // 縁の陰影
  const grd = g.createRadialGradient(W / 2, H * 0.55, W * 0.2, W / 2, H * 0.55, W * 0.75);
  grd.addColorStop(0, 'rgba(255,255,255,0)'); grd.addColorStop(1, 'rgba(90,50,10,0.25)');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const size = W * 0.62;
  g.font = `900 ${size}px ${FONT}`;
  g.fillStyle = red ? '#c0141c' : '#1b0f08';
  g.shadowColor = red ? 'rgba(255,80,80,0.35)' : 'rgba(0,0,0,0.25)'; g.shadowBlur = 4;
  // 漆の盛り上げ風：少しずらして重ね描き
  g.fillText(char, W / 2, H * 0.6);
  g.shadowBlur = 0; g.fillStyle = red ? 'rgba(255,160,160,0.35)' : 'rgba(255,255,255,0.12)';
  g.fillText(char, W / 2 - 2, H * 0.6 - 2);
  if (kira) {
    const lg = g.createLinearGradient(0, 0, W, H);
    lg.addColorStop(0, 'rgba(255,120,220,0.25)'); lg.addColorStop(0.5, 'rgba(120,220,255,0.25)'); lg.addColorStop(1, 'rgba(255,240,120,0.25)');
    g.fillStyle = lg; g.fillRect(0, 0, W, H);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  faceTexCache.set(key, t);
  return t;
}

const matCache = new Map();
function faceMaterial(char, red, w, h) {
  const key = `${char}|${red}`;
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshStandardMaterial({ map: faceTexture(char, red, w, h), roughness: 0.42, metalness: 0.0 }));
  return matCache.get(key);
}
let bodyMat = null;
function bodyMaterial() {
  if (!bodyMat) bodyMat = new THREE.MeshStandardMaterial({ map: pieceWoodTexture(), color: 0xf2d9a2, roughness: 0.5, metalness: 0.02 });
  return bodyMat;
}

// 駒メッシュ（Group）: userData.base = 基本駒種
export function createPiece(type, color) {
  const base = UNPROMOTE[type];
  const g = pieceGeometries(base);
  const group = new THREE.Group();
  const body = new THREE.Mesh(g.body, bodyMaterial());
  body.castShadow = true; body.receiveShadow = true;
  let frontChar = FACE_CHAR[base];
  if (base === OU) frontChar = color === 0 ? '玉' : '王';
  const face = new THREE.Mesh(g.face, faceMaterial(frontChar, false, g.w, g.h));
  const back = new THREE.Mesh(g.back, PROMO_CHAR[base] ? faceMaterial(PROMO_CHAR[base], true, g.w, g.h) : bodyMaterial());
  group.add(body, face, back);
  group.userData = { base, type, color, height: g.t };
  applyOrientation(group, type, color);
  return group;
}

export function applyOrientation(group, type, color) {
  group.rotation.set(0, color === 0 ? 0 : Math.PI, type >= TO ? Math.PI : 0);
  group.userData.type = type;
}

// ---------- 盤 ----------
export function boardTopTexture(showCoords = true) {
  const PX = 110; // 1マスあたり px
  const margin = 0.45;
  const W = Math.round((BOARD_W + margin * 2) * PX), H = Math.round((BOARD_H + margin * 2) * PX);
  const c = woodCanvas(W, H, '#e2b76a', '#a8742f', 42, 40);
  const g = c.getContext('2d');
  // 光沢ムラ
  const rg = g.createRadialGradient(W * 0.4, H * 0.35, 20, W / 2, H / 2, W * 0.8);
  rg.addColorStop(0, 'rgba(255,240,200,0.25)'); rg.addColorStop(1, 'rgba(80,40,0,0.18)');
  g.fillStyle = rg; g.fillRect(0, 0, W, H);
  const ox = margin * PX, oy = margin * PX, cw = CW * PX, ch = CH * PX;
  g.strokeStyle = '#2a1a0c'; g.lineWidth = 3;
  g.strokeRect(ox, oy, cw * 9, ch * 9);
  g.lineWidth = 2;
  for (let i = 1; i < 9; i++) {
    g.beginPath(); g.moveTo(ox + cw * i, oy); g.lineTo(ox + cw * i, oy + ch * 9); g.stroke();
    g.beginPath(); g.moveTo(ox, oy + ch * i); g.lineTo(ox + cw * 9, oy + ch * i); g.stroke();
  }
  g.fillStyle = '#2a1a0c';
  for (const [x, y] of [[3, 3], [6, 3], [3, 6], [6, 6]]) { g.beginPath(); g.arc(ox + cw * x, oy + ch * y, 7, 0, Math.PI * 2); g.fill(); }
  if (showCoords) {
    g.font = `bold ${PX * 0.28}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(40,20,5,0.75)';
    for (let i = 0; i < 9; i++) {
      g.fillText('９８７６５４３２１'[i], ox + cw * (i + 0.5), oy * 0.5);
      g.fillText('一二三四五六七八九'[i], ox + cw * 9 + ox * 0.5, oy + ch * (i + 0.5));
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return { texture: t, width: BOARD_W + margin * 2, depth: BOARD_H + margin * 2 };
}

export function sideWoodTexture() {
  const t = new THREE.CanvasTexture(woodCanvas(512, 128, '#c48b45', '#6e4212', 99, 20));
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// 魔法陣テクスチャ（盤下の演出用）
export function magicCircleTexture(color = '#ffd6f0') {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  g.translate(S / 2, S / 2);
  g.strokeStyle = color; g.fillStyle = color;
  const ring = (r, w, a = 1) => { g.globalAlpha = a; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); };
  ring(500, 6, 0.9); ring(470, 2, 0.7); ring(360, 4, 0.8); ring(340, 1.5, 0.6); ring(180, 3, 0.7);
  g.globalAlpha = 0.8; g.font = `bold 40px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const txt = '歩香桂銀金角飛玉と杏圭全馬龍★☆';
  for (let i = 0; i < 32; i++) {
    g.save(); g.rotate(i / 32 * Math.PI * 2); g.fillText(txt[i % txt.length], 0, -418); g.restore();
  }
  // 九芒星
  g.lineWidth = 3; g.globalAlpha = 0.65; g.beginPath();
  for (let i = 0; i <= 9; i++) { const a = -Math.PI / 2 + (i * 4 % 9) / 9 * Math.PI * 2; g.lineTo(Math.cos(a) * 340, Math.sin(a) * 340); }
  g.stroke();
  for (let i = 0; i < 81; i++) {
    const a = i / 81 * Math.PI * 2; g.globalAlpha = 0.9;
    g.beginPath(); g.arc(Math.cos(a) * 485, Math.sin(a) * 485, i % 9 === 0 ? 7 : 3, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function textSprite(text, { size = 64, color = '#fff', stroke = '#000', scale = 0.5 } = {}) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.font = `900 ${size}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 10; g.strokeStyle = stroke; g.strokeText(text, 64, 64);
  g.fillStyle = color; g.fillText(text, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.scale.set(scale, scale, 1);
  s.renderOrder = 10;
  return s;
}

export { PROMOTE, UNPROMOTE };
