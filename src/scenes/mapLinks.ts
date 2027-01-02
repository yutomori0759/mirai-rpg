import { Direction } from "../systems/interaction";
import {
  DEV_ROOM,
  EAST_CORRIDOR,
  MIRAIS_ROOM,
  NORTH_CORRIDOR,
  OLD_LAB,
  SHARED_SPACE,
  SOUTH_CORRIDOR,
  SPACE_LAB,
  TIME_LAB,
} from "./roomLayouts";

export const MAPS = {
  west: { sceneKey: "WestCorridorScene", room: { x: 3, y: 3, widthInTiles: 15, heightInTiles: 12 } },
  surface: { sceneKey: "SurfaceScene", room: { x: 0, y: 14, widthInTiles: 20, heightInTiles: 1 } },
  road: { sceneKey: "UndergroundScene", room: { x: 0, y: 14, widthInTiles: 305, heightInTiles: 1 } },
  site: { sceneKey: "ImpactSiteScene", room: { x: 0, y: 14, widthInTiles: 25, heightInTiles: 1 } },
  mirai: { sceneKey: "MiraisRoomScene", room: MIRAIS_ROOM },
  hall: { sceneKey: "SouthCorridorScene", room: SOUTH_CORRIDOR },
  shared: { sceneKey: "SharedSpaceScene", room: SHARED_SPACE },
  north: { sceneKey: "NorthCorridorScene", room: NORTH_CORRIDOR },
  east: { sceneKey: "EastCorridorScene", room: EAST_CORRIDOR },
  devRoom: { sceneKey: "DevRoomScene", room: DEV_ROOM },
  spaceLab: { sceneKey: "SpaceLabScene", room: SPACE_LAB },
  timeLab: { sceneKey: "TimeLabScene", room: TIME_LAB },
  oldLab: { sceneKey: "OldLabScene", room: OLD_LAB },
};

export type MapId = keyof typeof MAPS;

// door・arriveは部屋内の0始まりのマス座標。arriveとfacingは、この部屋へ入ってきたときの位置と向き。
export type LinkEnd = { map: MapId; door: [number, number]; arrive: [number, number]; facing: Direction };

function end(map: MapId, door: [number, number], arrive: [number, number], facing: Direction): LinkEnd {
  return { map, door, arrive, facing };
}

export const LINKS: [LinkEnd, LinkEnd][] = [
  [end("shared", [0, 8], [1, 8], "right"), end("west", [14, 9], [13, 9], "left")],
  [end("west", [3, 0], [3, 1], "down"), end("surface", [1, 0], [2, 0], "right")],
  [end("hall", [8, 17], [8, 16], "up"), end("road", [0, 0], [1, 0], "right")],
  [end("road", [304, 0], [303, 0], "left"), end("site", [0, 0], [1, 0], "right")],
  [end("mirai", [7, 11], [7, 10], "up"), end("hall", [2, 7], [2, 8], "down")],
  [end("hall", [9, 0], [9, 1], "down"), end("shared", [9, 14], [9, 13], "up")],
  [end("hall", [16, 5], [16, 6], "down"), end("timeLab", [8, 12], [8, 11], "up")],
  [end("shared", [9, 3], [9, 4], "down"), end("north", [9, 18], [9, 17], "up")],
  [end("north", [0, 9], [1, 9], "right"), end("devRoom", [16, 7], [15, 7], "left")],
  [end("north", [18, 9], [17, 9], "left"), end("spaceLab", [0, 7], [1, 7], "right")],
  [end("north", [9, 0], [9, 1], "down"), end("oldLab", [8, 12], [8, 11], "up")],
  [end("shared", [18, 8], [17, 8], "left"), end("east", [0, 9], [1, 9], "right")],
  [end("east", [11, 0], [11, 1], "down"), end("spaceLab", [8, 12], [8, 11], "up")],
  [end("east", [11, 18], [11, 17], "up"), end("timeLab", [8, 2], [8, 3], "down")],
];

export type DoorPlacement = {
  gridX: number;
  gridY: number;
  targetSceneKey: string;
  spawnGridX: number;
  spawnGridY: number;
  facing: Direction;
};

function toGrid(map: MapId, [x, y]: [number, number]): { gridX: number; gridY: number } {
  return { gridX: MAPS[map].room.x + x, gridY: MAPS[map].room.y + y };
}

function getConnections(map: MapId): { here: LinkEnd; there: LinkEnd }[] {
  return LINKS.flatMap(([a, b]) => {
    if (a.map === map) return [{ here: a, there: b }];
    if (b.map === map) return [{ here: b, there: a }];
    return [];
  });
}

export function getDoors(map: MapId): DoorPlacement[] {
  return getConnections(map).map(({ here, there }) => {
    const spawn = toGrid(there.map, there.arrive);
    return {
      ...toGrid(map, here.door),
      targetSceneKey: MAPS[there.map].sceneKey,
      spawnGridX: spawn.gridX,
      spawnGridY: spawn.gridY,
      facing: there.facing,
    };
  });
}

export function getArrival(
  map: MapId,
  from: MapId,
): { spawnGridX: number; spawnGridY: number; facingDirection: Direction } {
  const connection = getConnections(map).find(({ there }) => there.map === from);
  if (!connection) {
    throw new Error(`${from}から${map}への接続がありません`);
  }
  const { gridX, gridY } = toGrid(map, connection.here.arrive);
  return { spawnGridX: gridX, spawnGridY: gridY, facingDirection: connection.here.facing };
}
