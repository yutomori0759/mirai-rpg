import { expect, it } from "vitest";
import { captureWeights, chooseEffect } from "../capture";

it("回収が最多で増殖が次に多く、途切れた声が最少になる", () => {
  const hits = new Map<number, number>();
  for (let i = 0; i < 1000; i++) {
    const id = chooseEffect((i + 0.5) / 1000);
    hits.set(id, (hits.get(id) ?? 0) + 1);
  }
  expect([...hits.keys()].sort((a, b) => a - b)).toEqual([1, 2, 4, 5, 7, 14, 16, 17, 18, 19, 20]);
  for (const [id, n] of hits) {
    if (id !== 1) expect(n).toBeLessThan(hits.get(1)!);
    if (id !== 1 && id !== 2) expect(n).toBeLessThan(hits.get(2)!);
    if (id !== 18) expect(n).toBeGreaterThan(hits.get(18)!);
  }
});

it("全確率の合計は100%で、各演出が設定した重みの分だけ選ばれる", () => {
  expect(captureWeights.reduce((sum, [, percent]) => sum + percent, 0)).toBe(100);
  const rolls = Array.from({ length: 10000 }, (_, index) => chooseEffect((index + 0.5) / 10000));
  for (const [id, percent] of captureWeights) {
    expect(rolls.filter((value) => value === id)).toHaveLength(percent * 100);
  }
});
