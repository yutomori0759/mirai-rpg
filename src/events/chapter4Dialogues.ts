import { DialogueLine } from "../systems/dialogue";

// チャプター4（docs/scenario/chapter4.md）のイベント会話。台本の［ゲームでは省略］の行は入れない。

// 1-1：大人しくしていれば増えないのでは。
export const CHAPTER4_STAY_STILL_LINES: DialogueLine[] = [
  { speakerName: "ナオキ", portraitKey: "naoki", text: "影が増えやすいって……前の朝、また影に出くわしたのか？ 大丈夫だったのか？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "うん、逃げ切れたから大丈夫。……正直、ちょっと怖かったけど" },
  { speakerName: "サエ", portraitKey: "sae", text: "それ、ちょっと心配だわ。歪曲波は動くと増えやすくて、増えるほど影も増えるのよね。しばらく大人しくしていれば、影も出ないんじゃないかしら" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "え、でも……" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "試す価値はありますね。数時間、ミライにゆっくり過ごしてもらって、歪曲波がどうなるか見てみましょう" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "ゆっくりったって、ただ座ってるだけじゃ息が詰まるだろ。……よし、任せとけ。最高のぐうたらセットを用意してやる。ゲームは俺が選ぶ" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "じゃあ、私はクッションを持ってくる。ふかふかのやつ" },
  { speakerName: "サエ", portraitKey: "sae", text: "私は、お菓子を用意するわね" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "ナオキくんの『最高』は、少し心配ですが……。私は、座ると自動で肩を揉む椅子を持ってきます。試作品ですが" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "試作品なんですか！" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……なんか、ちょっと楽しそうかも" },
];

// 1-2：ぐうたら実験。ナオキのゲームカセットの場面が、体験版の終わりの紫の選択肢の元になる。
export const CHAPTER4_IDLE_EXPERIMENT_LINES: DialogueLine[] = [
  { speakerName: "", portraitKey: "", text: "共有スペースに、ぐうたらセットが並んだ。ヒカリのクッション、サエのお菓子、ナオキのゲームカセット、ユウジの試作椅子" },
  { speakerName: "サエ", portraitKey: "sae", text: "ナオキ、このカセット……全部、恋愛ものじゃない？" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "ち、違う！ たまたまだ、たまたま！" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "『ときめき学園』に、『おとなの恋、はじめました』……ナオキ、こういうの好きなんだ" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "見るなって！ 研究の息抜きだよ！ 誰にも言うなよ！" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……ナオキ、顔、真っ赤だよ" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "人の趣味に、口は出しませんよ" },
  { speakerName: "", portraitKey: "", text: "ユウジの椅子が急に動き出し、ミライの肩をがたがたと揺らす" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "わわっ、ユウジさん、これ、強すぎるよ！" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "……調整が必要ですね" },
  { speakerName: "", portraitKey: "", text: "お菓子を食べて、みんなでゲームをして……ミライは、いつの間にか眠ってしまった" },
];

export const CHAPTER4_IDLE_EXPERIMENT_RESULT_LINES: DialogueLine[] = [
  { speakerName: "", portraitKey: "", text: "――3時間後――" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……寝てる間も、止まらなかった。ゆっくり、でも確実に増えてる" },
  { speakerName: "サエ", portraitKey: "sae", text: "大人しくしていても、増えるのね" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "結局、座ってても溜まるのかよ" },
  { speakerName: "サエ", portraitKey: "sae", text: "それなら、ずっと大人しくしてもらう意味は薄いわね。いざという時に動けない方が、危ないもの" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……私も、ちゃんと調べたい。じっとしてるだけじゃ、何も分からないと思うから" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……そうか。ミライがそう言うなら、無理に止めはしないよ" },
  { speakerName: "サエ", portraitKey: "sae", text: "じゃあ、せめて一つだけ。一人で遠くの部屋まで行くのはやめて、何かあったらすぐ誰かに連絡してね" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "うん、分かった。約束する" },
];

// 1-3：観測者の仮説。ナオキとヒカリは、歪曲波が観測で生じるという説をここで初めて聞く。
export const CHAPTER4_OBSERVER_THEORY_LINES: DialogueLine[] = [
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "皆さん、話しておきたいことがあります" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "歪曲波は、何かに観測されることで生じる。博士の時代からある説です。サエさんは覚えていますよね" },
  { speakerName: "サエ", portraitKey: "sae", text: "ええ、もちろん" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "正直、僕はそれを、ときどき歪曲波が生じることがある、くらいにしか捉えていませんでした。でも、今日の結果を見て、だんだん確かなことに思えてきています" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……そうなんだ" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "え、歪曲波って、観測で生じるものなの？ 私、時間制御に使えるって話しか聞いてなかった" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "俺も初めて聞いた。タダユキさん、その説、どうして今まで話に出なかったんだ？" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "歪曲波そのものは、博士の時代から初号機で使えていました。ただ、何に観測されて生じているのかは、誰にも確かめようがありませんでした。不確かな話で、お二人の研究の向きを変えたくなかったんです" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "そっか……。でも、もし本当なら大発見だよね。歪曲波がどこから来るのか、分かるかもしれないんだから" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "観測ってことは、観測してる『何か』がいるってことだよな？ どうしてそう言えるんだ？" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "博士の勘、ですね。何やら根拠もあったようですが、僕たちは詳しく聞いていません" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "博士の勘、か……。気になるな、それ" },
];

// 1-4：裏付けを探す。
export const CHAPTER4_SEARCH_PLAN_LINES: DialogueLine[] = [
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "もしそうなら、その『何か』が本当にいるのか、裏付けを探した方がいいと思います。観測している者、観測者がいるのかどうか" },
  { speakerName: "サエ", portraitKey: "sae", text: "次の目標は、それね" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "博士の記録に、何か残っているかもしれません。ただ、博士の研究室は、物の置き場所そのものが手がかりでした。探すなら、現物を見るのが一番です" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "博士の旧研究室なら、私、見に行きたい" },
  { speakerName: "サエ", portraitKey: "sae", text: "私とタダユキは、今日の計測データの再解析を終わらせないといけないの。……行くなら、ヒカリと一緒にね" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "うん、任せて。置き場所に意味があるんだよね。むやみに動かさないように気をつける" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "私は開発室で、時間設定機構の下調べを進めます。理論の部分は、ヒカリさんの手が空いてから一緒にお願いします" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "俺は空間研究室で、影対策の装置を詰める。何か測りたいもんがあったら持ってこいよ" },
];

// 2.3：博士の旧研究室。ソファの走り書きを読んだ後、ソファとガラスの装置の間の床の書類を調べたとき。
export const OLD_LAB_DOCTOR_NOTE_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "ソファからガラスの装置までの、ちょうど途中……。この書類、ほかのと違う。博士の手書きのメモだ" },
  { speakerName: "", portraitKey: "", text: "『また、あれが来た。誰もいないのに、ずっと見られている。動くものを追うように、歪みが起きる』" },
  { speakerName: "", portraitKey: "", text: "『この歪みを、歪曲波と呼ぶことにした。確かめられてはいない。ただ、そう見える』" },
  { speakerName: "", portraitKey: "", text: "『初号機の日の記録は、開発室の記録機に残してある。見たい者がいれば、見るといい』" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……博士、ずっと、見られてるって感じてたんだ" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "確かめられてないって、自分で書いてるのにね。……でも、じっとしてても歪曲波が増えたことと、合ってる" },
];
// 2.3：ヒカリのヒント。ソファの走り書きを読む前と後で変える（events/chapter4.tsのHIKARI_HINT_STEPS）。
export const OLD_LAB_SOFA_HINT_LINES: readonly DialogueLine[][] = [
  [{ speakerName: "ヒカリ", portraitKey: "hikari", text: "博士の部屋って、置き場所に意味があるんだよね。散らかって見えても、ばらばらじゃないはず" }],
  [{ speakerName: "ヒカリ", portraitKey: "hikari", text: "博士がよく座ってたソファ、まだ見てないよね。何か書き残してないかな" }],
];
export const OLD_LAB_NOTE_HINT_LINES: readonly DialogueLine[][] = [
  [{ speakerName: "ヒカリ", portraitKey: "hikari", text: "ソファの走り書きに、『ソファからガラスの装置まで歩く』ってあったんだよね。その途中に、何か置いてあるのかも" }],
  [{ speakerName: "ヒカリ", portraitKey: "hikari", text: "ソファのすぐ上の床に落ちてる、青い書類を調べてみて" }],
];

// 2.4：開発室。その周で初めて入ったとき。
export const DEV_ROOM_YUJI_GREETING_LINES: DialogueLine[] = [
  { speakerName: "ユウジ", portraitKey: "yuji", text: "集中しているので、手は止めませんが……。そこの棚と箱は、好きに見てください" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "私の散らかしには、何の根拠もありません。博士の部屋のようなものを期待しないでくださいね" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "ユウジさん、自分で言っちゃうんですね……" },
];
// 2.4：ログ照合。博士のメモを読む前に記録を調べたとき。
export const LOG_BEFORE_NOTE_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "『初号機 開発記録』……ユウジさんも、開発に関わってたんだ" },
];
export const LOG_INTRO_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "あった、博士の記録機。……端末で再生できそう" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "古い媒体は、右の端末で読めますよ" },
];
export const LOG_CHOICE_PROMPT = "端末に、計測ログが4本並んでいる。博士のメモにあったのは「初号機の日」";
export const LOG_WRONG_LINES: Record<string, DialogueLine[]> = {
  "2441年8月30日": [{ speakerName: "ヒカリ", portraitKey: "hikari", text: "歪みの記録が、ほとんどないね。……前の日かな" }],
  "2441年9月1日": [{ speakerName: "ヒカリ", portraitKey: "hikari", text: "微弱な歪みはあるけど、装置が止まったあとみたい。初号機が動いてる間の記録じゃないよ" }],
  "2444年3月1日": [{ speakerName: "ヒカリ", portraitKey: "hikari", text: "これは、研究所に引っ越した日の記録だ。初号機の日じゃないね" }],
};
export const LOG_CORRECT_LABEL = "2441年8月31日";
export const LOG_CHOICE_LABELS = ["2441年8月30日", LOG_CORRECT_LABEL, "2441年9月1日", "2444年3月1日"];
// 2.4：ヒカリのヒント。記録機を見つける前と、ログ照合の間で変える。
export const LOG_FIND_HINT_LINES: readonly DialogueLine[][] = [
  [{ speakerName: "ヒカリ", portraitKey: "hikari", text: "博士のメモに、開発室の記録機のことがあったんだよね。ユウジさんの部屋を見てみよう" }],
  [{ speakerName: "ヒカリ", portraitKey: "hikari", text: "開発室の『初号機 開発記録』の棚に、記録機があるんじゃないかな" }],
];
export const LOG_HINT_LINES: readonly DialogueLine[][] = [
  [{ speakerName: "ヒカリ", portraitKey: "hikari", text: "博士のメモには、『初号機の日』ってあったんだよね" }],
  [{ speakerName: "ヒカリ", portraitKey: "hikari", text: "初号機を動かした日って、いつだっけ。……隕石が落ちた年の、夏の終わりだったよね" }],
  [{ speakerName: "ヒカリ", portraitKey: "hikari", text: "隕石が落ちた日だよ。初号機を動かしたのも、その日" }],
];
export const LOG_CORRECT_LINES: DialogueLine[] = [
  { speakerName: "", portraitKey: "", text: "ごく微弱な歪曲波の記録。どの時刻にも、同じ向きが並んでいる" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "微弱だけど、確かにある。……それに、向きがずっと同じ。装置の中からじゃなくて、外から当たってるみたい" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "初号機のときにも、あったんだ" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "初号機を動かした日の記録ですね。当時は、あのくらいの量が普通だと思っていました" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "ですが、今のミライに溜まっている量は、桁が違います。ヒカリさんに渡した計測器のパーツも、測れる範囲を大きく広げて調整する必要がありました" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……あの記録と比べると、改めてそう思います。ミライの量は、普通じゃない" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "ミライ、この向き、今の周りと比べてみたいな。ナオキの測定器なら、測れるかも" },
];

// 2.5：空間研究室。ナオキの測定。間（ミライが画面の手前を見つめる）の前と後。
export const NAOKI_MEASURE_LINES: DialogueLine[] = [
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "ナオキ、初号機の日の記録にあった歪みの向きと、今のミライの周りを比べたいの。測れる？" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "歪みの向きだろ。基準は同じだ。博士の記録も、俺の測定器も、同じ規格で書いてある。ミライ、そこに立ってくれ。……行くぞ" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "……針が、一方向に振れてる。装置のせいじゃねえ。ミライの周りの空間が、一方向に引っ張られてる" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "その向き、初号機の記録と同じだ" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "同じ方向から、8月31日にも、今も……。壁も天井も指してねえ。強いて言うなら、斜め上だ" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……斜め、上……" },
];
export const NAOKI_MEASURE_AFTER_GAZE_LINES: DialogueLine[] = [
  { speakerName: "ナオキ", portraitKey: "naoki", text: "同じ何かが、ずっと外から見てる。……そういう話になっちまうな" },
];

// 共有しなかった周（研究員たちは何も知らない）に、裏付け探しの手がかりを調べたとき。
export const SEARCH_ALONE_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……一人じゃ、ちゃんと調べられない。朝の会議で、みんなに話してみよう" },
];

// 2.3〜2.5：同行しているヒカリに話しかけたとき（ヒント以外）。
export const HIKARI_MEASURE_HINT_LINES: DialogueLine[] = [
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "初号機の日の記録にあった向き、今のミライの周りと比べられないかな。ナオキの測定器なら、測れるかも" },
];
export const HIKARI_ALL_FOUND_LINES: DialogueLine[] = [
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "メモも、記録も、向きも揃ったね。……ミライが覚えていてくれるなら、心強いよ" },
];

// 2.6：歪曲波が溜まったとき。
export const HIKARI_SUGGEST_REWIND_LINES: DialogueLine[] = [
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "歪曲波、かなり溜まってきたね。このままだと、影がどんどん増えちゃう" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "タイムマシンを動かせば、溜まった歪曲波は動力として使われるはずだよね。一度起動して、下げた方が安全だと思う" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……不思議な感覚だけど、今の時間のことは、ミライに託すしかなさそう" },
];

// 2.7：初めて記憶が破損したとき。
export const FIRST_CORRUPTION_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……？" },
  { speakerName: "", portraitKey: "", text: "タイムリープのタイミングで、ミライの記憶に破損が生じました" },
  { speakerName: "", portraitKey: "", text: "Enterキーでメニューを開き、「記憶を確認」から、赤くひび割れた記憶を見てみよう" },
];

// 4章：ループ知識共有会議。研究員の反応は出さず、ナレーションで済ませる。
export const CHAPTER4_SHARE_NARRATION_LINES: DialogueLine[] = [
  { speakerName: "", portraitKey: "", text: "ミライは、今分かっていることをみんなに共有した" },
  { speakerName: "", portraitKey: "", text: "観測者の仮説と、裏付け探しの分担を、みんなで確かめ直した" },
];
// その朝に共有したチャプター4の必須の記憶の数ごとの、タダユキの締めの台詞。
export const CHAPTER4_SHARE_CLOSING_LINES_BY_COUNT: readonly DialogueLine[][] = [
  [
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ありがとう、ミライ。……まだ分かっていないことがありそうですね。皆さん、今日も気をつけて過ごしましょう" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "それでは、それぞれ持ち場について、今日もよろしくお願いします" },
  ],
  [{ speakerName: "タダユキ", portraitKey: "tadayuki", text: "ありがとう、ミライ。話してくれたことは、確かめてみる価値がありそうです。それぞれ、持ち場についてください" }],
  [{ speakerName: "タダユキ", portraitKey: "tadayuki", text: "ありがとう、ミライ。……あと少しで、何かが繋がりそうな気がします。もう少し、探してみましょう" }],
  [{ speakerName: "タダユキ", portraitKey: "tadayuki", text: "……今の話、全部繋がっている気がします。少し、皆で整理して考えてみましょう" }],
];

// 4.1：紫の選択肢（観測者だけが知っている答え）。ミライ自身は、ぐうたら実験の記憶が破損していて覚えていない。
export const OBSERVER_CHOICE_LABEL = "ナオキは、恋愛シミュレーションゲームが好き";
export const OBSERVER_CHOICE_PROMPT: DialogueLine = { speakerName: "ミライ", portraitKey: "mirai", text: "……" };
export const OBSERVER_CHOICE_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "ナオキは、恋愛シミュレーションゲームが好きなんだよね" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "…………え？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "私、今、なんでそんなこと……。そんなの、知らないはずなのに" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "は!? ちょ、ちょっと待て！ なんで知ってんだよ！ 誰にも言ったことねえぞ！" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "ナオキ、本当なの？" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "……うるせえ。本当だけどよ" },
  { speakerName: "サエ", portraitKey: "sae", text: "ミライは、誰かから聞いたの？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "ううん、聞いてない。聞いた覚えも、ないの" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……今朝、戻ってきたときに、何かが抜け落ちたような感じがしたの。何だったのかは、分からないけど" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "ミライ本人が覚えていないことを、ミライが口にした。……確かに、おかしいですね" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ミライ自身が忘れてしまったことを、誰かが知っていて、ミライの口を借りて伝えた。そう考えると、筋が通ります" },
  { speakerName: "サエ", portraitKey: "sae", text: "ミライより、前の朝のことを覚えている存在がいる、ということ？" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "断定はできません。ただ、観測者は、ただ観ているだけの存在ではないのかもしれない。意思を持って、僕たちに何かを伝えようとした可能性が高いです" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "……俺の趣味で、それが分かるのかよ" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "調べ直しましょう。観測者が、どういう存在なのかを" },
];
export const DEMO_END_OBJECTIVE = "目標：観測者について、調べ直そう";
