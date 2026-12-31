import type { MiraisRoomScene } from "../scenes/MiraisRoomScene";
import { PROGRESS_KEYS } from "../systems/progressKeys";
import type { SharedSpaceScene } from "../scenes/SharedSpaceScene";
import { DialogueLine } from "../systems/dialogue";
import { attachDistortionWaveGauge } from "../systems/distortionWave";
import { captureAtChapter3Start, MORNING_CAPTURE_LINES } from "./chapter3Loop";
import { getMiraiMeetingSeat, walkToMeeting } from "./chapter1MorningMeeting";
import { getArrival } from "../scenes/mapLinks";

// chapter2.mdシーン13「朝の報告と方針確認」前半。3月3日の朝、ミライの個室で目覚める。
const WAKE_UP_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……ん。もう朝か" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "ちゃんと、次の日になってる……" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "よし。みんなに、昨日の夜のこと報告しなきゃ" },
];

// シーン13後半前段。ヒカリが計測パーツを取り付けるところまで。
const REPORT_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "おはよう！ 昨日の夜は、何もなかったよ" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "おはよう、ミライ。寝てる間の分も、念のため測らせてね" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……うん。昨日の夜から、ほとんど増えてない" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "それでね、昨日話してたパーツ、サエさんに手伝ってもらって仕上げたんだ" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "今日から普段どおり過ごすなら、私がずっと隣にいるわけにもいかないでしょ？ だから、ミライが自分で歪曲波を見られるようにしたくて" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "私にも、見えるようになるの？" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "うん。ちょっと触らせてね" },
];

// シーン13後半。計測パーツを取り付けた直後から、画面に歪曲波を表示する。
const REPORT_AFTER_ATTACH_LINES: DialogueLine[] = [
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……よし、付けたよ。歪曲波の表示、見えてる？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "見えた！ ありがとう、ヒカリ！" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "じゃあ……今日からは、普段のとおり過ごしながら、歪曲波と影のことも、みんなで気にかけていくってことで" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "うん、そうしよう" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "一応確認なんだけど、ミライにとって、この朝は何回目かな？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……？ ……あ！" },
  {
    speakerName: "",
    portraitKey: "",
    text: "「ループ知識共有」を選ぶと、ミライの記憶を研究員たちへ伝えられます。今回は、まだ新しく伝えられる記憶がありません",
    choices: [
      {
        label: "ループ知識共有",
        lines: [
          { speakerName: "ミライ", portraitKey: "mirai", text: "えっと、みんなに伝えたいこと……" },
          { speakerName: "ミライ", portraitKey: "mirai", text: "……ううん、今はまだないや。この朝は、私にとっても初めてだよ" },
        ],
      },
      {
        label: "特にないよ",
        lines: [
          { speakerName: "ミライ", portraitKey: "mirai", text: "ううん、この朝は私にとっても初めてだよ" },
        ],
      },
    ],
  },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "そうか。……昨日も言ったけど、僕たちはミライの味方だから、何かあったらすぐに相談してね" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "それな！ ミライ1人だけ記憶を持ってタイムリープしてたら寂しいだろうし、俺らも一緒に頑張るからな" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "みんな、ありがとう" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "それでは、それぞれ持ち場について、今日もよろしくお願いします" },
];

// チャプター3の自由行動が始まった直後に、チュートリアルを流すためのフラグ。
export const CHAPTER3_TUTORIAL_PENDING_KEY = PROGRESS_KEYS.chapter3TutorialPending;

// 充電設備の前で目を覚まし、話し終えたら部屋の扉まで歩いてから共有スペースへ移る。
export function runChapter2WakeUp(scene: MiraisRoomScene): void {
  const { spawnGridX, spawnGridY } = getArrival("mirai", "hall");
  scene.fadeOutWhiteFlash(() => {
    scene.startEventDialogue(WAKE_UP_LINES, () => {
      scene.walkEvent([{ goal: { gridX: spawnGridX, gridY: spawnGridY }, facing: "down" }], () => {
        scene.playWhiteFlash(() => {
          scene.scene.start("SharedSpaceScene", { startWithWhiteFlash: true });
        });
      });
    });
  });
}

export function runChapter2MorningReport(scene: SharedSpaceScene, deskGridX: number, deskGridY: number): void {
  scene.fadeOutWhiteFlash(() => {
    walkToMeeting(scene, deskGridX, deskGridY, () => scene.startEventDialogue(REPORT_LINES, () => {
      attachDistortionWaveGauge(scene);
      scene.showSystemNotice("歪曲波の表示が始まりました");
      scene.startEventDialogue([...REPORT_AFTER_ATTACH_LINES, ...MORNING_CAPTURE_LINES], () => {
        const seat = getMiraiMeetingSeat(deskGridX, deskGridY);
        captureAtChapter3Start(scene, seat);
        scene.registry.set(CHAPTER3_TUTORIAL_PENDING_KEY, true);
        scene.playWhiteFlash(() => {
        scene.scene.start("SharedSpaceScene", {
          startWithWhiteFlash: true,
          spawnGridX: seat.gridX,
          spawnGridY: seat.gridY,
          facingDirection: "right",
        });
        });
      });
    }));
  });
}