import { DialogueLine } from "../systems/dialogue";

// gamePhaseが"day01_morning"の間、共有スペースで5人全員に話しかけたときの会話データ。
// day1.mdシーン2「共有スペース」の初回会話・再会話をそのまま再現する（SharedSpaceScene参照）。
// ミライの発言も含めて1つの会話として進める。
// 各定数は2次元配列：[0]が初回会話、[1]が2回目以降（再会話）の会話。
// 2回目以降に話しかけたときは、配列の末尾（＝再会話）がそのまま繰り返される。

export const TADAYUKI_LINE_SETS: DialogueLine[][] = [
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

export const SAE_LINE_SETS: DialogueLine[][] = [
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

export const YUJI_LINE_SETS: DialogueLine[][] = [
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

export const NAOKI_LINE_SETS: DialogueLine[][] = [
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

export const HIKARI_LINE_SETS: DialogueLine[][] = [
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
