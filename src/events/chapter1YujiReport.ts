import { DevRoomScene } from "../scenes/DevRoomScene";
import { NorthCorridorScene } from "../scenes/NorthCorridorScene";
import { SPAWN_IN_NORTH_CORRIDOR_FROM_DEV_ROOM } from "../scenes/roomLayouts";
import { setGamePhase } from "../phase/gamePhase";
import {
  YUJI_REPORT_LINES_BACK_IN_DEV_ROOM,
  YUJI_REPORT_LINES_IN_CORRIDOR,
  YUJI_REPORT_LINES_IN_DEV_ROOM,
} from "./chapter1InvestigationDialogues";

// chapter1.mdシーン5「ユウジへの報告」。北廊下で黒い影に追われ、開発室へ逃げ込んだ直後に
// 自動で再生する（部屋移動でシーンが作り直されるため、追ってきていた影は既に消えている）。
// 「確認しましょう」まで再生したら、白フラッシュを挟んでユウジと一緒に北廊下へ移動し、
// chapter1_yuji_checking_corridorへ進める（continueChapter1YujiReportInCorridor参照）。
export function runChapter1YujiReport(scene: DevRoomScene): void {
  scene.startEventDialogue(YUJI_REPORT_LINES_IN_DEV_ROOM, () => {
    scene.playWhiteFlash(() => {
      setGamePhase(scene, "chapter1_yuji_checking_corridor");
      // 開発室の扉のすぐ前（SPAWN_IN_NORTH_CORRIDOR_FROM_DEV_ROOM）に出現させる。
      // 北廊下の真ん中からではなく、ユウジと一緒に扉を出てすぐの場所から確認を始める見た目にする。
      scene.scene.start("NorthCorridorScene", {
        startWithWhiteFlash: true,
        spawnGridX: SPAWN_IN_NORTH_CORRIDOR_FROM_DEV_ROOM.gridX,
        spawnGridY: SPAWN_IN_NORTH_CORRIDOR_FROM_DEV_ROOM.gridY,
      });
    });
  });
}

// chapter1_yuji_checking_corridorの間に北廊下へ着いた直後に呼ぶ（NorthCorridorScene.onRoomReady参照）。
// プレイヤーのすぐ隣（開発室の扉側）にユウジの同行スプライトを表示してから、
// 「……何もいません」から続く短い確認の会話を再生する。終わったら再び白フラッシュを挟んで
// 開発室へ戻る。開発室側でcontinueChapter1YujiReportBackInDevRoom()が続きを引き継ぐ。
export function continueChapter1YujiReportInCorridor(scene: NorthCorridorScene): void {
  scene.showCompanionSprite(
    "ユウジ",
    "yuji",
    SPAWN_IN_NORTH_CORRIDOR_FROM_DEV_ROOM.gridX,
    SPAWN_IN_NORTH_CORRIDOR_FROM_DEV_ROOM.gridY - 1,
  );
  scene.fadeOutWhiteFlash(() => {
    scene.startEventDialogue(YUJI_REPORT_LINES_IN_CORRIDOR, () => {
      scene.playWhiteFlash(() => {
        // 開発室に戻ると、まだ残りの報告会話が続く間だけユウジが画面にいる体になる。
        // DevRoomScene.create()のbuildRoom()より前にフェーズを進めておくことで、
        // 開発室に着いた瞬間からユウジがNPCとして表示される（phase/characterPresence.ts参照。
        // chapter1_yuji_checking_corridorのまま同行扱いにすると、開発室でユウジの姿が消えて
        // 見える不具合になるため、専用のフェーズとして分けている）。
        setGamePhase(scene, "chapter1_yuji_checking_corridor_done");
        scene.scene.start("DevRoomScene", { startWithWhiteFlash: true });
      });
    });
  });
}

// 北廊下から開発室へ戻った直後（chapter1_yuji_checking_corridor_doneの間）に呼ぶ
// （DevRoomScene.onRoomReady参照）。残りの会話（ヒカリに呼ばれていたことを思い出す）を
// 再生し、終了後にchapter1_yuji_report_doneへ進める（二重発火防止）。
export function continueChapter1YujiReportBackInDevRoom(scene: DevRoomScene): void {
  scene.fadeOutWhiteFlash(() => {
    scene.startEventDialogue(YUJI_REPORT_LINES_BACK_IN_DEV_ROOM, () => {
      setGamePhase(scene, "chapter1_yuji_report_done");
      scene.updateGamePhaseText();
      // 初めて影に遭遇し、ユウジへの報告を終えた直後に「影」カテゴリの最初の記憶を解放する。
      scene.unlockShadowMemoryIfNeeded("shadow-1");
    });
  });
}
