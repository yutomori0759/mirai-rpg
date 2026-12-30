import { expect, test } from "vitest";
import { face, route, walkFrame, type Tile } from "../eventWalk";
import room from "../../../public/assets/rooms/shared/layout.json";

const tile = (gridX: number, gridY: number): Tile => ({ gridX, gridY });

test("4方向の静止位置と左右の踏み出し", () => {
  const origin = tile(0, 0);
  const targets = [tile(0, 1), tile(-1, 0), tile(1, 0), tile(0, -1)];
  targets.forEach((target, i) => {
    const dir = face(origin, target);
    expect([0, 170, 340, 510].map(ms => walkFrame(dir, ms) - 3 * i)).toEqual([0, 1, 0, 2]);
  });
});

test("同じマスへの進入とすれ違いを避け、行き止まりなら停止する", () => {
  const line = (p: Tile) => p.gridY !== 0 || p.gridX < 0 || p.gridX > 2;
  const a = tile(0, 0), b = tile(1, 0), c = tile(2, 0);
  expect(route(a, c, line, [[b, b, tile(1, 1)]])).toEqual([a, a, b, c]);
  expect(route(a, c, line, [[b, a]])).toEqual([]);
});

test("共有スペースの全員と最後に話せる各位置、各入口から会議に参加できる", () => {
  const blocked = (p: Tile) => room.collision[p.gridY]?.[p.gridX] !== 0 ||
    room.doors.some(d => d.door[0] === p.gridX && d.door[1] === p.gridY);
  const paths: Tile[][] = [];
  const pos = ([x, y]: number[]) => tile(x, y);
  for (const actor of room.cast) {
    const path = route(pos(actor.pos), pos(actor.seat), blocked, paths);
    expect(path[path.length - 1]).toEqual(pos(actor.seat));
    paths.push(path);
  }
  const starts = room.cast.flatMap(({ pos: [x, y] }) =>
    [tile(x - 1, y), tile(x + 1, y), tile(x, y - 1), tile(x, y + 1)]);
  for (const start of [...starts, ...room.doors.map(d => pos(d.returnSpawn))].filter(p => !blocked(p))) {
    const goal = pos(room.meeting.mirai);
    const last = route(start, goal, blocked, paths);
    expect(last[last.length - 1]).toEqual(goal);
  }
});
test("同じ長さの経路なら、曲がる回数が一番少ない経路を選ぶ", () => {
  const open = () => false;
  const path = route(tile(0, 0), tile(3, 2), open, []);
  expect(path).toHaveLength(6);
  const turns = path.slice(2).filter((p, i) => {
    const [a, b] = [path[i], path[i + 1]];
    return Math.sign(b.gridX - a.gridX) !== Math.sign(p.gridX - b.gridX) || Math.sign(b.gridY - a.gridY) !== Math.sign(p.gridY - b.gridY);
  }).length;
  expect(turns).toBe(1);
});
