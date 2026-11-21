import { SharedSpaceScene } from "../scenes/SharedSpaceScene";
import { DialogueLine } from "../systems/dialogue";
import { setGamePhase } from "../systems/gamePhase";

// day1.mdシーン2「朝の締め」の会話の冒頭部分。5人全員との初回会話が済んだ直後、まだ各自の
// 立ち位置にいる状態で、タダユキのこの一言だけを先に再生する。この後に白い暗転を挟んで
// 円卓へ移動する（runDay01MorningMeeting参照）。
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
// テーブルの上に2人、下に2人、右に1人を置く。deskGridX/deskGridYはテーブル（2x2マス）の左上座標。
function getMeetingSeats(
  deskGridX: number,
  deskGridY: number,
): Record<string, { gridX: number; gridY: number }> {
  return {
    タダユキ: { gridX: deskGridX, gridY: deskGridY - 1 },
    サエ: { gridX: deskGridX + 1, gridY: deskGridY - 1 },
    ユウジ: { gridX: deskGridX, gridY: deskGridY + 1 },
    ナオキ: { gridX: deskGridX + 1, gridY: deskGridY + 1 },
    ヒカリ: { gridX: deskGridX + 2, gridY: deskGridY },
  };
}

// ミライ（プレイヤー）が会議中に座る、テーブルの左（ヒカリの対面）になるマス座標。
function getMiraiMeetingSeat(deskGridX: number, deskGridY: number): { gridX: number; gridY: number } {
  return { gridX: deskGridX - 1, gridY: deskGridY };
}

// day1.mdシーン2「朝の締め」の会議イベント。まだ各自の立ち位置にいる状態でタダユキの第一声
// （MORNING_MEETING_INTRO_LINES）を再生し、それが終わったら白いフラッシュの間に、ミライを
// 含む全員をテーブルの周りに動かし、カメラをテーブル中心に切り替える。会議本編の会話
// （MORNING_MEETING_LINES）が終わったら、再び白いフラッシュを挟んで全員を元の立ち位置に戻し、
// カメラをプレイヤー追従に戻す。終了後にフェーズをday01_morning_meeting_doneへ進め、
// 二重発火を防ぐ。呼び出し元（SharedSpaceScene）で「5人全員と1回以上会話済みか」の
// 判定を済ませてから呼ぶ想定。
export function runDay01MorningMeeting(
  scene: SharedSpaceScene,
  deskGridX: number,
  deskGridY: number,
): void {
  const seats = getMeetingSeats(deskGridX, deskGridY);
  const miraiSeat = getMiraiMeetingSeat(deskGridX, deskGridY);

  scene.startNarratedDialogue(MORNING_MEETING_INTRO_LINES, () => {
    scene.playWhiteFlash(() => {
      Object.entries(seats).forEach(([name, seat]) => {
        const npc = scene.findNpcByName(name);
        if (npc) {
          scene.moveNpcSpriteTo(npc, seat.gridX, seat.gridY);
        }
      });
      scene.movePlayerSpriteTo(miraiSeat.gridX, miraiSeat.gridY);
      scene.focusCameraOnGrid(deskGridX + 0.5, deskGridY);

      scene.startNarratedDialogue(MORNING_MEETING_LINES, () => {
        scene.playWhiteFlash(() => {
          Object.keys(seats).forEach((name) => {
            const npc = scene.findNpcByName(name);
            if (npc) {
              scene.resetNpcSpriteToHomePosition(npc);
            }
          });
          scene.resetPlayerSpriteToHomePosition();
          scene.resumeCameraFollowingPlayer();
          setGamePhase(scene, "day01_morning_meeting_done");
          scene.updateGamePhaseText();
        });
      });
    });
  });
}
