// ============================================================
//  駒姫ステラ -KOMAHIME STELLA- 多言語化 (i18n) モジュール
//  デフォルト英語 / 日本語対応 / 自動検出 / 手動切り替え
// ============================================================

export const DICT = {
  "ja": {
    "app_title": "駒姫ステラ -KOMAHIME STELLA- 3D将棋×育成×カードコレクション",
    "title_sub": "3D将棋 × 育成 × カードコレクション",
    "title_tap": "TAP TO START",
    "title_credits": "クレジット",
    "ask_name_title": "指し手登録",
    "ask_name_prompt": "あなたの名前を教えてください",
    "ask_name_default": "指し手",
    "btn_confirm": "決定",
    "btn_back": "← 戻る",
    "btn_close": "閉じる",
    "boot_loading": "読み込み中…",
    "boot_logo": "駒姫ステラ",
    "boot_webgl_err": "WebGL を初期化できませんでした。ブラウザの設定（ハードウェアアクセラレーション）をご確認ください。",
    "rating_label": "棋力 ",
    "next_bond": "次の絆: {val}",
    "menu_story": "ストーリー",
    "menu_story_sub": "{cleared}/{total} 章クリア",
    "menu_free": "フリー対局",
    "menu_free_sub": "おすすめ Lv.{lv} {name}",
    "menu_special": "特殊ルール",
    "menu_special_sub": "スキル・ランダム・早指し・フィーバー",
    "menu_tsume": "詰将棋",
    "menu_tsume_sub": "{solved}/{total} 問正解",
    "menu_training": "育成",
    "menu_training_sub": "駒姫を育てる",
    "menu_cards": "カード",
    "menu_cards_sub": "{owned}/{total} 枚所持",
    "menu_gacha": "ガチャ",
    "menu_gacha_sub": "駒姫カードを召喚",
    "menu_records": "戦歴・棋譜",
    "menu_records_sub": "{w}勝{l}敗",
    "menu_settings": "設定",
    "login_bonus": "ログインボーナス +100コイン！",
    "setup_title_free": "対局設定（フリー対局）",
    "setup_title_special": "対局設定（特殊ルール）",
    "setup_opponents": "対戦相手",
    "setup_modes": "ルール選択",
    "setup_reward_mul": "報酬×{val}",
    "setup_difficulty": "強さ",
    "setup_auto_label": "（あなたの棋力に合わせて自動調整・対局中も手加減/本気を切替）",
    "setup_auto_chk": "おまかせ",
    "setup_side": "手番",
    "setup_side_black": "先手",
    "setup_side_white": "後手",
    "setup_side_random": "ランダム",
    "setup_handicap": "手合割",
    "setup_start": "対局開始！",
    "win_loss_fmt": "{w}勝{l}敗",
    "win_rate_fmt": "{pct}%",
    "hud_you": "あなた",
    "hud_partner": "相棒: {name}",
    "hud_tsume_info": "詰将棋 {ply}手詰",
    "hud_auto": "おまかせ",
    "hud_turn_mine": "あなたの番",
    "hud_turn_opp": "相手の番",
    "hud_thinking": "思考中…",
    "hud_mate_in": "詰みあり",
    "hud_mated": "詰まされ",
    "hud_no_hand": "持ち駒なし",
    "hud_moves_head": "棋譜",
    "hud_strat_prefix": "定跡: {name}",
    "hud_btn_hint": "ヒント({left})",
    "hud_btn_undo": "待った",
    "hud_btn_skill": "スキル",
    "hud_btn_view": "視点",
    "hud_btn_kifu": "棋譜",
    "hud_btn_resign": "投了",
    "hud_btn_giveup": "ギブアップ",
    "hud_frozen": "❄ 打ち封印",
    "hud_menu_title": "メニュー",
    "hud_abort_btn": "対局を中断してホームへ",
    "hud_abort_confirm": "中断すると記録されません。よろしいですか？",
    "hud_abort_ok": "中断",
    "hud_resign_confirm": "投了しますか？",
    "hud_resign_ok": "投了する",
    "hud_giveup_confirm": "ギブアップしますか？",
    "hud_giveup_ok": "ギブアップ",
    "promo_title": "成りますか？",
    "promo_yes": "成る",
    "promo_no": "成らない",
    "cutin_check": "王手！",
    "cutin_promote": "成り！",
    "cutin_dragon": "龍王 降臨！",
    "cutin_horse": "竜馬 顕現！",
    "cutin_cap_major": "{piece}を取った！",
    "toast_drop_frozen": "封印中！駒を打てません",
    "toast_no_hints": "ヒントはもう使えません",
    "toast_hint_move": "おすすめ: {move}",
    "toast_threat": "赤い矢印が相手の狙いです",
    "toast_no_undo": "これ以上戻せません",
    "toast_freeze_drop": "{who}は{turns}手の間、駒を打てない！",
    "toast_weaken_ai": "相手の読みが{turns}手の間鈍る！",
    "toast_not_your_turn": "自分の手番で使えます",
    "toast_gauge_short": "ゲージが足りません",
    "toast_cannot_use": "今は使えません",
    "toast_star_coins": "スターボーナス +50コイン",
    "big_rain_pieces": "駒の雨！",
    "big_rain_sub": "両者に「{piece}」が降ってきた！",
    "big_star_square": "スターマス出現！",
    "big_star_sub": "先に止まった駒は「成る」！",
    "big_star_promo": "スター成り！",
    "big_star_bonus": "スターボーナス！",
    "big_start": "対局開始",
    "big_check": "王手",
    "big_promo": "成",
    "big_not_check": "王手ではありません",
    "big_mate": "詰み",
    "big_timeout": "時間切れ",
    "big_sennichite": "千日手",
    "big_perpetual": "連続王手の千日手",
    "big_resign": "投了",
    "big_tsume_fail": "失敗…",
    "big_victory": "勝利！",
    "big_defeat": "敗北…",
    "big_draw": "引き分け",
    "big_correct": "正解！",
    "res_victory": "VICTORY",
    "res_defeat": "DEFEAT",
    "res_draw": "DRAW",
    "res_clear": "CLEAR!",
    "res_moves_count": "{moves}手",
    "res_rating": "棋力レーティング",
    "res_coins": "獲得コイン",
    "res_exp": "{name} の経験値",
    "res_bond": "絆",
    "res_levelup_msg": "レベルアップ！ 育成ポイント +{pts}",
    "res_bond_unlocked": "♥ 絆エピソードが解放されました（育成画面）",
    "res_btn_analysis": "棋譜解析",
    "res_btn_again": "もう一局",
    "res_btn_story": "ストーリーへ",
    "res_btn_home": "ホームへ",
    "train_title": "育成",
    "train_stat_atk": "攻撃",
    "train_stat_atk_desc": "駒を取った時・王手時のスキルゲージ上昇 +1%/pt",
    "train_stat_def": "守備",
    "train_stat_def_desc": "駒を取られた時のゲージ上昇 +0.5%/pt",
    "train_stat_ins": "読み",
    "train_stat_ins_desc": "5ptごとに対局中のヒント回数 +1",
    "train_stat_chr": "魅力",
    "train_stat_chr_desc": "獲得コイン +1%/pt",
    "train_points_short": "育成ポイントが足りません（勝ってレベルアップ！）",
    "train_bond_ep": "絆エピソード {num}",
    "train_bond_lock": "♥{req}で解放",
    "train_leader": "リーダー",
    "train_set_leader": "リーダーにする",
    "train_stats_games_wins": "対局 {g} / 勝利 {w}",
    "cards_title": "カードコレクション",
    "cards_progress": "収集率 {owned}/{total}（{pct}%）",
    "cards_filter_all": "すべて",
    "cards_filter_all_rar": "全レア",
    "cards_badge_leader": "リーダー",
    "cards_detail_owned": "所持数 {count}（キラ {foil}）・限界突破 {lb}/4",
    "cards_detail_current_leader": "現在のリーダー",
    "cards_detail_set_leader": "このカードをリーダーにする",
    "cards_detail_train": "このキャラを育成",
    "cards_skill_label": "スキル",
    "cards_bonus_label": "リーダー効果",
    "cards_bonus_desc": "EXP+{exp}% / コイン+{coin}% / ゲージ+{gauge}%",
    "gacha_title": "駒姫召喚",
    "gacha_altar": "星の祭壇",
    "gacha_rates": "排出率: {rates}　／　キラ版 {foil}%",
    "gacha_pity": "10連は SR 以上1枚確定・50回で SSR 以上確定（あと {left} 回）",
    "gacha_pull_1": "1回召喚\n🪙{cost}",
    "gacha_pull_10": "10連召喚\n🪙{cost}",
    "gacha_note": "コインは対局・詰将棋・ログインボーナスで入手できます（ゲーム内通貨のみ・課金要素はありません）。",
    "gacha_no_coins": "コインが足りません",
    "rec_title": "戦歴・棋譜",
    "rec_btn_import": "棋譜を読み込む",
    "rec_tile_rating": "棋力レーティング",
    "rec_tile_games": "対局数",
    "rec_tile_winrate": "勝率",
    "rec_tile_streak": "連勝",
    "rec_tile_best_streak": "最高 {val}",
    "rec_tile_checks": "王手",
    "rec_tile_promos": "成り",
    "rec_tile_caps": "駒取り",
    "rec_tile_tsume": "詰将棋",
    "rec_chart_rating": "レーティング推移",
    "rec_by_opponent": "相手別",
    "rec_by_mode": "モード別",
    "rec_recent": "最近の対局（{count}）",
    "rec_no_games": "まだ対局記録がありません。",
    "rec_th_opp": "相手",
    "rec_th_mode": "モード",
    "rec_th_games": "局",
    "rec_th_win": "勝",
    "rec_th_lose": "敗",
    "rec_th_draw": "分",
    "rec_th_winrate": "勝率",
    "rec_btn_analyze": "解析",
    "rec_import_placeholder": "KIF形式 または USI形式（position startpos moves ...）の棋譜を貼り付け",
    "rec_import_btn": "解析する",
    "rec_import_fail": "棋譜を読み込めませんでした",
    "rec_analyzed": "解析済",
    "an_title": "棋譜解析",
    "an_btn_std": "解析（標準）",
    "an_btn_deep": "じっくり解析",
    "an_btn_save_kif": "KIF保存",
    "an_btn_copy_kif": "KIFコピー",
    "an_btn_copy_usi": "USIコピー",
    "an_copied": "コピーしました",
    "an_not_found": "棋譜が見つかりません",
    "an_meta_fmt": "{date}　vs {opp}　{mode}　{moves}手　あなた: {side}{irregular}",
    "an_irregular_note": "　※特殊ルールの盤面変化を含む",
    "an_side_black": "先手▲",
    "an_side_white": "後手△",
    "an_accuracy": "一致率",
    "an_estimated": "推定棋力",
    "an_blunder": "悪手",
    "an_mistake": "疑問手",
    "an_good": "好手",
    "an_best": "最善手",
    "an_turning_point": "ターニングポイント: {ply}手目 {move}",
    "an_eval_prefix": "形勢",
    "an_suggested_best": "最善",
    "tsume_title": "詰将棋チャレンジ",
    "tsume_solved_progress": "正解 {solved}/{total}",
    "tsume_guide": "攻め方（▲）は毎手王手をかけて、玉を詰ませてください。受け方は AI が最善で逃げます。初回正解で 60 コイン！",
    "tsume_ply_header": "{ply}手詰",
    "tsume_solved_badge": "正解済",
    "tsume_btn_play": "挑戦",
    "story_title": "ストーリー",
    "story_btn_prologue": "プロローグ",
    "story_btn_ending": "エンディング",
    "story_retry": "再挑戦",
    "story_play": "挑む",
    "story_unknown": "？？？",
    "story_clear": "CLEAR",
    "set_title": "設定",
    "set_sec_lang": "言語 / Language",
    "set_lang_auto": "自動 (Auto)",
    "set_lang_en": "English",
    "set_lang_ja": "日本語",
    "set_lang_changed": "言語を変更しました",
    "set_sec_player": "プレイヤー",
    "set_player_name": "名前",
    "set_sec_sound": "サウンド",
    "set_vol_master": "マスター",
    "set_vol_bgm": "BGM",
    "set_vol_sfx": "効果音",
    "set_vol_voice": "ボイス",
    "set_voice_count": "（生成済みボイス {count} 件）",
    "set_sec_display": "演出・表示",
    "set_fx_level": "演出の派手さ",
    "set_fx_high": "派手（おすすめ）",
    "set_fx_normal": "標準",
    "set_fx_low": "控えめ（軽量）",
    "set_cutins": "カットイン",
    "set_quality": "描画品質",
    "set_quality_auto": "自動",
    "set_quality_high": "高（ブルーム・影）",
    "set_quality_mid": "中",
    "set_quality_low": "低",
    "set_quality_note": "（スマホは「中」以下推奨）",
    "set_show_coords": "盤の座標表示",
    "set_eval_bar": "形勢バー",
    "set_commentary": "相棒のひとこと",
    "set_anim_speed": "アニメ速度",
    "set_speed_slow": "ゆっくり",
    "set_speed_normal": "標準",
    "set_speed_fast": "速い",
    "set_text_speed": "文字送り",
    "set_sec_ai": "AI",
    "set_ai_strength": "強さ",
    "set_ai_auto": "おまかせ（棋力に合わせて自動）",
    "set_ai_fixed": "固定",
    "set_ai_fixed_lv": "固定レベル",
    "set_ai_side": "手番",
    "set_rating_note": "現在の棋力レーティング: {rating}（対局結果と棋譜解析から推定）",
    "set_sec_data": "データ",
    "set_export_save": "セーブデータを書き出す",
    "set_import_save": "セーブデータを読み込む",
    "set_reset_save": "データを初期化",
    "set_reset_confirm": "全データを初期化します。元に戻せません。",
    "set_reset_ok": "初期化",
    "set_assets_note": "画像アセット {img} 件を認識中。画像・ボイスを追加したら tools/scan_assets.py を実行してください。",
    "credits_title": "クレジット",
    "credits_thanks": "Thank you for playing!"
  },
  "en": {
    "app_title": "Komahime Stella - 3D Shogi & Idols",
    "title_sub": "3D Shogi × Idol Raising × Card Collection",
    "title_tap": "TAP TO START",
    "title_credits": "Credits",
    "ask_name_title": "Player Registration",
    "ask_name_prompt": "Please enter your player name:",
    "ask_name_default": "Player",
    "btn_confirm": "Confirm",
    "btn_back": "← Back",
    "btn_close": "Close",
    "boot_loading": "Loading...",
    "boot_logo": "Komahime Stella",
    "boot_webgl_err": "Could not initialize WebGL. Please check your browser hardware acceleration settings.",
    "rating_label": "Rating ",
    "next_bond": "Next Bond: {val}",
    "menu_story": "Story",
    "menu_story_sub": "{cleared}/{total} Chapters Clear",
    "menu_free": "Free Match",
    "menu_free_sub": "Recommended Lv.{lv} {name}",
    "menu_special": "Special Rules",
    "menu_special_sub": "Skills, Random, Blitz, Fever",
    "menu_tsume": "Tsume Shogi",
    "menu_tsume_sub": "{solved}/{total} Solved",
    "menu_training": "Training",
    "menu_training_sub": "Raise & Bond with Komahime",
    "menu_cards": "Cards",
    "menu_cards_sub": "{owned}/{total} Owned",
    "menu_gacha": "Gacha",
    "menu_gacha_sub": "Summon Komahime Cards",
    "menu_records": "Records",
    "menu_records_sub": "{w}W {l}L",
    "menu_settings": "Settings",
    "login_bonus": "Daily Login Bonus: +100 Coins!",
    "setup_title_free": "Match Setup (Free Match)",
    "setup_title_special": "Match Setup (Special Rules)",
    "setup_opponents": "Opponents",
    "setup_modes": "Select Mode",
    "setup_reward_mul": "Reward ×{val}",
    "setup_difficulty": "Difficulty",
    "setup_auto_label": "(Dynamically adapts to your rating and match tide)",
    "setup_auto_chk": "Auto Adaptive",
    "setup_side": "Turn",
    "setup_side_black": "Black (First / Sente)",
    "setup_side_white": "White (Second / Gote)",
    "setup_side_random": "Random",
    "setup_handicap": "Handicap",
    "setup_start": "Start Match!",
    "win_loss_fmt": "{w}W {l}L",
    "win_rate_fmt": "{pct}%",
    "hud_you": "You",
    "hud_partner": "Partner: {name}",
    "hud_tsume_info": "Tsume: {ply}-Move Mate",
    "hud_auto": "Auto",
    "hud_turn_mine": "Your Turn",
    "hud_turn_opp": "Opponent's Turn",
    "hud_thinking": "Thinking...",
    "hud_mate_in": "Mate in sight",
    "hud_mated": "Mated",
    "hud_no_hand": "No hand pieces",
    "hud_moves_head": "Move List",
    "hud_strat_prefix": "Opening: {name}",
    "hud_btn_hint": "Hint ({left})",
    "hud_btn_undo": "Undo",
    "hud_btn_skill": "Skill",
    "hud_btn_view": "Camera",
    "hud_btn_kifu": "Kifu",
    "hud_btn_resign": "Resign",
    "hud_btn_giveup": "Give Up",
    "hud_frozen": "❄ Drops Sealed",
    "hud_menu_title": "Match Menu",
    "hud_abort_btn": "Abort Match & Exit to Home",
    "hud_abort_confirm": "Aborting will discard match records. Are you sure?",
    "hud_abort_ok": "Abort",
    "hud_resign_confirm": "Do you want to resign?",
    "hud_resign_ok": "Resign",
    "hud_giveup_confirm": "Do you want to give up?",
    "hud_giveup_ok": "Give Up",
    "promo_title": "Promote this piece?",
    "promo_yes": "Promote",
    "promo_no": "Do Not Promote",
    "cutin_check": "CHECK!",
    "cutin_promote": "PROMOTE!",
    "cutin_dragon": "Dragon King Descends!",
    "cutin_horse": "Dragon Horse Awakens!",
    "cutin_cap_major": "Captured {piece}!",
    "toast_drop_frozen": "Drop Sealed! You cannot drop pieces!",
    "toast_no_hints": "No hints remaining!",
    "toast_hint_move": "Recommended: {move}",
    "toast_threat": "Red arrow indicates opponent's threat",
    "toast_no_undo": "Cannot undo any further",
    "toast_freeze_drop": "{who} cannot drop pieces for {turns} turns!",
    "toast_weaken_ai": "Opponent AI depth dulled for {turns} turns!",
    "toast_not_your_turn": "Only usable on your turn",
    "toast_gauge_short": "Not enough skill gauge!",
    "toast_cannot_use": "Cannot use right now",
    "toast_star_coins": "Star Bonus: +50 Coins!",
    "big_rain_pieces": "Rain of Pieces!",
    "big_rain_sub": "A \"{piece}\" dropped for both sides!",
    "big_star_square": "Star Square Appeared!",
    "big_star_sub": "First piece landing here promotes!",
    "big_star_promo": "Star Promotion!",
    "big_star_bonus": "Star Bonus!",
    "big_start": "MATCH START",
    "big_check": "CHECK",
    "big_promo": "PROMOTE",
    "big_not_check": "Not a check!",
    "big_mate": "CHECKMATE",
    "big_timeout": "TIME OUT",
    "big_sennichite": "REPETITION",
    "big_perpetual": "PERPETUAL CHECK",
    "big_resign": "RESIGNED",
    "big_tsume_fail": "FAILED...",
    "big_victory": "VICTORY!",
    "big_defeat": "DEFEAT...",
    "big_draw": "DRAW",
    "big_correct": "SOLVED!",
    "res_victory": "VICTORY",
    "res_defeat": "DEFEAT",
    "res_draw": "DRAW",
    "res_clear": "CLEAR!",
    "res_moves_count": "{moves} moves",
    "res_rating": "Rating",
    "res_coins": "Coins Earned",
    "res_exp": "{name}'s EXP",
    "res_bond": "Bond",
    "res_levelup_msg": "Level Up! Training Points +{pts}",
    "res_bond_unlocked": "♥ New Bond Story unlocked in Training screen!",
    "res_btn_analysis": "Game Analysis",
    "res_btn_again": "Rematch",
    "res_btn_story": "To Story",
    "res_btn_home": "To Home",
    "train_title": "Training",
    "train_stat_atk": "Attack",
    "train_stat_atk_desc": "+1%/pt gauge boost on capture & check",
    "train_stat_def": "Defense",
    "train_stat_def_desc": "+0.5%/pt gauge boost when your piece is taken",
    "train_stat_ins": "Insight",
    "train_stat_ins_desc": "+1 In-match Hint per 5 points",
    "train_stat_chr": "Charm",
    "train_stat_chr_desc": "+1%/pt bonus coins earned from matches",
    "train_points_short": "Not enough training points (Win matches to level up!)",
    "train_bond_ep": "Bond Story {num}",
    "train_bond_lock": "Unlocked at ♥{req}",
    "train_leader": "Leader",
    "train_set_leader": "Set as Leader",
    "train_stats_games_wins": "{g} Games / {w} Wins",
    "cards_title": "Card Collection",
    "cards_progress": "Collection: {owned}/{total} ({pct}%)",
    "cards_filter_all": "All",
    "cards_filter_all_rar": "All Rarities",
    "cards_badge_leader": "Leader",
    "cards_detail_owned": "Owned: {count} (Foil: {foil}) | Limit Break: {lb}/4",
    "cards_detail_current_leader": "Current Leader",
    "cards_detail_set_leader": "Set as Leader Card",
    "cards_detail_train": "Train Character",
    "cards_skill_label": "Skill",
    "cards_bonus_label": "Leader Bonus",
    "cards_bonus_desc": "EXP+{exp}% / Coins+{coin}% / Gauge+{gauge}%",
    "gacha_title": "Komahime Summon",
    "gacha_altar": "Altar of the Stars",
    "gacha_rates": "Rates: {rates} | Foil: {foil}%",
    "gacha_pity": "10-pull guarantees SR+. 50 pulls guarantees SSR+ ({left} left)",
    "gacha_pull_1": "Summon 1\n🪙{cost}",
    "gacha_pull_10": "10 Summons\n🪙{cost}",
    "gacha_note": "Coins are obtained via matches, tsume, and daily login. (Free in-game currency only - no real money purchases).",
    "gacha_no_coins": "Not enough coins!",
    "rec_title": "Records & Kifu",
    "rec_btn_import": "Import Kifu",
    "rec_tile_rating": "Rating",
    "rec_tile_games": "Matches",
    "rec_tile_winrate": "Win Rate",
    "rec_tile_streak": "Win Streak",
    "rec_tile_best_streak": "Best {val}",
    "rec_tile_checks": "Checks",
    "rec_tile_promos": "Promotions",
    "rec_tile_caps": "Captures",
    "rec_tile_tsume": "Tsume",
    "rec_chart_rating": "Rating History",
    "rec_by_opponent": "By Opponent",
    "rec_by_mode": "By Mode",
    "rec_recent": "Recent Matches ({count})",
    "rec_no_games": "No match records yet.",
    "rec_th_opp": "Opponent",
    "rec_th_mode": "Mode",
    "rec_th_games": "Games",
    "rec_th_win": "W",
    "rec_th_lose": "L",
    "rec_th_draw": "D",
    "rec_th_winrate": "Win%",
    "rec_btn_analyze": "Analyze",
    "rec_import_placeholder": "Paste KIF format or USI format (position startpos moves ...)",
    "rec_import_btn": "Analyze",
    "rec_import_fail": "Failed to read game record",
    "rec_analyzed": "Analyzed",
    "an_title": "Game Analysis",
    "an_btn_std": "Standard Analysis",
    "an_btn_deep": "Deep Analysis",
    "an_btn_save_kif": "Save KIF",
    "an_btn_copy_kif": "Copy KIF",
    "an_btn_copy_usi": "Copy USI",
    "an_copied": "Copied to clipboard!",
    "an_not_found": "Game record not found",
    "an_meta_fmt": "{date} vs {opp} | {mode} | {moves} moves | You: {side}{irregular}",
    "an_irregular_note": " (Includes special rule modifications)",
    "an_side_black": "Black (First) ▲",
    "an_side_white": "White (Second) △",
    "an_accuracy": "Move Match Rate",
    "an_estimated": "Estimated Rating",
    "an_blunder": "Blunders",
    "an_mistake": "Inaccuracies",
    "an_good": "Good Moves",
    "an_best": "Best Moves",
    "an_turning_point": "Turning Point: Move {ply} ({move})",
    "an_eval_prefix": "Eval",
    "an_suggested_best": "Best",
    "tsume_title": "Tsume Shogi Challenge",
    "tsume_solved_progress": "Solved: {solved}/{total}",
    "tsume_guide": "Black (▲) must deliver continuous checks to checkmate the King. AI will defend optimally. First clear awards 60 coins!",
    "tsume_ply_header": "{ply}-Move Mate",
    "tsume_solved_badge": "SOLVED",
    "tsume_btn_play": "Challenge",
    "story_title": "Story",
    "story_btn_prologue": "Prologue",
    "story_btn_ending": "Ending",
    "story_retry": "Replay",
    "story_play": "Challenge",
    "story_unknown": "???",
    "story_clear": "CLEAR",
    "set_title": "Settings",
    "set_sec_lang": "Language / 言語",
    "set_lang_auto": "Auto (Default English)",
    "set_lang_en": "English",
    "set_lang_ja": "日本語",
    "set_lang_changed": "Language updated",
    "set_sec_player": "Player",
    "set_player_name": "Player Name",
    "set_sec_sound": "Audio",
    "set_vol_master": "Master Volume",
    "set_vol_bgm": "BGM Volume",
    "set_vol_sfx": "SFX Volume",
    "set_vol_voice": "Voice Volume",
    "set_voice_count": "({count} voice files generated)",
    "set_sec_display": "Graphics & Display",
    "set_fx_level": "VFX Intensity",
    "set_fx_high": "High (Recommended)",
    "set_fx_normal": "Normal",
    "set_fx_low": "Low (Lite)",
    "set_cutins": "Character Cut-ins",
    "set_quality": "3D Render Quality",
    "set_quality_auto": "Auto",
    "set_quality_high": "High (Bloom & Shadows)",
    "set_quality_mid": "Medium",
    "set_quality_low": "Low",
    "set_quality_note": "(Medium or Low recommended for mobile)",
    "set_show_coords": "Show Board Coordinates",
    "set_eval_bar": "Evaluation Bar",
    "set_commentary": "Partner In-Match Voice",
    "set_anim_speed": "Animation Speed",
    "set_speed_slow": "Slow",
    "set_speed_normal": "Normal",
    "set_speed_fast": "Fast",
    "set_text_speed": "Text Speed",
    "set_sec_ai": "AI Settings",
    "set_ai_strength": "Strength Mode",
    "set_ai_auto": "Adaptive (Dynamically matches your rating)",
    "set_ai_fixed": "Fixed Level",
    "set_ai_fixed_lv": "Fixed AI Level",
    "set_ai_side": "Turn",
    "set_rating_note": "Current Rating: {rating} (Estimated from matches & analysis)",
    "set_sec_data": "Save Data",
    "set_export_save": "Export Save Data",
    "set_import_save": "Import Save Data",
    "set_reset_save": "Reset All Data",
    "set_reset_confirm": "Reset all game data? This cannot be undone.",
    "set_reset_ok": "Reset",
    "set_assets_note": "{img} image assets recognized. Run tools/scan_assets.py after adding assets.",
    "credits_title": "Credits",
    "credits_thanks": "Thank you for playing!"
  }
};

export const CHARS_EN = {
  "koharu": {
    "name": "Koharu Harusaki",
    "title": "Pawn Komahime",
    "piece": "Pawn",
    "profile": "Born from the humble Pawn. Though small and able to move only forward one square at a time, she dreams of promoting into a shining Tokin. The loyal partner who first discovered you.",
    "style": "All-Rounder"
  },
  "setsuna": {
    "name": "Setsuna Yadzuki",
    "title": "Bishop Komahime",
    "piece": "Bishop",
    "profile": "Gallops across the diagonals of the board. A cool-headed tactician who despises wasteful moves and loves the serene quiet of moonlight.",
    "style": "Static Rook"
  },
  "tsubasa": {
    "name": "Tsubasa Hinomiya",
    "title": "Rook Komahime",
    "piece": "Rook",
    "profile": "A high-spirited girl bursting with fiery passion. True to her Rook nature, she sweeps straight through the ranks with unstoppable offensive vigor!",
    "style": "Ranging Rook"
  },
  "yuzuha": {
    "name": "Yuzuha Kazahaya",
    "title": "Knight Komahime",
    "piece": "Knight",
    "profile": "A timid and gentle girl who leaps past obstacles like a refreshing breeze. She hops gracefully across any wall standing in her way.",
    "style": "All-Rounder"
  },
  "kogane": {
    "name": "Kogane Kinjo",
    "title": "Gold Komahime",
    "piece": "Gold",
    "profile": "A caring, elder-sister figure whose golden fortress protects all around her. Her designated seat is right beside the King.",
    "style": "Static Rook"
  },
  "ciel": {
    "name": "Ciel Shirogane",
    "title": "Silver Komahime",
    "piece": "Silver",
    "profile": "A proud, highborn lady who steps gracefully like the zig-zagging Silver General. Elegant, sharp, and confident in her technique.",
    "style": "Static Rook"
  },
  "rin": {
    "name": "Rin Yarimizu",
    "title": "Lance Komahime",
    "piece": "Lance",
    "profile": "A straightforward and fearless warrior. Once she sets her sights on a target, her spear charges straight through the opponent's flank.",
    "style": "Static Rook"
  },
  "tiara": {
    "name": "Tiara Tennoji",
    "title": "King Komahime",
    "piece": "King",
    "profile": "Queen of the Star Board realm. She sealed the 81 stars away out of deep loneliness, waiting for a worthy player to bring warmth back to her world.",
    "style": "All-Rounder"
  },
  "stella": {
    "name": "Stella",
    "title": "Star Fairy Guide",
    "piece": "Star",
    "profile": "The cheerful celestial guide fairy of the Star Board realm. Whenever you feel lost, leave it to Stella!",
    "style": "All-Rounder"
  }
};

export const CHAR_LINES_EN = {
  "koharu": {
    "greet": "Welcome back, Player! Let's play a game together today!",
    "start": "Looking forward to our match! Step by step, forward we go!",
    "check": "Check! I'm not letting you get away!",
    "checked": "Whoa! We've been checked! Stay calm, stay calm...!",
    "capture_major": "Major piece captured! We did it, Player!",
    "captured": "Oh no... they took an important piece...",
    "promote": "Promoted! Look how it shines! That's the power of growth!",
    "skill": "Bloom, Sakura Guidance! Light the path to victory!",
    "win": "We won! When I'm with you, we can go anywhere!",
    "lose": "We lost... But a Pawn never gives up! Next time for sure!",
    "levelup": "Level up! Did I get a little bit stronger?",
    "good_move": "Great move! Keep up the momentum!",
    "bad_move": "Wait... that might be a bit dangerous...?",
    "thinking": "Hmm, what could the opponent be plotting...?",
    "tap1": "What is it? Time for a strategy meeting?",
    "tap2": "Ehehe, are you giving me headpats?",
    "tap3": "Did you know? When a Pawn promotes, it gains all the moves of a Gold!",
    "bond1": "I'm so grateful that you found me that day.",
    "bond2": "People always told me I was the weakest piece. But now... I have confidence.",
    "bond3": "Player... I want to be your Tokin. Please let me play by your side forever."
  },
  "setsuna": {
    "greet": "You're here. Let me examine today's board.",
    "start": "Let us begin. Time to test our calculations.",
    "check": "Check. Exactly according to plan.",
    "checked": "Check...? Heh, not bad at all.",
    "capture_major": "I shall claim that major piece.",
    "captured": "...An unexpected loss. I must recalculate.",
    "promote": "The Bishop promotes. Awaken as Dragon Horse, ruler of the board.",
    "skill": "Moonlit shadows, rewind time itself.",
    "win": "Game set. ...A thoroughly fascinating match.",
    "lose": "I concede. Your foresight runs deeper than the moon.",
    "levelup": "Growth confirmed. ...Perhaps it is thanks to you.",
    "good_move": "An exquisite move.",
    "bad_move": "Beware, that angle leaves you exposed.",
    "thinking": "...Quiet, please. I am reading ahead.",
    "tap1": "What? If you have nothing to say, study the board.",
    "tap2": "...Not that I mind your touch, but still.",
    "tap3": "The Bishop surveys the whole field from afar. Never rush your hand.",
    "bond1": "When playing with you, I see horizons beyond my calculations.",
    "bond2": "The moon cannot shine all by itself. ...It needs a sun.",
    "bond3": "You are my sun. ...I won't say it twice, so remember it."
  },
  "tsubasa": {
    "greet": "Hey there! Ready to set the board on fire today?!",
    "start": "Let's do this! When in doubt, charge forward!",
    "check": "Check! Take this blistering attack!",
    "checked": "Whoa, they checked us?! Alright, time to strike back harder!",
    "capture_major": "Got their big piece! Hell yeah!",
    "captured": "Argh! Don't you dare think that's enough to stop me!",
    "promote": "Dragon King promotion! Burn the heavens to ash!",
    "skill": "Crimson flames, grant us reinforcements!",
    "win": "Hell yeah, victory! That's the power of the blazing Rook!",
    "lose": "Argh, I lost! But man, that was one thrilling brawl!",
    "levelup": "Level up! My offensive instincts just leveled up too!",
    "good_move": "Awesome move! That's how we roll!",
    "bad_move": "Hey, watch out! You're leaving yourself wide open!",
    "thinking": "Gimme a sec, I'm finding the breakthrough point!",
    "tap1": "Bored? Let's play another round right now!",
    "tap2": "Whoa, hands off! ...Well, okay, just a little.",
    "tap3": "Swinging the Rook to the flank is the most exciting moment in shogi!",
    "bond1": "Having you in my corner makes me ten times stronger!",
    "bond2": "Win or lose, as long as it's with you, every match is a blast!",
    "bond3": "Partner! You're the one who keeps my flame burning bright!"
  },
  "yuzuha": {
    "greet": "U-Um, hello Player... Are we going to play today...?",
    "start": "P-Please treat me well... Knights hop forward, hop hop...!",
    "check": "C-Check! D-Did I surprise you...?",
    "checked": "Eek! Check?! What do I do, what do I do...?!",
    "capture_major": "I-I captured a big piece...! Did I do good...?",
    "captured": "Uwah... I'm so sorry, I let them take it...",
    "promote": "Promoted! Like a golden knight, I'll protect you!",
    "skill": "Breezes of the forest, reveal their secret threat!",
    "win": "W-We won...? My heart is beating so fast and warm...",
    "lose": "I-I lost... I'm sorry... I'll practice harder next time...",
    "levelup": "Level up...! Maybe I can jump a little higher now...?",
    "good_move": "T-That was an amazing move...!",
    "bad_move": "P-Please be careful... it looks scary over there...",
    "thinking": "U-Um... which way should the wind blow...",
    "tap1": "Y-Yes?! D-Did you need something from me...?",
    "tap2": "Ehehe... your hand feels so warm and gentle...",
    "tap3": "Knights are special because we can leap over other pieces!",
    "bond1": "Ever since I met you, I haven't been as scared of the dark.",
    "bond2": "I want to leap over any wall... so I can stay by your side.",
    "bond3": "Player... you're my courage. Please stay with me forever."
  },
  "kogane": {
    "greet": "Welcome home, Player. Would you care for some warm tea?",
    "start": "It is a pleasure. Let us build an unbreakable defense together.",
    "check": "Check. There is nowhere left to escape.",
    "checked": "My my, an aggressive check. Let us calmly defend.",
    "capture_major": "I shall gladly take that valuable piece.",
    "captured": "Oh dear... we must fortify our perimeter.",
    "promote": "Golden radiance, shine over the battlefield.",
    "skill": "Golden Aegis, grant us another shield!",
    "win": "A splendid victory. An impenetrable defense is the greatest offense.",
    "lose": "I am bested. Your attacks broke through my castle walls.",
    "levelup": "Level up. My golden fortress stands sturdier than ever.",
    "good_move": "A wonderful, patient move. Well done.",
    "bad_move": "Take care, do not rush into their trap.",
    "thinking": "Now then, how best shall we counter their advance...?",
    "tap1": "Yes? Are you resting well between matches?",
    "tap2": "Fufu, you are quite affectionate today.",
    "tap3": "The Gold General belongs right next to the King.",
    "bond1": "Protecting you is my greatest joy.",
    "bond2": "Even the strongest castle needs someone worth defending.",
    "bond3": "I promise to be your eternal shield, through every storm."
  },
  "ciel": {
    "greet": "Greetings, Player. Don't just stand there, take your seat.",
    "start": "Let us begin. Witness the graceful steps of the Silver General.",
    "check": "Check! Try dodging this if you dare!",
    "checked": "How insolent! Daring to check me?!",
    "capture_major": "That major piece is now mine. How delightful.",
    "captured": "Tch... they got lucky, that is all!",
    "promote": "Silver transforms into brilliant Gold! Bow before my radiance!",
    "skill": "Silver Ice Seal! Freeze their hand pieces!",
    "win": "Naturally, I triumph! A dance executed to perfection.",
    "lose": "I-Impossible, I lost...?! N-Not that I'm pouting or anything!",
    "levelup": "A level up! Truly, my talent knows no bounds.",
    "good_move": "Hmph, not bad. You actually made a clever move.",
    "bad_move": "What an unsightly move! You had better rectify that!",
    "thinking": "Silence. I am formulating an elegant response.",
    "tap1": "Do you need something? Don't disturb my tea time.",
    "tap2": "W-What are you doing?! Hands off my hair! ...A little is fine, though.",
    "tap3": "The Silver General moves like a swallow: agile and graceful.",
    "bond1": "You have improved considerably. I supposed I must commend you.",
    "bond2": "Having you as my partner isn't entirely disagreeable.",
    "bond3": "Don't you dare look at any other Komahime. You are my player!"
  },
  "rin": {
    "greet": "...You're here. Let us sharpen our focus.",
    "start": "No words needed. We pierce straight through.",
    "check": "Check. My spear has reached your throat.",
    "checked": "Check, is it. I won't flinch an inch.",
    "capture_major": "A prime target taken down.",
    "captured": "Tch... careless of me.",
    "promote": "The Lance transforms. An unyielding spear becomes golden armor.",
    "skill": "Lightning focus, pierce through their mind!",
    "win": "Victory attained. A straight thrust never wavers.",
    "lose": "I lost. Your blade was sharper than mine.",
    "levelup": "My spear strikes faster and deeper now.",
    "good_move": "Sharp move. Exactly like a spear thrust.",
    "bad_move": "Dull move. Tighten your grip.",
    "thinking": "Scanning their defense...",
    "tap1": "What is it. If your spear isn't ready, practice more.",
    "tap2": "...Hmph. Don't treat me like a child.",
    "tap3": "The Lance charges straight forward. Never look back.",
    "bond1": "You are a dependable tactician. I trust your judgment.",
    "bond2": "Standing behind you gives me unwavering confidence.",
    "bond3": "I am your spear. Point me at your enemies, and I shall pierce them."
  },
  "tiara": {
    "greet": "Welcome to my court, Player. Show me your light today.",
    "start": "Let our game commence. Play with majesty.",
    "check": "Check. Bow before royalty.",
    "checked": "A check against the Queen? Amusing.",
    "capture_major": "Such treasures belong in the royal treasury.",
    "captured": "A minor sacrifice for the realm.",
    "promote": "Behold the crowning splendor of the sovereign!",
    "skill": "Star Decree! Gather the celestial forces!",
    "win": "Checkmate. The crown remains supreme.",
    "lose": "Splendidly played. You have conquered my heart as well.",
    "levelup": "The royal aura grows ever more radiant.",
    "good_move": "A regal and dignified decision.",
    "bad_move": "Careless. Royalty does not make such blunders.",
    "thinking": "Pondering the fate of the board...",
    "tap1": "You may approach the throne.",
    "tap2": "Fufu, so bold before your Queen.",
    "tap3": "The King is the heart of the cosmos. Guard it with your life.",
    "bond1": "I am glad I chose to trust in your warmth.",
    "bond2": "No longer do I rule over a cold, empty cosmos.",
    "bond3": "With you beside me, our kingdom shines with eternal starlight."
  },
  "stella": {
    "greet": "Welcome back Stella! Let's reach for the stars today!",
    "start": "Match start Stella! Give it all you've got!",
    "check": "Check Stella! The stars are aligning!",
    "checked": "Yikes, we're in check Stella! Watch out!",
    "capture_major": "Big piece captured Stella! Yahoo!",
    "captured": "Oh no Stella... that piece was super important!",
    "promote": "Twinkle twinkle, promotion star!",
    "skill": "Star blessing, shower us with luck!",
    "win": "We won Stella! Star power victory!",
    "lose": "Aww, defeated Stella... We'll get 'em next time!",
    "levelup": "Level up Stella! I'm practically supernova!",
    "good_move": "Nice move Stella! Perfect trajectory!",
    "bad_move": "Uh oh, turbulent skies ahead Stella!",
    "thinking": "Consulting the star charts Stella...",
    "tap1": "Need navigation assistance Stella?",
    "tap2": "Hehehe, ticklish Stella!",
    "tap3": "There are 81 stars on the shogi board Stella!",
    "bond1": "Exploring the cosmos with you is so much fun Stella!",
    "bond2": "You're the brightest star in the entire sky Stella!",
    "bond3": "Let's explore every corner of the universe together Stella!"
  }
};

export const CARDS_EN = {
  "koharu_r": {
    "title": "Novice Pawn",
    "flavor": "One step at a time is fine, as long as it's forward."
  },
  "koharu_sr": {
    "title": "Cherry Blossom Steps",
    "flavor": "Walking down the petal-strewn path with you."
  },
  "koharu_ssr": {
    "title": "Komahime of the Spring Breeze",
    "flavor": "Even a Pawn can become a Gold once it promotes!"
  },
  "koharu_ur": {
    "title": "Radiance of Tokin",
    "flavor": "The day the smallest piece shone the brightest.",
    "storyReward": true
  },
  "setsuna_r": {
    "title": "Moonlit Reader",
    "flavor": "Silence is the greatest companion to deep thought."
  },
  "setsuna_sr": {
    "title": "Diagonal Melody",
    "flavor": "A beam of light racing across the diagonals."
  },
  "setsuna_ssr": {
    "title": "Lunar Eclipse of the Horse",
    "flavor": "When the moon wanes, the entire board is revealed."
  },
  "tsubasa_r": {
    "title": "Straight Fire",
    "flavor": "When in doubt, strike forward!"
  },
  "tsubasa_sr": {
    "title": "Ranging Rook Fighter",
    "flavor": "The moment I swing my Rook is when my heart beats fastest."
  },
  "tsubasa_ssr": {
    "title": "Crimson Dragon King",
    "flavor": "Become the Dragon and scorch the heavens."
  },
  "yuzuha_r": {
    "title": "Timid Knight",
    "flavor": "Hop... a small, gentle leap forward."
  },
  "yuzuha_sr": {
    "title": "Wind-Riding Leap",
    "flavor": "Leaping over walls that no one else can climb."
  },
  "yuzuha_ssr": {
    "title": "Verdant Ambush",
    "flavor": "The double-forking wind sweeps across the board."
  },
  "kogane_r": {
    "title": "Veranda Big Sister",
    "flavor": "Tea is ready for you."
  },
  "kogane_sr": {
    "title": "Golden Fortress",
    "flavor": "Right beside the King is my favorite place."
  },
  "kogane_ssr": {
    "title": "Goddess of Golden Aegis",
    "flavor": "Flawless defense is the ultimate attack."
  },
  "ciel_r": {
    "title": "Silver Lady",
    "flavor": "Good day. ...Don't just stare, sit down."
  },
  "ciel_sr": {
    "title": "Masquerade of the Zig-Zag",
    "flavor": "Silver dances like a swallow, steps graceful and refined."
  },
  "ciel_ssr": {
    "title": "Queen of Glacial Silver",
    "flavor": "A freezing, decisive strike made just for you."
  },
  "rin_r": {
    "title": "Single-Minded Lance",
    "flavor": "Forward. Always straight forward."
  },
  "rin_sr": {
    "title": "Violet Flash",
    "flavor": "An edge attack striking like sudden lightning."
  },
  "rin_ssr": {
    "title": "Thunder Lance: Pierce",
    "flavor": "Unwavering resolve piercing clean through the lines."
  },
  "tiara_sr": {
    "title": "Queen of the Star Board",
    "flavor": "Kneel before me. ...Just a joke."
  },
  "tiara_ssr": {
    "title": "Sealed Star",
    "flavor": "Eighty-one stars protected all alone in the dark."
  },
  "tiara_ur": {
    "title": "Tiara of the Star Crown",
    "flavor": "The stars align once more, and the Queen smiles."
  },
  "stella_r": {
    "title": "Celestial Guide Fairy",
    "flavor": "Whenever you're lost, leave it to Stella!"
  },
  "stella_sr": {
    "title": "Glittering Stella",
    "flavor": "Sparkling stardust everywhere, super shiny!"
  }
};

export const SKILLS_EN = {
  "sakura_guide": {
    "name": "Sakura Guidance",
    "desc": "Reveals the best move with cherry-blossom light"
  },
  "moon_rewind": {
    "name": "Moonlit Rewind",
    "desc": "Rewinds the previous move for both players"
  },
  "crimson_reinforce": {
    "name": "Crimson Reinforcements",
    "desc": "Adds 1 Pawn to your hand pieces"
  },
  "wind_insight": {
    "name": "Verdant Insight",
    "desc": "Reveals opponent's threat arrow"
  },
  "golden_guard": {
    "name": "Golden Aegis",
    "desc": "Adds 1 Gold to your hand pieces"
  },
  "silver_seal": {
    "name": "Glacial Silver Seal",
    "desc": "Opponent cannot drop pieces for 2 turns"
  },
  "lightning_focus": {
    "name": "Lightning Disruption",
    "desc": "Dulls opponent AI calculation for 3 turns"
  },
  "star_decree": {
    "name": "Star Decree",
    "desc": "Adds 1 Silver and 1 Pawn to your hand pieces"
  }
};

export const MODES_EN = {
  "story": {
    "name": "Story Mode",
    "desc": "A journey with the Komahime to restore light to the 81 stars."
  },
  "free": {
    "name": "Free Match",
    "desc": "Choose your opponent, strength, and handicap freely."
  },
  "skill": {
    "name": "Skill Battle",
    "desc": "Komahime skills enabled! Charge gauge for game-changing reversals."
  },
  "random": {
    "name": "Random Shogi",
    "desc": "First rank pieces shuffled! Pure tactics beyond traditional book lines."
  },
  "blitz": {
    "name": "Blitz 10s",
    "desc": "10 seconds per move! Timeout is a loss. Trust your instincts!"
  },
  "fever": {
    "name": "Fever Shogi",
    "desc": "Events every 8 moves! Rain of pieces and Star Squares create joyful chaos."
  },
  "tsume": {
    "name": "Tsume Shogi Challenge",
    "desc": "Deliver consecutive checks to checkmate the King."
  }
};

export const HANDICAPS_EN = {
  "none": "Even",
  "kyo": "Lance Handicap",
  "kaku": "Bishop Handicap",
  "hisha": "Rook Handicap",
  "nimai": "Two-Piece Handicap",
  "pKaku": "Self Bishop Handicap",
  "pHisha": "Self Rook Handicap"
};

export const LEVELS_EN = {
  "1": "Chirp (Lv.1)",
  "2": "Apprentice (Lv.2)",
  "3": "Novice (Lv.3)",
  "4": "Intermediate (Lv.4)",
  "5": "Advanced (Lv.5)",
  "6": "Expert (Lv.6)",
  "7": "Master Candidate (Lv.7)",
  "8": "Stargazer (Lv.8)",
  "9": "Star Reader (Lv.9)",
  "10": "Lord of the Star Board (Lv.10)"
};

export const TITLES_EN = {
  "見習い指し手": "Apprentice Player",
  "駆け出し指し手": "Novice Player",
  "一人前の指し手": "Journeyman Player",
  "熟練の指し手": "Skilled Player",
  "星盤の達人": "Star Board Master",
  "星詠みの名人": "Celestial Grandmaster"
};

export const PIECES_EN = {
  "1": {
    "kanji": "歩",
    "face": "P",
    "name": "Pawn",
    "full": "Pawn"
  },
  "2": {
    "kanji": "香",
    "face": "L",
    "name": "Lance",
    "full": "Lance"
  },
  "3": {
    "kanji": "桂",
    "face": "N",
    "name": "Knight",
    "full": "Knight"
  },
  "4": {
    "kanji": "銀",
    "face": "S",
    "name": "Silver",
    "full": "Silver General"
  },
  "5": {
    "kanji": "金",
    "face": "G",
    "name": "Gold",
    "full": "Gold General"
  },
  "6": {
    "kanji": "角",
    "face": "B",
    "name": "Bishop",
    "full": "Bishop"
  },
  "7": {
    "kanji": "飛",
    "face": "R",
    "name": "Rook",
    "full": "Rook"
  },
  "8": {
    "kanji": "玉",
    "face": "K",
    "name": "King",
    "full": "King"
  },
  "9": {
    "kanji": "と",
    "face": "+P",
    "name": "Tokin",
    "full": "Promoted Pawn (Tokin)"
  },
  "10": {
    "kanji": "成香",
    "face": "+L",
    "name": "+Lance",
    "full": "Promoted Lance"
  },
  "11": {
    "kanji": "成桂",
    "face": "+N",
    "name": "+Knight",
    "full": "Promoted Knight"
  },
  "12": {
    "kanji": "成銀",
    "face": "+S",
    "name": "+Silver",
    "full": "Promoted Silver"
  },
  "13": {
    "kanji": "馬",
    "face": "+B",
    "name": "Horse",
    "full": "Dragon Horse"
  },
  "14": {
    "kanji": "龍",
    "face": "+R",
    "name": "Dragon",
    "full": "Dragon King"
  }
};

export const STRATEGIES_EN = {
  "居飛車": "Static Rook",
  "振り飛車": "Ranging Rook",
  "中飛車": "Central Rook",
  "四間飛車": "Fourth-file Rook",
  "三間飛車": "Third-file Rook",
  "向かい飛車": "Opposing Rook",
  "矢倉": "Yagura",
  "角換わり": "Bishop Exchange",
  "横歩取り": "Side Pawn Picker",
  "相掛かり": "Double Wing Attack",
  "相振り飛車": "Double Ranging Rook",
  "石田流": "Ishida Style",
  "居飛車穴熊": "Static Rook Anaguma",
  "ゴキゲン中飛車": "Cheerful Central Rook",
  "雁木": "Gangi",
  "相居飛車": "Double Static Rook",
  "先手中飛車": "Sente Central Rook",
  "後手中飛車": "Gote Central Rook",
  "先手四間飛車": "Sente Fourth-file Rook",
  "後手四間飛車": "Gote Fourth-file Rook",
  "先手三間飛車": "Sente Third-file Rook",
  "後手三間飛車": "Gote Third-file Rook",
  "先手向かい飛車": "Sente Opposing Rook",
  "後手向かい飛車": "Gote Opposing Rook"
};

export const REASONS_EN = {
  "mate": "Checkmate",
  "resign": "Resignation",
  "timeout": "Time Out",
  "sennichite": "Repetition Draw",
  "perpetual": "Perpetual Check Forfeit",
  "maxmoves": "Move Limit Draw",
  "nomove": "No Legal Moves",
  "tsume_fail": "Tsume Failed",
  "abort": "Match Aborted"
};

export const CHAPTERS_EN = {
  "ch0": "Prologue: The First Step",
  "ch1": "Chapter 1: Forest of the Verdant Breeze",
  "ch2": "Chapter 2: The Direct Bamboo Grove",
  "ch3": "Chapter 3: Ball of Glacial Silver",
  "ch4": "Chapter 4: The Golden Castle",
  "ch5": "Chapter 5: Hill of Crimson Flames",
  "ch6": "Chapter 6: Tower of the Moonlit Shadow",
  "ch7": "Final Chapter: The Celestial Throne"
};

export const STORY_EN = {
  "prologue": [
    "Summer vacation. Up in his grandfather's attic, {player} stumbled upon an antique shogi board.",
    "Resting upon the board was a single piece — a Pawn glowing with a faint cherry-blossom light.",
    "The instant {player}'s fingertips made gentle contact...",
    "...Wah?! W-We're connected! You really are a player!",
    "Nice to meet you! I'm Koharu Harusaki. A Komahime born from the Pawn piece!",
    "Welcome to the Star Board realm! I'm Stella, your fairy guide stella!",
    "This world is made of 81 stars stella. But all their light is about to fade away stella...",
    "Queen Tiara of the Jade King sealed the starlight away. The other Komahimes are all asleep without players...",
    "But if we work together with you, Player! If we connect our hearts through shogi, the stars will shine again!",
    "I'm the smallest, weakest piece, but... I can always take one step forward.",
    "So... will you please become my player?",
    "({player} gently took Koharu's outstretched hand.)",
    "The pact is sealed stella! Let's do a practice match to brush up on our moves stella!"
  ],
  "ch0_pre": [
    "Practice match stella! Tap a piece and the valid destination squares will light up stella!",
    "Whenever you're stuck, tap \"Hint\"! I'll think through the position with you!"
  ],
  "ch0_win": [
    "Incredible stella! I can hardly believe this is your first time stella!",
    "We did it! One of the stars just lit up! ...Wait, I hear the wind rustling from the forest over there!"
  ],
  "ch0_lose": [
    "So close stella! You can challenge it again as many times as you like stella!"
  ],
  "ch1_pre": [
    "Sunlight filters through the forest canopy. Atop a mossy boulder, a green-haired girl sits hugging her knees.",
    "Eep...! W-Who goes there...? A... a player...?",
    "Yuzuha-chan! Let's restore the light of the stars together!",
    "I-I'm not anyone special... But... maybe if it's through shogi, I can talk to you...",
    "H-Here I come...! Knights hop forward like the wind...!"
  ],
  "ch1_win": [
    "I-I lost... But somehow, my heart feels so warm and bright...",
    "Um... would you take me along with you, too...?"
  ],
  "ch1_lose": [
    "I... I actually won... W-Will you come visit me again...?"
  ],
  "ch2_pre": [
    "A dense grove of towering bamboo. Deep within, a young warrior stands waiting with lance poised.",
    "...A player, I see. I am Rin Yarimizu. Komahime of the Lance.",
    "Words are unnecessary. I shall test your mettle with a single, straight thrust.",
    "Watch out for her edge attack! Rin-chan's Lance strikes like lightning!"
  ],
  "ch2_win": [
    "...Magnificent. Your moves harbor no hesitation whatsoever.",
    "At the grand ballroom ahead awaits the lady of Silver. ...She will not be an easy opponent."
  ],
  "ch2_lose": [
    "Still unrefined. ...However, return whenever you are ready."
  ],
  "ch3_pre": [
    "A grand ballroom illuminated by chandeliers of sparkling ice. A young noblewoman in a silver gown closes her fan.",
    "My, so you are the rumored player? Hmm... rather ordinary looking, aren't you?",
    "Player isn't ordinary at all! They're super strong!",
    "Then prove it on the board! Witness the graceful zig-zag steps of the Silver General!"
  ],
  "ch3_win": [
    "I-I lost...?! N-Not that I'm frustrated or anything of the sort!",
    "...Very well, I suppose. I shall accompany you on your journey."
  ],
  "ch3_lose": [
    "Ohohoho! Come back when you've honed your skills! ...I shall be waiting."
  ],
  "ch4_pre": [
    "A serene garden surrounded by shimmering golden walls.",
    "My, welcome travelers. You must be weary from your long journey. Would you like some tea?",
    "However, if your goal is to reach Lady Tiara... you must first dismantle my golden fortress.",
    "Kogane-san's castle is ironclad! Stay calm and advance step by step!"
  ],
  "ch4_win": [
    "My fortress was dismantled so gracefully. Fufu, what a dependable player.",
    "Up on the blazing hill, Tsubasa-chan can hardly contain her excitement."
  ],
  "ch4_lose": [
    "A victory for my defense. Please visit as often as you wish."
  ],
  "ch5_pre": [
    "A hilltop ablaze with the colors of sunset. A red ponytail flutters in the gusting wind.",
    "You finally arrived! I was getting tired of waiting, Player!",
    "I'm Tsubasa Hinomiya! I swing the Rook and attack, attack, attack without mercy!",
    "Tsubasa-chan's offense is ferocious! Make sure our King is properly fortified!"
  ],
  "ch5_win": [
    "Aaargh, I lost! But man, that was the most thrilling battle ever!",
    "Setsuna is next. She's up in the Moonlit Tower, reading every single possibility."
  ],
  "ch5_lose": [
    "My victory! But that was one fiery offensive. Let's brawl again soon!"
  ],
  "ch6_pre": [
    "The highest terrace of a tower bathed in full moonlight. A silver-haired girl sits quietly before the shogi board.",
    "I anticipated your arrival. I have reviewed every single record of your matches.",
    "Lady Tiara did not seal the stars away out of sheer malice. ...Are you prepared to face the truth?",
    "We are! We want Lady Tiara to smile alongside everyone again!",
    "...Very well. Then demonstrate your resolve through our calculations."
  ],
  "ch6_win": [
    "I concede. ...Your foresight runs deeper than the night sky.",
    "Lady Tiara awaits at the Celestial Throne. —Please, do not leave her alone in the dark."
  ],
  "ch6_lose": [
    "Your reading remains shallow. ...Yet, I sense undeniable promise within you."
  ],
  "ch7_pre": [
    "The throne room where countless stars lie dormant. A queen in a pure white gown slowly opens her eyes.",
    "Welcome, Player. I am Tiara Tennoji. Komahime of the Jade King.",
    "Players always depart in the end. To spare my Komahimes from heartbreak, I put the entire star realm to sleep.",
    "Lady Tiara...! They won't leave! Player is going to stay right here with us!",
    "Then show me. Show me a brilliance bright enough to rekindle the stars!"
  ],
  "ch7_win": [
    "...I concede. To think my stars could shine with such breathtaking warmth."
  ],
  "ch7_lose": [
    "The starlight is not yet sufficient. ...However, I shall wait for you."
  ],
  "ending": [
    "One by one, the 81 stars illuminate the night sky.",
    "So many stars... I had nearly forgotten the beauty of this view.",
    "An outcome beyond my calculations. ...Yet, truly the best possible conclusion.",
    "Aw yeah! The Star Board realm is completely back in action!",
    "W-Well, I suppose I contributed a modest amount as well?",
    "Fufu, tonight we celebrate together.",
    "E-Everyone is here together... I'm so happy...",
    "...Not a bad night at all.",
    "Mission accomplished stella!",
    "...Huh? My body... it's glowing—",
    "A radiant cherry-blossom light envelops Koharu. The small Pawn piece flips over, blazing with golden brilliance.",
    "I promoted...! I became a Tokin, Player!",
    "Even step by step, we made it all the way here. Because you were right beside me.",
    "Let's keep playing together forever. —In our next match, and every match after that!",
    "— Komahime Stella: Part 1 END —"
  ]
};

class I18nManager {
  constructor() {
    this.lang = 'en';
    this.setting = 'auto'; // 'auto' | 'en' | 'ja'
    this.listeners = [];
  }

  /**
   * 言語の自動検出（日本語環境のみ日本語、それ以外はすべてデフォルト英語）
   */
  detectLanguage() {
    try {
      const list = (typeof navigator !== 'undefined' && (navigator.languages || [navigator.language || ''])) || [];
      for (const l of list) {
        if (!l) continue;
        if (/^ja\b/i.test(l)) return 'ja';
      }
    } catch (e) { /* ignore */ }
    return 'en';
  }

  init(savedSetting) {
    this.setting = (savedSetting === 'ja' || savedSetting === 'en' || savedSetting === 'auto') ? savedSetting : 'auto';
    this.lang = this.setting === 'auto' ? this.detectLanguage() : this.setting;
    if (typeof document !== 'undefined') {
      document.documentElement.lang = this.lang;
      document.title = this.t('app_title');
    }
    return this.lang;
  }

  setLanguage(setting, store = null) {
    this.setting = (setting === 'ja' || setting === 'en') ? setting : 'auto';
    this.lang = this.setting === 'auto' ? this.detectLanguage() : this.setting;
    if (store && store.settings) {
      store.settings.lang = this.setting;
      store.save();
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = this.lang;
      document.title = this.t('app_title');
    }
    for (const fn of this.listeners) {
      try { fn(this.lang); } catch (e) { console.error(e); }
    }
  }

  onChange(fn) {
    this.listeners.push(fn);
  }

  t(key, params = null) {
    const table = DICT[this.lang] || DICT.en || {};
    let text = table[key];
    if (text === undefined) {
      text = DICT.en[key] !== undefined ? DICT.en[key] : (DICT.ja[key] !== undefined ? DICT.ja[key] : key);
    }
    if (params && typeof text === 'string') {
      for (const k of Object.keys(params)) {
        text = text.split('{' + k + '}').join(params[k]);
      }
    }
    return text;
  }

  char(charObj) {
    if (!charObj) return null;
    const id = typeof charObj === 'string' ? charObj : charObj.id;
    if (this.lang === 'en' && CHARS_EN[id]) {
      const base = typeof charObj === 'object' ? charObj : {};
      return { ...base, ...CHARS_EN[id] };
    }
    return charObj;
  }

  charName(charId, defaultName = '') {
    if (this.lang === 'en' && CHARS_EN[charId]) return CHARS_EN[charId].name;
    const jaNames = {
      koharu: '春咲こはる', setsuna: '夜月セツナ', tsubasa: '緋ノ宮つばさ',
      yuzuha: '風早ゆずは', kogane: '金城こがね', ciel: '白銀シエル',
      rin: '槍水りん', tiara: '天王寺ティアラ', stella: 'ステラ'
    };
    return defaultName || jaNames[charId] || charId;
  }

  charTitle(charId, defaultTitle = '') {
    if (this.lang === 'en' && CHARS_EN[charId]) return CHARS_EN[charId].title;
    const jaTitles = {
      koharu: '歩兵の駒姫', setsuna: '香車の駒姫', tsubasa: '桂馬の駒姫',
      yuzuha: '銀将の駒姫', kogane: '金将の駒姫', ciel: '角行の駒姫',
      rin: '飛車の駒姫', tiara: '玉将の駒姫', stella: '星の案内人'
    };
    return defaultTitle || jaTitles[charId] || '';
  }

  charProfile(charId, defaultProfile = '') {
    if (this.lang === 'en' && CHARS_EN[charId]) return CHARS_EN[charId].profile;
    return defaultProfile || '';
  }

  charStyle(styleKey) {
    if (this.lang === 'en') {
      return styleKey === 'furibisha' ? 'Ranging Rook' : styleKey === 'ibisha' ? 'Static Rook' : 'All-Rounder';
    }
    return styleKey === 'furibisha' ? '振り飛車党' : styleKey === 'ibisha' ? '居飛車党' : 'オールラウンダー';
  }

  charLine(charId, lineKey, defaultLine = '') {
    if (this.lang === 'en' && CHAR_LINES_EN[charId] && CHAR_LINES_EN[charId][lineKey]) {
      return CHAR_LINES_EN[charId][lineKey];
    }
    return defaultLine;
  }

  card(cardObj) {
    if (!cardObj) return null;
    const id = typeof cardObj === 'string' ? cardObj : cardObj.id;
    if (this.lang === 'en' && CARDS_EN[id]) {
      const base = typeof cardObj === 'object' ? cardObj : {};
      return { ...base, ...CARDS_EN[id] };
    }
    return cardObj;
  }

  cardTitle(cardId, defaultTitle = '') {
    if (this.lang === 'en' && CARDS_EN[cardId]) return CARDS_EN[cardId].title;
    return defaultTitle || cardId;
  }

  cardFlavor(cardId, defaultFlavor = '') {
    if (this.lang === 'en' && CARDS_EN[cardId]) return CARDS_EN[cardId].flavor;
    return defaultFlavor || '';
  }

  skill(skillId, defaultObj = null) {
    const jaSkills = {
      sakura_guide: { name: '桜花の導き', desc: '最善手を桜色の光で示す', cost: 60, color: '#ff8ac4' },
      moon_rewind: { name: '月影の巻き戻し', desc: '自分と相手の直前の手を1手ずつ戻す', cost: 80, color: '#8fb0ff' },
      crimson_reinforce: { name: '紅蓮の援軍', desc: '持ち駒に「歩」を1枚追加', cost: 50, color: '#ff6a4a' },
      wind_insight: { name: '翠風の見切り', desc: '相手の狙い（次の最善手）を矢印で表示', cost: 50, color: '#4fe0a0' },
      golden_guard: { name: '黄金の守護', desc: '持ち駒に「金」を1枚追加', cost: 100, color: '#ffc93a' },
      silver_seal: { name: '銀氷の封印', desc: '相手は2手の間、駒を打てない', cost: 80, color: '#bfe3ff' },
      lightning_focus: { name: '紫電の集中', desc: '相手AIの読みを3手の間鈍らせる', cost: 70, color: '#b98cff' },
      star_decree: { name: '星の勅命', desc: '持ち駒に「銀」と「歩」を追加', cost: 100, color: '#ffe27a' }
    };
    const base = defaultObj || jaSkills[skillId] || { name: skillId, desc: '', cost: 50 };
    if (this.lang === 'en' && SKILLS_EN[skillId]) {
      return { ...base, ...SKILLS_EN[skillId] };
    }
    return base;
  }

  moveNotation(text) {
    if (!text || this.lang !== 'en') return text;
    const fileMap = { '１': '1', '２': '2', '３': '3', '４': '4', '５': '5', '６': '6', '７': '7', '８': '8', '９': '9' };
    const rankMap = { '一': 'a', '二': 'b', '三': 'c', '四': 'd', '五': 'e', '六': 'f', '七': 'g', '八': 'h', '九': 'i' };
    const pieceMap = {
      '歩': 'Pawn', '香': 'Lance', '桂': 'Knight', '銀': 'Silver', '金': 'Gold',
      '角': 'Bishop', '飛': 'Rook', '玉': 'King', '王': 'King',
      'と': '+Pawn', '成香': '+Lance', '成桂': '+Knight', '成銀': '+Silver', '杏': '+Lance', '圭': '+Knight', '全': '+Silver',
      '馬': 'Horse', '龍': 'Dragon', '竜': 'Dragon'
    };
    let s = String(text);
    let mark = '';
    if (s.startsWith('▲') || s.startsWith('△')) {
      mark = s[0] + ' ';
      s = s.slice(1).trim();
    }
    if (s.startsWith('同')) {
      const rem = s.replace(/^同[\s　]*/, '');
      const p = pieceMap[rem] || rem;
      return `${mark}Same ${p}`;
    }
    if (s.length >= 2 && fileMap[s[0]] && rankMap[s[1]]) {
      const f = fileMap[s[0]];
      const r = rankMap[s[1]];
      let rem = s.slice(2);
      let action = '';
      if (rem.endsWith('打')) {
        action = ' (Drop)';
        rem = rem.slice(0, -1);
      } else if (rem.endsWith('不成')) {
        action = '=';
        rem = rem.slice(0, -2);
      } else if (rem.endsWith('成')) {
        action = '+';
        rem = rem.slice(0, -1);
      }
      const p = pieceMap[rem] || rem;
      return `${mark}${f}${r} ${p}${action}`;
    }
    return text;
  }

  mode(modeKey, defaultObj = null) {
    const jaModes = {
      free: { name: 'フリー対局', desc: '手合割・強さを自由に選んで対局' },
      special: { name: '特殊ルール', desc: 'スキルや変則ルールで対局' },
      story: { name: 'ストーリー', desc: '星盤界の物語' },
      tsume: { name: '詰将棋', desc: '詰将棋問題に挑戦' },
      skill: { name: 'スキルバトル', desc: '駒姫スキルを駆使して戦う' },
      random: { name: 'ランダム駒', desc: '開始時に盤上と持ち駒にランダムな駒が配られる' },
      speed: { name: '早指し 10秒', desc: '1手10秒の超高速スリルバトル' },
      blitz: { name: '早指しブリッツ', desc: '1手10秒！時間切れは負け。直感で指せ！' },
      fever: { name: 'フィーバー', desc: '3手ごとに盤上イベントが発生' }
    };
    if (this.lang === 'en' && MODES_EN[modeKey]) {
      return { ...(defaultObj || {}), ...MODES_EN[modeKey] };
    }
    return defaultObj || jaModes[modeKey] || { name: modeKey, desc: '' };
  }

  handicap(key, defaultName = '') {
    if (this.lang === 'en' && HANDICAPS_EN[key]) return HANDICAPS_EN[key];
    return defaultName || key;
  }

  levelName(lv) {
    if (this.lang === 'en' && LEVELS_EN[lv]) return LEVELS_EN[lv];
    const jaLevels = {
      1: '入門（平手）', 2: '初級', 3: '中級手前', 4: '中級', 5: '上級手前',
      6: '上級', 7: '有段', 8: '強豪', 9: '達人', 10: '名人級'
    };
    return jaLevels[lv] || `Lv.${lv}`;
  }

  playerTitle(title) {
    if (this.lang === 'en' && TITLES_EN[title]) return TITLES_EN[title];
    return title;
  }

  pieceName(type, full = false) {
    const byKanji = {
      '歩': '1', '香': '2', '桂': '3', '銀': '4', '金': '5', '角': '6', '飛': '7', '玉': '8', '王': '8',
      'と': '9', '成香': '10', '成桂': '11', '成銀': '12', '馬': '13', '竜': '14', '龍': '14'
    };
    const key = String(byKanji[type] || type);
    const info = PIECES_EN[key];
    if (!info) return String(type || '');
    if (this.lang === 'en') return full ? info.full : info.name;
    return info.kanji;
  }

  strategy(name) {
    if (!name) return '';
    if (this.lang === 'en') {
      return STRATEGIES_EN[name] || name;
    }
    return name;
  }

  reason(key, defaultText = '') {
    if (this.lang === 'en' && REASONS_EN[key]) return REASONS_EN[key];
    return defaultText || key;
  }

  chapterTitle(id, defaultTitle = '') {
    if (this.lang === 'en' && CHAPTERS_EN[id]) return CHAPTERS_EN[id];
    return defaultTitle || id;
  }

  storyLine(sceneId, index, defaultText = '') {
    if (this.lang === 'en' && STORY_EN[sceneId] && STORY_EN[sceneId][index]) {
      return STORY_EN[sceneId][index];
    }
    return defaultText;
  }

  updateDOM() {
    if (typeof document === 'undefined') return;
    document.title = this.t('app_title');
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      el.innerHTML = this.t(key);
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      el.setAttribute('title', this.t(key));
    });
  }
}

export const I18n = new I18nManager();
export const t = (key, params) => I18n.t(key, params);

if (typeof window !== 'undefined') {
  window.I18n = I18n;
}
