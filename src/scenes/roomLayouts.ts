// 各部屋のサイズ・原点マス座標・扉の出現位置をまとめた設定。
// 部屋のシーン同士が互いをimportする循環依存を避けるため、共通の値はここに集約する。

export const MIRAIS_ROOM = {
  x: 3,
  y: 3,
  widthInTiles: 13,
  heightInTiles: 9,
};

export const SHARED_SPACE = {
  x: 3,
  y: 3,
  widthInTiles: 19,
  heightInTiles: 13,
};

// 共有スペースから戻ってきたときの、ミライの個室での出現位置（扉のすぐ下のマス）
export const SPAWN_IN_MIRAIS_ROOM = {
  gridX: MIRAIS_ROOM.x + Math.floor(MIRAIS_ROOM.widthInTiles / 2),
  gridY: MIRAIS_ROOM.y + 1,
};

// ミライの個室から来たときの、共有スペースでの出現位置（扉のすぐ上のマス）
export const SPAWN_IN_SHARED_SPACE = {
  gridX: SHARED_SPACE.x + Math.floor(SHARED_SPACE.widthInTiles / 2),
  gridY: SHARED_SPACE.y + SHARED_SPACE.heightInTiles - 2,
};
