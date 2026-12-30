import type { Direction } from "./interaction";

export type Tile = { gridX: number; gridY: number };
export const directions: Direction[] = ["down", "left", "right", "up"];

export function face(from: Tile, to: Tile): Direction {
  const x = to.gridX - from.gridX;
  const y = to.gridY - from.gridY;
  return Math.abs(x) > Math.abs(y) ? (x > 0 ? "right" : "left") : (y < 0 ? "up" : "down");
}

export function walkFrame(dir: Direction, elapsedMs = 0): number {
  return directions.indexOf(dir) * 3 + [0, 1, 0, 2][Math.floor(elapsedMs * 6 / 1000) % 4];
}

const same = (a: Tile, b: Tile) => a.gridX === b.gridX && a.gridY === b.gridY;
const at = (path: Tile[], time: number) => path[Math.min(time, path.length - 1)];

export function route(start: Tile, goal: Tile, blocked: (tile: Tile) => boolean, paths: Tile[][]): Tile[] {
  type Candidate = { path: Tile[]; heading: string; turns: number };
  const seen = new Set<string>();
  const horizon = Math.max(0, ...paths.map(p => p.length));
  let level: Candidate[] = [{ path: [start], heading: "", turns: 0 }];
  while (level.length) {
    const arrived = level.filter(({ path }) =>
      same(path[path.length - 1], goal) && paths.every(p => !p.slice(path.length).some(step => same(step, goal))));
    if (arrived.length) return arrived.reduce((best, c) => (c.turns < best.turns ? c : best)).path;
    const nextLevel = new Map<string, Candidate>();
    for (const { path, heading, turns } of level) {
      const t = path.length;
      const here = path[t - 1];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]) {
        const next = { gridX: here.gridX + dx, gridY: here.gridY + dy };
        if (blocked(next)) continue;
        if (paths.some(p => same(at(p, t), next) || (same(at(p, t - 1), next) && same(at(p, t), here)))) continue;
        const isStep = dx !== 0 || dy !== 0;
        const nextHeading = isStep ? `${dx},${dy}` : heading;
        const nextTurns = turns + (isStep && heading !== "" && nextHeading !== heading ? 1 : 0);
        const key = [next.gridX, next.gridY, Math.min(t, horizon), nextHeading].join(",");
        if (seen.has(key)) continue;
        const existing = nextLevel.get(key);
        if (!existing || nextTurns < existing.turns) {
          nextLevel.set(key, { path: [...path, next], heading: nextHeading, turns: nextTurns });
        }
      }
    }
    nextLevel.forEach((_, key) => seen.add(key));
    level = [...nextLevel.values()];
  }
  return [];
}
