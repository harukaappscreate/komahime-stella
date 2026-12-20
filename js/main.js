// ============================================================
//  駒姫ステラ -KOMAHIME STELLA-  エントリポイント / 画面ルータ
// ============================================================
import { loadAll, DATA } from './core/data.js';
import { store } from './core/storage.js';
import { bus } from './core/eventBus.js';
import { audio } from './audio/audio.js';
import { AIClient } from './ai/aiClient.js';
import { autoLevel, updateRating } from './ai/adaptive.js';
import { BoardScene } from './render/scene3d.js';
import { Position } from './shogi/position.js';
import { cardBonus, computeRewards, applyRewards, playerTitle } from './game/progression.js';
import { MODES } from './game/modes.js';
import { h, toast } from './ui/dom.js';
import { I18n } from './core/i18n.js';

import { TitleScreen } from './screens/title.js';
import { HomeScreen } from './screens/home.js';
import { StoryMenuScreen } from './screens/storyMenu.js';
import { MatchSetupScreen } from './screens/matchSetup.js';
import { BattleScreen } from './screens/battle.js';
import { ResultScreen } from './screens/result.js';
import { TrainingScreen } from './screens/training.js';
import { CardsScreen } from './screens/cards.js';
import { GachaScreen } from './screens/gacha.js';
import { RecordsScreen } from './screens/records.js';
import { AnalysisScreen } from './screens/analysis.js';
import { SettingsScreen } from './screens/settings.js';
import { CreditsScreen } from './screens/credits.js';
import { TsumeScreen } from './screens/tsume.js';

const SCREENS = {
  title: TitleScreen, home: HomeScreen, story: StoryMenuScreen, setup: MatchSetupScreen, battle: BattleScreen,
  result: ResultScreen, training: TrainingScreen, cards: CardsScreen, gacha: GachaScreen, records: RecordsScreen,
  analysis: AnalysisScreen, settings: SettingsScreen, credits: CreditsScreen, tsume: TsumeScreen,
};

class App {
  constructor() {
    this.store = store; this.data = DATA; this.bus = bus;
    this.screenEl = document.getElementById('screen');
    this.stageEl = document.getElementById('stage');
    this.current = null;
    this.stage = null;
    this.currentParams = {};
    I18n.init(store.settings.lang);
    if (I18n.lang === 'en' && store.data.player.name === '指し手') {
      store.data.player.name = 'Player';
    }
    I18n.onChange(() => {
      if (this.currentName && this.currentName !== 'battle') {
        this.show(this.currentName, this.currentParams);
      }
    });
  }

  async boot() {
    const fill = document.querySelector('.boot-fill'), msg = document.querySelector('.boot-msg');
    if (location.protocol === 'file:') return;
    I18n.init(store.settings.lang);
    await loadAll((k, name) => { fill.style.width = `${Math.round(k * 80)}%`; msg.textContent = `${I18n.t('boot_loading')} ${name}`; });
    this.applySettings();
    msg.textContent = I18n.lang === 'en' ? 'Preparing 3D stage...' : '3Dステージ準備中…';
    this.ai = new AIClient();
    try {
      this.stage = new BoardScene(this.stageEl, { quality: this.resolveQuality(), showCoords: store.settings.showCoords });
      this.stage.setFxLevel({ low: 0, normal: 1, high: 2 }[store.settings.fx]);
      this.stage.sync(new Position());
    } catch (e) {
      console.error(e);
      msg.innerHTML = I18n.t('boot_webgl_err');
      return;
    }
    fill.style.width = '100%';
    this.dailyBonus();
    const boot = document.getElementById('boot');
    boot.classList.add('hide'); setTimeout(() => boot.remove(), 600);
    // 最初のユーザー操作でオーディオを有効化
    const unlock = () => { audio.unlock(); window.removeEventListener('pointerdown', unlock); };
    window.addEventListener('pointerdown', unlock);
    this.show('title');
  }

  resolveQuality() {
    const q = store.settings.quality;
    if (q !== 'auto') return q;
    const mobile = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 700;
    return mobile ? 'mid' : 'high';
  }
  applySettings() {
    const s = store.settings;
    audio.setVolumes({ master: s.master, bgm: s.bgm, sfx: s.sfx, voice: s.voice });
    document.body.dataset.fx = s.fx;
  }
  rebuildStage() {
    if (!this.stage) return;
    this.stage.dispose();
    this.stage = new BoardScene(this.stageEl, { quality: this.resolveQuality(), showCoords: store.settings.showCoords });
    this.stage.setFxLevel({ low: 0, normal: 1, high: 2 }[store.settings.fx]);
    this.stage.sync(new Position());
  }

  dailyBonus() {
    const today = new Date().toDateString();
    if (store.data.flags.lastLogin !== today) {
      const first = !store.data.flags.lastLogin;
      store.data.flags.lastLogin = today;
      if (!first) { store.data.coins += 100; setTimeout(() => toast(I18n.t('login_bonus'), 'info', 3000), 2500); }
      store.save();
    }
  }

  // 3Dステージの表示モード: 'hidden' | 'backdrop' | 'play'
  stageMode(mode) {
    this.stageEl.dataset.mode = mode;
    if (!this.stage) return;
    this.stage.controls.enabled = mode === 'play';
    this.stage.controls.autoRotate = mode === 'backdrop';
    this.stage.controls.autoRotateSpeed = 0.6;
    if (mode === 'hidden') this.stage.renderer.setAnimationLoop(null);
    else this.stage.renderer.setAnimationLoop(() => this.stage._frame());
  }

  async show(name, params = {}) {
    if (this.current?.leave) { try { await this.current.leave(); } catch (e) { console.error(e); } }
    this.screenEl.innerHTML = '';
    this.screenEl.className = `screen-${name}`;
    const Screen = SCREENS[name];
    this.current = new Screen(this, params);
    this.currentName = name;
    this.currentParams = params;
    this.stageMode(this.current.stageMode || 'hidden');
    const el = await this.current.render();
    if (el) { this.screenEl.replaceChildren(el); setTimeout(() => el.classList.add('in'), 20); }
    this.current.afterRender && this.current.afterRender();
  }

  // ---- 対局 ----
  partnerCard() {
    const id = store.data.partnerCard;
    return store.data.cards[id] ? id : Object.keys(store.data.cards)[0];
  }
  cardBonus(id) { return cardBonus(id); }
  levelFor(baseLevel = null) {
    const s = store.settings;
    const auto = s.aiMode === 'auto';
    if (baseLevel == null) return { level: auto ? autoLevel(store.data.stats.rating) : s.aiLevel, auto };
    // ストーリー: 章の基本レベルとプレイヤー棋力の中間（おまかせ時）
    if (auto) return { level: Math.max(1, Math.min(10, Math.round((baseLevel + autoLevel(store.data.stats.rating)) / 2))), auto };
    return { level: baseLevel, auto: false };
  }
  startMatch(cfg) {
    cfg.partnerCard = cfg.partnerCard || this.partnerCard();
    if (cfg.playerColor === undefined) {
      const side = store.settings.playerSide;
      cfg.playerColor = side === 'white' ? 1 : side === 'random' ? (Math.random() < 0.5 ? 0 : 1) : 0;
    }
    if (cfg.handicap && cfg.handicap !== 'none') cfg.playerColor = cfg.handicap.startsWith('p') ? 0 : 0;
    this.show('battle', { cfg });
  }

  finishMatch(match, record) {
    const d = store.data, st = d.stats;
    const r = record.result;
    const outcome = r.winner < 0 ? 'draw' : r.winner === record.playerColor ? 'win' : 'lose';
    record.outcome = outcome;
    // 戦績
    if (record.mode !== 'tsume') {
      st.games++;
      if (outcome === 'win') { st.wins++; st.streak = Math.max(0, st.streak) + 1; st.bestStreak = Math.max(st.bestStreak, st.streak); }
      else if (outcome === 'lose') { st.losses++; st.streak = 0; } else st.draws++;
      const bo = st.byOpponent[record.opponent] || (st.byOpponent[record.opponent] = { w: 0, l: 0, d: 0 });
      bo[outcome[0] === 'w' ? 'w' : outcome[0] === 'l' ? 'l' : 'd']++;
      const bm = st.byMode[record.mode] || (st.byMode[record.mode] = { w: 0, l: 0, d: 0 });
      bm[outcome[0] === 'w' ? 'w' : outcome[0] === 'l' ? 'l' : 'd']++;
      st.moves += record.moves.length; st.checks += record.stats.checks; st.promotions += record.stats.promotions;
      st.captures += record.stats.captures; st.skillsUsed += record.stats.skills;
      const ch = store.char(record.partner); ch.games++; if (outcome === 'win') ch.wins++;
    }
    // レーティング
    const mode = MODES[record.mode];
    if (mode.rated && record.handicap === 'none' && record.moves.length >= 10) {
      record.ratingDelta = updateRating(st, record.level, outcome === 'win' ? 1 : outcome === 'draw' ? 0.5 : 0);
      record.ratingAfter = st.rating;
    }
    d.player.title = playerTitle(st.rating);
    // 報酬
    let firstClear = null;
    if (record.mode === 'story' && outcome === 'win' && !d.story.cleared.includes(record.chapter)) {
      const ch = DATA.story.chapters.find((c) => c.id === record.chapter);
      firstClear = ch?.reward || null;
      d.story.cleared.push(record.chapter);
    }
    let rewards;
    if (record.mode === 'tsume') {
      const first = outcome === 'win' && !st.tsumeSolved.includes(record.tsume);
      if (first) st.tsumeSolved.push(record.tsume);
      rewards = { exp: outcome === 'win' ? 20 : 0, coins: first ? 60 : outcome === 'win' ? 10 : 0, affection: outcome === 'win' ? 1 : 0, cards: [] };
    } else {
      rewards = computeRewards({ outcome, level: record.level, mode: record.mode, partnerCharId: record.partner, partnerCardId: record.partnerCard, modeMul: mode.rewardMul || 1, firstClear });
    }
    applyRewards(rewards, record.partner);
    // 棋譜保存（最新60局）
    d.games.unshift(record);
    d.games = d.games.slice(0, 60);
    store.save();
    this.show('result', { record, rewards, cfg: match.cfg });
  }
}

const app = new App();
window.__app = app; // デバッグ用
app.boot();
