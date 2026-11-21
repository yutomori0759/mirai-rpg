import { describe, expect, test } from "vitest";
import { createTestScene } from "./testScene";
import {
  getAllNpcVisitCounts,
  getNpcVisitCount,
  incrementNpcVisitCount,
  resetAllNpcVisits,
  restoreNpcVisitCounts,
} from "../npcVisits";

describe("npcVisits", () => {
  test("話しかけたことがないNPCの会話回数は0", () => {
    const scene = createTestScene();
    expect(getNpcVisitCount(scene, "SharedSpaceScene:未使用NPC-初期値確認")).toBe(0);
  });

  test("incrementNpcVisitCountを呼ぶたびに1ずつ増える", () => {
    const scene = createTestScene();
    const npcKey = "SharedSpaceScene:未使用NPC-増加確認";

    incrementNpcVisitCount(scene, npcKey);
    incrementNpcVisitCount(scene, npcKey);
    incrementNpcVisitCount(scene, npcKey);

    expect(getNpcVisitCount(scene, npcKey)).toBe(3);
  });

  test("別のNPCキーの会話回数には影響しない", () => {
    const scene = createTestScene();
    incrementNpcVisitCount(scene, "SharedSpaceScene:未使用NPC-独立確認A");

    expect(getNpcVisitCount(scene, "SharedSpaceScene:未使用NPC-独立確認B")).toBe(0);
  });

  test("resetAllNpcVisitsで、これまでに使われた全NPCキーの会話回数が0になる", () => {
    const scene = createTestScene();
    const npcKey = "SharedSpaceScene:未使用NPC-リセット確認";
    incrementNpcVisitCount(scene, npcKey);
    incrementNpcVisitCount(scene, npcKey);

    resetAllNpcVisits(scene);

    expect(getNpcVisitCount(scene, npcKey)).toBe(0);
  });

  test("getAllNpcVisitCountsは話しかけた分の会話回数を含む", () => {
    const scene = createTestScene();
    const npcKey = "SharedSpaceScene:未使用NPC-スナップショット確認";
    incrementNpcVisitCount(scene, npcKey);
    incrementNpcVisitCount(scene, npcKey);

    const snapshot = getAllNpcVisitCounts(scene);

    expect(snapshot[npcKey]).toBe(2);
  });

  test("restoreNpcVisitCountsでスナップショットの値が復元される", () => {
    const scene = createTestScene();
    const npcKey = "SharedSpaceScene:未使用NPC-復元確認";

    restoreNpcVisitCounts(scene, { [npcKey]: 5 });

    expect(getNpcVisitCount(scene, npcKey)).toBe(5);
  });

  test("restoreNpcVisitCountsは、スナップショットに含まれないNPCキーの値を変更しない", () => {
    const scene = createTestScene();
    const untouchedKey = "SharedSpaceScene:未使用NPC-未変更確認";
    incrementNpcVisitCount(scene, untouchedKey);

    restoreNpcVisitCounts(scene, { "SharedSpaceScene:別のNPC-復元確認2": 9 });

    expect(getNpcVisitCount(scene, untouchedKey)).toBe(1);
  });
});
