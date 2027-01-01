import { describe, expect, test } from "vitest";
import { createTestScene } from "./testScene";
import { DEBUG_STATES, type DebugStateName } from "../debugStates";
import {
  CHAPTER3_REQUIRED_MEMORIES,
  getWorldCollapseCount,
  isRequiredMemoryUnlocked,
  isSpeechGarbledThisLoop,
  isWaitingForRequiredMemoryCheck,
  isWorldCollapsedThisLoop,
} from "../chapter3Progress";
import { getGamePhase } from "../../phase/gamePhase";
import { PROGRESS_KEYS } from "../progressKeys";
import { CHAPTER4_REQUIRED_MEMORIES, NAOKI_SECRET_MEMORY_ID } from "../chapter4Progress";
import { isMemoryCorrupted, isMemoryUnlocked } from "../memory";
function sceneFrom(name: DebugStateName) {
  const scene = createTestScene();
  DEBUG_STATES[name].apply(scene);
  return scene;
}
describe("途中の状態から始めるプリセット", () => {
  test("チャプター3の始まりでは、鍵マークの記憶を見るまで動けない", () => {
    expect(isWaitingForRequiredMemoryCheck(sceneFrom("chapter3_start"))).toBe(true);
  });
  test("チャプター3の自由行動では、動ける", () => {
    expect(isWaitingForRequiredMemoryCheck(sceneFrom("chapter3_free"))).toBe(false);
  });
  test("台詞が崩れるプリセットでは、崩れているが世界崩壊はしていない", () => {
    const scene = sceneFrom("chapter3_garbled_speech");
    expect(isSpeechGarbledThisLoop(scene)).toBe(true);
    expect(isWorldCollapsedThisLoop(scene)).toBe(false);
  });
  test("世界崩壊のプリセットでは、崩壊していて、崩壊の累積回数に数えられている", () => {
    const scene = sceneFrom("chapter3_world_collapsed");
    expect(isWorldCollapsedThisLoop(scene)).toBe(true);
    expect(getWorldCollapseCount(scene)).toBe(1);
  });
  test("全部共有する前のプリセットでは、初めて朝に戻った直後で、残りの必須の記憶は目覚めたときの1つだけ", () => {
    const scene = sceneFrom("chapter3_before_full_share");
    expect(getGamePhase(scene)).toBe("chapter3_loop_return");
    expect(scene.registry.get(PROGRESS_KEYS.isFirstReturn)).toBe(true);
    const locked = CHAPTER3_REQUIRED_MEMORIES.filter(({ id }) => !isRequiredMemoryUnlocked(scene, id));
    expect(locked).toHaveLength(1);
  });
  test("チャプター4の始まりでは、自由行動で、チャプター4の必須の記憶はまだ1つもない", () => {
    const scene = sceneFrom("chapter4_start");
    expect(getGamePhase(scene)).toBe("chapter4_morning");
    expect(CHAPTER4_REQUIRED_MEMORIES.filter(({ id }) => isMemoryUnlocked(scene, id))).toEqual([]);
  });
  test("チャプター4で全部共有する前のプリセットでは、朝に戻った直後で、ナオキの記憶が破損している", () => {
    const scene = sceneFrom("chapter4_before_full_share");
    expect(getGamePhase(scene)).toBe("chapter4_loop_return");
    expect(CHAPTER4_REQUIRED_MEMORIES.every(({ id }) => isMemoryUnlocked(scene, id))).toBe(true);
    expect(isMemoryCorrupted(scene, NAOKI_SECRET_MEMORY_ID)).toBe(true);
  });
});
