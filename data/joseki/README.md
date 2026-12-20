# 定跡ファイル
- `book_komahime.json` … 同梱の定跡集（komahime-book-v1 形式・CC0）。矢倉/角換わり腰掛け銀/横歩取り/相掛かり/四間飛車/中飛車/石田流/三間飛車/居飛車対四間飛車/居飛車穴熊/向かい飛車/ゴキゲン中飛車/雁木
- `index.json` … 読み込むファイルの一覧。ここにファイル名を追加すると起動時に読み込まれます。

## 追加できる形式
1. **komahime-book-v1（JSON）**
   ```json
   { "format": "komahime-book-v1", "title": "…", "license": "…",
     "lines": [ { "id": "x", "name": "戦型名", "style": "ibisha|furibisha|both", "weight": 10,
                  "moves": "7g7f 3c3d ...", "sfen": "（省略時は平手初期局面）" } ] }
   ```
2. **やねうら王 定跡DB（テキスト .db）** — `sfen <局面>` 行の次に `<指し手> <応手> <評価値> <深さ> <出現数>` 行。評価値 -150 未満の手は採用しません。
   ※ 外部の定跡DBを同梱・配布する場合は配布元のライセンスをご確認ください。

`node tests/validate_data.mjs` で JSON 定跡の全手が合法か検証できます。
