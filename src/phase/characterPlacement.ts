import { DialogueLine } from "../systems/dialogue";
import { MemoryCategory } from "../systems/memory";
import { GamePhase } from "./gamePhase";

// gamePhaseが"day01_morning"の間（共有スペースで5人全員に話しかけたとき）の会話データ。
// day1.mdシーン2「共有スペース」の初回会話・再会話をそのまま再現する。
// 各定数は2次元配列：[0]が初回会話、[1]が2回目以降（再会話）の会話。
// 2回目以降に話しかけたときは、配列の末尾（＝再会話）がそのまま繰り返される。

const MORNING_TADAYUKI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "タダユキさん、おはよう！" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "おはよう、ミライ。今日も元気だね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "何読んでるの？" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "博士が残した昔の新聞だよ" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "博士って、本当に何でも取っておくよね" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "そうだね。片付けは、あまり得意ではなかったから" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "あはは！ タダユキさんは整理整頓得意なのにね" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……博士の研究室を見れば、まだまだだと思うよ" },
  ],
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "博士の研究室、今日も入るの？" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ええ。まだ読み解けていない記録が山ほどあるからね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "博士、難しいことばっかり書くんだね" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "書いていれば、まだいい方かな" },
  ],
];

const MORNING_SAE_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "サエさん、おはよー！" },
    { speakerName: "サエ", portraitKey: "sae", text: "おはよう、ミライ。今日も元気ね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "今日もいい天気かな？" },
    { speakerName: "サエ", portraitKey: "sae", text: "ふふ。地下にいると、天気は分からないわね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "そっかあ。私、本物の青空って見たことないんだよね" },
    { speakerName: "サエ", portraitKey: "sae", text: "……いつか見られるといいわね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "うん！ 私がちゃんと時間を戻せるようになったら、みんなで昔の地球に行こうよ！" },
    { speakerName: "サエ", portraitKey: "sae", text: "昔の地球に？" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "そう！ 青空の下でピクニックするの！" },
    { speakerName: "サエ", portraitKey: "sae", text: "……それは素敵ね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "サエさんも来てね！" },
    { speakerName: "サエ", portraitKey: "sae", text: "もちろんよ" },
  ],
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ピクニックって何持っていくの？" },
    { speakerName: "サエ", portraitKey: "sae", text: "そうねえ。お弁当と、温かい飲み物かしら" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "私はお菓子！" },
    { speakerName: "サエ", portraitKey: "sae", text: "ふふ。それも忘れずにね" },
  ],
];

const MORNING_YUJI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ユウジさん、おはよう！" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "おはようございます" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "何読んでるの？" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "昨日の試作品の測定記録です" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "何か壊れちゃった？" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "いいえ。正常に動いています" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "じゃあ、もう完成じゃない？" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "同じ動作を百回繰り返したところ、一回だけ応答が〇・〇二秒遅れました" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "……それ、分かるの？" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "測れば分かります" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "そうじゃなくて！ 気になるの？" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "はい。原因が分からないので" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "……ユウジさんって、そういうところあるよね" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "どういうところでしょうか" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "そういうところ！" },
  ],
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ユウジさんって、いつ休んでるの？" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "適切な周期で休息を取っています" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "そうじゃなくて、遊んだりとか！" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "機器の調整は好きですよ" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "それ仕事じゃない？" },
  ],
];

const MORNING_NAOKI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ナオキ、おはよ！" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "おっす！ ミライ、ちょっと聞いてくれよ" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "なになに？" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "昨日アップグレードした身体拡張、マジですごいんだって！" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "またその話？" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "ミライ、昨日もずっと聞かされたんだよ" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "ずっとじゃないって！ せいぜい20分！" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "長いよ！" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "あ、そうだ。今日、俺の研究室は実験中だから入らないでね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "えー、また？" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "空間制御って危ないんだって。安全第一！" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "はーい" },
  ],
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "その新しい拡張、何ができるの？" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "反応速度が上がる！" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "……前もそう言ってなかった？" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "今回は上がり方が違うの！" },
  ],
];

const MORNING_HIKARI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ヒカリ、おはよう！" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "おはよ、ミライ！" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "今日も一緒に研究？" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "もちろん。いつものテスト、よろしくね！" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "今日こそ何か起きたりして！" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "あはは。そうだったら嬉しいけどね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "私、頑張るよ！" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "知ってる！ じゃ、あとで研究室でね" },
  ],
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ねえ、今日のテストが終わったら何する？" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "データ整理かなあ。……あ、あと休憩のおやつ決めたい" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "そっちが大事そう！" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "大事だよ？" },
  ],
];

// gamePhaseが"day01_morning_meeting_done"以降、朝の会議を終えて各研究場所に散った
// 5人に話しかけたときの会話データ（任意の軽い雑談）。

// 博士の旧研究室（OldLabScene）でタダユキに話しかけたときの会話。
const AFTER_MEETING_TADAYUKI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "タダユキさん、博士の資料読んでるの？" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ええ。今日も少しずつ読み解いています" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "何か分かった？" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "まだこれからだね" },
  ],
];

// 開発室（DevRoomScene）でユウジに話しかけたときの会話。
// TODO: day1.mdシーン5相当の本格的な報告イベントとの接続は未実装。
const AFTER_MEETING_YUJI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ユウジさん、試作品の確認？" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "ええ。今日もいくつか調整しています" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "何かあったら呼ぶね！" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "分かりました" },
  ],
];

// 博士の旧研究室（OldLabScene）でサエに話しかけたときの会話。
// サエは朝の会議以降、タダユキと一緒に博士の資料整理を手伝っている。
const AFTER_MEETING_SAE_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "サエさん、今日はタダユキさんのお手伝い？" },
    { speakerName: "サエ", portraitKey: "sae", text: "そうね。資料の整理、人手があった方が早いから" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "がんばってね！" },
    { speakerName: "サエ", portraitKey: "sae", text: "ふふ、ありがとう" },
  ],
];

// 空間研究室（SpaceLabScene）でナオキに話しかけたときの会話。
const AFTER_MEETING_NAOKI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ナオキ、実験中？" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "おう！ 今日も空間制御の調整やってる" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "危なくない？" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "安全第一でやってるから平気平気！" },
  ],
];

// 時間研究室（TimeLabScene）でヒカリに話しかけたときの会話。
// day1.mdシーン3「日課の状態キャプチャ」のイベントを見終えた後の再会話用。
const AFTER_MEETING_HIKARI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "歪曲波、本当に出てるんだね！" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "うん！ まだ理由は分からないけどね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "ユウジさん、呼んでくるね！" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "お願い！" },
  ],
];

// day1.mdの5人の職員。記憶システムのStaffMember（博士・ミライ自身も含む7種）とは別に、
// 「研究所で動き回る職員」だけを指す型として定義する。
export type StaffCharacter = "tadayuki" | "sae" | "yuji" | "naoki" | "hikari";

export const ALL_STAFF_CHARACTERS: StaffCharacter[] = ["tadayuki", "sae", "yuji", "naoki", "hikari"];

// 各キャラが「今どこにいるか」を表す。
// room：具体的な部屋（シーンキー）に実在し、NPCとして配置されるべき状態。
//   そのシーンにプレイヤーが実際に入れるかどうか（施錠・通路封鎖等）は別の話で、
//   ここではストーリー上の「居場所」だけを表す。
//   lineSetsは、そのフェーズでこのキャラに話しかけたときの会話データ（話しかける回数ごとに
//   変わる場合は複数セット、末尾まで来たら以降は最後のセットを繰り返す）。NPC座標は部屋の寸法に
//   依存する計算式のため、ここでは持たずシーン側のbuildRoom()に残す。
// accompanyingMirai：ミライと行動を共にしている最中。どの部屋にも固定NPCとしては配置せず、
//   必要な部屋でBaseGameplayScene.showCompanionSprite()等を使って見た目だけ表示する。
export type CharacterLocation =
  | {
      type: "room";
      sceneKey: string;
      lineSets: DialogueLine[][];
      unlocksMemory?: { category: MemoryCategory; entryId: string };
    }
  | { type: "accompanyingMirai" };

function inRoom(
  sceneKey: string,
  lineSets: DialogueLine[][],
  unlocksMemory?: { category: MemoryCategory; entryId: string },
): CharacterLocation {
  return { type: "room", sceneKey, lineSets, unlocksMemory };
}

const ACCOMPANYING: CharacterLocation = { type: "accompanyingMirai" };

// day1.mdのシナリオに基づく、各フェーズでの5人の居場所。
// Record<GamePhase, ...>にしているため、GamePhaseに新しい値を追加すると、
// このテーブルに居場所を書き忘れた場合はTypeScriptの型チェックでエラーになる
// （「追加を忘れる」というミスを構造的に防ぐ）。
//
// 各フェーズの居場所の根拠：
// - opening・day01_morning：day1.mdシーン1〜2。5人とも共有スペースに集まっている。
// - day01_morning_meeting_done以降：day1.mdシーン2「朝の締め」の後、各自の持ち場へ散る
//   （タダユキ・サエ→博士の旧研究室、ユウジ→開発室、ナオキ→空間研究室、ヒカリ→時間研究室）。
//   サエは会議以降ずっとタダユキと一緒に資料整理を手伝う設定のため、day1.mdのシーン4〜9には
//   実質登場しない。day01_corridor_encounter_doneは、ミライが北廊下で影に遭遇し
//   開発室へ逃げ込んだ直後で、ユウジ自身はまだ開発室にいる（ミライが報告する前）。
// - day01_yuji_checking_corridor：ユウジへの報告後、確認のため北廊下へ一緒に出ている最中。
//   ミライに同行中。ヒカリはまだ時間研究室で待つ。
// - day01_yuji_checking_corridor_done：北廊下での確認を終えて開発室に戻り、残りの報告会話が
//   続いている最中。この間だけ、ユウジは同行ではなく開発室に実在する扱いに戻す
//   （会話中にユウジの姿が消えて見える不具合を避けるため）。
// - day01_yuji_report_done〜：ユウジはミライに同行し、時間研究室へ向かう。
// - day01_investigation_in_progress〜day01_cornered：ユウジと共に時間研究室へ戻り、ヒカリとも
//   合流した以降は、ユウジ・ヒカリの両方がミライに同行する。
export const CHARACTER_LOCATION_BY_PHASE: Record<GamePhase, Record<StaffCharacter, CharacterLocation>> = {
  opening: {
    tadayuki: inRoom("SharedSpaceScene", MORNING_TADAYUKI_LINE_SETS),
    sae: inRoom("SharedSpaceScene", MORNING_SAE_LINE_SETS),
    yuji: inRoom("SharedSpaceScene", MORNING_YUJI_LINE_SETS),
    naoki: inRoom("SharedSpaceScene", MORNING_NAOKI_LINE_SETS),
    hikari: inRoom("SharedSpaceScene", MORNING_HIKARI_LINE_SETS),
  },
  day01_morning: {
    tadayuki: inRoom("SharedSpaceScene", MORNING_TADAYUKI_LINE_SETS, { category: "staff", entryId: "tadayuki-2" }),
    sae: inRoom("SharedSpaceScene", MORNING_SAE_LINE_SETS, { category: "staff", entryId: "sae-2" }),
    yuji: inRoom("SharedSpaceScene", MORNING_YUJI_LINE_SETS, { category: "staff", entryId: "yuji-2" }),
    naoki: inRoom("SharedSpaceScene", MORNING_NAOKI_LINE_SETS, { category: "staff", entryId: "naoki-2" }),
    hikari: inRoom("SharedSpaceScene", MORNING_HIKARI_LINE_SETS, { category: "staff", entryId: "hikari-2" }),
  },
  day01_morning_meeting_done: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: inRoom("DevRoomScene", AFTER_MEETING_YUJI_LINE_SETS),
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: inRoom("TimeLabScene", AFTER_MEETING_HIKARI_LINE_SETS),
  },
  day01_timelab_waiting_for_save: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: inRoom("DevRoomScene", AFTER_MEETING_YUJI_LINE_SETS),
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: inRoom("TimeLabScene", AFTER_MEETING_HIKARI_LINE_SETS),
  },
  day01_timelab_done: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: inRoom("DevRoomScene", AFTER_MEETING_YUJI_LINE_SETS),
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: inRoom("TimeLabScene", AFTER_MEETING_HIKARI_LINE_SETS),
  },
  day01_corridor_encounter_done: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: inRoom("DevRoomScene", AFTER_MEETING_YUJI_LINE_SETS),
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: inRoom("TimeLabScene", AFTER_MEETING_HIKARI_LINE_SETS),
  },
  day01_yuji_checking_corridor: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: ACCOMPANYING,
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: inRoom("TimeLabScene", AFTER_MEETING_HIKARI_LINE_SETS),
  },
  day01_yuji_checking_corridor_done: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: inRoom("DevRoomScene", AFTER_MEETING_YUJI_LINE_SETS),
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: inRoom("TimeLabScene", AFTER_MEETING_HIKARI_LINE_SETS),
  },
  day01_yuji_report_done: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: ACCOMPANYING,
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: inRoom("TimeLabScene", AFTER_MEETING_HIKARI_LINE_SETS),
  },
  day01_investigation_in_progress: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: ACCOMPANYING,
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: ACCOMPANYING,
  },
  day01_investigation_waiting_for_save: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: ACCOMPANYING,
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: ACCOMPANYING,
  },
  day01_investigation_done: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: ACCOMPANYING,
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: ACCOMPANYING,
  },
  day01_hikari_change_noticed: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: ACCOMPANYING,
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: ACCOMPANYING,
  },
  day01_cornered: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: ACCOMPANYING,
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: ACCOMPANYING,
  },
};

export function getCharacterLocation(phase: GamePhase, character: StaffCharacter): CharacterLocation {
  return CHARACTER_LOCATION_BY_PHASE[phase][character];
}

// 指定したキャラが、今このフェーズで指定した部屋（シーンキー）に実在すべきかどうか。
// 各シーンのbuildRoom()が、この関数を使ってNPCを配置するかどうかを判定する
// （sceneKeyはthis.scene.keyを渡す想定）。
export function isCharacterInRoom(phase: GamePhase, character: StaffCharacter, sceneKey: string): boolean {
  const location = getCharacterLocation(phase, character);
  return location.type === "room" && location.sceneKey === sceneKey;
}

// 指定したキャラが、今このフェーズで指定した部屋に実在するなら、その配置情報（会話データ等）を返す。
// 実在しないならnullを返す。各シーンのbuildRoom()は、この関数の戻り値を使ってNPCを配置する
// （sceneKeyはthis.scene.keyを渡す想定）。
export function getRoomLocationIfPresent(
  phase: GamePhase,
  character: StaffCharacter,
  sceneKey: string,
): Extract<CharacterLocation, { type: "room" }> | null {
  const location = getCharacterLocation(phase, character);
  if (location.type === "room" && location.sceneKey === sceneKey) {
    return location;
  }
  return null;
}

// 指定したキャラが、今このフェーズでミライに同行中かどうか。
export function isCharacterAccompanyingMirai(phase: GamePhase, character: StaffCharacter): boolean {
  return getCharacterLocation(phase, character).type === "accompanyingMirai";
}
