import { describe, expect, it } from "vitest";
import devRoom from "../../../public/assets/rooms/devRoom/layout.json";
import mirai from "../../../public/assets/rooms/mirai/layout.json";
import west from "../../../public/assets/rooms/west/layout.json";
import east from "../../../public/assets/rooms/east/layout.json";
import hall from "../../../public/assets/rooms/hall/layout.json";
import north from "../../../public/assets/rooms/north/layout.json";
import oldLab from "../../../public/assets/rooms/oldLab/layout.json";
import shared from "../../../public/assets/rooms/shared/layout.json";
import spaceLab from "../../../public/assets/rooms/spaceLab/layout.json";
import timeLab from "../../../public/assets/rooms/timeLab/layout.json";
import { getArrival, getDoors, LINKS, MAPS } from "../../scenes/mapLinks";

const layouts = { devRoom, mirai, west, east, hall, north, oldLab, shared, spaceLab, timeLab };

describe("マップの接続表", () => {
  it("扉の1マス内側に出現し、扉の上には出現しない", () => {
    for (const { door, arrive } of LINKS.flat()) {
      expect(Math.abs(door[0] - arrive[0]) + Math.abs(door[1] - arrive[1])).toBe(1);
    }
  });

  it("どの扉の行き先にも、戻るための扉がある", () => {
    for (const [a, b] of LINKS) {
      expect(getDoors(a.map).some((door) => door.targetSceneKey === MAPS[b.map].sceneKey)).toBe(true);
      expect(getArrival(a.map, b.map)).toBeDefined();
      expect(getArrival(b.map, a.map)).toBeDefined();
    }
  });

  it.each(Object.entries(layouts))("%sの配置データと扉が一致し、全ての床がつながっている", (mapId, layout) => {
    const room = MAPS[mapId as keyof typeof MAPS].room;
    expect(layout.collision).toHaveLength(room.heightInTiles);
    for (const row of layout.collision) expect(row).toHaveLength(room.widthInTiles);
    const ends = LINKS.flat().filter((end) => end.map === mapId);
    expect(ends.map(({ door, arrive, facing }) => ({ door, returnSpawn: arrive, facing }))).toEqual(
      expect.arrayContaining(layout.doors),
    );
    expect(ends).toHaveLength(layout.doors.length);

    const seen = new Set<string>();
    const queue = [ends[0].arrive];
    for (const [x, y] of queue) {
      if (layout.collision[y]?.[x] !== 0 || seen.has(`${x},${y}`)) continue;
      seen.add(`${x},${y}`);
      queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    expect(seen.size).toBe(layout.collision.flat().filter((tile) => tile === 0).length);
    expect(seen.has(layout.spawn.join(","))).toBe(true);
    if ("cast" in layout) {
      for (const { pos } of layout.cast) {
        expect(seen.has(pos.join(","))).toBe(true);
        expect(pos).not.toEqual(layout.spawn);
      }
    }
    for (const { door, arrive } of ends) {
      expect(seen.has(`${door}`)).toBe(true);
      expect(seen.has(`${arrive}`)).toBe(true);
    }
    for (const { interactions } of layout.targets) {
      for (const { stand } of interactions) {
        expect(seen.has(`${stand}`)).toBe(true);
      }
    }
  });
});
