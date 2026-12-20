// ============================================================
//  VFX: パーティクル（加算合成）・衝撃波リング・光柱・紙吹雪・桜吹雪
// ============================================================
import * as THREE from 'three';

const MAX = 4000;

function softDotTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.25, 'rgba(255,255,255,0.8)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
  // 十字の光芒
  g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,255,255,0.5)';
  g.fillRect(30, 4, 4, 56); g.fillRect(4, 30, 56, 4);
  const t = new THREE.CanvasTexture(c); return t;
}
function petalTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.translate(32, 32);
  const grd = g.createLinearGradient(0, -28, 0, 28); grd.addColorStop(0, '#fff0f6'); grd.addColorStop(1, '#ff9cc6');
  g.fillStyle = grd;
  g.beginPath(); g.moveTo(0, 28); g.bezierCurveTo(-26, 8, -18, -26, -4, -24); g.lineTo(0, -16); g.lineTo(4, -24); g.bezierCurveTo(18, -26, 26, 8, 0, 28); g.fill();
  return new THREE.CanvasTexture(c);
}

export class VFX {
  constructor(scene) {
    this.scene = scene;
    this.level = 2; // 0 low / 1 normal / 2 high
    // ---- パーティクル ----
    const geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(MAX * 3); this.col = new Float32Array(MAX * 3);
    this.size = new Float32Array(MAX); this.alpha = new Float32Array(MAX);
    this.vel = new Float32Array(MAX * 3); this.life = new Float32Array(MAX); this.maxLife = new Float32Array(MAX);
    this.grav = new Float32Array(MAX); this.drag = new Float32Array(MAX); this.size0 = new Float32Array(MAX);
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(this.size, 1));
    geo.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1));
    this.geo = geo;
    const mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: softDotTexture() }, scale: { value: 400 } },
      vertexShader: `attribute float size; attribute float alpha; varying vec3 vColor; varying float vAlpha; uniform float scale;
        void main(){ vColor=color; vAlpha=alpha; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=size*scale/-mv.z; gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `uniform sampler2D map; varying vec3 vColor; varying float vAlpha;
        void main(){ vec4 t=texture2D(map,gl_PointCoord); gl_FragColor=vec4(vColor*t.rgb, t.a*vAlpha); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    });
    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
    scene.add(this.points);
    this.cursor = 0;
    this.effects = []; // メッシュ系エフェクト
    this.initPetals();
  }

  setLevel(l) { this.level = l; this.petals.visible = l > 0; }
  setScale(h) { this.points.material.uniforms.scale.value = h * 0.6; }

  emit(p, v, color, life, size, grav = 0, drag = 0.98) {
    const i = this.cursor; this.cursor = (this.cursor + 1) % MAX;
    this.pos[i * 3] = p.x; this.pos[i * 3 + 1] = p.y; this.pos[i * 3 + 2] = p.z;
    this.vel[i * 3] = v.x; this.vel[i * 3 + 1] = v.y; this.vel[i * 3 + 2] = v.z;
    this.col[i * 3] = color.r; this.col[i * 3 + 1] = color.g; this.col[i * 3 + 2] = color.b;
    this.life[i] = life; this.maxLife[i] = life; this.size0[i] = size; this.size[i] = size;
    this.grav[i] = grav; this.drag[i] = drag; this.alpha[i] = 1;
  }

  burst(center, { count = 40, color = 0xffffff, colors = null, speed = 3, life = 0.9, size = 0.25, gravity = -3, up = 1, spread = 1 } = {}) {
    const n = Math.round(count * [0.35, 0.7, 1][this.level]);
    const c = new THREE.Color();
    const v = new THREE.Vector3();
    for (let k = 0; k < n; k++) {
      c.set(colors ? colors[k % colors.length] : color);
      const th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * 0.5 * spread;
      const sp = speed * (0.4 + Math.random() * 0.8);
      v.set(Math.cos(th) * Math.sin(ph + 0.3) * sp, (Math.cos(ph) * up + 0.2) * sp, Math.sin(th) * Math.sin(ph + 0.3) * sp);
      this.emit(center, v, c, life * (0.6 + Math.random() * 0.6), size * (0.5 + Math.random()), gravity, 0.96);
    }
  }
  sparkleAt(center, color = 0xffffff, n = 3, radius = 0.4) {
    const c = new THREE.Color(color), p = new THREE.Vector3(), v = new THREE.Vector3();
    for (let k = 0; k < n; k++) {
      p.set(center.x + (Math.random() - 0.5) * radius, center.y + Math.random() * 0.2, center.z + (Math.random() - 0.5) * radius);
      v.set((Math.random() - 0.5) * 0.4, 0.3 + Math.random() * 0.8, (Math.random() - 0.5) * 0.4);
      this.emit(p, v, c, 0.5 + Math.random() * 0.4, 0.12 + Math.random() * 0.15, 0, 0.97);
    }
  }
  // 地面を這う衝撃波リング
  ring(center, { color = 0xffffff, radius = 2, duration = 0.6, width = 0.12, y = 0.03 } = {}) {
    const geo = new THREE.RingGeometry(0.9, 1, 64);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(center.x, y, center.z);
    this.scene.add(m);
    this.effects.push({ t: 0, d: duration, update: (k) => { const r = 0.1 + radius * easeOut(k); m.scale.set(r, r, r); mat.opacity = 0.9 * (1 - k); }, dispose: () => { this.scene.remove(m); geo.dispose(); mat.dispose(); } });
  }
  // 光の柱（成り・スキル）
  pillar(center, { color = 0xffd6ff, height = 6, radius = 0.55, duration = 1.1 } = {}) {
    const geo = new THREE.CylinderGeometry(radius, radius * 1.3, height, 32, 1, true);
    geo.translate(0, height / 2, 0);
    const mat = new THREE.ShaderMaterial({
      uniforms: { color: { value: new THREE.Color(color) }, op: { value: 1 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 color; uniform float op; varying vec2 vUv; void main(){ float a=(1.0-vUv.y)*(0.6+0.4*sin(vUv.x*40.0)); gl_FragColor=vec4(color, a*op); }',
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(geo, mat); m.position.set(center.x, 0, center.z);
    this.scene.add(m);
    this.effects.push({ t: 0, d: duration, update: (k) => { m.scale.set(1 - k * 0.6, 0.2 + easeOut(Math.min(1, k * 3)) * 0.8, 1 - k * 0.6); mat.uniforms.op.value = k < 0.2 ? k * 5 : 1 - (k - 0.2) / 0.8; m.rotation.y += 0.05; }, dispose: () => { this.scene.remove(m); geo.dispose(); mat.dispose(); } });
  }
  // 点光源のフラッシュ
  flash(center, { color = 0xffffff, intensity = 30, duration = 0.5, distance = 8 } = {}) {
    const l = new THREE.PointLight(color, intensity, distance, 2); l.position.set(center.x, 1.5, center.z);
    this.scene.add(l);
    this.effects.push({ t: 0, d: duration, update: (k) => { l.intensity = intensity * (1 - k) * (1 - k); }, dispose: () => this.scene.remove(l) });
  }
  // 紙吹雪（勝利）
  confetti(center = new THREE.Vector3(0, 6, 0), count = 220) {
    const n = Math.round(count * [0.3, 0.6, 1][this.level]);
    const geo = new THREE.PlaneGeometry(0.16, 0.26);
    const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true });
    const mesh = new THREE.InstancedMesh(geo, mat, n);
    const cols = [0xff6fae, 0xffd84a, 0x6fd6ff, 0x9dff8a, 0xc59bff, 0xffffff];
    const ps = [], dummy = new THREE.Object3D(), col = new THREE.Color();
    for (let i = 0; i < n; i++) {
      ps.push({ p: new THREE.Vector3(center.x + (Math.random() - 0.5) * 14, center.y + Math.random() * 6, center.z + (Math.random() - 0.5) * 10), v: new THREE.Vector3((Math.random() - 0.5) * 1.5, -1 - Math.random() * 1.5, (Math.random() - 0.5) * 1.5), r: new THREE.Euler(Math.random() * 6, Math.random() * 6, 0), w: 3 + Math.random() * 6 });
      mesh.setColorAt(i, col.set(cols[i % cols.length]));
    }
    this.scene.add(mesh);
    this.effects.push({ t: 0, d: 6, update: (k, dt) => {
      for (let i = 0; i < n; i++) {
        const q = ps[i]; q.p.addScaledVector(q.v, dt); q.p.x += Math.sin(k * 20 + i) * dt * 0.8; q.r.x += q.w * dt; q.r.y += q.w * 0.7 * dt;
        dummy.position.copy(q.p); dummy.rotation.copy(q.r); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true; mat.opacity = k > 0.8 ? (1 - k) * 5 : 1;
    }, dispose: () => { this.scene.remove(mesh); geo.dispose(); mat.dispose(); } });
  }

  // ---- 桜吹雪（常時） ----
  initPetals() {
    const N = 140;
    const geo = new THREE.PlaneGeometry(0.18, 0.18);
    const mat = new THREE.MeshBasicMaterial({ map: petalTexture(), transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.9 });
    this.petals = new THREE.InstancedMesh(geo, mat, N);
    this.petalData = [];
    for (let i = 0; i < N; i++) this.petalData.push(this._newPetal(true));
    this.petals.frustumCulled = false;
    this.scene.add(this.petals);
    this._dummy = new THREE.Object3D();
  }
  _newPetal(init) {
    return { p: new THREE.Vector3((Math.random() - 0.5) * 30, init ? Math.random() * 14 : 12 + Math.random() * 3, (Math.random() - 0.5) * 24), s: 0.4 + Math.random() * 0.8, ph: Math.random() * 6, spin: 0.5 + Math.random() * 2 };
  }
  setPetalTint(color) { this.petals.material.color.set(color); }

  update(dt, time) {
    // パーティクル
    for (let i = 0; i < MAX; i++) {
      if (this.life[i] <= 0) { if (this.alpha[i] !== 0) { this.alpha[i] = 0; this.size[i] = 0; } continue; }
      this.life[i] -= dt;
      const k = Math.max(0, this.life[i] / this.maxLife[i]);
      const d = this.drag[i];
      this.vel[i * 3] *= d; this.vel[i * 3 + 2] *= d;
      this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * d + this.grav[i] * dt;
      this.pos[i * 3] += this.vel[i * 3] * dt; this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt; this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      this.alpha[i] = k < 0.3 ? k / 0.3 : 1;
      this.size[i] = this.size0[i] * (0.4 + 0.6 * k);
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.color.needsUpdate = true;
    this.geo.attributes.size.needsUpdate = true; this.geo.attributes.alpha.needsUpdate = true;
    // メッシュ系
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const e = this.effects[i]; e.t += dt;
      const k = Math.min(1, e.t / e.d);
      e.update(k, dt);
      if (k >= 1) { e.dispose(); this.effects.splice(i, 1); }
    }
    // 桜
    if (this.petals.visible) {
      const dm = this._dummy;
      for (let i = 0; i < this.petalData.length; i++) {
        const q = this.petalData[i];
        q.p.y -= dt * 0.6 * q.s; q.p.x += Math.sin(time * 0.7 + q.ph) * dt * 0.5 + dt * 0.25; q.p.z += Math.cos(time * 0.5 + q.ph) * dt * 0.3;
        if (q.p.y < -2 || q.p.x > 16) Object.assign(q, this._newPetal(false));
        dm.position.copy(q.p); dm.rotation.set(time * q.spin + q.ph, time * q.spin * 0.7, q.ph); dm.scale.setScalar(q.s + 0.4);
        dm.updateMatrix(); this.petals.setMatrixAt(i, dm.matrix);
      }
      this.petals.instanceMatrix.needsUpdate = true;
    }
  }
}

export const easeOut = (k) => 1 - Math.pow(1 - k, 3);
export const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const easeOutBack = (k) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
