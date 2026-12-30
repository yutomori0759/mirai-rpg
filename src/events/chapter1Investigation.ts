import { TimeLabScene } from "../scenes/TimeLabScene";
import { getArrival } from "../scenes/mapLinks";
import { setGamePhase } from "../phase/gamePhase";
import {
  AFTER_SECOND_SAVE_LINES,
  BEFORE_SECOND_SAVE_LINES,
  INVESTIGATION_LINES,
} from "./chapter1InvestigationDialogues";

// chapter1.mdシーン6「歪曲波の調査 — もう一度、あの廊下へ」。ユウジと共に時間研究室へ戻った
// 直後に自動で再生する。観測ログ・補助計測器・初号機資料の3つの探索は仮実装のスコープ外とし
// （docs/scenario/chapter1.mdの「レビュー時に決めたい未確定事項1」参照）、会話のみで要点を進める。
// まずchapter1_investigation_in_progressへ進める（ユウジ・ヒカリ両方が同行中であることを
// 表すフェーズ。TimeLabScene.buildRoomはこれを見てヒカリの固定NPC配置をスキップする。
// gamePhase.ts参照）。プレイヤーの見た目を部屋の中央に、ヒカリの近くにユウジの同行スプライトを
// 表示してから会話を始める（開発室へ戻るとシーン切り替えで自然に消える）。
// 会話の終盤で「もう一度、あの廊下へ」確認に行く決定をし、2回目のセーブを促すイベント会話に続く。
// セーブが完了すると、TimeLabScene.onSaveCompleted()経由でcontinueAfterSecondSave()が呼ばれ、
// 短い一言のあとchapter1_investigation_doneへ進める（二重発火防止）。
export function runChapter1Investigation(scene: TimeLabScene): void {
  setGamePhase(scene, "chapter1_investigation_in_progress");
  scene.updateGamePhaseText();
  const goal = { gridX: scene.getRoomCenterGridX(), gridY: scene.getRoomCenterGridY() };
  const yuji = scene.enterWithCompanion("ユウジ", "yuji");
  const besideHikari = { gridX: scene.getHikariGridX() - 1, gridY: scene.getHikariGridY() };
  scene.walkEvent([
    { goal, facing: "right" },
    { npc: yuji, goal: besideHikari, facing: "left" },
  ], () => {
    scene.startEventDialogue(INVESTIGATION_LINES, () => {
      scene.startEventDialogue(BEFORE_SECOND_SAVE_LINES, () => {
        setGamePhase(scene, "chapter1_investigation_waiting_for_save");
        scene.updateGamePhaseText();
      });
    });
  });
}

// runChapter1Investigationでセーブ待ちになった後、プレイヤーが実際にセーブを
// 実行したときに呼ぶ（TimeLabScene.onSaveCompleted参照）。
// セーブが完了した時点で先にフェーズをchapter1_investigation_doneへ進めてから、続きの
// 短い会話を再生する（chapter1TimeLabStateCapture.tsと同じ理由。「セーブが完了した」という
// 事実と「フェーズが進む」ことを同じタイミングにする）。
// 会話が終わったら、白フラッシュを挟んで南廊下へ自動で遷移させる。movePlayerSpriteTo()で
// プレイヤーの見た目だけを部屋の中央に動かしていたため（runChapter1Investigation参照）、
// この部屋に留まって操作可能になると、見た目の位置と実際の内部座標（扉の手前のまま）が
// ずれて「右に動くと一瞬扉の手前に戻ってから動く」という不具合が起きていた。会話が終わったら
// 即座に部屋を出す（南廊下へ移動する）ことで、このズレが操作に影響する前にシーンを切り替える。
export function continueChapter1InvestigationAfterSave(scene: TimeLabScene): void {
  setGamePhase(scene, "chapter1_investigation_done");
  scene.updateGamePhaseText();
  // セーブが完了した直後の状態で、静かにセーブデータを更新する
  // （ゲームオーバー→ロードで同じセーブ待ちに戻ってしまうのを防ぐ。BaseGameplayScene参照）。
  scene.refreshSaveSnapshotAfterMandatoryEvent();
  scene.startEventDialogue(AFTER_SECOND_SAVE_LINES, () => {
    scene.playWhiteFlash(() => {
      scene.scene.start("SouthCorridorScene", getArrival("hall", "timeLab"));
    });
  });
}
