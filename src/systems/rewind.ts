import type Phaser from "phaser";
import { getDefaultLoopNo, getGamePhase, setGamePhase } from "../phase/gamePhase";
import { setTimeOfDay } from "../phase/timeOfDay";
import { isWorldCollapsedThisLoop, recordReturnToMorning } from "./chapter3Progress";
import { resetDistortionWave } from "./distortionWave";
import { corruptEligibleMemoriesOnRewind } from "./memory";
import { resetAllNpcVisits } from "./npcVisits";
import { applyProgressRewind, PROGRESS_KEYS } from "./progressKeys";
import { resetLoopSaves } from "./saveData";
// 完全巻き戻し（docs/mechanics.md 4章）で朝に戻るときの、世界の状態の戻し方。画面の演出はBaseGameplayScene.rewindTime。
// 世界の側（歪曲波、1周のセーブ回数、研究員と話した回数、その周だけの記録）は戻し、ミライの記憶と経験は残す。
// 記憶はいくつかが破損する。どの記録を残し、どれを戻すかはprogressKeys.tsの宣言に従う。
export function rewindWorldToMorning(scene: Phaser.Scene): void {
  scene.registry.set("loopNo", (scene.registry.get("loopNo") ?? getDefaultLoopNo(getGamePhase(scene))) + 1);
  const wasWorldCollapsed = isWorldCollapsedThisLoop(scene);
  resetDistortionWave(scene);
  resetLoopSaves(scene);
  resetAllNpcVisits(scene);
  corruptEligibleMemoriesOnRewind(scene);
  applyProgressRewind(scene);
  const phaseBeforeRewind = getGamePhase(scene);
  if (phaseBeforeRewind === "chapter1_cornered") {
    // チャプター1の終わりだけは、チャプター2の緊急会議の朝へ進む（1回限り）。
    setGamePhase(scene, "chapter2_morning");
  } else if (phaseBeforeRewind === "chapter3_morning" || phaseBeforeRewind === "chapter4_morning") {
    setGamePhase(scene, phaseBeforeRewind === "chapter3_morning" ? "chapter3_loop_return" : "chapter4_loop_return");
    const { isFirstReturn, isFirstReturnFromCollapse } = recordReturnToMorning(scene, wasWorldCollapsed);
    scene.registry.set(PROGRESS_KEYS.isFirstReturn, isFirstReturn);
    scene.registry.set(PROGRESS_KEYS.isFirstReturnFromCollapse, isFirstReturnFromCollapse);
    scene.registry.set(PROGRESS_KEYS.isReturnFromCollapse, wasWorldCollapsed);
  } else if (phaseBeforeRewind !== "opening") {
    setGamePhase(scene, "chapter1_morning");
  }
  setTimeOfDay(scene, "morning");
}
