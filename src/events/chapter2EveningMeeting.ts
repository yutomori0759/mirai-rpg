import type { MiraisRoomScene } from "../scenes/MiraisRoomScene";
import type { SharedSpaceScene } from "../scenes/SharedSpaceScene";
import { MIRAIS_ROOM } from "../scenes/roomLayouts";
import { DialogueLine } from "../systems/dialogue";
import { getMemoryUnlockToastText, isMemoryUnlocked, unlockMemory } from "../systems/memory";
import { setGamePhase } from "../phase/gamePhase";
import { setTimeOfDay } from "../phase/timeOfDay";
import { gatherAtMeetingTable } from "./chapter1MorningMeeting";

// chapter2.mdシーン11「夜の会議」。日中にヒカリが測り続けた結果を、全員で確認する。
const EVENING_MEETING_LINES: DialogueLine[] = [
  { speakerName: "", portraitKey: "", text: "夕食の時間に合わせて、持ち場に散っていたみんなが共有スペースに集まってくる" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……今日は、結局何も起きなかったね" },
  { speakerName: "サエ", portraitKey: "sae", text: "ええ。影も、歪曲波の急な増加も、一度も" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……よかった、のかな？" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "良かったと思う。でも、少し気になることがある" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "気になること？" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ヒカリ、今日の計測をまとめて見せてくれるかい" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "うん。朝の会議で初めて測ったときには、もうあの量が溜まってた。でも、そこからはほとんど増えてないの。会議の間も、日中も" },
  { speakerName: "サエ", portraitKey: "sae", text: "……つまり、大きく増えたのは、今朝ミライが起きてから会議が始まるまでの間、ということね" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "朝と、それからで……何か違ったのかな" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "分からない。ただの偶然かもしれないし……何か条件があるのかもしれない" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "記録として残しておきます。『歪曲波の増え方には、何らかの条件がある可能性』" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "うん。今はまだ、仮説にもならないけどね" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "それと、ミライ用の計測パーツ、今夜のうちに仕上げちゃうね。サエさん、配線だけ見てもらってもいい？" },
  { speakerName: "サエ", portraitKey: "sae", text: "もちろん。明日の朝には付けられるようにしましょう" },
  { speakerName: "サエ", portraitKey: "sae", text: "とにかく、今日は何事もなく終わってよかった。ミライ、ゆっくり休んでね" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……うん。おやすみなさい" },
];

// chapter2.mdシーン12「就寝」。
const BEDTIME_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……今日は、ほんとに色々あったな" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "でも、みんな変わらず優しかった……よかった" },
  { speakerName: "", portraitKey: "", text: "ミライが充電設備に入る" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……おやすみなさい" },
];

// 充電設備の前（部屋内の0始まりの座標）。就寝の場面ではここに立たせる。
const CHARGER_STAND: [number, number] = [10, 6];

export function runChapter2EveningMeeting(scene: SharedSpaceScene, deskGridX: number, deskGridY: number): void {
  gatherAtMeetingTable(scene, deskGridX, deskGridY);
  scene.fadeOutWhiteFlash(() => {
    scene.startEventDialogue(EVENING_MEETING_LINES, () => {
      if (!isMemoryUnlocked(scene, "research", "research-20")) {
        unlockMemory(scene, "research", "research-20");
        scene.showMemoryUnlockToast(getMemoryUnlockToastText("research", "research-20"));
      }
      scene.playBlackout(() => {
        setGamePhase(scene, "chapter2_bedtime");
        scene.scene.start("MiraisRoomScene", {
          startWithBlackout: true,
          spawnGridX: MIRAIS_ROOM.x + CHARGER_STAND[0],
          spawnGridY: MIRAIS_ROOM.y + CHARGER_STAND[1],
          facingDirection: "up",
        });
      });
    });
  });
}

// 就寝の会話の後、暗転したまま翌朝（3月3日）のミライの個室へ移る。
export function runChapter2Bedtime(scene: MiraisRoomScene): void {
  scene.fadeOutWhiteFlash(() => {
    scene.startEventDialogue(BEDTIME_LINES, () => {
      scene.playBlackout(() => {
        setGamePhase(scene, "chapter2_next_morning");
        setTimeOfDay(scene, "morning");
        scene.scene.start("MiraisRoomScene", { startWithBlackout: true });
      });
    });
  });
}
