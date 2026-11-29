import { NorthCorridorScene } from "../scenes/NorthCorridorScene";
import { setGamePhase } from "../phase/gamePhase";
import {
  CORRIDOR_FIRST_ENCOUNTER_LINES_AFTER_CAMERA_WIDEN,
  CORRIDOR_FIRST_ENCOUNTER_LINES_BEFORE_CAMERA_WIDEN,
} from "./chapter1InvestigationDialogues";

// 初遭遇イベントの間だけ使う、広角寄りのズーム倍率。通常のCAMERA_ZOOM（1.8倍）だと、
// 北廊下の奥に出現させた影がプレイヤーの画面にほとんど見切れてしまうため、
// 「……え？」の直後に一時的にズームを戻し気味にして、影との距離感が分かるようにする。
const WIDE_CAMERA_ZOOM = 1.2;
const CAMERA_ZOOM_TWEEN_DURATION_MS = 400;

// chapter1.mdシーン4「黒い影との初遭遇」。ヒカリに頼まれてユウジを呼びに北廊下へ入った直後、
// 自動でイベント会話を再生する。「……え？」で一旦止め、カメラを広角にしてから黒い影を
// 中央の交差点に1体出現させ、残りのセリフ（怯えて逃げ出す）を再生する。
// 以降は通常の操作（BaseGameplayScene.tryMove/updateEnemies）で、敵が遅い速度で
// プレイヤーを追ってくる。開発室（chapter1YujiReport.tsが担当）へ逃げ込めば、
// シーン切り替えで敵は自然に消え、カメラのズームも次のシーンのcreate()で通常値に戻る。
// 二重発火防止として、終了時にchapter1_corridor_encounter_doneへ進める
// （NorthCorridorScene.onRoomReadyはchapter1_timelab_doneのときだけこの関数を呼ぶ想定）。
export function runChapter1CorridorFirstEncounter(
  scene: NorthCorridorScene,
  centerGridX: number,
  centerGridY: number,
): void {
  scene.startEventDialogue(CORRIDOR_FIRST_ENCOUNTER_LINES_BEFORE_CAMERA_WIDEN, () => {
    scene.setCameraZoom(WIDE_CAMERA_ZOOM, CAMERA_ZOOM_TWEEN_DURATION_MS);
    scene.spawnScriptedEnemyAtGrid(centerGridX, centerGridY);
    scene.startEventDialogue(CORRIDOR_FIRST_ENCOUNTER_LINES_AFTER_CAMERA_WIDEN, () => {
      setGamePhase(scene, "chapter1_corridor_encounter_done");
      scene.updateGamePhaseText();
    });
  });
}
