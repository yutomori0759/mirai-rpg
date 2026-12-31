// 各部屋のサイズ・原点マス座標をまとめた設定。部屋同士の接続はmapLinks.tsで定義する（docs/map.md参照）。
//
// マップ全体の構成：
//
//                       [博士の旧研究室]
//                              |
//        [開発室]ーーーーー[北廊下]ーーー[空間研究室]
//      （サエ・ユウジ）        |          （ナオキ）|
//                              |                   |
//                        [共有スペース]ーーー[東廊下]
//                              |                   |
//        [ミライの個室]ーーー[南廊下]ーーー[時間研究室]
//                                             （ヒカリ）
//
// 各部屋は独立したシーン（それぞれ別のピクセル座標系）。

// 1マスのサイズ（ピクセル）。ドット絵RPGで一般的なサイズ。
export const TILE_SIZE_PX = 32;
export const MIRAIS_ROOM = { x: 3, y: 3, widthInTiles: 15, heightInTiles: 12 };
export const SHARED_SPACE = { x: 3, y: 3, widthInTiles: 19, heightInTiles: 15 };
export const DEV_ROOM = { x: 3, y: 3, widthInTiles: 17, heightInTiles: 13 };
export const TIME_LAB = { x: 3, y: 3, widthInTiles: 17, heightInTiles: 13 };
// 廊下は影に追われて逃げる演出の舞台になるため、部屋よりも広めの腕の長さを確保する。
export const NORTH_CORRIDOR = { x: 3, y: 3, widthInTiles: 19, heightInTiles: 19 };
export const SOUTH_CORRIDOR = { x: 3, y: 3, widthInTiles: 19, heightInTiles: 19 };
export const EAST_CORRIDOR = { x: 3, y: 3, widthInTiles: 15, heightInTiles: 19 };
export const OLD_LAB = { x: 3, y: 3, widthInTiles: 17, heightInTiles: 13 };
export const SPACE_LAB = { x: 3, y: 3, widthInTiles: 17, heightInTiles: 13 };
