// ============================================================
//  対局HUD（レスポンシブ）: 対局者パネル・持ち駒・棋譜・ゲージ・ボタン
// ============================================================
import { h, btn, modal, confirmDialog, toast } from './dom.js';
import { DATA, portraitImg } from '../core/data.js';
import { store } from '../core/storage.js';
import { audio } from '../audio/audio.js';
import { BLACK, HI, KA, KI, GI, KE, KY, FU, PIECE_KANJI, PROMOTE } from '../shogi/constants.js';
import { LEVELS } from '../ai/adaptive.js';
import { I18n } from '../core/i18n.js';

const HAND = [HI, KA, KI, GI, KE, KY, FU];
const FACE = ['', '歩', '香', '桂', '銀', '金', '角', '飛', '玉', 'と', '杏', '圭', '全', '馬', '龍'];

export class BattleHUD {
  constructor(root, app, handlers) {
    this.root = root; this.app = app; this.handlers = handlers;
  }

  setup(match) {
    this.m = match;
    const pc = match.pc;
    const partner = DATA.charMap[match.partnerChar], opp = DATA.charMap[match.oppChar];
    const partnerName = I18n.charName(partner.id, partner.name);
    const oppName = I18n.charName(opp.id, opp.name);
    const panel = (who, ch, label) => h('div', { class: `hud-panel ${who}`, style: { '--c': ch.color, '--c2': ch.color2 } },
      h('div', { class: 'hud-avatar' }, portraitImg(ch.id, 'default', 'hud-avatar-img')),
      h('div', { class: 'hud-info' },
        h('div', { class: 'hud-name' }, label),
        h('div', { class: 'hud-sub' }),
        h('div', { class: 'hud-hand' }),
      ),
      h('div', { class: 'hud-think' }, h('span'), h('span'), h('span')),
      h('div', { class: `hud-bubble ${who}` }),
    );
    this.oppPanel = panel('opp', opp, `${pc === BLACK ? '△' : '▲'} ${oppName}`);
    this.playerPanel = panel('player', partner, `${pc === BLACK ? '▲' : '△'} ${store.data.player.name}`);
    this.timerEl = h('div', { class: 'hud-timer hidden' }, h('div', { class: 'hud-timer-fill' }), h('span'));
    this.evalEl = h('div', { class: 'hud-eval' + (store.settings.evalBar ? '' : ' hidden') }, h('div', { class: 'hud-eval-fill' }), h('span'));
    this.turnEl = h('div', { class: 'hud-turn' });
    this.stratEl = h('div', { class: 'hud-strat' });
    this.moveList = h('ol', { class: 'hud-moves' });
    this.kifuPanel = h('div', { class: 'hud-kifu' }, h('div', { class: 'hud-kifu-head' }, I18n.t('hud_moves_head'), this.stratEl), this.moveList);

    const isTsume = match.cfg.mode === 'tsume';
    this.hintBtn = btn(I18n.t('hud_btn_hint', { left: match.hintsLeft }), () => match.hint(), 'hud-btn hint');
    this.undoBtn = match.mode.undo ? btn(I18n.t('hud_btn_undo'), () => match.requestUndo(), 'hud-btn') : null;
    this.skillBtn = match.mode.skills ? h('button', { class: 'hud-btn skill', onClick: () => match.useSkill() }, h('span', { class: 'skill-fill' }), h('span', { class: 'skill-label' })) : null;
    const viewBtn = btn(I18n.t('hud_btn_view'), () => { const kinds = ['standard', 'top', 'low']; this.view = kinds[(kinds.indexOf(this.view || 'standard') + 1) % 3]; this.app.stage.setView(this.view); }, 'hud-btn');
    const kifuBtn = btn(I18n.t('hud_btn_kifu'), () => this.kifuPanel.classList.toggle('open'), 'hud-btn kifu-toggle');
    const menuBtn = h('button', { class: 'hud-menu', 'aria-label': 'Menu', onClick: () => this.menu() }, '☰');
    const resignBtn = btn(isTsume ? I18n.t('hud_btn_giveup') : I18n.t('hud_btn_resign'), async () => {
      const confirmMsg = isTsume ? I18n.t('hud_giveup_confirm') : I18n.t('hud_resign_confirm');
      const okMsg = isTsume ? I18n.t('hud_giveup_ok') : I18n.t('hud_resign_ok');
      if (await confirmDialog(confirmMsg, { ok: okMsg, danger: true })) match.resign();
    }, 'hud-btn danger');

    this.oppFrozen = h('div', { class: 'hud-frozen hidden' }, I18n.t('hud_frozen'));
    this.playerFrozen = h('div', { class: 'hud-frozen hidden' }, I18n.t('hud_frozen'));
    this.oppPanel.querySelector('.hud-info').appendChild(this.oppFrozen);
    this.playerPanel.querySelector('.hud-info').appendChild(this.playerFrozen);
    this.oppGauge = match.mode.skills ? h('div', { class: 'hud-gauge' }, h('div', { class: 'hud-gauge-fill' })) : null;
    if (this.oppGauge) this.oppPanel.querySelector('.hud-info').appendChild(this.oppGauge);

    const top = h('div', { class: 'hud-top' }, this.oppPanel, h('div', { class: 'hud-top-right' }, this.timerEl, menuBtn));
    const bottom = h('div', { class: 'hud-bottom' }, this.playerPanel,
      h('div', { class: 'hud-actions' }, this.skillBtn, this.hintBtn, this.undoBtn, viewBtn, kifuBtn, resignBtn));
    this.root.append(top, this.turnEl, this.evalEl, this.kifuPanel, bottom);
    const sub = this.oppPanel.querySelector('.hud-sub');
    sub.textContent = isTsume ? I18n.t('hud_tsume_info', { ply: match.cfg.tsume.ply }) : `Lv.${match.cfg.level} ${I18n.levelName(match.cfg.level)}${match.cfg.auto ? (I18n.lang === 'en' ? ` • ${I18n.t('hud_auto')}` : ` ・${I18n.t('hud_auto')}`) : ''}`;
    this.playerPanel.querySelector('.hud-sub').textContent = I18n.t('hud_partner', { name: partnerName });
    this.update();
  }

  update() {
    const m = this.m; if (!m) return;
    const pos = m.pos;
    for (const [panel, color] of [[this.oppPanel, m.ac], [this.playerPanel, m.pc]]) {
      const box = panel.querySelector('.hud-hand');
      box.innerHTML = '';
      for (const t of HAND) {
        const n = pos.hand[color * 8 + t];
        if (!n) continue;
        const chip = h('button', { class: 'hand-chip' + (color === m.pc ? ' mine' : ''), dataset: { type: t } }, PIECE_KANJI[t], n > 1 ? h('small', {}, `×${n}`) : null);
        if (color === m.pc) chip.addEventListener('click', () => m.onPick({ kind: 'hand', color, type: t }));
        box.appendChild(chip);
      }
      if (!box.children.length) box.appendChild(h('span', { class: 'hand-none' }, I18n.t('hud_no_hand')));
    }
    // 棋譜
    this.moveList.innerHTML = '';
    m.jp.forEach((t, i) => this.moveList.appendChild(h('li', {}, h('b', {}, i + 1), ' ', I18n.moveNotation ? I18n.moveNotation(t) : t)));
    this.moveList.scrollTop = this.moveList.scrollHeight;
    this.stratEl.textContent = m.bookName ? I18n.t('hud_strat_prefix', { name: I18n.strategy(m.bookName) }) : '';
    this.hintBtn.textContent = I18n.t('hud_btn_hint', { left: m.hintsLeft });
    this.hintBtn.disabled = m.hintsLeft <= 0;
    if (this.skillBtn) {
      const sk = m.skillOf(m.pc);
      const skLocalized = sk ? I18n.skill(sk.id, sk) : null;
      const g = m.gauge[m.pc];
      this.skillBtn.querySelector('.skill-fill').style.width = `${g}%`;
      this.skillBtn.querySelector('.skill-label').textContent = sk ? `${skLocalized.name} ${Math.floor(g)}/${sk.cost}` : I18n.t('hud_btn_skill');
      this.skillBtn.classList.toggle('ready', !!sk && g >= sk.cost);
    }
    if (this.oppGauge) this.oppGauge.firstChild.style.width = `${m.gauge[m.ac]}%`;
    this.oppFrozen.classList.toggle('hidden', !(m.frozen[m.ac] > 0));
    this.playerFrozen.classList.toggle('hidden', !(m.frozen[m.pc] > 0));
  }

  setTurn(isPlayer) {
    this.playerPanel.classList.toggle('active', isPlayer);
    this.oppPanel.classList.toggle('active', !isPlayer);
    this.turnEl.textContent = isPlayer ? I18n.t('hud_turn_mine') : I18n.t('hud_turn_opp');
    this.turnEl.classList.toggle('mine', isPlayer);
  }
  setThinking(on, text) {
    this.oppPanel.classList.toggle('thinking', on && !text);
    if (text && on) toast(text, 'info', 1200);
  }
  setTimer(left, total) {
    if (left === null || left === undefined) { this.timerEl.classList.add('hidden'); return; }
    this.timerEl.classList.remove('hidden');
    this.timerEl.querySelector('span').textContent = left.toFixed(1);
    this.timerEl.querySelector('.hud-timer-fill').style.width = `${(left / total) * 100}%`;
    this.timerEl.classList.toggle('danger', left < 3.5);
  }
  setEval(black) {
    const me = this.m.pc === BLACK ? black : -black;
    const k = 1 / (1 + Math.exp(-me / 600));
    this.evalEl.querySelector('.hud-eval-fill').style.width = `${k * 100}%`;
    this.evalEl.querySelector('span').textContent = Math.abs(me) > 25000 ? (me > 0 ? I18n.t('hud_mate_in') : I18n.t('hud_mated')) : `${me > 0 ? '+' : ''}${me}`;
  }
  setMood(text) { if (text) this.oppPanel.querySelector('.hud-sub').dataset.mood = text; }
  bubble(which, text) {
    const b = (which === 'player' ? this.playerPanel : this.oppPanel).querySelector('.hud-bubble');
    b.textContent = text; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
    clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('show'), 3200);
  }
  selectHand(type) {
    this.playerPanel.querySelectorAll('.hand-chip').forEach((c) => c.classList.toggle('sel', +c.dataset.type === type));
  }

  askPromotion(type) {
    return new Promise((resolve) => {
      audio.play('select');
      const mk = (label, face, red, val) => h('button', { class: 'promo-btn' + (red ? ' red' : ''), onClick: () => { mm.close(); audio.play(val ? 'promote' : 'ui'); resolve(val); } },
        h('span', { class: 'promo-koma' }, face), h('span', {}, label));
      const mm = modal(h('div', { class: 'promo' },
        mk(I18n.t('promo_yes'), FACE[PROMOTE[type]], true, true),
        mk(I18n.t('promo_no'), FACE[type], false, false),
      ), { title: I18n.t('promo_title'), closable: false, cls: 'promo-modal' });
    });
  }

  menu() {
    const s = store.settings;
    const mm = modal(h('div', { class: 'col gap' },
      h('label', { class: 'set-row' }, I18n.t('set_sec_lang'), selectEl(
        ['auto', I18n.t('set_lang_auto')],
        ['en', I18n.t('set_lang_en')],
        ['ja', I18n.t('set_lang_ja')],
        s.lang || 'auto',
        (v) => {
          I18n.setLanguage(v, store);
          toast(I18n.t('set_lang_changed'));
          mm.close();
          this.menu();
        }
      )),
      h('label', { class: 'set-row' }, I18n.t('set_fx_level'), selectEl(['high', I18n.t('set_fx_high')], ['normal', I18n.t('set_fx_normal')], ['low', I18n.t('set_fx_low')], s.fx, (v) => { s.fx = v; document.body.dataset.fx = v; this.app.stage.setFxLevel({ low: 0, normal: 1, high: 2 }[v]); store.save(); })),
      h('label', { class: 'set-row' }, I18n.t('set_anim_speed'), selectEl(['0.7', I18n.t('set_speed_slow')], ['1', I18n.t('set_speed_normal')], ['1.6', I18n.t('set_speed_fast')], String(s.animSpeed), (v) => { s.animSpeed = +v; this.app.stage.speed = +v; store.save(); })),
      h('label', { class: 'set-row' }, I18n.t('set_eval_bar'), checkEl(s.evalBar, (v) => { s.evalBar = v; this.evalEl.classList.toggle('hidden', !v); store.save(); })),
      h('label', { class: 'set-row' }, I18n.t('set_commentary'), checkEl(s.commentary, (v) => { s.commentary = v; store.save(); })),
      h('label', { class: 'set-row' }, I18n.t('set_vol_bgm'), rangeEl(s.bgm, (v) => { s.bgm = v; audio.setVolumes({ bgm: v }); store.save(); })),
      h('label', { class: 'set-row' }, I18n.t('set_vol_sfx'), rangeEl(s.sfx, (v) => { s.sfx = v; audio.setVolumes({ sfx: v }); store.save(); })),
      h('label', { class: 'set-row' }, I18n.t('set_vol_voice'), rangeEl(s.voice, (v) => { s.voice = v; audio.setVolumes({ voice: v }); store.save(); })),
      h('div', { class: 'row gap center' },
        btn(I18n.t('hud_abort_btn'), async () => { if (await confirmDialog(I18n.t('hud_abort_confirm'), { ok: I18n.t('hud_abort_ok'), danger: true })) { mm.close(); this.handlers.abort(); } }, 'ghost'),
      ),
    ), { title: I18n.t('hud_menu_title') });
  }
}

export function selectEl(...args) {
  const onChange = args.pop(), value = args.pop();
  const sel = h('select', { onChange: (e) => onChange(e.target.value) }, ...args.map(([v, l]) => h('option', { value: v, selected: v === value }, l)));
  return sel;
}
export function checkEl(value, onChange) {
  const c = h('input', { type: 'checkbox', onChange: (e) => onChange(e.target.checked) }); c.checked = !!value; return c;
}
export function rangeEl(value, onChange) {
  const r = h('input', { type: 'range', min: 0, max: 1, step: 0.05, value, onInput: (e) => onChange(+e.target.value) });
  return r;
}
