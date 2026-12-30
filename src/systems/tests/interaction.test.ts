import { describe, expect, it } from "vitest";
import miraiLayout from "../../../public/assets/rooms/mirai/layout.json";
import sharedLayout from "../../../public/assets/rooms/shared/layout.json";
import { getMeetingSeats, getMiraiMeetingSeat } from "../../events/chapter1MorningMeeting";
import { MIRAIS_ROOM, SHARED_SPACE } from "../../scenes/roomLayouts";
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
  it("鏡の前と丸テーブル横のマットに立てる", () => {
    expect(miraiLayout.collision[4][4]).toBe(0);
    expect(miraiLayout.collision[7][6]).toBe(0);
  });

  it("部屋の大きさがroomLayoutsと一致する", () => {
    expect([miraiLayout.width, miraiLayout.height]).toEqual([MIRAIS_ROOM.widthInTiles, MIRAIS_ROOM.heightInTiles]);
  });
});

describe("共有スペースの配置データ", () => {
  const toWorld = ([x, y]: number[]) => ({ gridX: SHARED_SPACE.x + x, gridY: SHARED_SPACE.y + y });

  it("部屋の大きさがroomLayoutsと一致する", () => {
    expect([sharedLayout.width, sharedLayout.height]).toEqual([SHARED_SPACE.widthInTiles, SHARED_SPACE.heightInTiles]);
  });

  it("ホワイトボードの位置は通れない", () => {
    expect(sharedLayout.collision[7].slice(13, 18)).toEqual([0, 1, 1, 1, 0]);
    expect(sharedLayout.collision[6].slice(13, 18)).toEqual([0, 0, 0, 0, 0]);
  });

  it("会議の座席が配置データと一致する", () => {
    const table = toWorld(sharedLayout.meeting.table);
    const seats = getMeetingSeats(table.gridX, table.gridY);
    for (const { label, seat } of sharedLayout.cast) {
      expect(seats[label]).toEqual(toWorld(seat));
    }
    expect(getMiraiMeetingSeat(table.gridX, table.gridY)).toEqual(toWorld(sharedLayout.meeting.mirai));
  });
});
