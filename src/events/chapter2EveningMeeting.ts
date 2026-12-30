import type { MiraisRoomScene } from "../scenes/MiraisRoomScene";
import type { SharedSpaceScene } from "../scenes/SharedSpaceScene";
import { getArrival } from "../scenes/mapLinks";
import { MIRAIS_ROOM } from "../scenes/roomLayouts";
import { DialogueLine } from "../systems/dialogue";
import { setGamePhase } from "../phase/gamePhase";
import { setTimeOfDay } from "../phase/timeOfDay";
import { gatherAtMeetingTable } from "./chapter1MorningMeeting";

// chapter2.mdシーン11「夜の会議」。日中にヒカリが測り続けた結果を、全員で確認する。
const EVENING_MEETING_LINES: DialogueLine[] = [
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……今日は、結局何も起きませんでしたね" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ヒカリさん、今日の計測をまとめて見せてもらえますか" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "うん。朝の会議で初めて測ったときには、もうあの量が溜まってた。でも、そこからはほとんど増えてないの。会議の間も、日中も" },
  { speakerName: "サエ", portraitKey: "sae", text: "……つまり、大きく増えたのは、今朝ミライが起きてから会議が始まるまでの間、ということね" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "朝と、それからで……何か違ったのかな" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "分からない。ただの偶然かもしれないし……何か条件があるのかもしれないね" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "それと、ミライ用の計測パーツ、今夜のうちに仕上げちゃうね。サエさん、配線だけ見てもらってもいい？" },
  { speakerName: "サエ", portraitKey: "sae", text: "もちろん。明日の朝には付けられるようにしましょう" },
  { speakerName: "サエ", portraitKey: "sae", text: "とにかく、今日は何事もなく終わってよかった。ミライ、ゆっくり休んでね" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……うん。おやすみなさい" },
];

// chapter2.mdシーン12「就寝」。
const BEDTIME_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……今日は、ほんとに色々あったな" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "でも、みんな変わらず優しかった……よかった" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……おやすみなさい" },
];

// 充電設備の前（部屋内の0始まりの座標）。就寝の場面では、扉から入ってここまで歩く。
export const CHARGER_STAND: [number, number] = [11, 5];

export function runChapter2EveningMeeting(scene: SharedSpaceScene, deskGridX: number, deskGridY: number): void {
  gatherAtMeetingTable(scene, deskGridX, deskGridY);
  scene.fadeOutWhiteFlash(() => {
    scene.startEventDialogue(EVENING_MEETING_LINES, () => {
      scene.playBlackout(() => {
        setGamePhase(scene, "chapter2_bedtime");
        scene.scene.start("MiraisRoomScene", { startWithBlackout: true, ...getArrival("mirai", "hall") });
      });
    });
  });
}

// 就寝の会話の後、暗転したまま翌朝（3月3日）のミライの個室へ移る。
export function runChapter2Bedtime(scene: MiraisRoomScene): void {
  const charger = { gridX: MIRAIS_ROOM.x + CHARGER_STAND[0], gridY: MIRAIS_ROOM.y + CHARGER_STAND[1] };
  scene.fadeOutWhiteFlash(() => {
    scene.walkEvent([{ goal: charger, facing: "up" }], () => scene.startEventDialogue(BEDTIME_LINES, () => {
      scene.playBlackout(() => {
        setGamePhase(scene, "chapter2_next_morning");
        setTimeOfDay(scene, "morning");
        scene.scene.start("MiraisRoomScene", { startWithBlackout: true, spawnGridX: charger.gridX, spawnGridY: charger.gridY, facingDirection: "down" });
      });
    }));
  });
}
