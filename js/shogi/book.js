// ============================================================
//  定跡（オープニングブック）
//  - komahime-book-v1 (JSON: 名前付き手順ライン)
//  - やねうら王 定跡DB テキスト形式 (#YANEURAOU-DB2016 / sfen 行 + 指し手行)
//  data/joseki/index.json に列挙したファイルを読み込む（追加可能）
// ============================================================
import { Position, usiToMove, moveToUsi } from './position.js';
import { START_SFEN } from './constants.js';

const keyOf = (sfen) => sfen.trim().split(/\s+/).slice(0, 3).join(' ');

export class OpeningBook {
  constructor() {
    this.map = new Map(); // key -> [{usi, weight, names:Set, style}]
    this.lines = [];
    this.sources = [];
  }

  async loadIndex(base = 'data/joseki/') {
    try {
      const idx = await (await fetch(base + 'index.json')).json();
      for (const f of idx.files || []) {
        try { await this.loadUrl(base + f); } catch (e) { console.warn('[book] load failed', f, e); }
      }
    } catch (e) { console.warn('[book] index not found', e); }
    return this;
  }

  async loadUrl(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(res.status);
    const text = await res.text();
    if (url.endsWith('.json')) this.addKomahime(JSON.parse(text), url);
    else this.addYaneuraDb(text, url);
  }

  addKomahime(json, src = 'inline') {
    this.sources.push({ src, title: json.title, license: json.license });
    for (const line of json.lines) {
      const moves = line.moves.trim().split(/\s+/);
      const pos = new Position(line.sfen || START_SFEN);
      const ok = [];
      for (const u of moves) {
        const m = usiToMove(u);
        if (!pos.legalMoves().includes(m)) { console.warn('[book] illegal', line.id, u); break; }
        this._add(pos.key(), u, line.weight || 1, line.name, line.style || 'both');
        pos.makeMove(m);
        ok.push(u);
      }
      this.lines.push({ ...line, moveList: ok });
    }
  }

  // やねうら王形式: "sfen <sfen>" の次行から "<move> <ponder> <value> <depth> <count>"
  addYaneuraDb(text, src) {
    this.sources.push({ src, title: 'YaneuraOu DB', license: '同梱元の条件に従う' });
    let cur = null, n = 0;
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      if (line.startsWith('sfen ')) { cur = keyOf(line.slice(5)); continue; }
      if (!cur) continue;
      const [mv, , value, , count] = line.split(/\s+/);
      if (!mv || mv === 'none' || mv === 'resign') continue;
      const w = Math.max(1, parseInt(count || '1', 10) || 1);
      const v = parseInt(value || '0', 10) || 0;
      if (v < -150) continue; // 明確に不利な手は採用しない
      this._add(cur, mv, w, null, 'both');
      n++;
    }
    console.info(`[book] ${src}: ${n} moves`);
  }

  _add(key, usi, weight, name, style) {
    let arr = this.map.get(key);
    if (!arr) { arr = []; this.map.set(key, arr); }
    let e = arr.find((x) => x.usi === usi);
    if (!e) { e = { usi, weight: 0, names: new Set(), styles: new Set() }; arr.push(e); }
    e.weight += weight;
    if (name) e.names.add(name);
    e.styles.add(style);
  }

  probe(pos) { return this.map.get(pos.key()) || []; }

  // style: 'ibisha' | 'furibisha' | 'both' / variety: 0..1 ランダム性
  pick(pos, { style = 'both', rng = Math.random } = {}) {
    const cands = this.probe(pos);
    if (!cands.length) return null;
    let pool = cands.filter((c) => style === 'both' || c.styles.has(style) || c.styles.has('both'));
    if (!pool.length) pool = cands;
    const total = pool.reduce((s, c) => s + c.weight, 0);
    let r = rng() * total;
    for (const c of pool) { r -= c.weight; if (r <= 0) return c; }
    return pool[pool.length - 1];
  }

  // 棋譜の何手目まで定跡に沿っているか & 戦型名
  identify(startSfen, moves) {
    const pos = new Position(startSfen || START_SFEN);
    let depth = 0, name = null;
    for (const u of moves) {
      const cands = this.probe(pos);
      const hit = cands.find((c) => c.usi === u);
      if (!hit) break;
      depth++;
      if (hit.names.size === 1) name = [...hit.names][0];
      pos.makeMove(usiToMove(u));
    }
    return { depth, name };
  }
}
