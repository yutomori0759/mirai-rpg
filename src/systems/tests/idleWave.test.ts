import { describe, expect, test } from "vitest";
import { createTestScene } from "./testScene";
import { advanceIdleTime, resetIdleTime, tickIdleWave } from "../idleWave";
import { getDistortionWave } from "../distortionWave";
import { IDLE_WAVE_INTERVAL_MS, WAVE_INCREMENT_PER_IDLE_INTERVAL } from "../gameBalance";
// 自由行動中に何も操作しないと、歪曲波が少しずつ増える（docs/mechanics.md 1章）。
describe("放置時の歪曲波の増加", () => {
  test("何も操作しない時間が決まった長さに届いたときに増え、余りは次に持ち越す", () => {
    expect(advanceIdleTime(0, IDLE_WAVE_INTERVAL_MS - 1)).toEqual({ elapsedMs: IDLE_WAVE_INTERVAL_MS - 1, waveToAdd: 0 });
    expect(advanceIdleTime(IDLE_WAVE_INTERVAL_MS - 1, 2)).toEqual({ elapsedMs: 1, waveToAdd: WAVE_INCREMENT_PER_IDLE_INTERVAL });
  });
  test("キーを押すと、最初から数え直す", () => {
    const scene = createTestScene();
    tickIdleWave(scene, IDLE_WAVE_INTERVAL_MS - 1);
    resetIdleTime(scene);
    tickIdleWave(scene, IDLE_WAVE_INTERVAL_MS - 1);
    expect(getDistortionWave(scene)).toBe(0);
    tickIdleWave(scene, 1);
    expect(getDistortionWave(scene)).toBe(WAVE_INCREMENT_PER_IDLE_INTERVAL);
  });
});
