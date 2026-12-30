import { face } from "../systems/eventWalk";
import { SharedSpaceScene } from "../scenes/SharedSpaceScene";
import { DialogueLine } from "../systems/dialogue";
import { setGamePhase } from "../phase/gamePhase";

// chapter1.mdシーン2「朝の締め」の会話の冒頭部分。5人全員との初回会話が済んだ直後、まだ各自の
// 立ち位置にいる状態で、タダユキのこの一言だけを先に再生する。この後に歩いて
// 円卓へ移動する（runChapter1MorningMeeting参照）。
const MORNING_MEETING_INTRO_LINES: DialogueLine[] = [
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "さて、そろそろ時間ですね" },
];

// 円卓に集まった後に再生する、会議本編の会話。
const MORNING_MEETING_LINES: DialogueLine[] = [
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "今日も各自、予定の作業を進めましょう。何かあれば声をかけてください" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "了解っす！" },
  { speakerName: "サエ", portraitKey: "sae", text: "ユウジくん、昨日の部品はできてる？" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "完成しています。動作確認も済んでいます" },
  { speakerName: "サエ", portraitKey: "sae", text: "助かるわ" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "それでは、今日もよろしくお願いします" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "ミライ、行こっか！" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "うん！" },
];

// 5人をテーブルを囲む配置に動かすための、「NPC名 → 一時的なマス座標」の対応。
// テーブルの上に2人、下に2人、右に1人を置く。deskGridX/deskGridYはテーブル（5×2マス）の上辺中央座標。
// chapter2EmergencyMeeting.ts（チャプター2の緊急会議）でも同じ円卓配置を再利用する。
export function getMeetingSeats(
  deskGridX: number,
  deskGridY: number,
): Record<string, { gridX: number; gridY: number }> {
  return {
    タダユキ: { gridX: deskGridX - 1, gridY: deskGridY - 1 },
    サエ: { gridX: deskGridX + 1, gridY: deskGridY - 1 },
    ユウジ: { gridX: deskGridX - 1, gridY: deskGridY + 2 },
    ナオキ: { gridX: deskGridX + 1, gridY: deskGridY + 2 },
    ヒカリ: { gridX: deskGridX + 3, gridY: deskGridY + 1 },
  };
}

// ミライ（プレイヤー）が会議中に座る、テーブルの左（ヒカリの対面）になるマス座標。
export function getMiraiMeetingSeat(deskGridX: number, deskGridY: number): { gridX: number; gridY: number } {
  return { gridX: deskGridX - 3, gridY: deskGridY + 1 };
}

export function walkToMeeting(scene: SharedSpaceScene, x: number, y: number, done: () => void): void {
  const center = { gridX: x, gridY: y + 0.5 };
  const moves = Object.entries(getMeetingSeats(x, y)).flatMap(([name, goal]) => {
    const npc = scene.findNpcByName(name);
    return npc ? [{ npc, goal, facing: face(goal, center) }] : [];
  });
  scene.focusCameraOnGrid(x, y + 0.5);
  scene.walkEvent([...moves, { goal: getMiraiMeetingSeat(x, y), facing: "right" }], done);
}

// 5人とミライをテーブルの席に座らせ、カメラをテーブルの中心に合わせる（チャプター2の夜の会議・朝の報告用）。
export function gatherAtMeetingTable(scene: SharedSpaceScene, deskGridX: number, deskGridY: number): void {
  const center = { gridX: deskGridX, gridY: deskGridY + 0.5 };
  Object.entries(getMeetingSeats(deskGridX, deskGridY)).forEach(([name, seat]) => {
    const npc = scene.findNpcByName(name);
    if (npc) {
      scene.moveNpcSpriteTo(npc, seat.gridX, seat.gridY);
      scene.faceStanding(npc, face(seat, center));
    }
  });
  const miraiSeat = getMiraiMeetingSeat(deskGridX, deskGridY);
  scene.movePlayerSpriteTo(miraiSeat.gridX, miraiSeat.gridY);
  scene.faceStanding(null, "right");
  scene.focusCameraOnGrid(deskGridX, deskGridY + 0.5);
}

// chapter1.mdシーン2「朝の締め」の会議イベント。まだ各自の立ち位置にいる状態でタダユキの第一声
// （MORNING_MEETING_INTRO_LINES）を再生し、それが終わったらミライを
// 含む全員をテーブルの周りに動かし、カメラをテーブル中心に切り替える。会議本編の会話
// （MORNING_MEETING_LINES、ヒカリの誘いの一言で終わる）が終わったら、白いフラッシュの
// 最中にTimeLabScene（時間研究室）へシーン遷移する。遷移後は真っ白な状態から始まり、
// TimeLabScene側（chapter1TimeLabStateCapture.ts）がフェードアウトと続きの会話を担当する。
// 終了後にフェーズをchapter1_morning_meeting_doneへ進め、二重発火を防ぐ。呼び出し元
// （SharedSpaceScene）で「5人全員と1回以上会話済みか」の判定を済ませてから呼ぶ想定。
export function runChapter1MorningMeeting(
  scene: SharedSpaceScene,
  deskGridX: number,
  deskGridY: number,
): void {
  scene.startEventDialogue(MORNING_MEETING_INTRO_LINES, () => {
    walkToMeeting(scene, deskGridX, deskGridY, () => {

      scene.startEventDialogue(MORNING_MEETING_LINES, () => {
        setGamePhase(scene, "chapter1_morning_meeting_done");
        scene.updateGamePhaseText();
        scene.playWhiteFlash(() => {
          scene.scene.start("TimeLabScene", { startWithWhiteFlash: true });
        });
      });
    });
  });
}
