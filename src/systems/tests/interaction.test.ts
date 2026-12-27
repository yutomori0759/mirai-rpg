import { describe, expect, it } from "vitest";
import layout from "../../../public/assets/rooms/mirai/layout.json";
import { MIRAIS_ROOM, SPAWN_IN_MIRAIS_ROOM } from "../../scenes/roomLayouts";
import { findByInteraction, getInteractionsAroundTile } from "../interaction";

describe("findByInteraction", () => {
  const target = { interactions: getInteractionsAroundTile(5, 5) };

  it("隣のマスから対象を向いていれば見つかる", () => {
    expect(findByInteraction([target], { gridX: 5, gridY: 6, facing: "up" })).toBe(target);
    expect(findByInteraction([target], { gridX: 4, gridY: 5, facing: "right" })).toBe(target);
  });

  it("向きが違えば見つからない", () => {
    expect(findByInteraction([target], { gridX: 5, gridY: 6, facing: "down" })).toBeUndefined();
  });
});

describe("ミライの個室の配置データ", () => {
  it("部屋の大きさと帰室位置がroomLayoutsと一致する", () => {
    expect([layout.width, layout.height]).toEqual([MIRAIS_ROOM.widthInTiles, MIRAIS_ROOM.heightInTiles]);
    expect(SPAWN_IN_MIRAIS_ROOM).toEqual({
      gridX: MIRAIS_ROOM.x + layout.returnSpawn[0],
      gridY: MIRAIS_ROOM.y + layout.returnSpawn[1],
    });
  });
});
