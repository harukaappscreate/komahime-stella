# 駒姫ステラ -KOMAHIME STELLA-

将棋の駒の化身「駒姫」たちと指す 3D 将棋です。ブラウザで動きます（three.js）。

**ブラウザで遊ぶ**：https://harukaappscreate.github.io/komahime-stella/

<p align="center">
  <img src="assets/images/characters/koharu_default.png" width="30%" alt="character">
  <img src="assets/images/characters/stella_default.png" width="30%" alt="character">
  <img src="assets/images/characters/setsuna_default.png" width="30%" alt="character">
</p>

> 無保証です。自己責任でお使いください。

## 中身

- 対局（相手の強さは結果に合わせて自動で調整）、ストーリー、詰将棋、トレーニング、棋譜の解析。
- 駒姫 9 人、カード 27 枚。カードのガチャはゲーム内の通貨だけで遊べて、お金はかかりません。
- 将棋の思考エンジンと定跡集は、本作のためのオリジナルです。
- 日本語／英語（ボイスも両方）。PC とスマホのブラウザ向けです。
- プレイヤー名とセーブは、ブラウザの中（localStorage）だけに保存します。セーブデータを外部へ送ることはありません。

## 手元で動かす

ES Modules と Web Worker を使うので、`index.html` を直接開くのではなく、ローカルサーバーで開きます。

```sh
python3 -m http.server 8765
```

ブラウザで http://localhost:8765/ を開きます。

## AI で作りました

- 企画・指示・確認：haruka_apps
- プログラム：AI アシスタント
- イラスト：画像生成 AI（ChatGPT / OpenAI）
- ボイス：ElevenLabs の音声合成
- BGM・効果音：Web Audio API でその場で作るオリジナル

詳しくは `THIRD_PARTY_NOTICES.md` を見てください。

## ライセンス

MIT License（Copyright (c) 2026 haruka_apps、`LICENSE`）。同梱の three.js r186 は MIT（`lib/three/LICENSE`）。
フォントは Google Fonts から読み込みます（SIL Open Font License 1.1）。

---

## English

A 3D shogi game with "Komahime", girls who are the spirits of shogi pieces. Runs in the browser (three.js).

**Play in your browser**: https://harukaappscreate.github.io/komahime-stella/

- Matches (the opponent adapts to your results), story, tsume-shogi puzzles, training and game analysis.
- 9 characters and 27 cards. The card gacha uses in-game currency only; there is no real money.
- The shogi engine and the opening book are original to this game.
- Japanese / English, including voices. Your player name and saves stay in your browser (localStorage) and are never sent anywhere.

To run it locally, serve the folder (for example `python3 -m http.server 8765`) and open http://localhost:8765/.

**Made with AI**: planning, direction and checking by haruka_apps; code with an AI assistant; illustrations with image generation AI (ChatGPT / OpenAI); voices with ElevenLabs; music and sound effects generated in the browser with the Web Audio API.

License: MIT (Copyright (c) 2026 haruka_apps, see `LICENSE`). three.js r186 is bundled under the MIT License. No warranty; use at your own risk.
