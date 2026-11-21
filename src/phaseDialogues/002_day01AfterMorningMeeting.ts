import { DialogueLine } from "../systems/dialogue";

// gamePhaseが"day01_morning_meeting_done"以降、朝の会議を終えて各研究場所に散った
// 5人に話しかけたときの会話データ（任意の軽い雑談）。

// 博士の旧研究室（OldLabScene）でタダユキに話しかけたときの会話。
export const TADAYUKI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "タダユキさん、博士の資料読んでるの？" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ええ。今日も少しずつ読み解いています" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "何か分かった？" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "まだこれからだね" },
  ],
];

// 開発室（DevRoomScene）でユウジに話しかけたときの会話。
// TODO: day1.mdシーン5相当の本格的な報告イベントとの接続は未実装。
export const YUJI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ユウジさん、試作品の確認？" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "ええ。今日もいくつか調整しています" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "何かあったら呼ぶね！" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "分かりました" },
  ],
];

// 開発室（DevRoomScene）でサエに話しかけたときの会話。
export const SAE_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "サエさん、今日もユウジさんと一緒？" },
    { speakerName: "サエ", portraitKey: "sae", text: "そうね。部品の仕上がりを見てるの" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "がんばってね！" },
    { speakerName: "サエ", portraitKey: "sae", text: "ふふ、ありがとう" },
  ],
];

// 空間研究室（SpaceLabScene）でナオキに話しかけたときの会話。
export const NAOKI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ナオキ、実験中？" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "おう！ 今日も空間制御の調整やってる" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "危なくない？" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "安全第一でやってるから平気平気！" },
  ],
];

// 時間研究室（TimeLabScene）でヒカリに話しかけたときの会話。
// day1.mdシーン3「日課の状態キャプチャ」のイベントを見終えた後の再会話用。
export const HIKARI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "歪曲波、本当に出てるんだね！" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "うん！ まだ理由は分からないけどね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "ユウジさん、呼んでくるね！" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "お願い！" },
  ],
];
