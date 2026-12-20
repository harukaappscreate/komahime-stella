// ============================================================
//  将棋の基本定数（駒種・座標・指し手エンコード）
//  盤面インデックス: sq = row*9 + col
//    row 0 = 一段目(後手側) … row 8 = 九段目(先手側)
//    col 0 = ９筋(左)     … col 8 = １筋(右)   ※先手から見た図
// ============================================================
export const BLACK = 0; // 先手 ▲
export const WHITE = 1; // 後手 △

export const EMPTY = 0;
export const FU = 1, KY = 2, KE = 3, GI = 4, KI = 5, KA = 6, HI = 7, OU = 8;
export const TO = 9, NY = 10, NK = 11, NG = 12, UM = 13, RY = 14;

export const pieceType = (p) => p & 15;
export const pieceColor = (p) => p >> 4;
export const makePiece = (type, color) => type | (color << 4);

export const PROMOTE = [0, TO, NY, NK, NG, 0, UM, RY, 0, 0, 0, 0, 0, 0, 0];
export const UNPROMOTE = [0, FU, KY, KE, GI, KI, KA, HI, OU, FU, KY, KE, GI, KA, HI];
export const canPromoteType = (t) => PROMOTE[t] !== 0;
export const isPromoted = (t) => t >= TO;

// 駒の表記
export const PIECE_KANJI = ['', '歩', '香', '桂', '銀', '金', '角', '飛', '玉', 'と', '成香', '成桂', '成銀', '馬', '龍'];
export const PIECE_FACE = ['', '歩', '香', '桂', '銀', '金', '角', '飛', '玉', 'と', '杏', '圭', '全', '馬', '龍'];
export const PIECE_NAME_FULL = ['', '歩兵', '香車', '桂馬', '銀将', '金将', '角行', '飛車', '玉将', 'と金', '成香', '成桂', '成銀', '竜馬', '竜王'];
export const SFEN_CHAR = ['', 'P', 'L', 'N', 'S', 'G', 'B', 'R', 'K'];
export const CSA_NAME = ['', 'FU', 'KY', 'KE', 'GI', 'KI', 'KA', 'HI', 'OU', 'TO', 'NY', 'NK', 'NG', 'UM', 'RY'];

// 評価値（センチポーン相当）
export const PIECE_VALUE = [0, 100, 330, 380, 540, 600, 850, 980, 20000, 560, 560, 560, 590, 1150, 1350];
export const HAND_VALUE = [0, 115, 360, 410, 580, 640, 920, 1060, 0];

// 持ち駒の並び（表示・SFEN順）
export const HAND_TYPES = [HI, KA, KI, GI, KE, KY, FU];

// 座標
export const sqOf = (row, col) => row * 9 + col;
export const rowOf = (sq) => (sq / 9) | 0;
export const colOf = (sq) => sq % 9;
export const fileOf = (sq) => 9 - (sq % 9);          // 筋 1..9
export const rankOf = (sq) => ((sq / 9) | 0) + 1;    // 段 1..9
export const sqFromFileRank = (file, rank) => (rank - 1) * 9 + (9 - file);

export const ZEN_NUM = ['', '１', '２', '３', '４', '５', '６', '７', '８', '９'];
export const KAN_NUM = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

// 指し手: from(7bit) | to<<7 | promo<<14   from>=81 は打ち (81+駒種)
export const DROP_BASE = 81;
export const mkMove = (from, to, promo) => from | (to << 7) | (promo ? 16384 : 0);
export const mkDrop = (type, to) => (DROP_BASE + type) | (to << 7);
export const mFrom = (m) => m & 127;
export const mTo = (m) => (m >> 7) & 127;
export const mPromo = (m) => (m >> 14) & 1;
export const mIsDrop = (m) => (m & 127) >= DROP_BASE;
export const mDropType = (m) => (m & 127) - DROP_BASE;

export const START_SFEN = 'lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1';

// 駒落ち（上手=後手が駒を落とす）
export const HANDICAPS = {
  none:   { name: '平手',     sfen: START_SFEN },
  kyo:    { name: '香落ち',   sfen: 'lnsgkgsn1/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL w - 1' },
  kaku:   { name: '角落ち',   sfen: 'lnsgkgsnl/1r7/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL w - 1' },
  hisha:  { name: '飛車落ち', sfen: 'lnsgkgsnl/7b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL w - 1' },
  nimai:  { name: '二枚落ち', sfen: 'lnsgkgsnl/9/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL w - 1' },
  // プレイヤーが駒を落とす（AIへのハンデ）
  pKaku:  { name: '自分が角落ち', sfen: 'lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/7R1/LNSGKGSNL b - 1' },
  pHisha: { name: '自分が飛車落ち', sfen: 'lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B7/LNSGKGSNL b - 1' },
};
