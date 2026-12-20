// クレジット（スタッフロール）
import { h, btn } from '../ui/dom.js';
import { DATA } from '../core/data.js';
import { audio } from '../audio/audio.js';
import { I18n } from '../core/i18n.js';

export const CREDITS_JA = [
  ['駒姫ステラ -KOMAHIME STELLA-', ['企画・ゲームデザイン・プログラム・シナリオ', 'haruka_apps']],
  ['キャラクター・世界観', ['本作オリジナル（春咲こはる／夜月セツナ／緋ノ宮つばさ／風早ゆずは／金城こがね／白銀シエル／槍水りん／天王寺ティアラ／ステラ）']],
  ['キャラクターイラスト', ['ChatGPT（OpenAI）の画像生成で作成した画像']],
  ['ボイス', ['ElevenLabs による音声合成']],
  ['BGM・効果音', ['Web Audio API による手続き生成（本作オリジナル・著作権フリー）']],
  ['3D エンジン', ['three.js r186 — Copyright © 2010-2026 three.js authors — MIT License', 'OrbitControls / EffectComposer / UnrealBloomPass / OutputPass（three.js examples, MIT License）']],
  ['フォント', ['M PLUS Rounded 1c — Copyright M+ FONTS PROJECT — SIL Open Font License 1.1', 'Kaisei Decol — Copyright Font-Kai — SIL Open Font License 1.1', '（Google Fonts 経由で読み込み。オフライン時は端末のフォント）']],
  ['将棋AI', ['本作オリジナルの探索エンジン（反復深化αβ探索・静止探索・置換表）', '手生成の正しさは公開 perft 値（初期局面・「祭り」局面）で検証']],
  ['定跡データ', ['本作オリジナル編集の定跡集（CC0）', '矢倉・角換わり・横歩取り・相掛かり・四間飛車・中飛車・石田流・三間飛車・向かい飛車・ゴキゲン中飛車・雁木・居飛車穴熊', '将棋の指し手順は著作物ではありません。やねうら王形式の定跡DBの追加読み込みに対応']],
  ['詰将棋', ['tools/gen_tsume.mjs による自動生成・詰み探索で検証（本作オリジナル）']],
  ['スペシャルサンクス', ['将棋を愛するすべての指し手のみなさま', 'そしてここまで遊んでくれたあなたへ']],
];

export const CREDITS_EN = [
  ['KOMAHIME STELLA', ['Planning, Game Design, Programming, Scenario', 'haruka_apps']],
  ['Characters & World', ['Original Story (Koharu Harusaki / Setsuna Yozuki / Tsubasa Hinomiya / Yuzuha Kazehaya / Kogane Kinjo / Ciel Shirogane / Rin Yarimizu / Tiara Tennoji / Stella)']],
  ['Character Illustrations', ['Synthesized via ChatGPT / OpenAI image generation']],
  ['Voices', ['Voice synthesis powered by ElevenLabs']],
  ['BGM & Sound Effects', ['Procedural audio generation via Web Audio API (Original / Royalty-free)']],
  ['3D Engine', ['three.js r186 — Copyright © 2010-2026 three.js authors — MIT License', 'OrbitControls / EffectComposer / UnrealBloomPass / OutputPass (three.js examples, MIT License)']],
  ['Fonts', ['M PLUS Rounded 1c — Copyright M+ FONTS PROJECT — SIL Open Font License 1.1', 'Kaisei Decol — Copyright Font-Kai — SIL Open Font License 1.1', '(Loaded via Google Fonts; fallbacks to system fonts offline)']],
  ['Shogi AI Engine', ['Original evaluation & search engine (Iterative deepening alpha-beta, quiescence search, transposition tables)', 'Move generation verified against standard perft benchmarks']],
  ['Opening Book Data', ['Original curated opening library (CC0)', 'Yagura, Bishop Exchange, Side Pawn Picker, Double Wing Attack, Fourth File Rook, Central Rook, Ishida Style, Third File Rook, Opposing Rook, Cheerful Central Rook, Gangi, Static Rook Anaguma', 'Compatible with YaneuraOu opening book format']],
  ['Tsume Shogi', ['Generated & solved via automated tsume solver tools (Original)']],
  ['Special Thanks', ['To every shogi enthusiast around the globe', 'And to YOU for playing!']],
];

export const CREDITS = CREDITS_JA;

export class CreditsScreen {
  constructor(app, params) { this.app = app; this.p = params; }
  render() {
    audio.playBgm(this.p.roll ? 'ending' : 'title');
    const isEn = I18n.lang === 'en';
    const creditsList = isEn ? CREDITS_EN : CREDITS_JA;
    const roll = h('div', { class: `credits-roll${this.p.roll ? ' auto' : ''}` },
      h('div', { class: 'cr-logo' }, isEn ? 'KOMAHIME STELLA' : '駒姫ステラ'),
      ...creditsList.map(([title, lines]) => h('div', { class: 'cr-sec' }, h('h3', {}, title), ...lines.map((l) => h('p', {}, l)))),
      h('div', { class: 'cr-sec' }, h('h3', {}, isEn ? 'Komahime Cast' : '登場駒姫'), ...DATA.characters.map((c) => h('p', { style: { color: c.color } }, isEn ? `${I18n.charName(c.id)} (${I18n.charTitle(c.id)})` : `${I18n.charName(c.id)}（${I18n.charTitle(c.id)}）`))),
      h('div', { class: 'cr-end' }, 'Thank you for playing!'),
    );
    const el = h('div', { class: 'screen credits-screen' },
      h('div', { class: 'screen-head' }, btn(I18n.t('btn_back'), () => this.app.show(this.p.back || 'home'), 'ghost', 'back'), h('h2', {}, I18n.t('title_credits'))),
      roll,
    );
    if (this.p.roll) roll.addEventListener('animationend', () => this.app.show(this.p.back || 'home'));
    return el;
  }
}
