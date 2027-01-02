import { expect, it } from "vitest";
import { chooseEffect, createHistory } from "../capture";

it("回収が最多で増殖が次に多く、観測禁止が最少になる", () => {
  const hits = new Map<number, number>();
  for (let i = 0; i < 1000; i++) {
    const id = chooseEffect((i + 0.5) / 1000);
    hits.set(id, (hits.get(id) ?? 0) + 1);
  }
  expect(hits.size).toBe(8);
  for (const [id, n] of hits) {
    if (id !== 1) expect(n).toBeLessThan(hits.get(1)!);
    if (id !== 1 && id !== 2) expect(n).toBeLessThan(hits.get(2)!);
    if (id !== 7) expect(n).toBeGreaterThan(hits.get(7)!);
  }
});

it("初回は前回の記録がなく、以降は直前の接触からの秒数を使う", () => {
  const record = createHistory();
  expect(record(0)).toEqual({ detections: 1, elapsed: null });
  expect(record(222100).elapsed).toBe(222);
  expect(record(224500)).toEqual({ detections: 3, elapsed: 2 });
});
