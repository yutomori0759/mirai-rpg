import { expect, it } from "vitest";
import { createTestScene } from "./testScene";
import { loadSnapshot, saveSnapshot, savesThisLoop, resetLoopSaves } from "../saveData";
import { breakdownStage } from "../ui/breakdown";
import { Notifications, durationMs } from "../ui/notifications";
import { setGamePhase } from "../../phase/gamePhase";

it("counts confirmed saves once, including saves followed by event refreshes", () => {
  const scene = createTestScene();
  // 計測パーツを付けるまでは数えないため、数える時期（チャプター3）にしておく。
  setGamePhase(scene, "chapter3_morning");
  for (const [count, stage] of [0,0,0,0,0,1,1,1,1,2,3,3].entries()) {
    if (count) saveSnapshot(scene, 1, 2);
    saveSnapshot(scene, 1, 2, "eventRefresh");
    expect(savesThisLoop(scene)).toBe(count);
    expect(breakdownStage(savesThisLoop(scene))).toBe(stage);
  }
  resetLoopSaves(scene);
  expect(savesThisLoop(scene)).toBe(0);
  loadSnapshot(scene, 10);
  expect(savesThisLoop(scene)).toBe(11);
  delete scene.registry.get("saveSnapshot").savesThisLoop;
  loadSnapshot(scene, 10);
  expect(savesThisLoop(scene)).toBe(0);
});

it("queues notices and only announces the latest pending objective", () => {
  const q = new Notifications();
  q.updateObjective("initial");
  expect(q.current(0)).toBeNull();
  q.enqueue("memory", "A");
  q.enqueue("save", "B");
  q.updateObjective("old", true);
  q.updateObjective("new", true);
  q.updateObjective("new", true);
  expect(q.current(0)?.message).toBe("A");
  expect(q.current(durationMs - 1)?.message).toBe("A");
  expect(q.current(durationMs)?.message).toBe("B");
  expect(q.current(durationMs * 2)?.message).toBe("new");
  expect(q.current(durationMs * 3)).toBeNull();
});
it("目的のトーストは節目だけに出し、次の一手は目的欄だけを書き換える", () => {
  const q = new Notifications();
  q.updateObjective("initial");
  q.updateObjective("step");
  expect(q.current(0)).toBeNull();
  q.updateObjective("milestone", true);
  expect(q.current(0)?.message).toBe("milestone");
});
