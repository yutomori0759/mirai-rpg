import Phaser from "phaser";

// ゲーム全体の進行状況（フェーズ）を表す。
// "opening"：オープニングナレーションを見ている最中。まだ自由行動はできない。
// "day01_morning"：Day1の朝、自由行動が始まった状態。時間を戻しても、このフェーズのままになる
//   （time戻しはフェーズを進めるものではなく、day01_morningの中で何度でも起きる想定）。
// "day01_morning_meeting_done"：day1.mdシーン2「朝の締め」の会議イベントを見終えた状態。
//   共有スペースで5人全員と1回ずつ会話したタイミングで、day01_morningからここに進む。
// "day01_timelab_waiting_for_save"：day1.mdシーン3の途中、ヒカリに「状態キャプチャ、
//   お願いね」と言われた後、プレイヤーがメニューからセーブを実行するのを待っている状態。
//   セーブが完了すると、続きの会話（歪曲波の発見）が始まりday01_timelab_doneへ進む。
// "day01_timelab_done"：day1.mdシーン3「日課の状態キャプチャ」をヒカリの時間研究室で
//   見終えた状態。day01_timelab_waiting_for_saveからここに進む。
//   二重発火防止のガードとしても使う（このフェーズになった後は再びイベントを発生させない）。
export type GamePhase =
  | "opening"
  | "day01_morning"
  | "day01_morning_meeting_done"
  | "day01_timelab_waiting_for_save"
  | "day01_timelab_done";

const REGISTRY_KEY = "gamePhase";

export function getGamePhase(scene: Phaser.Scene): GamePhase {
  return scene.registry.get(REGISTRY_KEY) ?? "opening";
}

export function setGamePhase(scene: Phaser.Scene, phase: GamePhase): void {
  scene.registry.set(REGISTRY_KEY, phase);
}

// 各フェーズに対応する「今の目的」の文言。部屋ごとに設定を書く代わりに、フェーズに対して
// 1つだけ目的を持たせることで、廊下などの中間の部屋でも目的が表示され続けるようにする
// （BaseGameplayScene.updateObjectiveText参照）。
// セーブ必須待ちのフェーズ（WAITING_FOR_SAVE_PHASES参照）は、目的パネルではなく専用の
// 操作ガイド（MANDATORY_SAVE_GUIDE_TEXT）で案内するため、ここでは空文字にしている。
const OBJECTIVE_BY_PHASE: Record<GamePhase, string> = {
  opening: "",
  day01_morning: "共有スペースに行って、みんなに挨拶しよう",
  day01_morning_meeting_done: "ヒカリの時間研究室に行こう",
  day01_timelab_waiting_for_save: "",
  day01_timelab_done: "開発室にいるユウジを呼んでこよう",
};

export function getObjectiveForPhase(phase: GamePhase): string {
  return OBJECTIVE_BY_PHASE[phase];
}

// 「プレイヤーがメニューからセーブを実行するまで、移動・調べる操作を受け付けない」イベントの
// 最中であるフェーズの集合。該当する間は、BaseGameplayScene.update()が移動等をブロックし、
// 代わりにMANDATORY_SAVE_GUIDE_TEXTの操作ガイドを画面に表示する。
const WAITING_FOR_SAVE_PHASES: ReadonlySet<GamePhase> = new Set<GamePhase>([
  "day01_timelab_waiting_for_save",
]);

export function isWaitingForMandatorySave(phase: GamePhase): boolean {
  return WAITING_FOR_SAVE_PHASES.has(phase);
}

// セーブ必須待ちの間、目的パネルの代わりに表示する操作ガイドの文言。
export const MANDATORY_SAVE_GUIDE_TEXT = "Enterキーでメニューを開き、「セーブ」を選ぼう";
