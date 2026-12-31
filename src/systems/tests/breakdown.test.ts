import { expect, it } from "vitest";
import { createTestScene } from "./testScene";
import { loadSnapshot, saveSnapshot, savesThisLoop, resetLoopSaves } from "../saveData";
import { breakdownStage } from "../ui/breakdown";
import { CAPTURE_BREAKDOWN_STAGE_COUNTS } from "../gameBalance";
import { setGamePhase } from "../../phase/gamePhase";
it("1周のセーブ回数が段階の回数に達するたびに崩れが1段階進み、イベントの状態キャプチャは数えない", () => {
  const scene = createTestScene();
  setGamePhase(scene, "chapter3_morning");
  const stages: number[] = [];
  for (let count = 0; count <= CAPTURE_BREAKDOWN_STAGE_COUNTS[2] + 1; count++) {
    if (count) saveSnapshot(scene, 1, 2);
    saveSnapshot(scene, 1, 2, "eventRefresh");
    expect(savesThisLoop(scene)).toBe(count);
    stages.push(breakdownStage(count));
  }
  CAPTURE_BREAKDOWN_STAGE_COUNTS.forEach((threshold, i) => {
    expect(stages[threshold - 1], `${threshold}回目の手前`).toBe(i);
    expect(stages[threshold], `${threshold}回目`).toBe(i + 1);
  });
});
it("朝に戻ると回数は0になり、ロードするとセーブした時点の回数に戻る", () => {
  const scene = createTestScene();
  setGamePhase(scene, "chapter3_morning");
  for (let i = 0; i < 4; i++) saveSnapshot(scene, 1, 2);
  resetLoopSaves(scene);
  expect(savesThisLoop(scene)).toBe(0);
  loadSnapshot(scene, 0);
  expect(savesThisLoop(scene)).toBe(4);
});
