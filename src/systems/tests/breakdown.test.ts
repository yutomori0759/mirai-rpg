import { expect, it } from "vitest";
import { createTestScene } from "./testScene";
import { loadSnapshot, saveSnapshot, savesThisLoop, resetLoopSaves } from "../saveData";
import { breakdownStage } from "../ui/breakdown";
import { setGamePhase } from "../../phase/gamePhase";
it("1周のセーブ回数で崩れの段階が5・9・10回目に上がり、イベントの状態キャプチャは数えない", () => {
  const scene = createTestScene();
  setGamePhase(scene, "chapter3_morning");
  for (const [count, stage] of [0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 3, 3].entries()) {
    if (count) saveSnapshot(scene, 1, 2);
    saveSnapshot(scene, 1, 2, "eventRefresh");
    expect(savesThisLoop(scene)).toBe(count);
    expect(breakdownStage(savesThisLoop(scene))).toBe(stage);
  }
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
