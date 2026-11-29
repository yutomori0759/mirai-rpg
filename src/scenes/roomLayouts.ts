// 各部屋のサイズ・原点マス座標・扉の出現位置をまとめた設定。
// 部屋のシーン同士が互いをimportする循環依存を避けるため、共通の値はここに集約する。
//
// マップ全体の構成（十字廊下型）：
//
//                       [博士の旧研究室]
//                              |
//        [空間研究室]ーーー[北廊下]ーーー[開発室]
//        （ナオキ）            |          （サエ・ユウジ）
//                              |
//                        [共有スペース]
//                              |
//                              |
//        [ミライの個室]ーーー[南廊下]ーーー[時間研究室]
//                              |          （ヒカリ）
//                           (下は空き・将来拡張用)
//
// 各部屋は独立したシーン（それぞれ別のピクセル座標系）なので、部屋同士の
// 「隣接関係」は、お互いの扉がどの出現位置に対応しているかだけで表現する。

export const MIRAIS_ROOM = { x: 3, y: 3, widthInTiles: 15, heightInTiles: 11 };
export const SHARED_SPACE = { x: 3, y: 3, widthInTiles: 17, heightInTiles: 15 };
export const DEV_ROOM = { x: 3, y: 3, widthInTiles: 15, heightInTiles: 11 };
export const TIME_LAB = { x: 3, y: 3, widthInTiles: 15, heightInTiles: 11 };
// 廊下は影に追われて逃げる演出の舞台になるため、部屋よりも広めの腕の長さを確保する。
export const NORTH_CORRIDOR = { x: 3, y: 3, widthInTiles: 19, heightInTiles: 19 };
export const SOUTH_CORRIDOR = { x: 3, y: 3, widthInTiles: 19, heightInTiles: 19 };
export const OLD_LAB = { x: 3, y: 3, widthInTiles: 15, heightInTiles: 11 };
export const SPACE_LAB = { x: 3, y: 3, widthInTiles: 15, heightInTiles: 11 };

// --- ミライの個室 ⇔ 南廊下 ---

// 南廊下から戻ってきたときの、ミライの個室での出現位置（右の扉のすぐ左のマス）
export const SPAWN_IN_MIRAIS_ROOM = {
  gridX: MIRAIS_ROOM.x + MIRAIS_ROOM.widthInTiles - 2,
  gridY: MIRAIS_ROOM.y + Math.floor(MIRAIS_ROOM.heightInTiles / 2),
};

// ミライの個室から来たときの、南廊下での出現位置（左の扉のすぐ右のマス）
export const SPAWN_IN_SOUTH_CORRIDOR_FROM_MIRAIS_ROOM = {
  gridX: SOUTH_CORRIDOR.x + 1,
  gridY: SOUTH_CORRIDOR.y + Math.floor(SOUTH_CORRIDOR.heightInTiles / 2),
};

// --- 南廊下 ⇔ 時間研究室 ---

// 南廊下から来たときの、時間研究室での出現位置（左の扉のすぐ右のマス）
export const SPAWN_IN_TIME_LAB = {
  gridX: TIME_LAB.x + 1,
  gridY: TIME_LAB.y + Math.floor(TIME_LAB.heightInTiles / 2),
};

// 時間研究室から戻ってきたときの、南廊下での出現位置（右の扉のすぐ左のマス）
export const SPAWN_IN_SOUTH_CORRIDOR_FROM_TIME_LAB = {
  gridX: SOUTH_CORRIDOR.x + SOUTH_CORRIDOR.widthInTiles - 2,
  gridY: SOUTH_CORRIDOR.y + Math.floor(SOUTH_CORRIDOR.heightInTiles / 2),
};

// --- 南廊下 ⇔ 共有スペース ---

// 南廊下から来たときの、共有スペースでの出現位置（下の扉のすぐ上のマス）
export const SPAWN_IN_SHARED_SPACE_FROM_SOUTH_CORRIDOR = {
  gridX: SHARED_SPACE.x + Math.floor(SHARED_SPACE.widthInTiles / 2),
  gridY: SHARED_SPACE.y + SHARED_SPACE.heightInTiles - 2,
};

// 共有スペースから来たときの、南廊下での出現位置（上の扉のすぐ下のマス）
export const SPAWN_IN_SOUTH_CORRIDOR_FROM_SHARED_SPACE = {
  gridX: SOUTH_CORRIDOR.x + Math.floor(SOUTH_CORRIDOR.widthInTiles / 2),
  gridY: SOUTH_CORRIDOR.y + 1,
};

// --- 共有スペース ⇔ 北廊下 ---

// 共有スペースから来たときの、北廊下での出現位置（下の扉のすぐ上のマス）
export const SPAWN_IN_NORTH_CORRIDOR_FROM_SHARED_SPACE = {
  gridX: NORTH_CORRIDOR.x + Math.floor(NORTH_CORRIDOR.widthInTiles / 2),
  gridY: NORTH_CORRIDOR.y + NORTH_CORRIDOR.heightInTiles - 2,
};

// 北廊下から来たときの、共有スペースでの出現位置（上の扉のすぐ下のマス）
export const SPAWN_IN_SHARED_SPACE_FROM_NORTH_CORRIDOR = {
  gridX: SHARED_SPACE.x + Math.floor(SHARED_SPACE.widthInTiles / 2),
  gridY: SHARED_SPACE.y + 1,
};

// --- 北廊下 ⇔ 博士の旧研究室 ---

// 北廊下から来たときの、博士の旧研究室での出現位置（下の扉のすぐ上のマス）
export const SPAWN_IN_OLD_LAB = {
  gridX: OLD_LAB.x + Math.floor(OLD_LAB.widthInTiles / 2),
  gridY: OLD_LAB.y + OLD_LAB.heightInTiles - 2,
};

// 博士の旧研究室から戻ってきたときの、北廊下での出現位置（上の扉のすぐ下のマス）
export const SPAWN_IN_NORTH_CORRIDOR_FROM_OLD_LAB = {
  gridX: NORTH_CORRIDOR.x + Math.floor(NORTH_CORRIDOR.widthInTiles / 2),
  gridY: NORTH_CORRIDOR.y + 1,
};

// --- 北廊下 ⇔ 空間研究室（ナオキ） ---
// chapter1.mdシーン9「空間研究室付近の袋小路」。施錠ロジックは未実装で、今は普通に出入りできる。

// 北廊下から来たときの、空間研究室での出現位置（右の扉のすぐ左のマス）
export const SPAWN_IN_SPACE_LAB = {
  gridX: SPACE_LAB.x + SPACE_LAB.widthInTiles - 2,
  gridY: SPACE_LAB.y + Math.floor(SPACE_LAB.heightInTiles / 2),
};

// 空間研究室から戻ってきたときの、北廊下での出現位置（左の扉のすぐ右のマス）
export const SPAWN_IN_NORTH_CORRIDOR_FROM_SPACE_LAB = {
  gridX: NORTH_CORRIDOR.x + 1,
  gridY: NORTH_CORRIDOR.y + Math.floor(NORTH_CORRIDOR.heightInTiles / 2),
};

// --- 北廊下 ⇔ 開発室（サエ・ユウジ） ---

// 北廊下から来たときの、開発室での出現位置（左の扉のすぐ右のマス）
export const SPAWN_IN_DEV_ROOM = {
  gridX: DEV_ROOM.x + 1,
  gridY: DEV_ROOM.y + Math.floor(DEV_ROOM.heightInTiles / 2),
};

// 開発室から戻ってきたときの、北廊下での出現位置（右の扉のすぐ左のマス）
export const SPAWN_IN_NORTH_CORRIDOR_FROM_DEV_ROOM = {
  gridX: NORTH_CORRIDOR.x + NORTH_CORRIDOR.widthInTiles - 2,
  gridY: NORTH_CORRIDOR.y + Math.floor(NORTH_CORRIDOR.heightInTiles / 2),
};
