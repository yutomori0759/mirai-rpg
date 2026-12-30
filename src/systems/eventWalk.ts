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
  const queue = [[start]];
  const seen = new Set<string>();
  const horizon = Math.max(0, ...paths.map(p => p.length));
  for (let i = 0; i < queue.length; i++) {
    const path = queue[i];
    const t = path.length;
    const here = path[t - 1];
    if (same(here, goal) && paths.every(p => !p.slice(t).some(step => same(step, goal)))) return path;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]) {
      const next = { gridX: here.gridX + dx, gridY: here.gridY + dy };
      const key = [next.gridX, next.gridY, Math.min(t, horizon)].join(",");
      if (seen.has(key) || blocked(next)) continue;
      if (paths.some(p => same(at(p, t), next) || (same(at(p, t - 1), next) && same(at(p, t), here)))) continue;
      seen.add(key);
      queue.push([...path, next]);
    }
  }
  return [];
}
