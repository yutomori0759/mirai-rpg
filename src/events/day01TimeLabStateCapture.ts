import { TimeLabScene } from "../scenes/TimeLabScene";
import { DialogueLine } from "../systems/dialogue";
import { getMemoryUnlockToastText, isMemoryUnlocked, unlockMemory } from "../systems/memory";
import { setGamePhase } from "../systems/gamePhase";

// day1.mdシーン3「日課の状態キャプチャ」の会話の前半。ヒカリに頼まれてセーブするまでの部分。
// 時間研究室に到着した直後に自動で再生する（TimeLabScene.onRoomReady参照）。
const TIME_LAB_STATE_CAPTURE_INTRO_LINES: DialogueLine[] = [
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "じゃ、いつものやろっか" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "はーい！" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "状態キャプチャ、お願いね" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "了解！" },
];

// セーブが完了した後に再生する、会話の後半。歪曲波が初めて観測される部分。
const TIME_LAB_STATE_CAPTURE_LINES: DialogueLine[] = [
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "ありがと。じゃ、いつものチェックするね" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "駆動系、異常なし。記録処理、完了" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "時間制御は……うん、今日も反応なし" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "むー。まだまだだねえ" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "まあ、気長にいこ！" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "最後に、歪曲波もゼロね〜……" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "…………ん？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "どうしたの？" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……え？" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……歪曲波、あるんだけど" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "えっ！？" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "ちょっと待って。これ、計測器の故障じゃないよね……？" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……本当に出てる" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "やったー！ 私、ちょっと進歩した！？" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "そうかもしれない！ でも、どうして急に……？" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "あ、ユウジさんにも見てもらおう！" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "ミライ、開発室にいると思うから呼んできてくれる？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "任せて！" },
];

// day1.mdシーン3「日課の状態キャプチャ」のイベント本体。TimeLabSceneに着いた直後、
// 真っ白な状態（SharedSpaceSceneの会議イベントから続く白フラッシュ）からフェードアウトし、
// 導入会話を再生する。会話が終わったらフェーズをday01_timelab_waiting_for_saveへ進め、
// プレイヤーがメニューからセーブを実行するまで待つ（目的パネルで誘導する）。
// セーブが完了すると、TimeLabScene.onSaveCompleted()経由でcontinueAfterSave()が呼ばれ、
// 続きの会話（歪曲波の発見）を再生する。それが終わったら「研究情報：歪曲波／基本項目解放」を
// 表示してフリーモードへ戻し、フェーズをday01_timelab_doneへ進める（二重発火防止）。
export function runDay01TimeLabStateCapture(scene: TimeLabScene): void {
  scene.fadeOutWhiteFlash(() => {
    scene.startNarratedDialogue(TIME_LAB_STATE_CAPTURE_INTRO_LINES, () => {
      setGamePhase(scene, "day01_timelab_waiting_for_save");
      scene.updateGamePhaseText();
    });
  });
}

// runDay01TimeLabStateCaptureでセーブ待ちになった後、プレイヤーが実際にセーブを
// 実行したときに呼ぶ（TimeLabScene.onSaveCompleted参照）。
export function continueDay01TimeLabStateCaptureAfterSave(scene: TimeLabScene): void {
  scene.startNarratedDialogue(TIME_LAB_STATE_CAPTURE_LINES, () => {
    const wasAlreadyUnlocked = isMemoryUnlocked(scene, "research", "research-4");
    unlockMemory(scene, "research", "research-4");
    if (!wasAlreadyUnlocked) {
      scene.showMemoryUnlockToast(getMemoryUnlockToastText("research", "research-4"));
    }
    setGamePhase(scene, "day01_timelab_done");
    scene.updateGamePhaseText();
  });
}
