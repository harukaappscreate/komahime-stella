// 棋譜解析: 形勢グラフ・悪手検出・最善手・定跡判定・KIF入出力
import { h, btn, toast, download, fmtDate } from '../ui/dom.js';
import { DATA } from '../core/data.js';
import { store } from '../core/storage.js';
import { audio } from '../audio/audio.js';
import { Position, usiToMove } from '../shogi/position.js';
import { mFrom, mTo, mIsDrop, BLACK } from '../shogi/constants.js';
import { moveToJapanese, toKif, detectStrategy } from '../shogi/notation.js';
import { classifyAnalysis } from '../ai/aiClient.js';
import { blendAnalysis } from '../ai/adaptive.js';
import { board2d } from '../ui/board2d.js';
import { MODES } from '../game/modes.js';

import { I18n } from '../core/i18n.js';

export class AnalysisScreen {
  constructor(app, params) {
    this.app = app;
    this.rec = params.imported || store.data.games.find((g) => g.id === params.id);
    this.ply = this.rec ? this.rec.moves.length : 0;
  }
  render() {
    audio.playBgm('collection');
    if (!this.rec) return h('div', { class: 'screen' }, h('p', {}, I18n.t('an_not_found')), btn(I18n.t('btn_back'), () => this.app.show('records')));
    const r = this.rec;
    if (!r.jp) r.jp = this.buildJp();
    this.boardBox = h('div', { class: 'an-board' });
    this.infoBox = h('div', { class: 'an-info' });
    this.graph = h('canvas', { class: 'an-graph', width: 900, height: 240 });
    this.graph.addEventListener('click', (e) => {
      const rect = this.graph.getBoundingClientRect();
      const k = (e.clientX - rect.left) / rect.width;
      this.go(Math.round(k * r.moves.length));
    });
    this.list = h('ol', { class: 'an-moves' });
    this.summary = h('div', { class: 'an-summary' });
    this.progress = h('div', { class: 'an-progress hidden' }, h('div', { class: 'bar' }, h('div', { class: 'bar-fill' })), h('span'));
    this.slider = h('input', { type: 'range', min: 0, max: r.moves.length, value: this.ply, onInput: (e) => this.go(+e.target.value) });
    const oppName = I18n.charName(r.opponent);
    const modeName = I18n.mode(r.mode)?.name || r.mode || '';
    const sideName = r.playerColor === BLACK ? I18n.t('an_side_black') : I18n.t('an_side_white');
    const irregular = r.irregular ? I18n.t('an_irregular_note') : '';
    const metaText = I18n.t('an_meta_fmt', {
      date: fmtDate(r.date),
      opp: oppName || '-',
      mode: modeName,
      moves: r.moves.length,
      side: sideName,
      irregular,
    });
    const el = h('div', { class: 'screen analysis-screen' },
      h('div', { class: 'screen-head' }, btn(I18n.t('btn_back'), () => this.app.show('records'), 'ghost', 'back'),
        h('h2', {}, I18n.t('an_title')),
        h('div', { class: 'row gap wrap' },
          btn(I18n.t('an_btn_std'), () => this.analyze(4, 300), 'primary small'),
          btn(I18n.t('an_btn_deep'), () => this.analyze(5, 900), 'ghost small'),
          btn(I18n.t('an_btn_save_kif'), () => download(`komahime_${fmtDate(r.date).replace(/[/: ]/g, '')}.kif`, this.kif()), 'ghost small'),
          btn(I18n.t('an_btn_copy_kif'), () => { navigator.clipboard?.writeText(this.kif()).then(() => toast(I18n.t('an_copied'))); }, 'ghost small'),
          btn(I18n.t('an_btn_copy_usi'), () => { navigator.clipboard?.writeText(`position sfen ${r.startSfen} moves ${r.moves.join(' ')}`).then(() => toast(I18n.t('an_copied'))); }, 'ghost small'),
        )),
      h('div', { class: 'an-meta' }, metaText),
      this.progress,
      h('div', { class: 'an-body' },
        h('div', { class: 'an-left' },
          this.boardBox,
          h('div', { class: 'an-nav' },
            btn('|◀', () => this.go(0), 'mini'), btn('◀', () => this.go(this.ply - 1), 'mini'),
            this.slider,
            btn('▶', () => this.go(this.ply + 1), 'mini'), btn('▶|', () => this.go(r.moves.length), 'mini'),
          ),
          this.infoBox,
        ),
        h('div', { class: 'an-right' }, this.graph, this.summary, this.list),
      ),
    );
    this.keyHandler = (e) => { if (e.key === 'ArrowLeft') this.go(this.ply - 1); if (e.key === 'ArrowRight') this.go(this.ply + 1); };
    window.addEventListener('keydown', this.keyHandler);
    return el;
  }
  leave() { window.removeEventListener('keydown', this.keyHandler); }
  afterRender() { this.refreshAll(); }

  buildJp() {
    const r = this.rec, pos = new Position(r.startSfen); const out = []; let prev = -1;
    r.moves.forEach((u, i) => {
      if (r.positions && r.positions[i]) pos.setSfen(r.positions[i]);
      const m = usiToMove(u); out.push(moveToJapanese(pos, m, prev)); prev = mTo(m); pos.makeMove(m);
    });
    return out;
  }
  posAt(ply) {
    const r = this.rec;
    if (r.positions && r.positions[ply]) return new Position(r.positions[ply]);
    const p = new Position(r.startSfen);
    for (let i = 0; i < ply; i++) p.makeMove(usiToMove(r.moves[i]));
    return p;
  }
  cls() {
    const a = this.rec.analysis;
    if (!a) return null;
    const arr = a.s.map((s, i) => ({ score: s, best: a.b[i], side: a.sd[i], pv: [] }));
    return classifyAnalysis(arr, this.rec.moves);
  }
  go(ply) {
    this.ply = Math.max(0, Math.min(this.rec.moves.length, ply));
    this.slider.value = this.ply;
    this.drawBoard(); this.drawGraph(); this.highlightList();
  }
  refreshAll() { this.classes = this.cls(); this.drawList(); this.drawSummary(); this.go(this.ply); }

  drawBoard() {
    const r = this.rec, pos = this.posAt(this.ply);
    let last = null, best = null;
    if (this.ply > 0) { const m = usiToMove(r.moves[this.ply - 1]); last = { from: mIsDrop(m) ? -1 : mFrom(m), to: mTo(m) }; }
    const a = r.analysis;
    let bestText = '';
    if (a && a.b[this.ply]) {
      const bm = usiToMove(a.b[this.ply]);
      best = { from: mIsDrop(bm) ? -1 : mFrom(bm), to: mTo(bm) };
      const prevTo = this.ply > 0 ? mTo(usiToMove(r.moves[this.ply - 1])) : -1;
      try { bestText = moveToJapanese(pos, bm, prevTo); } catch { bestText = a.b[this.ply]; }
    }
    this.boardBox.innerHTML = '';
    this.boardBox.appendChild(board2d(pos, { flip: r.playerColor !== BLACK, last, best }));
    const c = this.classes && this.ply > 0 ? this.classes[this.ply - 1] : null;
    const evalTxt = a ? fmtEval(a.bl[this.ply], r.playerColor) : '';
    const isEn = I18n.lang === 'en';
    const rawCur = r.jp[this.ply - 1];
    const locCur = isEn && I18n.moveNotation ? I18n.moveNotation(rawCur) : rawCur;
    const curLabel = this.ply === 0 ? (isEn ? 'Start' : '開始局面') : (isEn ? `Move ${this.ply}: ${locCur}` : `${this.ply}手目 ${locCur}`);
    const badgeLabel = c ? (isEn ? { blunder: 'Blunder', dubious: 'Inaccuracy', good: 'Good', best: 'Best', ok: 'Normal' }[c.cls] || c.label : c.label) : null;
    const locBest = isEn && I18n.moveNotation ? I18n.moveNotation(bestText) : bestText;
    this.infoBox.innerHTML = '';
    this.infoBox.append(...[
      h('div', { class: 'an-cur' }, curLabel, c ? h('span', { class: `badge ${c.cls}` }, badgeLabel) : null),
      a ? h('div', {}, isEn ? 'Evaluation (Your View): ' : '形勢（あなた視点）: ', h('b', {}, evalTxt)) : h('div', { class: 'note' }, isEn ? 'Click "Standard Analysis" to evaluate all positions' : '「解析」を押すとAIが全手を検討します'),
      bestText ? h('div', {}, isEn ? 'Best move: ' : 'この局面の最善手: ', h('b', { class: 'best-txt' }, locBest), h('small', {}, isEn ? ' (Green border)' : '（盤上の緑枠）')) : null,
      c && c.loss >= 90 && c.best ? h('div', { class: 'small' }, isEn ? `Loss: ~${Math.round(c.loss)} pts` : `損失 約${Math.round(c.loss)}点`) : null,
    ].filter(Boolean));
  }
  drawList() {
    this.list.innerHTML = '';
    const isEn = I18n.lang === 'en';
    this.rec.jp.forEach((t, i) => {
      const c = this.classes?.[i];
      const badgeLabel = c ? (isEn ? { blunder: 'Blunder', dubious: 'Inaccuracy', good: 'Good', best: 'Best', ok: 'Normal' }[c.cls] || c.label : c.label) : null;
      const locMove = isEn && I18n.moveNotation ? I18n.moveNotation(t) : t;
      this.list.appendChild(h('li', { class: c ? c.cls : '', onClick: () => this.go(i + 1) }, h('b', {}, i + 1), ` ${locMove}`, c && (c.cls === 'blunder' || c.cls === 'dubious' || c.cls === 'best') ? h('span', { class: `badge ${c.cls}` }, badgeLabel) : null));
    });
  }
  highlightList() {
    [...this.list.children].forEach((li, i) => li.classList.toggle('cur', i === this.ply - 1));
    const cur = this.list.children[this.ply - 1];
    if (cur) cur.scrollIntoView({ block: 'nearest' });
  }
  drawGraph() {
    const g = this.graph.getContext('2d'), W = this.graph.width, H = this.graph.height;
    g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
    const a = this.rec.analysis, n = this.rec.moves.length;
    const x = (i) => (n ? (W * i) / n : 0);
    if (a) {
      const sign = this.rec.playerColor === BLACK ? 1 : -1;
      const y = (v) => H / 2 - (Math.max(-2000, Math.min(2000, v * sign)) / 2000) * (H / 2 - 8);
      g.beginPath(); g.moveTo(0, H / 2);
      a.bl.forEach((v, i) => g.lineTo(x(i), y(v)));
      g.lineTo(x(a.bl.length - 1), H / 2); g.closePath();
      const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, 'rgba(255,126,200,0.7)'); grd.addColorStop(0.5, 'rgba(255,255,255,0.1)'); grd.addColorStop(1, 'rgba(126,160,255,0.7)');
      g.fillStyle = grd; g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); a.bl.forEach((v, i) => (i ? g.lineTo(x(i), y(v)) : g.moveTo(x(i), y(v)))); g.stroke();
      (this.classes || []).forEach((c) => {
        if (c.cls === 'blunder' || c.cls === 'dubious') { g.fillStyle = c.cls === 'blunder' ? '#ff3355' : '#ffb000'; g.beginPath(); g.arc(x(c.ply), y(a.bl[c.ply]), 5, 0, 7); g.fill(); }
      });
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.font = '18px sans-serif';
      const isEn = I18n.lang === 'en';
      g.fillText(isEn ? 'Advantage (You) ↑' : 'あなた優勢 ↑', 8, 22);
      g.fillText(isEn ? 'Advantage (Opponent) ↓' : '相手優勢 ↓', 8, H - 10);
    }
    g.strokeStyle = '#ffe066'; g.lineWidth = 2; g.beginPath(); g.moveTo(x(this.ply), 0); g.lineTo(x(this.ply), H); g.stroke();
  }
  drawSummary() {
    const r = this.rec;
    const strat = detectStrategy(r.startSfen, r.moves, null);
    const book = DATA.book?.identify(r.startSfen, r.moves);
    const isEn = I18n.lang === 'en';
    this.summary.innerHTML = '';
    const openName = I18n.strategy(book?.name || r.opening || strat.opening);
    const bStrat = I18n.strategy(strat.black);
    const wStrat = I18n.strategy(strat.white);
    const bookDepth = book?.depth ? (isEn ? ` | Book depth: move ${book.depth}` : `・定跡手順 ${book.depth}手目まで`) : '';
    const openBrackL = isEn ? ' (' : '（';
    const openBrackR = isEn ? ')' : '）';
    this.summary.append(h('div', {}, (isEn ? 'Opening: ' : '戦型: '), h('b', {}, openName), `${openBrackL}${isEn ? 'Black: ' : '先手 '}${bStrat} / ${isEn ? 'White: ' : '後手 '}${wStrat}${openBrackR}`, bookDepth));
    if (!this.classes) return;
    const mine = this.classes.filter((c) => c.side === r.playerColor);
    const cnt = (k) => mine.filter((c) => c.cls === k).length;
    const avg = mine.length ? mine.reduce((s, c) => s + Math.min(c.loss, 1500), 0) / mine.length : 0;
    const match = mine.length ? Math.round((mine.filter((c) => c.cls === 'best').length / mine.length) * 100) : 0;
    const est = Math.round(Math.max(200, Math.min(2200, 2100 - avg * 5.5)));
    this.summary.append(
      h('div', { class: 'an-counts' },
        h('span', { class: 'badge best' }, `${I18n.t('an_best')} ${cnt('best')}`),
        h('span', { class: 'badge good' }, `${I18n.t('an_good')} ${cnt('good')}`),
        h('span', { class: 'badge ok' }, `${isEn ? 'Normal' : '普通'} ${cnt('ok')}`),
        h('span', { class: 'badge dubious' }, `${I18n.t('an_mistake')} ${cnt('dubious')}`),
        h('span', { class: 'badge blunder' }, `${I18n.t('an_blunder')} ${cnt('blunder')}`)),
      h('div', {}, isEn ? `AI Match Rate ${match}% | Avg Loss ${Math.round(avg)}${mine.length >= 10 ? ` | Estimated Rating ${est}` : ''}` : `AI最善一致率 ${match}%・平均損失 ${Math.round(avg)}${mine.length >= 10 ? `・この対局の推定棋力 ${est}` : ''}`),
    );
    const worst = [...mine].sort((a, b) => b.loss - a.loss)[0];
    if (worst && worst.loss > 250) {
      const worstMove = isEn && I18n.moveNotation ? I18n.moveNotation(r.jp[worst.ply - 1]) : r.jp[worst.ply - 1];
      this.summary.append(h('div', { class: 'small' },
        isEn ? `Turning Point: Move ${worst.ply} (${worstMove}) (` : `ターニングポイント: ${worst.ply}手目 ${worstMove}（`,
        h('a', { href: '#', onClick: (e) => { e.preventDefault(); this.go(worst.ply - 1); } }, isEn ? 'View Position' : 'その局面を見る'),
        isEn ? ')' : '）'));
    }
  }
  async analyze(depth, timeMs) {
    if (this.busy) return;
    this.busy = true;
    const r = this.rec;
    const isEn = I18n.lang === 'en';
    this.progress.classList.remove('hidden');
    const fill = this.progress.querySelector('.bar-fill'), label = this.progress.querySelector('span');
    try {
      const res = await this.app.ai.analyze(r.startSfen, r.moves, { depth, timeMs, positions: r.positions }, (done, total) => {
        fill.style.width = `${(done / total) * 100}%`;
        label.textContent = isEn ? `Analyzing... ${done}/${total}` : `解析中… ${done}/${total}`;
      });
      r.analysis = { s: res.map((x) => x.score), b: res.map((x) => x.best), sd: res.map((x) => x.side), bl: res.map((x) => x.blackScore), depth };
      this.refreshAll();
      // 棋力推定をレーティングに少しだけ反映（1局1回）
      if (r.id !== 'import' && !r.blended && r.moves.length >= 20) {
        const mine = this.classes.filter((c) => c.side === r.playerColor);
        const avg = mine.reduce((s, c) => s + Math.min(c.loss, 1500), 0) / Math.max(1, mine.length);
        blendAnalysis(store.data.stats, avg); r.blended = true;
      }
      store.save();
      audio.play('sparkle');
      toast(isEn ? 'Analysis completed' : '解析が完了しました', 'info');
    } catch (e) { console.error(e); toast(isEn ? 'Analysis failed' : '解析に失敗しました', 'warn'); }
    this.progress.classList.add('hidden');
    this.busy = false;
  }
  kif() {
    const r = this.rec;
    const opp = DATA.charMap[r.opponent]?.name || 'AI';
    const me = store.data.player.name;
    const reasonMap = { mate: 'mate', resign: 'resign', timeout: 'timeout', sennichite: 'sennichite', perpetual: 'perpetual', maxmoves: 'maxmoves' };
    return toKif({
      startSfen: r.startSfen, moves: r.moves, times: r.times, date: r.date, mode: `駒姫ステラ ${MODES[r.mode]?.name || ''}`,
      black: r.playerColor === BLACK ? me : opp, white: r.playerColor === BLACK ? opp : me,
      result: { reason: reasonMap[r.result?.reason] || null },
    });
  }
}

function fmtEval(v, pc) {
  if (v === undefined) return '-';
  const isEn = window.I18n && window.I18n.lang === 'en';
  const me = pc === BLACK ? v : -v;
  if (Math.abs(me) > 25000) return me > 0 ? (isEn ? 'Mate for you' : 'あなたに詰みあり') : (isEn ? 'Mate for opponent' : '相手に詰みあり');
  let lab = '';
  if (Math.abs(me) < 200) lab = isEn ? 'Even' : '互角';
  else if (Math.abs(me) < 600) lab = me > 0 ? (isEn ? 'Slightly Favorable' : 'あなたやや優勢') : (isEn ? 'Slightly Unfavorable' : '相手やや優勢');
  else if (Math.abs(me) < 1500) lab = me > 0 ? (isEn ? 'Favorable' : 'あなた優勢') : (isEn ? 'Unfavorable' : '相手優勢');
  else lab = me > 0 ? (isEn ? 'Winning' : 'あなた勝勢') : (isEn ? 'Losing' : '相手勝勢');
  return `${me > 0 ? '+' : ''}${me} (${lab})`;
}
