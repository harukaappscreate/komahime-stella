// ============================================================
//  BoardScene: Three.js による 3D 将棋盤。
//  盤・駒・駒台・ハイライト・カメラ・入力（レイキャスト）・演出。
// ============================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  CW, CH, BOARD_W, BOARD_H, createPiece, applyOrientation, boardTopTexture, sideWoodTexture,
  magicCircleTexture, textSprite, pieceGeometries,
} from './pieceFactory.js';
import { VFX, easeOut, easeInOut, easeOutBack } from './vfx.js';
import { BLACK, WHITE, FU, KY, KE, GI, KI, KA, HI, OU, UNPROMOTE, pieceType, pieceColor } from '../shogi/constants.js';

const HAND_ORDER = [HI, KA, KI, GI, KE, KY, FU];

export class BoardScene {
  constructor(container, opts = {}) {
    this.container = container;
    this.opts = opts;
    this.speed = 1;
    this.quality = opts.quality || 'high';
    this.playerColor = BLACK;
    this.tweens = [];
    this.pickHandler = null;
    this.boardMeshes = new Array(81).fill(null);
    this.handMeshes = [[], []].map(() => HAND_ORDER.reduce((o, t) => ((o[t] = []), o), {}));
    this.hintArrows = [];
    this.time = 0;
    this.shakeAmt = 0;
    this._initRenderer();
    this._initScene();
    this._initInput();
    this.resize();
    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(container);
    this._lastT = 0;
    this.running = true;
    this.renderer.setAnimationLoop(() => this._frame());
  }

  // ---------------- 初期化 ----------------
  _initRenderer() {
    const q = this.quality;
    const r = new THREE.WebGLRenderer({ antialias: q !== 'low', alpha: false, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio, q === 'high' ? 2 : q === 'mid' ? 1.5 : 1));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = q !== 'low';
    r.shadowMap.type = THREE.PCFShadowMap;
    this.container.appendChild(r.domElement);
    r.domElement.classList.add('board-canvas');
    this.renderer = r;
  }

  _initScene() {
    const scene = new THREE.Scene();
    this.scene = scene;
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 300);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    Object.assign(this.controls, { enablePan: false, enableDamping: true, dampingFactor: 0.08, rotateSpeed: 0.6, zoomSpeed: 0.7, minPolarAngle: 0.05, maxPolarAngle: 1.22 });

    // 空（グラデーション＋星）
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: { top: { value: new THREE.Color('#2a1d5c') }, bottom: { value: new THREE.Color('#ff9cc8') }, time: { value: 0 } },
      vertexShader: 'varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: `uniform vec3 top; uniform vec3 bottom; uniform float time; varying vec3 vP;
        float h(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,45.164)))*43758.5453); }
        void main(){ float k=smoothstep(-0.25,0.7,vP.y); vec3 c=mix(bottom,top,k);
          vec3 q=floor(vP*180.0); float s=step(0.997,h(q)); float tw=0.5+0.5*sin(time*2.0+h(q)*40.0);
          c+=vec3(s*tw*k*1.2); gl_FragColor=vec4(c,1.0); }`,
    });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(120, 32, 16), this.skyMat));

    // ライト
    scene.add(new THREE.HemisphereLight(0xfff2e0, 0x40305a, 1.1));
    const key = new THREE.DirectionalLight(0xfff0dc, 2.4);
    key.position.set(-6, 14, 8);
    key.castShadow = true;
    key.shadow.mapSize.set(this.quality === 'high' ? 2048 : 1024, this.quality === 'high' ? 2048 : 1024);
    Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 });
    key.shadow.bias = -0.0005; key.shadow.radius = 3;
    scene.add(key);
    this.rimLight = new THREE.DirectionalLight(0xff9ad5, 1.2);
    this.rimLight.position.set(6, 6, -10);
    scene.add(this.rimLight);

    // 盤
    const top = boardTopTexture(this.opts.showCoords !== false);
    this.boardTopTex = top;
    const side = sideWoodTexture();
    const thick = 1.25;
    const mats = [
      new THREE.MeshStandardMaterial({ map: side, roughness: 0.55 }), new THREE.MeshStandardMaterial({ map: side, roughness: 0.55 }),
      new THREE.MeshStandardMaterial({ map: top.texture, roughness: 0.38, metalness: 0.02 }),
      new THREE.MeshStandardMaterial({ color: 0x5a3514 }),
      new THREE.MeshStandardMaterial({ map: side, roughness: 0.55 }), new THREE.MeshStandardMaterial({ map: side, roughness: 0.55 }),
    ];
    this.boardMesh = new THREE.Mesh(new THREE.BoxGeometry(top.width, thick, top.depth), mats);
    this.boardMesh.position.y = -thick / 2;
    this.boardMesh.receiveShadow = true; this.boardMesh.castShadow = true;
    scene.add(this.boardMesh);
    // 脚
    const legMat = new THREE.MeshStandardMaterial({ color: 0x3a220e, roughness: 0.6 });
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.9, 12), legMat);
      leg.position.set(x * (top.width / 2 - 1.1), -thick - 0.45, z * (top.depth / 2 - 1.1));
      leg.castShadow = true; scene.add(leg);
    }
    // 床（魔法陣）
    this.circleTex = magicCircleTexture('#ffd6f0');
    this.circle = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ map: this.circleTex, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.circle.rotation.x = -Math.PI / 2; this.circle.position.y = -2.15;
    scene.add(this.circle);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 48), new THREE.MeshStandardMaterial({ color: 0x1a1030, roughness: 0.9 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -2.2; floor.receiveShadow = true;
    scene.add(floor);
    this.floor = floor;

    // マスのハイライト
    this.squareHL = []; this.dotHL = [];
    const hlGeo = new THREE.PlaneGeometry(CW * 0.96, CH * 0.96);
    const dotGeo = new THREE.RingGeometry(0.12, 0.2, 32);
    for (let sq = 0; sq < 81; sq++) {
      const p = this.sqPos(sq);
      const m = new THREE.Mesh(hlGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.set(p.x, 0.004, p.z); m.visible = false; m.renderOrder = 1;
      scene.add(m); this.squareHL.push(m);
      const d = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color: 0x7ff6ff, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending }));
      d.rotation.x = -Math.PI / 2; d.position.set(p.x, 0.02, p.z); d.visible = false; d.renderOrder = 2;
      scene.add(d); this.dotHL.push(d);
    }
    // 盤面ピック用の平面
    this.pickPlane = new THREE.Mesh(new THREE.PlaneGeometry(BOARD_W, BOARD_H), new THREE.MeshBasicMaterial({ visible: false }));
    this.pickPlane.rotation.x = -Math.PI / 2; this.pickPlane.position.y = 0.01;
    scene.add(this.pickPlane);

    // 駒台
    this.standMat = new THREE.MeshStandardMaterial({ map: sideWoodTexture(), color: 0xa8743f, roughness: 0.45 });
    this.stands = [this._makeStand(), this._makeStand()];
    this.layout = 'landscape';

    this.vfx = new VFX(scene);

    // ポストプロセス
    this._setupComposer();
  }

  _setupComposer() {
    if (this.quality !== 'high') { this.composer = null; return; }
    const c = new EffectComposer(this.renderer);
    c.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.55, 0.5, 0.82);
    c.addPass(this.bloom);
    c.addPass(new OutputPass());
    this.composer = c;
  }

  _makeStand() {
    const g = new THREE.Group();
    const topMesh = new THREE.Mesh(new THREE.BoxGeometry(1, 0.35, 1), this.standMat);
    topMesh.position.y = -0.175; topMesh.castShadow = true; topMesh.receiveShadow = true;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 1.6, 10), new THREE.MeshStandardMaterial({ color: 0x4a2c12 }));
    leg.position.y = -1.15;
    g.add(topMesh, leg);
    g.userData.top = topMesh;
    this.scene.add(g);
    return g;
  }

  _applyLayout() {
    const portrait = this.aspect < 0.95;
    this.layout = portrait ? 'portrait' : 'landscape';
    const pc = this.playerColor;
    for (const color of [BLACK, WHITE]) {
      const st = this.stands[color];
      // プレイヤー側の駒台は手前右（縦長なら手前中央）
      const mine = color === pc;
      const sgn = (mine ? 1 : -1) * (pc === BLACK ? 1 : -1); // +z 側か
      if (portrait) {
        st.userData.w = 8.6; st.userData.d = 1.7;
        st.position.set(0, 0, sgn * (BOARD_H / 2 + 1.55));
      } else {
        st.userData.w = 3.1; st.userData.d = 3.9;
        st.position.set(sgn * (BOARD_W / 2 + 2.35), 0, sgn * (BOARD_H / 2 - 1.95));
      }
      st.rotation.y = color === BLACK ? 0 : Math.PI;
      st.userData.top.scale.set(st.userData.w, 1, st.userData.d);
      st.updateMatrixWorld(true);
      st.userData.slots = this._slots(st.userData.w, st.userData.d, portrait);
    }
  }

  // 駒台上の駒種ごとの配置（ローカル座標）
  _slots(w, d, portrait) {
    const s = {};
    if (portrait) {
      const widths = { [HI]: 0.9, [KA]: 0.9, [KI]: 1.0, [GI]: 1.0, [KE]: 1.0, [KY]: 1.0, [FU]: 2.4 };
      let x = -w / 2 + 0.25;
      for (const t of HAND_ORDER) { s[t] = { x: x + widths[t] / 2, z: 0, width: widths[t] }; x += widths[t] + 0.05; }
    } else {
      const rows = [[HI, KA], [KI, GI], [KE, KY], [FU]];
      rows.forEach((row, ri) => {
        const z = -d / 2 + 0.55 + ri * 0.93;
        row.forEach((t, ci) => {
          const width = row.length === 1 ? w - 0.4 : (w - 0.4) / 2;
          s[t] = { x: -w / 2 + 0.2 + width * (ci + 0.5), z, width };
        });
      });
    }
    return s;
  }

  // ---------------- 座標 ----------------
  sqPos(sq) {
    const r = (sq / 9) | 0, c = sq % 9;
    return new THREE.Vector3((c - 4) * CW, 0, (r - 4) * CH);
  }
  handPos(color, type, index, count) {
    const st = this.stands[color];
    const slot = st.userData.slots[type];
    const spacing = Math.min(0.62, (slot.width - 0.6) / Math.max(1, count - 1));
    const x = slot.x - ((count - 1) * spacing) / 2 + index * spacing;
    const local = new THREE.Vector3(x, 0.02 + index * 0.001, slot.z);
    return st.localToWorld(local);
  }

  // ---------------- 状態同期 ----------------
  setPlayerColor(color) { this.playerColor = color; this.resize(); }

  sync(pos) {
    this._lastPos = pos;
    // 盤上
    for (let sq = 0; sq < 81; sq++) {
      const p = pos.board[sq];
      let m = this.boardMeshes[sq];
      if (!p) { if (m) { this.scene.remove(m); this.boardMeshes[sq] = null; } continue; }
      const t = pieceType(p), c = pieceColor(p);
      if (m && (m.userData.color !== c || m.userData.base !== UNPROMOTE[t])) { this.scene.remove(m); m = null; }
      if (!m) { m = createPiece(t, c); this.scene.add(m); this.boardMeshes[sq] = m; }
      if (m.userData.type !== t) applyOrientation(m, t, c);
      else applyOrientation(m, t, c);
      const wp = this.sqPos(sq);
      m.position.set(wp.x, m.userData.height / 2, wp.z);
      m.userData.sq = sq; m.userData.hand = false;
      m.scale.setScalar(1);
    }
    // 持ち駒
    for (const color of [BLACK, WHITE]) {
      for (const t of HAND_ORDER) {
        const n = pos.hand[color * 8 + t];
        const arr = this.handMeshes[color][t];
        while (arr.length > n) this.scene.remove(arr.pop());
        while (arr.length < n) { const m = createPiece(t, color); this.scene.add(m); arr.push(m); }
        arr.forEach((m, i) => {
          applyOrientation(m, t, color);
          const hp = this.handPos(color, t, i, n);
          m.position.set(hp.x, m.userData.height / 2 + i * 0.002, hp.z);
          m.userData.hand = true; m.userData.sq = -1;
          m.scale.setScalar(0.92);
        });
        this._updateCountLabel(color, t, n);
      }
    }
    this.selected = null;
  }

  _updateCountLabel(color, t, n) {
    this._labels = this._labels || {};
    const k = `${color}-${t}`;
    const old = this._labels[k];
    if (old && old.userData.n === n) { this._placeLabel(old, color, t, n); return; }
    if (old) { this.scene.remove(old); this._labels[k] = null; }
    if (n > 1) {
      const s = textSprite(`×${n}`, { size: 56, color: '#fff', stroke: '#6b2a4a', scale: 0.55 });
      s.userData.n = n; this.scene.add(s); this._labels[k] = s; this._placeLabel(s, color, t, n);
    }
  }
  _placeLabel(s, color, t, n) {
    const hp = this.handPos(color, t, n - 1, n);
    s.position.set(hp.x + 0.35, 0.75, hp.z);
  }

  // ---------------- ハイライト ----------------
  clearHighlights() {
    this.squareHL.forEach((m) => { m.visible = false; m.userData.kind = null; });
    this.dotHL.forEach((m) => { m.visible = false; });
    this.clearArrows();
  }
  setLastMove(from, to) {
    this._last = [from, to];
    this._refreshStatic();
  }
  setCheck(sq) { this._check = sq; this._refreshStatic(); }
  _refreshStatic() {
    this.squareHL.forEach((m) => { if (m.userData.kind === 'last' || m.userData.kind === 'check') { m.visible = false; m.userData.kind = null; } });
    if (this._last) for (const s of this._last) if (s >= 0 && s < 81) this._tint(s, 0xffd54a, 0.35, 'last');
    if (this._check >= 0 && this._check < 81) this._tint(this._check, 0xff2244, 0.55, 'check');
  }
  _tint(sq, color, op, kind) {
    const m = this.squareHL[sq];
    m.material.color.set(color); m.material.opacity = op; m.visible = true; m.userData.kind = kind; m.userData.op = op;
  }
  showTargets(targets, selSq = -1) {
    this.dotHL.forEach((m) => (m.visible = false));
    this.squareHL.forEach((m) => { if (m.userData.kind === 'select' || m.userData.kind === 'target') { m.visible = false; m.userData.kind = null; } });
    this._refreshStatic();
    for (const { sq, capture } of targets) {
      if (capture) this._tint(sq, 0xff5a7a, 0.45, 'target');
      else { const d = this.dotHL[sq]; d.visible = true; }
    }
    if (selSq >= 0) this._tint(selSq, 0xff7ed1, 0.5, 'select');
  }
  // 選択中の駒を浮かせる
  liftPiece(mesh) {
    if (this.selected && this.selected !== mesh) this._drop(this.selected);
    this.selected = mesh;
    if (mesh) mesh.userData.lift = true;
  }
  _drop(mesh) { mesh.userData.lift = false; }
  unlift() { if (this.selected) this._drop(this.selected); this.selected = null; }

  // 矢印（ヒント・相手の狙い）
  arrow(fromWorld, toWorld, color = 0x66ff99) {
    const dir = new THREE.Vector3().subVectors(toWorld, fromWorld); dir.y = 0;
    const len = dir.length();
    const shape = new THREE.Shape();
    const w = 0.12, hw = 0.32, hl = 0.45;
    shape.moveTo(-w, 0); shape.lineTo(-w, len - hl); shape.lineTo(-hw, len - hl); shape.lineTo(0, len); shape.lineTo(hw, len - hl); shape.lineTo(w, len - hl); shape.lineTo(w, 0); shape.closePath();
    const geo = new THREE.ShapeGeometry(shape);
    geo.rotateX(-Math.PI / 2); // +y(shape) → -z
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(fromWorld.x, 0.45, fromWorld.z);
    m.rotation.y = Math.atan2(-dir.x, -dir.z);
    m.renderOrder = 8;
    this.scene.add(m); this.hintArrows.push(m);
    return m;
  }
  arrowMove(from, to, color, dropColor = BLACK, dropType = FU) {
    const a = from >= 0 ? this.sqPos(from) : this.handPos(dropColor, dropType, 0, 1);
    return this.arrow(a, this.sqPos(to), color);
  }
  clearArrows() { this.hintArrows.forEach((m) => { this.scene.remove(m); m.geometry.dispose(); }); this.hintArrows = []; }

  // ---------------- アニメーション ----------------
  tween(dur, fn, ease = easeInOut) {
    dur = dur / this.speed;
    return new Promise((resolve) => this.tweens.push({ t: 0, dur: Math.max(0.001, dur), fn, ease, resolve }));
  }
  wait(sec) { return this.tween(sec, () => {}); }

  // info: {color, from (-1 drop), to, dropType, promote, capturedType, fx:'high'|'normal'|'low', onLand}
  async animateMove(info) {
    this.unlift();
    const { color, from, to } = info;
    let mesh;
    if (from < 0) {
      const arr = this.handMeshes[color][info.dropType];
      mesh = arr.pop();
      if (!mesh) { mesh = createPiece(info.dropType, color); this.scene.add(mesh); }
    } else {
      mesh = this.boardMeshes[from];
      this.boardMeshes[from] = null;
    }
    const cap = this.boardMeshes[to];
    this.boardMeshes[to] = null;
    mesh.userData.anim = true; mesh.userData.lift = false;
    if (cap) cap.userData.anim = true;
    const start = mesh.position.clone();
    const target = this.sqPos(to); target.y = mesh.userData.height / 2;
    const dist = start.distanceTo(target);
    const lift = Math.min(2.2, 0.6 + dist * 0.25);
    const dur = Math.min(0.62, 0.28 + dist * 0.04);
    const startRot = mesh.rotation.y;
    const fxHigh = info.fx !== 'low';
    await this.tween(dur, (k) => {
      mesh.position.lerpVectors(start, target, k);
      mesh.position.y = start.y + (target.y - start.y) * k + Math.sin(Math.PI * k) * lift;
      mesh.scale.setScalar(from < 0 ? 0.92 + 0.08 * k : 1);
      if (fxHigh && Math.random() < 0.7) this.vfx.sparkleAt(mesh.position, color === this.playerColor ? 0xffb3e6 : 0xa9c8ff, 1, 0.3);
    }, easeInOut);
    mesh.rotation.y = startRot;
    // 着地
    this.vfx.ring(target, { color: 0xfff3c4, radius: 1.3, duration: 0.45 });
    if (fxHigh) this.vfx.burst(new THREE.Vector3(target.x, 0.05, target.z), { count: 18, color: 0xf5deb3, speed: 1.6, life: 0.5, size: 0.14, gravity: -2, up: 0.4, spread: 2 });
    this.shake(cap ? 0.14 : 0.05);
    info.onLand && info.onLand();
    // 取った駒 → 駒台へ
    if (cap) {
      const capStart = cap.position.clone();
      const baseT = UNPROMOTE[cap.userData.type];
      const n = this.handMeshes[color][baseT].length + 1;
      const dest = this.handPos(color, baseT, n - 1, n); dest.y = cap.userData.height / 2;
      this.vfx.burst(new THREE.Vector3(target.x, 0.4, target.z), { count: 50, colors: [0xff6f9f, 0xffd84a, 0xffffff], speed: 4, life: 0.8, size: 0.22 });
      this.vfx.flash(target, { color: 0xffaa66, intensity: 25, duration: 0.4 });
      const rotStart = cap.rotation.z;
      const newY = color === BLACK ? 0 : Math.PI;
      const oldY = cap.rotation.y;
      this.tween(0.55, (k) => {
        cap.position.lerpVectors(capStart, dest, k);
        cap.position.y = capStart.y + Math.sin(Math.PI * k) * 2.2;
        cap.rotation.z = rotStart * (1 - k);
        cap.rotation.y = oldY + (newY - oldY + Math.PI * 2) * k;
        cap.scale.setScalar(1 - 0.08 * k);
        if (fxHigh) this.vfx.sparkleAt(cap.position, 0xffe38a, 1, 0.2);
      }, easeOut).then(() => { this.scene.remove(cap); });
      await this.wait(0.12);
    }
    // 成り → ひっくり返す
    if (info.promote) {
      const baseY = mesh.position.y;
      this.vfx.pillar(target, { color: 0xffc6ec, duration: 1.2 });
      this.vfx.flash(target, { color: 0xff88cc, intensity: 40, duration: 0.9 });
      await this.tween(0.5, (k) => {
        mesh.position.y = baseY + Math.sin(Math.PI * k) * 1.4;
        mesh.rotation.z = Math.PI * easeInOut(k);
        if (fxHigh) this.vfx.sparkleAt(mesh.position, 0xffd6f6, 2, 0.6);
      }, (k) => k);
      mesh.userData.type = -1; // 同期時に向きを再設定
      this.vfx.burst(new THREE.Vector3(target.x, 0.3, target.z), { count: 80, colors: [0xff7ec8, 0xfff07a, 0x9ee8ff, 0xffffff], speed: 5, life: 1.1, size: 0.26, gravity: -1.5 });
      this.vfx.ring(target, { color: 0xff9ad8, radius: 3.2, duration: 0.8 });
    }
    mesh.userData.anim = false;
    this.boardMeshes[to] = mesh;
  }

  // 大技演出（王手・スキルなど）
  burstAt(sq, colors, big = false) {
    const p = sq >= 0 ? this.sqPos(sq) : new THREE.Vector3();
    this.vfx.burst(new THREE.Vector3(p.x, 0.5, p.z), { count: big ? 140 : 60, colors, speed: big ? 7 : 4, life: 1.2, size: big ? 0.35 : 0.25, gravity: -1 });
    this.vfx.ring(p, { color: colors[0], radius: big ? 6 : 3, duration: 0.9 });
    if (big) this.vfx.pillar(p, { color: colors[0], height: 9, radius: 0.8, duration: 1.4 });
  }
  checkEffect(kingSq) {
    const p = this.sqPos(kingSq);
    this.vfx.ring(p, { color: 0xff2244, radius: 4, duration: 0.8, width: 0.2 });
    this.vfx.ring(p, { color: 0xff8899, radius: 2.4, duration: 0.6 });
    this.vfx.flash(p, { color: 0xff2244, intensity: 45, duration: 0.8 });
    this.vfx.burst(new THREE.Vector3(p.x, 0.4, p.z), { count: 70, colors: [0xff2244, 0xffaa33, 0xffffff], speed: 5, life: 0.9, size: 0.28 });
    this.shake(0.28);
  }
  celebrate() { this.vfx.confetti(new THREE.Vector3(0, 7, 0)); for (let i = 0; i < 5; i++) setTimeout(() => this.burstAt(Math.floor(Math.random() * 81), [0xff7ec8, 0xffe066, 0x8ae8ff, 0xffffff], i === 4), i * 280); }
  setStar(sq) {
    if (!this.starSprite) {
      this.starSprite = textSprite('★', { size: 96, color: '#ffe066', stroke: '#b8860b', scale: 1.2 });
      this.scene.add(this.starSprite);
    }
    this.starSq = sq; this.starSprite.visible = sq >= 0;
    if (sq >= 0) { const p = this.sqPos(sq); this.starSprite.position.set(p.x, 1.0, p.z); this._tint(sq, 0xffe066, 0.45, 'star'); }
    else this.squareHL.forEach((m) => { if (m.userData.kind === 'star') { m.visible = false; m.userData.kind = null; } });
  }
  shake(a) { this.shakeAmt = Math.max(this.shakeAmt, a); }

  setTheme({ top, bottom, circle, petals = true, rim } = {}) {
    if (top) this.skyMat.uniforms.top.value.set(top);
    if (bottom) this.skyMat.uniforms.bottom.value.set(bottom);
    if (circle) this.circle.material.color.set(circle);
    if (rim) this.rimLight.color.set(rim);
    this.vfx.petals.visible = petals && this.vfx.level > 0;
  }
  setFxLevel(level) { this.vfx.setLevel(level); }

  // カメラ視点
  setView(kind = 'standard') { this.viewKind = kind; this._placeCamera(true); }
  _placeCamera(animate = false) {
    const portrait = this.layout === 'portrait';
    const w = portrait ? BOARD_W + 1.5 : BOARD_W + 9.2;
    const d = portrait ? BOARD_H + 7.2 : BOARD_H + 1.4;
    const vfov = THREE.MathUtils.degToRad(this.camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * this.aspect);
    const polar = this.viewKind === 'top' ? 0.12 : this.viewKind === 'low' ? 0.95 : (portrait ? 0.42 : 0.68);
    const needW = (w / 2) / Math.tan(hfov / 2);
    const needD = (d / 2 * Math.cos(polar) + 1.2 * Math.sin(polar)) / Math.tan(vfov / 2);
    let dist = Math.max(needW, needD) * 1.04 + 1.0;
    if (this.viewKind === 'low') dist *= 0.8;
    const sgn = this.playerColor === BLACK ? 1 : -1;
    const target = new THREE.Vector3(0, 0, sgn * (portrait ? 0.2 : 0.5));
    const pos = new THREE.Vector3(0, Math.cos(polar) * dist, sgn * Math.sin(polar) * dist).add(target);
    this.controls.minDistance = dist * 0.55; this.controls.maxDistance = dist * 1.5;
    const base = this.playerColor === BLACK ? 0 : Math.PI;
    this.controls.minAzimuthAngle = base - 0.9; this.controls.maxAzimuthAngle = base + 0.9;
    if (this.playerColor === WHITE) { this.controls.minAzimuthAngle = Math.PI - 0.9; this.controls.maxAzimuthAngle = -Math.PI + 0.9; }
    const tok = this._camToken = (this._camToken || 0) + 1; // 進行中のカメラ移動を無効化
    if (animate) {
      const p0 = this.camera.position.clone(), t0 = this.controls.target.clone();
      this.tween(0.8, (k) => { if (tok !== this._camToken) return; this.camera.position.lerpVectors(p0, pos, k); this.controls.target.lerpVectors(t0, target, k); }, easeInOut);
    } else {
      this.camera.position.copy(pos); this.controls.target.copy(target);
    }
    this.controls.update();
  }
  // 導入のカメラワーク
  async introSweep() {
    const endP = this.camera.position.clone(), target = this.controls.target.clone();
    const sph = new THREE.Spherical().setFromVector3(endP.clone().sub(target));
    this.controls.enabled = false;
    const tmp = new THREE.Spherical();
    const tok = this._camToken = (this._camToken || 0) + 1;
    const lim = [this.controls.minAzimuthAngle, this.controls.maxAzimuthAngle, this.controls.maxPolarAngle, this.controls.maxDistance];
    Object.assign(this.controls, { minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity, maxPolarAngle: Math.PI / 2, maxDistance: Infinity });
    await this.tween(2.0, (k) => {
      if (tok !== this._camToken) return;
      tmp.set(sph.radius * (1.6 - 0.6 * k), Math.min(1.35, sph.phi + (1 - k) * 0.7), sph.theta + (1 - k) * 2.4);
      this.camera.position.setFromSpherical(tmp).add(target);
      this.camera.lookAt(target);
    }, easeOut);
    if (tok === this._camToken) this.camera.position.copy(endP);
    [this.controls.minAzimuthAngle, this.controls.maxAzimuthAngle, this.controls.maxPolarAngle, this.controls.maxDistance] = lim;
    this.controls.enabled = true; this.controls.update();
  }

  resize() {
    const w = this.container.clientWidth || window.innerWidth, h = this.container.clientHeight || window.innerHeight;
    this.aspect = w / h;
    this.renderer.setSize(w, h, false);
    this.renderer.domElement.style.width = w + 'px'; this.renderer.domElement.style.height = h + 'px';
    this.camera.aspect = this.aspect; this.camera.updateProjectionMatrix();
    if (this.composer) { this.composer.setSize(w, h); }
    this.vfx.setScale(h * Math.min(window.devicePixelRatio, 2));
    const prev = this.layout;
    this._applyLayout();
    this._placeCamera(false);
    if (prev !== this.layout && this._lastPos) this.sync(this._lastPos);
  }

  // ---------------- 入力 ----------------
  _initInput() {
    const el = this.renderer.domElement;
    this.raycaster = new THREE.Raycaster();
    let down = null;
    el.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
    el.addEventListener('pointerup', (e) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      const dt = performance.now() - down.t;
      down = null;
      if (moved > 10 || dt > 700) return;
      const hit = this.pick(e.clientX, e.clientY);
      if (hit && this.pickHandler) this.pickHandler(hit);
    });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  pick(cx, cy) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    // 持ち駒
    const handObjs = [];
    for (const color of [BLACK, WHITE]) for (const t of HAND_ORDER) for (const m of this.handMeshes[color][t]) handObjs.push(m);
    const hh = this.raycaster.intersectObjects(handObjs, true);
    if (hh.length) {
      let o = hh[0].object; while (o.parent && !o.userData.hand) o = o.parent;
      if (o.userData.hand) return { kind: 'hand', color: o.userData.color, type: UNPROMOTE[o.userData.type] };
    }
    // 盤上: 駒の当たり or 平面
    const pieces = this.boardMeshes.filter(Boolean);
    const ph = this.raycaster.intersectObjects(pieces, true);
    if (ph.length) {
      let o = ph[0].object; while (o.parent && o.userData.sq === undefined) o = o.parent;
      if (o.userData.sq >= 0) return { kind: 'square', sq: o.userData.sq };
    }
    const bh = this.raycaster.intersectObject(this.pickPlane);
    if (bh.length) {
      const p = bh[0].point;
      const c = Math.round(p.x / CW + 4), r = Math.round(p.z / CH + 4);
      if (c >= 0 && c < 9 && r >= 0 && r < 9) return { kind: 'square', sq: r * 9 + c };
    }
    // 駒台（空き）
    for (const color of [BLACK, WHITE]) {
      const th = this.raycaster.intersectObject(this.stands[color].userData.top);
      if (th.length) return { kind: 'stand', color };
    }
    return null;
  }

  // ---------------- ループ ----------------
  _frame() {
    if (!this.running) return;
    const nowT = performance.now(); const dt = this._lastT ? Math.min(0.1, (nowT - this._lastT) / 1000) : 0.016; this._lastT = nowT; this._fps = this._fps ? this._fps * 0.95 + (1 / Math.max(dt, 0.001)) * 0.05 : 30;
    this.time += dt;
    // tweens
    for (let i = this.tweens.length - 1; i >= 0; i--) {
      const tw = this.tweens[i]; tw.t += dt;
      const k = Math.min(1, tw.t / tw.dur);
      tw.fn(tw.ease(k));
      if (k >= 1) { this.tweens.splice(i, 1); tw.resolve(); }
    }
    // 選択駒の浮遊
    for (const m of this.boardMeshes) if (m && !m.userData.anim) { const base = m.userData.height / 2; const tgt = m.userData.lift ? base + 0.35 + Math.sin(this.time * 5) * 0.06 : base; m.position.y += (tgt - m.position.y) * Math.min(1, dt * 14); }
    for (const color of [0, 1]) for (const t of HAND_ORDER) for (const m of this.handMeshes[color][t]) { if (m.userData.lift !== undefined) { const base = m.userData.height / 2; const tgt = m.userData.lift ? base + 0.3 + Math.sin(this.time * 5) * 0.05 : base; m.position.y += (tgt - m.position.y) * Math.min(1, dt * 14); } }
    // ハイライトの脈動
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 6);
    for (const m of this.squareHL) if (m.visible && m.userData.kind === 'check') m.material.opacity = 0.3 + 0.4 * pulse;
    for (const d of this.dotHL) if (d.visible) { const s = 1 + 0.25 * pulse; d.scale.set(s, s, s); }
    this.hintArrows.forEach((a) => (a.material.opacity = 0.5 + 0.4 * pulse));
    this.circle.rotation.z += dt * 0.05;
    if (this.starSprite && this.starSprite.visible) {
      this.starSprite.position.y = 1.0 + Math.sin(this.time * 3) * 0.15;
      this.starSprite.material.rotation = Math.sin(this.time * 2) * 0.3;
      if (Math.random() < 0.3) this.vfx.sparkleAt(this.starSprite.position, 0xffe066, 1, 0.8);
    }
    this.skyMat.uniforms.time.value = this.time;
    this.vfx.update(dt, this.time);
    this.controls.update();
    // シェイク
    let off = null;
    if (this.shakeAmt > 0.001) {
      off = new THREE.Vector3((Math.random() - 0.5) * this.shakeAmt, (Math.random() - 0.5) * this.shakeAmt, (Math.random() - 0.5) * this.shakeAmt);
      this.camera.position.add(off);
      this.shakeAmt *= Math.pow(0.02, dt);
    }
    if (this.composer) this.composer.render(); else this.renderer.render(this.scene, this.camera);
    if (off) this.camera.position.sub(off);
  }

  dispose() {
    this.running = false;
    this.renderer.setAnimationLoop(null);
    this._ro.disconnect();
    this.controls.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
