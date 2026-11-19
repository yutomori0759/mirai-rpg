import Phaser from "phaser";

// ゲーム全体の進行状況（フェーズ）を表す。
// "opening"：オープニングナレーションを見ている最中。まだ自由行動はできない。
// "day01_morning"：Day1の朝、自由行動が始まった状態。時間を戻しても、このフェーズのままになる
//   （time戻しはフェーズを進めるものではなく、day01_morningの中で何度でも起きる想定）。
// "day01_morning_meeting_done"：day1.mdシーン2「朝の締め」の会議イベントを見終えた状態。
//   共有スペースで5人全員と1回ずつ会話したタイミングで、day01_morningからここに進む。
//   二重発火防止のガードとしても使う（このフェーズになった後は再びイベントを発生させない）。
export type GamePhase = "opening" | "day01_morning" | "day01_morning_meeting_done";

const REGISTRY_KEY = "gamePhase";

export function getGamePhase(scene: Phaser.Scene): GamePhase {
  return scene.registry.get(REGISTRY_KEY) ?? "opening";
}

export function setGamePhase(scene: Phaser.Scene, phase: GamePhase): void {
  scene.registry.set(REGISTRY_KEY, phase);
}
