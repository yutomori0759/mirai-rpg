import Phaser from "phaser";
import { getGamePhase, getObjectiveForPhase, keepsPreviousObjective } from "../phase/gamePhase";
import { getChapter3Hint, isChapter3HintMilestone } from "./chapter3Progress";
import { getChapter4Hint, isChapter4HintMilestone } from "./chapter4Progress";
import { PROGRESS_KEYS } from "./progressKeys";
// 目的の出し方は3段階（docs/guidance.md 1章）。節目だけトーストで知らせ、次の一手は目的欄だけを書き換え、
// 場面の中で済む指示は出さずに直前の目的を残す。
export type Objective = { text: string; isMilestone: boolean };
const LAST_OBJECTIVE_KEY = PROGRESS_KEYS.lastObjective;
export function getCurrentObjective(scene: Phaser.Scene): Objective {
  const phase = getGamePhase(scene);
  if (keepsPreviousObjective(phase)) {
    return scene.registry.get(LAST_OBJECTIVE_KEY) ?? { text: "", isMilestone: false };
  }
  const objective = phase === "chapter3_morning"
    ? { text: getChapter3Hint(scene), isMilestone: isChapter3HintMilestone(scene) }
    : phase === "chapter4_morning"
      ? { text: getChapter4Hint(scene), isMilestone: isChapter4HintMilestone(scene) }
      : { text: getObjectiveForPhase(phase), isMilestone: false };
  scene.registry.set(LAST_OBJECTIVE_KEY, objective);
  return objective;
}
