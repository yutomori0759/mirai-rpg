import Phaser from "phaser";
import { getGamePhase, getObjectiveForPhase } from "../phase/gamePhase";
import { getChapter3Hint } from "./chapter3Progress";

// 画面下に表示する「今の目的」。チャプター3は固定の目的がないため、記憶の解放状況からヒントを作る。
export function getCurrentObjective(scene: Phaser.Scene): string {
  const phase = getGamePhase(scene);
  return phase === "chapter3_morning" ? getChapter3Hint(scene) : getObjectiveForPhase(phase);
}
