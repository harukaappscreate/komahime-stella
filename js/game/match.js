// ============================================================
//  Match: 対局の進行（入力・AI・演出・特殊ルール・終局処理）
// ============================================================
import { Position, usiToMove, moveToUsi } from '../shogi/position.js';
import {
  BLACK, WHITE, FU, KY, KE, GI, KI, KA, HI, OU, UM, RY, PROMOTE, pieceType, pieceColor, makePiece,
  mFrom, mTo, mPromo, mIsDrop, mDropType, PIECE_NAME_FULL, HANDICAPS,
} from '../shogi/constants.js';
import { moveToJapanese, detectStrategy } from '../shogi/notation.js';
import { DATA } from '../core/data.js';
import { store } from '../core/storage.js';
import { audio } from '../audio/audio.js';
import { voice } from '../audio/voice.js';
import { DynamicStrength, updateRating, LEVELS } from '../ai/adaptive.js';
import { MATE } from '../ai/search.js';
import { MODES, startSfenFor } from './modes.js';
import { SKILLS, GAUGE } from './skills.js';
import { cardBonus } from './progression.js';
import { cutIn, bigText, flash, shakeScreen, versus, skillCutin, speedBurst, sparkleRain } from '../ui/cutscene.js';
import { sleep, toast } from '../ui/dom.js';
import { I18n } from '../core/i18n.js';

const MAJOR = new Set([KA, HI, UM, RY]);

export class Match {
  constructor(app, cfg, hud) {
    this.app = app; this.stage = app.stage; this.ai = app.ai; this.hud = hud; this.cfg = cfg;
    this.mode = MODES[cfg.mode] || MODES.free;
    this.pc = cfg.playerColor; this.ac = this.pc ^ 1;
    this.partnerChar = DATA.cardMap[cfg.partnerCard]?.char || 'koharu';
    this.oppChar = cfg.opponent;
    this.startSfen = startSfenFor(cfg);
    this.pos = new Position(this.startSfen);
    this.baseSfen = this.startSfen; this.baseIndex = 0; this.irregular = false;
    this.moves = []; this.jp = []; this.times = []; this.positions = [this.startSfen]; this.evals = [];
    this.strength = new DynamicStrength(cfg.level, cfg.auto);
    this.gauge = [0, 0]; this.frozen = [0, 0];
    const ins = store.char(this.partnerChar).stats.ins || 0;
    this.hintsLeft = cfg.mode === 'tsume' ? 2 : 3 + Math.floor(ins / 5);
    this.selected = null; this.legal = []; this.busy = true; this.over = false;
    this.lastAiScore = null; this.bookName = null; this.checkCount = [0, 0];
    this.stats = { checks: 0, promotions: 0, captures: 0, skills: 0, undos: 0 };
    this.star = -1;
    this.turnStart = 0; this.timer = null;
    this.tsumeAttacks = 0;
  }

  charOf(color) { return color === this.pc ? this.partnerChar : this.oppChar; }
  get fx() { return store.settings.fx; }

  // ---------------- 開始 ----------------
  async start() {
    const st = this.stage;
    st.speed = store.settings.animSpeed || 1;
    st.setPlayerColor(this.pc);
    st.sync(this.pos);
    st.clearHighlights(); st.setLastMove(-1, -1); st.setCheck(-1); st.setStar(-1);
    const opp = DATA.charMap[this.oppChar];
    st.setTheme({ top: '#1b1240', bottom: opp.color, circle: opp.color2, rim: opp.color });
    st.pickHandler = (hit) => this.onPick(hit);
    this.hud.setup(this);
    audio.playBgm(this.cfg.chapter?.final ? 'boss' : this.cfg.mode === 'tsume' ? 'story' : 'battle');
    if (this.cfg.mode !== 'tsume') {
      const LName = I18n.levelName(this.cfg.level);
      const partnerName = I18n.charName(this.partnerChar, DATA.charMap[this.partnerChar].name);
      const oppName = I18n.charName(this.oppChar, opp.name);
      const modeName = I18n.mode(this.cfg.mode, this.mode).name;
      const handiName = this.cfg.handicap && this.cfg.handicap !== 'none' ? ' / ' + I18n.handicap(this.cfg.handicap) : '';
      const turnName = this.pc === BLACK ? (I18n.lang === 'en' ? 'You: First (Black ▲)' : 'あなたが先手 ▲') : (I18n.lang === 'en' ? 'You: Second (White △)' : 'あなたが後手 △');
      await versus({
        left: this.partnerChar, right: this.oppChar,
        leftLabel: `${store.data.player.name} & ${partnerName}`,
        rightLabel: `${oppName}  Lv.${this.cfg.level} ${LName}${this.cfg.auto ? ` (${I18n.t('hud_auto')})` : ''}`,
        rule: `${modeName}${handiName}  |  ${turnName}`,
      });
    }
    await st.introSweep();
    audio.play('impact');
    bigText(this.cfg.mode === 'tsume' ? I18n.t('hud_tsume_info', { ply: this.cfg.tsume.ply }) : I18n.t('big_start'), { sub: I18n.mode(this.cfg.mode, this.mode).name, stroke: opp.color });
    this.comment(this.pc, 'start');
    await sleep(900);
    this.nextTurn();
  }

  comment(color, key, force = false) {
    if (!store.settings.commentary && !force) return;
    const charId = this.charOf(color);
    const raw = DATA.charMap[charId]?.lines?.[key];
    const text = I18n.charLine(charId, key, raw);
    if (!text) return;
    this.hud.bubble(color === this.pc ? 'player' : 'opp', text);
    voice.play(charId, key);
  }

  // ---------------- 手番 ----------------
  nextTurn() {
    if (this.over) return;
    const pos = this.pos;
    const all = pos.legalMoves();
    if (!all.length) {
      const inCheck = pos.inCheck(pos.side);
      this.end({ winner: pos.side ^ 1, reason: inCheck ? 'mate' : 'nomove' });
      return;
    }
    const rep = pos.repetitionState();
    if (rep) {
      if (rep.draw) this.end({ winner: -1, reason: 'sennichite' });
      else this.end({ winner: rep.perpetualLoser ^ 1, reason: 'perpetual' });
      return;
    }
    if (this.moves.length >= 320) { this.end({ winner: -1, reason: 'maxmoves' }); return; }
    const frozen = this.frozen[pos.side] > 0;
    let legal = frozen ? all.filter((m) => !mIsDrop(m)) : all;
    if (!legal.length) legal = all;
    this.legal = legal;
    this.hud.setTurn(pos.side === this.pc, pos.side);
    this.turnStart = performance.now();
    if (pos.side === this.pc) {
      this.busy = false;
      this.startTimer();
      if (this.cfg.mode === 'tsume' && this.tsumeAttacks >= Math.ceil(this.cfg.tsume.ply / 2)) {
        this.end({ winner: this.ac, reason: 'tsume_fail' });
      }
    } else {
      this.busy = true;
      this.aiTurn();
    }
  }

  startTimer() {
    this.stopTimer();
    const limit = this.mode.timePerMove;
    if (!limit) return;
    const t0 = performance.now();
    let lastSec = limit;
    this.hud.setTimer(limit, limit);
    this.timer = setInterval(() => {
      const left = limit - (performance.now() - t0) / 1000;
      this.hud.setTimer(Math.max(0, left), limit);
      const s = Math.ceil(left);
      if (s !== lastSec && s <= 3 && s > 0) { audio.play('tick'); lastSec = s; }
      if (left <= 0) { this.stopTimer(); this.clearSelection(); this.end({ winner: this.ac, reason: 'timeout' }); }
    }, 100);
  }
  stopTimer() { if (this.timer) { clearInterval(this.timer); this.timer = null; } this.hud.setTimer(null); }

  // ---------------- 入力 ----------------
  onPick(hit) {
    audio.unlock();
    if (this.over) return;
    if (this.busy || this.pos.side !== this.pc) {
      if (hit.kind === 'square' && this.pos.board[hit.sq]) audio.play('cancel');
      return;
    }
    if (hit.kind === 'hand') {
      if (hit.color !== this.pc || !this.pos.hand[this.pc * 8 + hit.type]) return;
      if (this.frozen[this.pc] > 0) { toast(I18n.t('toast_drop_frozen'), 'warn'); audio.play('error'); return; }
      this.selectDrop(hit.type);
      return;
    }
    if (hit.kind !== 'square') { this.clearSelection(); return; }
    const sq = hit.sq;
    if (this.selected) {
      const cands = this.legal.filter((m) => mTo(m) === sq && (this.selected.drop ? (mIsDrop(m) && mDropType(m) === this.selected.drop) : (!mIsDrop(m) && mFrom(m) === this.selected.sq)));
      if (cands.length) { this.commitMove(cands); return; }
    }
    const p = this.pos.board[sq];
    if (p && pieceColor(p) === this.pc) { this.selectSquare(sq); return; }
    this.clearSelection();
  }

  selectSquare(sq) {
    const moves = this.legal.filter((m) => !mIsDrop(m) && mFrom(m) === sq);
    this.selected = { sq };
    this.stage.liftPiece(this.stage.boardMeshes[sq]);
    this.stage.showTargets(this._targets(moves), sq);
    this.hud.selectHand(null);
    audio.play(moves.length ? 'select' : 'cancel');
  }
  selectDrop(type) {
    const moves = this.legal.filter((m) => mIsDrop(m) && mDropType(m) === type);
    this.selected = { drop: type };
    const arr = this.stage.handMeshes[this.pc][type];
    this.stage.unlift();
    if (arr.length) { this.stage.selected = arr[arr.length - 1]; arr[arr.length - 1].userData.lift = true; }
    this.stage.showTargets(this._targets(moves), -1);
    this.hud.selectHand(type);
    audio.play('select');
  }
  _targets(moves) {
    const seen = new Set(), out = [];
    for (const m of moves) { const to = mTo(m); if (!seen.has(to)) { seen.add(to); out.push({ sq: to, capture: !!this.pos.board[to] }); } }
    return out;
  }
  clearSelection() {
    this.selected = null;
    this.stage.unlift();
    for (const color of [0, 1]) for (const t of [HI, KA, KI, GI, KE, KY, FU]) for (const m of this.stage.handMeshes[color][t]) m.userData.lift = false;
    this.stage.showTargets([], -1);
    this.hud.selectHand(null);
  }

  async commitMove(cands) {
    let m = cands[0];
    if (cands.length > 1) {
      const p = this.pos.board[mFrom(cands[0])];
      const promote = await this.hud.askPromotion(pieceType(p));
      m = cands.find((x) => !!mPromo(x) === promote) || cands[0];
    }
    this.clearSelection();
    await this.play(m, true);
  }

  // ---------------- 指し手の実行と演出 ----------------
  async play(m, byPlayer) {
    this.busy = true;
    this.stopTimer();
    this.stage.clearArrows();
    const pos = this.pos;
    const color = pos.side;
    const from = mIsDrop(m) ? -1 : mFrom(m), to = mTo(m);
    const dropType = mIsDrop(m) ? mDropType(m) : 0;
    const movedType = from >= 0 ? pieceType(pos.board[from]) : dropType;
    const captured = pos.board[to];
    const promote = !!mPromo(m);
    const prevTo = this.moves.length ? mTo(usiToMove(this.moves[this.moves.length - 1])) : -1;
    const jp = moveToJapanese(pos, m, prevTo);
    this.times.push(Math.round((performance.now() - this.turnStart) / 1000));
    pos.makeMove(m); pos.markCheckFlag();
    this.moves.push(moveToUsi(m)); this.jp.push(jp); this.positions.push(pos.toSfen());
    const book = DATA.book?.identify(this.startSfen, this.moves);
    if (book && book.depth === this.moves.length && book.name) this.bookName = book.name;

    await this.stage.animateMove({
      color, from, to, dropType, promote, fx: this.fx,
      onLand: () => audio.play(captured ? 'capture' : from < 0 ? 'drop' : 'place', { power: MAJOR.has(movedType) ? 1.2 : 1 }),
    });
    this.stage.sync(pos);
    this.stage.setLastMove(from, to);
    const inCheck = pos.inCheck(pos.side);
    this.stage.setCheck(inCheck ? pos.kingSq[pos.side] : -1);
    this.hud.update();

    // ---- 演出 ----
    const capT = captured ? pieceType(captured) : 0;
    const fxOn = this.fx !== 'low';
    if (captured) {
      this.stats.captures += color === this.pc ? 1 : 0;
      this.addGauge(color, GAUGE.move + Math.round((capT >= KA ? 900 : 300) / GAUGE.captureDiv));
      this.addGauge(color ^ 1, GAUGE.captured);
      if (MAJOR.has(capT)) {
        speedBurst(DATA.charMap[this.charOf(color)].color);
        const capTitle = I18n.t('cutin_cap_major', { piece: I18n.pieceName(capT, true) });
        const capText = I18n.charLine(this.charOf(color), 'capture_major', DATA.charMap[this.charOf(color)].lines.capture_major);
        await cutIn({ charId: this.charOf(color), face: 'battle', text: capText, voiceKey: 'capture_major', title: capTitle, style: 'capture', side: color === this.pc ? 'left' : 'right', ms: 1300 });
        if ((color ^ 1) === this.pc) this.comment(this.pc, 'captured');
      }
    } else this.addGauge(color, GAUGE.move);
    if (promote) {
      if (color === this.pc) this.stats.promotions++;
      audio.play('promote');
      const nt = PROMOTE[movedType];
      if (nt === RY || nt === UM) {
        flash('#ffe6f6', 300);
        const pTitle = nt === RY ? I18n.t('cutin_dragon') : I18n.t('cutin_horse');
        const pText = I18n.charLine(this.charOf(color), 'promote', DATA.charMap[this.charOf(color)].lines.promote);
        await cutIn({ charId: this.charOf(color), face: 'smile', text: pText, voiceKey: 'promote', title: pTitle, style: 'promote', side: color === this.pc ? 'left' : 'right', ms: 1300 });
      } else if (fxOn) bigText(I18n.t('big_promo'), { stroke: '#ff5fa2', ms: 700, cls: 'small' });
    }
    if (inCheck) {
      this.checkCount[color]++;
      if (color === this.pc) this.stats.checks++;
      this.addGauge(color, GAUGE.check);
      audio.play('check');
      if (!this.climax && this.moves.length > 30 && !this.cfg.chapter?.final && this.cfg.mode !== 'tsume') { this.climax = true; audio.playBgm('climax'); }
      this.stage.checkEffect(pos.kingSq[pos.side]);
      flash('rgba(255,40,80,0.55)', 380); shakeScreen(1.2);
      const bigCut = this.checkCount[color] === 1 || this.checkCount[color] % 3 === 0 || !pos.hasLegalMove();
      if (bigCut && pos.hasLegalMove()) {
        const cText = I18n.charLine(this.charOf(color), 'check', DATA.charMap[this.charOf(color)].lines.check);
        await cutIn({ charId: this.charOf(color), face: 'battle', text: cText, voiceKey: 'check', title: I18n.t('cutin_check'), style: 'attack', side: color === this.pc ? 'left' : 'right' });
        if ((color ^ 1) === this.pc) this.comment(this.pc, 'checked');
      } else if (pos.hasLegalMove()) await bigText(I18n.t('big_check'), { stroke: '#ff2250', ms: 800 });
    }
    // 封印カウント
    if (this.frozen[color] > 0) { this.frozen[color]--; this.hud.update(); }
    // スターマス（フィーバー）
    if (this.star === to) await this.triggerStar(to, color);
    // 詰将棋: 攻め方は王手必須
    if (this.cfg.mode === 'tsume' && color === this.pc) {
      this.tsumeAttacks++;
      if (!inCheck) { await bigText(I18n.t('big_not_check'), { stroke: '#555', ms: 900, cls: 'small' }); this.end({ winner: this.ac, reason: 'tsume_fail' }); return; }
    }
    // フィーバーイベント
    if (this.mode.events && this.moves.length % 8 === 0 && pos.hasLegalMove()) await this.feverEvent();

    this.nextTurn();
  }

  // ---------------- AI ----------------
  async aiTurn() {
    this.hud.setThinking(true);
    const t0 = performance.now();
    const pos = this.pos;
    let usi = null, res = null;
    // AIのスキル使用
    if (this.mode.skills) await this.aiMaybeUseSkill();
    if (this.over) return;
    const frozen = this.frozen[this.ac] > 0;
    if (this.cfg.mode !== 'tsume' && !this.irregular && !frozen && this.moves.length < 26 && DATA.book) {
      const opp = DATA.charMap[this.oppChar];
      const pick = DATA.book.pick(pos, { style: opp.style });
      if (pick && (this.moves.length < 16 || Math.random() < 0.9)) { usi = pick.usi; this.lastAiScore = null; }
    }
    if (!usi) {
      const params = this.cfg.mode === 'tsume'
        ? { maxDepth: this.cfg.tsume.ply + 2, timeMs: 1600, noise: 0 }
        : this.strength.params();
      if (frozen) params.noDrops = true;
      if (this.mode.timePerMove) params.timeMs = Math.min(params.timeMs, 1500);
      try {
        res = await this.ai.search(this.baseSfen, this.moves.slice(this.baseIndex), params);
        usi = res.usi;
      } catch (e) { console.error(e); usi = moveToUsi(this.legal[Math.floor(Math.random() * this.legal.length)]); }
    }
    const minDelay = this.mode.timePerMove ? 250 : 650;
    const el = performance.now() - t0;
    if (el < minDelay) await sleep(minDelay - el);
    this.hud.setThinking(false);
    if (this.over) return;
    if (res) {
      this.strength.observe(res.bestScore ?? res.score);
      const blackEval = this.ac === BLACK ? res.score : -res.score;
      this.evals.push({ ply: this.moves.length, black: blackEval });
      this.hud.setEval(blackEval);
      // 相棒のコメント（プレイヤーの直前の手の良し悪し）
      if (this.lastAiScore !== null && Math.abs(res.score) < MATE - 200 && Math.random() < 0.45) {
        const delta = res.score - this.lastAiScore;
        if (delta > 260) this.comment(this.pc, 'bad_move');
        else if (delta < -140) this.comment(this.pc, 'good_move');
      }
      this.lastAiScore = res.score;
      this.hud.setMood(this.strength.describe());
    }
    let m = usi && usi !== 'resign' ? usiToMove(usi) : 0;
    if (!m || !this.legal.includes(m)) m = this.legal[0];
    await this.play(m, false);
  }

  // ---------------- 補助機能 ----------------
  async hint() {
    if (this.busy || this.over || this.pos.side !== this.pc) return;
    if (this.hintsLeft <= 0) { toast(I18n.t('toast_no_hints'), 'warn'); return; }
    this.hintsLeft--; this.hud.update();
    await this.showBestMove(this.pc, 0x66ffaa);
    this.comment(this.pc, 'thinking', true);
  }
  async showBestMove(color, colorHex = 0x66ffaa) {
    if (this.pos.side !== color) return;
    this.hud.setThinking(true, I18n.lang === 'en' ? 'Calculating hint...' : 'ヒント計算中…');
    let usi;
    if (this.cfg.mode === 'tsume') {
      const r = await this.ai.mate(this.pos.toSfen(), [], this.cfg.tsume.ply - this.tsumeAttacks * 2 + 2, 4000);
      usi = r.mate ? r.moves[0] : null;
    } else {
      const r = await this.ai.search(this.baseSfen, this.moves.slice(this.baseIndex), { maxDepth: 5, timeMs: 1500, noise: 0, noDrops: this.frozen[color] > 0 });
      usi = r.usi;
    }
    this.hud.setThinking(false);
    if (!usi || usi === 'resign') return;
    const m = usiToMove(usi);
    this.stage.arrowMove(mIsDrop(m) ? -1 : mFrom(m), mTo(m), colorHex, color, mIsDrop(m) ? mDropType(m) : FU);
    const prevTo = this.moves.length ? mTo(usiToMove(this.moves[this.moves.length - 1])) : -1;
    const rawMove = moveToJapanese(this.pos, m, prevTo);
    const locMove = I18n.moveNotation ? I18n.moveNotation(rawMove) : rawMove;
    toast(I18n.t('toast_hint_move', { move: locMove }), 'hint', 3500);
  }
  async showThreat(color) {
    const s = this.pos.toSfen().split(' ');
    s[1] = color === BLACK ? 'w' : 'b';
    const r = await this.ai.search(s.join(' '), [], { maxDepth: 4, timeMs: 1200, noise: 0 });
    if (!r.usi || r.usi === 'resign') return;
    const m = usiToMove(r.usi);
    this.stage.arrowMove(mIsDrop(m) ? -1 : mFrom(m), mTo(m), 0xff4466, color ^ 1, mIsDrop(m) ? mDropType(m) : FU);
    toast(I18n.t('toast_threat'), 'warn', 3000);
  }
  canUndo() { return this.moves.length - this.baseIndex >= 2 && this.pos.side === this.pc && !this.over; }
  async undoPair() {
    if (!this.canUndo()) return false;
    for (let i = 0; i < 2; i++) {
      this.pos.unmakeMove(); this.moves.pop(); this.jp.pop(); this.times.pop(); this.positions.pop();
    }
    this.pos.rehash();
    this.stage.sync(this.pos);
    const last = this.moves.length ? usiToMove(this.moves[this.moves.length - 1]) : 0;
    this.stage.setLastMove(last ? (mIsDrop(last) ? -1 : mFrom(last)) : -1, last ? mTo(last) : -1);
    this.stage.setCheck(this.pos.inCheck(this.pos.side) ? this.pos.kingSq[this.pos.side] : -1);
    this.lastAiScore = null;
    this.hud.update();
    audio.play('whoosh');
    return true;
  }
  async requestUndo() {
    if (!this.mode.undo || this.busy) return;
    if (!this.canUndo()) { toast(I18n.t('toast_no_undo'), 'warn'); return; }
    this.stats.undos++;
    await this.undoPair();
    this.nextTurn();
  }
  markIrregular() { this.irregular = true; this.baseSfen = this.pos.toSfen(); this.baseIndex = this.moves.length; }
  async addHand(color, type, n) {
    this.pos.addHand(color, type, n);
    this.markIrregular();
    this.stage.sync(this.pos);
    const hp = this.stage.handPos(color, type, 0, 1);
    this.stage.vfx.pillar(hp, { color: 0xffe08a, height: 4, duration: 1 });
    this.stage.vfx.burst(hp, { count: 40, colors: [0xffe08a, 0xffffff], speed: 3, life: 0.8 });
    audio.play('sparkle');
    this.hud.update();
    await sleep(300);
  }
  freezeDrops(color, turns) {
    this.frozen[color] = turns;
    const who = color === this.pc ? I18n.t('hud_you') : I18n.charName(this.oppChar, 'Opponent');
    toast(I18n.t('toast_freeze_drop', { who, turns }), 'info');
    this.hud.update();
  }
  weakenAI(turns) { this.strength.weakenTurns = turns; toast(I18n.t('toast_weaken_ai', { turns }), 'info'); }

  // ---------------- スキル ----------------
  skillOf(color) {
    const ch = DATA.charMap[this.charOf(color)];
    return SKILLS[ch?.skill] ? { id: ch.skill, ...SKILLS[ch.skill] } : null;
  }
  addGauge(color, v) {
    if (!this.mode.skills) return;
    let mul = 1;
    if (color === this.pc) {
      const cs = store.char(this.partnerChar).stats;
      mul += (cardBonus(this.cfg.partnerCard).gauge + (cs.atk || 0) + (cs.def || 0) * 0.5) / 100;
    }
    this.gauge[color] = Math.min(100, this.gauge[color] + v * mul);
    this.hud.update();
  }
  async useSkill(color = this.pc) {
    const sk = this.skillOf(color);
    if (!sk || !this.mode.skills || this.over) return;
    if (color === this.pc && (this.busy || this.pos.side !== this.pc)) { toast(I18n.t('toast_not_your_turn'), 'warn'); return; }
    if (this.gauge[color] < sk.cost) { toast(I18n.t('toast_gauge_short'), 'warn'); audio.play('error'); return; }
    if (sk.canUse && !sk.canUse(this)) { toast(I18n.t('toast_cannot_use'), 'warn'); return; }
    this.gauge[color] -= sk.cost;
    if (color === this.pc) this.stats.skills++;
    this.hud.update();
    this.clearSelection();
    const wasBusy = this.busy; this.busy = true;
    const skLocalized = I18n.skill(sk.id, sk);
    await skillCutin(this.charOf(color), skLocalized.name, skLocalized.desc);
    this.stage.burstAt(this.pos.kingSq[color] >= 0 ? this.pos.kingSq[color] : 40, [parseInt(sk.color.slice(1), 16), 0xffffff], true);
    await sk.apply(this, color);
    this.busy = wasBusy;
    if (color === this.pc) { this.busy = false; this.legal = this.pos.legalMoves(this.frozen[this.pc] > 0); if (!this.legal.length) this.legal = this.pos.legalMoves(); }
  }
  async aiMaybeUseSkill() {
    const sk = this.skillOf(this.ac);
    const usable = sk && sk.aiUsable !== false ? sk : { id: 'crimson_reinforce', ...SKILLS.crimson_reinforce };
    if (this.gauge[this.ac] >= usable.cost && Math.random() < 0.55) {
      this.gauge[this.ac] -= usable.cost; this.hud.update();
      const usableLoc = I18n.skill(usable.id, usable);
      await skillCutin(this.oppChar, usableLoc.name, usableLoc.desc);
      await usable.apply(this, this.ac);
    }
  }

  // ---------------- フィーバー ----------------
  async feverEvent() {
    const r = Math.random();
    if (r < 0.5 || this.star >= 0) {
      const t = [FU, FU, KY, KE, GI][Math.floor(Math.random() * 5)];
      await bigText(I18n.t('big_rain_pieces'), { sub: I18n.t('big_rain_sub', { piece: I18n.pieceName(t, true) }), stroke: '#ffb000' });
      sparkleRain(30);
      await this.addHand(BLACK, t, 1); await this.addHand(WHITE, t, 1);
    } else {
      const empties = [];
      for (let sq = 27; sq < 54; sq++) if (!this.pos.board[sq]) empties.push(sq);
      if (!empties.length) return;
      this.star = empties[Math.floor(Math.random() * empties.length)];
      this.stage.setStar(this.star);
      audio.play('sparkle');
      await bigText(I18n.t('big_star_square'), { sub: I18n.t('big_star_sub'), stroke: '#ffcc00' });
    }
  }
  async triggerStar(sq, color) {
    const p = this.pos.board[sq];
    this.star = -1; this.stage.setStar(-1);
    const t = pieceType(p);
    if (PROMOTE[t]) {
      this.pos.setPiece(sq, makePiece(PROMOTE[t], color));
      this.markIrregular();
      this.stage.sync(this.pos);
      this.stage.burstAt(sq, [0xffe066, 0xffffff, 0xff8ad8], true);
      audio.play('promote');
      await bigText(I18n.t('big_star_promo'), { stroke: '#ffcc00' });
    } else {
      this.stage.burstAt(sq, [0xffe066, 0xffffff], false);
      if (color === this.pc) { store.data.coins += 50; toast(I18n.t('toast_star_coins'), 'info'); }
      await bigText(I18n.t('big_star_bonus'), { stroke: '#ffcc00', ms: 800, cls: 'small' });
    }
  }

  // ---------------- 終局 ----------------
  async resign() {
    if (this.over) return;
    this.end({ winner: this.ac, reason: 'resign' });
  }

  async end(result) {
    if (this.over) return;
    this.over = true; this.busy = true;
    this.stopTimer();
    this.hud.setThinking(false);
    this.clearSelection();
    const playerWon = result.winner === this.pc;
    const draw = result.winner < 0;
    const winnerChar = draw ? null : this.charOf(result.winner);
    await sleep(300);
    if (result.reason === 'mate') {
      audio.play('impact'); flash('#fff', 500); shakeScreen(2);
      this.stage.burstAt(this.pos.kingSq[result.winner ^ 1], [0xffffff, 0xffd84a, 0xff6fae], true);
      await bigText(I18n.t('big_mate'), { stroke: playerWon ? '#ff3b7a' : '#3b4bff', ms: 1300 });
    } else if (result.reason === 'timeout') await bigText(I18n.t('big_timeout'), { stroke: '#555' });
    else if (result.reason === 'sennichite') await bigText(I18n.t('big_sennichite'), { stroke: '#888' });
    else if (result.reason === 'perpetual') await bigText(I18n.t('big_perpetual'), { stroke: '#888', cls: 'small' });
    else if (result.reason === 'resign') await bigText(I18n.t('big_resign'), { stroke: '#555' });
    else if (result.reason === 'tsume_fail') await bigText(I18n.t('big_tsume_fail'), { stroke: '#555' });

    if (!draw) {
      const winText = I18n.charLine(winnerChar, 'win', DATA.charMap[winnerChar].lines.win);
      await cutIn({ charId: winnerChar, face: 'smile', text: winText, voiceKey: 'win', title: playerWon ? I18n.t('res_victory') : I18n.t('res_defeat'), style: 'win', side: playerWon ? 'left' : 'right', ms: 1800 });
    }
    if (playerWon) {
      audio.jingle('win'); this.stage.celebrate(); sparkleRain(60);
      await bigText(this.cfg.mode === 'tsume' ? I18n.t('big_correct') : I18n.t('big_victory'), { stroke: '#ff3b7a', ms: 1400 });
    } else if (draw) {
      await bigText(I18n.t('big_draw'), { stroke: '#888' });
    } else {
      audio.jingle('lose');
      this.comment(this.pc, 'lose', true);
      await bigText(I18n.t('big_defeat'), { stroke: '#3b4bff', ms: 1300 });
    }
    const record = this.buildRecord(result);
    this.app.finishMatch(this, record);
  }

  buildRecord(result) {
    const strat = detectStrategy(this.startSfen, this.moves, this.bookName);
    return {
      id: Date.now(), date: Date.now(), mode: this.cfg.mode, opponent: this.oppChar, partner: this.partnerChar,
      partnerCard: this.cfg.partnerCard, level: this.cfg.level, auto: this.cfg.auto, playerColor: this.pc,
      handicap: this.cfg.handicap || 'none', chapter: this.cfg.chapter?.id || null, tsume: this.cfg.tsume?.id || null,
      startSfen: this.startSfen, moves: [...this.moves], jp: [...this.jp], times: [...this.times],
      irregular: this.irregular, positions: this.irregular ? [...this.positions] : null,
      evals: this.evals, result, opening: this.cfg.mode === 'tsume' ? null : strat.opening, strategy: strat, bookName: this.bookName,
      stats: { ...this.stats },
    };
  }

  dispose() { this.over = true; this.stopTimer(); this.stage.pickHandler = null; }
}
