import type { MiraisRoomScene } from "../scenes/MiraisRoomScene";
import type { SharedSpaceScene } from "../scenes/SharedSpaceScene";
import { DialogueLine } from "../systems/dialogue";
import { setGamePhase } from "../phase/gamePhase";
import { getMiraiMeetingSeat, gatherAtMeetingTable } from "./chapter1MorningMeeting";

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
  { speakerName: "", portraitKey: "", text: "ヒカリが端末でミライの歪曲波を計測する" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……うん。昨日の夜から、ほとんど増えてない" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "そうか。やっぱり大きく増えていたのは、昨日の朝、会議が始まる前までだったみたいだね" },
  { speakerName: "サエ", portraitKey: "sae", text: "とりあえず、変わった様子もなさそうでよかったわ" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "それでね、昨日話してたパーツ、サエさんに手伝ってもらって仕上げたんだ" },
  { speakerName: "サエ", portraitKey: "sae", text: "ほとんどヒカリが一晩で作ったのよ。私は配線を少し見ただけ" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "今日から普段どおり過ごすなら、私がずっと隣にいるわけにもいかないでしょ？ だから、ミライが自分で歪曲波を見られるようにしたくて" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "私にも、見えるようになるの？" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "うん。ちょっと触らせてね" },
  { speakerName: "", portraitKey: "", text: "ヒカリがミライに小さな計測パーツを取り付ける" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "起動するまで少しかかるから、話が終わるころには表示が出ると思う" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "ありがとう、ヒカリ！" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "日付を指定する研究の方は、引き続き進めますね" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "俺の方も、影との関連は気にしつつ、空間制御の実験は一旦お休みってことで" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "じゃあ……今日からは、普段のとおり過ごしながら、歪曲波と影のことも、みんなで気にかけていくってことで" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "それでいこう" },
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
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "うん。それじゃ、それぞれ持ち場について、今日も頑張っていこう" },
];

// チャプター3の共有スペースに切り替わった直後に、歪曲波の表示が始まったことを知らせるためのフラグ。
export const GAUGE_NOTICE_PENDING_KEY = "chapter2:gaugeNoticePending";

export function runChapter2WakeUp(scene: MiraisRoomScene): void {
  scene.fadeOutWhiteFlash(() => {
    scene.startEventDialogue(WAKE_UP_LINES, () => {
      scene.playWhiteFlash(() => {
        scene.scene.start("SharedSpaceScene", { startWithWhiteFlash: true });
      });
    });
  });
}

export function runChapter2MorningReport(scene: SharedSpaceScene, deskGridX: number, deskGridY: number): void {
  gatherAtMeetingTable(scene, deskGridX, deskGridY);
  scene.fadeOutWhiteFlash(() => {
    scene.startEventDialogue(REPORT_LINES, () => {
      scene.playWhiteFlash(() => {
        setGamePhase(scene, "chapter3_morning");
        scene.registry.set(GAUGE_NOTICE_PENDING_KEY, true);
        const seat = getMiraiMeetingSeat(deskGridX, deskGridY);
        scene.scene.start("SharedSpaceScene", {
          startWithWhiteFlash: true,
          spawnGridX: seat.gridX,
          spawnGridY: seat.gridY,
          facingDirection: "right",
        });
      });
    });
  });
}