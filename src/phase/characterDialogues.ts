import { DialogueLine } from "../systems/dialogue";

// gamePhaseが"chapter1_morning"の間（共有スペースで5人全員に話しかけたとき）の会話データ。
// chapter1.mdシーン2「共有スペース」の初回会話・再会話をそのまま再現する。
// 各定数は2次元配列：[0]が初回会話、[1]が2回目以降（再会話）の会話。
// 2回目以降に話しかけたときは、配列の末尾（＝再会話）がそのまま繰り返される。

export const MORNING_TADAYUKI_LINE_SETS: DialogueLine[][] = [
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
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "うん。まだ読み解けていない記録が山ほどあるからね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "博士、難しいことばっかり書くんだね" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "書いていれば、まだいい方かな" },
  ],
];

export const MORNING_SAE_LINE_SETS: DialogueLine[][] = [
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

export const MORNING_YUJI_LINE_SETS: DialogueLine[][] = [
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

export const MORNING_NAOKI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ナオキ、おはよ！" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "おっす！ ミライ、ちょっと聞いてくれよ" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "なになに？" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "昨日アップグレードした身体拡張、マジですごいんだって！" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "またその話？" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "私なんて、昨日ずっと聞かされたんだよ" },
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

export const MORNING_HIKARI_LINE_SETS: DialogueLine[][] = [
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

// gamePhaseが"chapter1_morning_meeting_done"以降、朝の会議を終えて各研究場所に散った
// 5人に話しかけたときの会話データ（任意の軽い雑談）。

// 博士の旧研究室（OldLabScene）でタダユキに話しかけたときの会話。
export const AFTER_MEETING_TADAYUKI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "タダユキさん、博士の資料読んでるの？" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "うん。今日も少しずつ読み解いているよ" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "何か分かった？" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "まだこれからだね" },
  ],
];

// 開発室（DevRoomScene）でユウジに話しかけたときの会話。
// TODO: chapter1.mdシーン5相当の本格的な報告イベントとの接続は未実装。
export const AFTER_MEETING_YUJI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ユウジさん、試作品の確認？" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "ええ。今日もいくつか調整しています" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "何かあったら呼ぶね！" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "分かりました" },
  ],
];

// 博士の旧研究室（OldLabScene）でサエに話しかけたときの会話。
// サエは朝の会議以降、タダユキと一緒に博士の資料整理を手伝っている。
export const AFTER_MEETING_SAE_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "サエさん、今日はタダユキさんのお手伝い？" },
    { speakerName: "サエ", portraitKey: "sae", text: "そうね。資料の整理、人手があった方が早いから" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "がんばってね！" },
    { speakerName: "サエ", portraitKey: "sae", text: "ふふ、ありがとう" },
  ],
];

// 空間研究室（SpaceLabScene）でナオキに話しかけたときの会話。
export const AFTER_MEETING_NAOKI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ナオキ、実験中？" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "おう！ 今日も空間制御の調整やってる" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "危なくない？" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "安全第一でやってるから平気平気！" },
  ],
];

// 時間研究室（TimeLabScene）でヒカリに話しかけたときの会話。日課の状態キャプチャを取る前。
export const BEFORE_CAPTURE_HIKARI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ヒカリ、準備できた？" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "うん、いつでも。状態キャプチャ、お願いね" },
  ],
];
// 時間研究室（TimeLabScene）でヒカリに話しかけたときの会話。
// chapter1.mdシーン3「日課の状態キャプチャ」のイベントを見終えた後の再会話用。
export const AFTER_MEETING_HIKARI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "歪曲波、本当に出てるんだね！" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "うん！ まだ理由は分からないけどね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "ユウジさん、呼んでくるね！" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "お願い！" },
  ],
];

// gamePhaseが"chapter2_morning"の間（chapter2.mdシーン1〜9、緊急会議が始まる前）、まだ各自の
// 通常の立ち位置にいる5人に話しかけたときの会話データ。会議そのものはミライが共有スペースに
// 入ってきた瞬間に自動で始まるため（chapter2EmergencyMeeting.ts）、この会話は実質使われない想定
// だが、型の整合性のために用意する。

export const DAY02_MORNING_TADAYUKI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……ミライ、何か話したいことがあるなら、いつでも聞くよ" },
  ],
];

export const DAY02_MORNING_SAE_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "サエ", portraitKey: "sae", text: "大丈夫？ 顔色、良くないみたいだけど" },
  ],
];

export const DAY02_MORNING_YUJI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ユウジ", portraitKey: "yuji", text: "何か異常があれば、いつでも報告してください" },
  ],
];

export const DAY02_MORNING_NAOKI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ナオキ", portraitKey: "naoki", text: "ミライ、大丈夫か？" },
  ],
];

export const DAY02_MORNING_HIKARI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "ミライ、どうしたの？ 話、聞くよ" },
  ],
];

// gamePhaseが"chapter2_morning_meeting_done"以降、緊急会議（chapter2.mdシーン9末尾の役割分担）を
// 終えて各自の持ち場に散った4人に話しかけたときの会話データ（ヒカリはミライに同行するため
// 固定NPCとしては配置しない）。

// 博士の旧研究室（OldLabScene）でタダユキに話しかけたときの会話。歪曲波と観測者の整理を担当。
export const AFTER_DAY02_MEETING_TADAYUKI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "タダユキさん、歪曲波のこと調べてる？" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ああ。記録を洗い直しているところだよ" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "何か分かった？" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "まだこれからだね" },
  ],
];

// 博士の旧研究室（OldLabScene）でサエに話しかけたときの会話。タダユキと一緒に歪曲波を整理。
export const AFTER_DAY02_MEETING_SAE_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "サエさんも、歪曲波の記録を見てるの？" },
    { speakerName: "サエ", portraitKey: "sae", text: "そうよ。タダユキと手分けしてるの" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "ありがとう……" },
    { speakerName: "サエ", portraitKey: "sae", text: "気にしないで。これも私たちの仕事だから" },
  ],
];

// 開発室（DevRoomScene）でユウジに話しかけたときの会話。巻き戻し先の日付指定方法を確認中。
export const AFTER_DAY02_MEETING_YUJI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ユウジさん、何を調べてるの？" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "接続パーツの構造から、日付指定の調整できる範囲を洗い出しています" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "分かったら教えてね！" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "承知しました" },
  ],
];

// 空間研究室（SpaceLabScene）でナオキに話しかけたときの会話。影と空間制御の関連を調査中。
export const AFTER_DAY02_MEETING_NAOKI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ナオキ、影のこと調べてる？" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "おう。空間制御との関連、ちょっとずつ洗い出してる" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "無理しないでね" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "ミライが怖い思いをしなくて済むように、俺がちゃんと突き止めるからな" },
  ],
];

// 3月2日の夜の会議から3月3日の朝の報告まで（計測パーツを付ける前）のヒカリの会話。
export const AFTER_DAY02_MEETING_HIKARI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "ミライ用のパーツ、もうすぐできるからね" },
  ],
];
// gamePhaseが"chapter3_morning"（3月3日の自由行動）のとき、時間研究室でヒカリに話しかけたときの会話。
// タダユキ・サエ・ユウジ・ナオキは、前日の役割分担の続き（AFTER_DAY02_MEETING_*）を使う。
export const CHAPTER3_MORNING_HIKARI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ヒカリ、パーツの表示、ちゃんと見えてるよ" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "よかった！ 数字が急に増えたら、すぐに教えてね" },
  ],
  [
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "無理しないでね。何かあったら、ここにいるから" },
  ],
];

// チャプター3で、その朝の会議に共有した必須の記憶の数ごとの会話。0個のときは、研究員は前日の
// 役割分担の続き（AFTER_DAY02_MEETING_*・CHAPTER3_MORNING_HIKARI_LINE_SETS）を話す。
// 研究員は共有された内容しか知らないため、どの記憶かには触れず、聞いた話を確かめている様子にする。
export const CHAPTER3_SHARED_ONE_TADAYUKI_LINE_SETS: DialogueLine[][] = [
  [{ speakerName: "タダユキ", portraitKey: "tadayuki", text: "ミライが話してくれたこと、博士の記録と照らし合わせているよ。……少しずつ、形になってきた" }],
];
export const CHAPTER3_SHARED_ONE_SAE_LINE_SETS: DialogueLine[][] = [
  [{ speakerName: "サエ", portraitKey: "sae", text: "ヒカリと一緒に、ミライの歪曲波の記録を見直してるの。話してくれたこと、ちゃんと確かめたいから" }],
];
export const CHAPTER3_SHARED_ONE_YUJI_LINE_SETS: DialogueLine[][] = [
  [{ speakerName: "ユウジ", portraitKey: "yuji", text: "共有してもらった内容は記録しました。日付指定の研究にも関係があるかもしれません" }],
];
export const CHAPTER3_SHARED_ONE_NAOKI_LINE_SETS: DialogueLine[][] = [
  [{ speakerName: "ナオキ", portraitKey: "naoki", text: "この朝、ミライはもう経験してたんだな……。一人で抱えさせて悪かった。俺も本気で調べる" }],
];
export const CHAPTER3_SHARED_ONE_HIKARI_LINE_SETS: DialogueLine[][] = [
  [{ speakerName: "ヒカリ", portraitKey: "hikari", text: "サエさんが手伝ってくれてるの。ミライの話、ちゃんと数字で裏付けたいからね" }],
];
export const CHAPTER3_SHARED_TWO_TADAYUKI_LINE_SETS: DialogueLine[][] = [
  [{ speakerName: "タダユキ", portraitKey: "tadayuki", text: "手がかりが揃ってきたね。……でも、まだ何かが足りない気がする" }],
];
export const CHAPTER3_SHARED_TWO_SAE_LINE_SETS: DialogueLine[][] = [
  [{ speakerName: "サエ", portraitKey: "sae", text: "記録を見る限り、ミライの話とほとんど一致してる。あとは、何が引き金なのかね" }],
];
export const CHAPTER3_SHARED_TWO_YUJI_LINE_SETS: DialogueLine[][] = [
  [{ speakerName: "ユウジ", portraitKey: "yuji", text: "聞いた内容を、時系列に並べ直しています。抜けている部分が見えてきました" }],
];
export const CHAPTER3_SHARED_TWO_NAOKI_LINE_SETS: DialogueLine[][] = [
  [{ speakerName: "ナオキ", portraitKey: "naoki", text: "影が出たら、逃げ切った後すぐ教えてくれ。ここなら、どの部屋からもすぐ来られるだろ" }],
];
export const CHAPTER3_SHARED_TWO_HIKARI_LINE_SETS: DialogueLine[][] = [
  [{ speakerName: "ヒカリ", portraitKey: "hikari", text: "いろいろ分かってきたね。……でも、無理はしないでね" }],
];

// チャプター4の自由行動（chapter4.md 2.1）。ヒカリはミライに同行しているので、ここには持たない（events/chapter4.ts）。
export const CHAPTER4_TADAYUKI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "僕とサエさんは、ここで計測データを見直しているよ。博士の部屋のことは、ミライとヒカリさんに任せるね" },
  ],
  [{ speakerName: "タダユキ", portraitKey: "tadayuki", text: "何か見つかったら、教えてくれるかな" }],
];
export const CHAPTER4_SAE_LINE_SETS: DialogueLine[][] = [
  [{ speakerName: "サエ", portraitKey: "sae", text: "一人で遠くまで行かないでね。ヒカリと一緒なら、少しは安心だけど" }],
];
export const CHAPTER4_YUJI_LINE_SETS: DialogueLine[][] = [
  [{ speakerName: "ユウジ", portraitKey: "yuji", text: "……すみません、今は手が離せなくて。棚と箱は、好きに見てください" }],
];
export const CHAPTER4_NAOKI_LINE_SETS: DialogueLine[][] = [
  [{ speakerName: "ナオキ", portraitKey: "naoki", text: "影対策の装置、もう少しで形になりそうだ。何か測りたいもんがあったら持ってこいよ" }],
];
