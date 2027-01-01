import { DialogueLine } from "../systems/dialogue";
import { TIME_MACHINE_WAVE_THRESHOLD } from "../systems/gameBalance";

// docs/scenario/chapter3.md のイベント会話。研究員に話しかけたときに条件がそろっていれば、
// 通常の会話の代わりにこちらを再生して記憶を解放する（chapter3Loop.ts参照）。

// 必須の記憶1（wave-2）：歪曲波がSAE_TALK_WAVE_THRESHOLD以上の状態でサエと話す。
export const SAE_WAVE_PATTERN_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "サエさん、歪曲波をずっと見てて気づいたんだけど……動き方に、法則っぽいものがある気がするの" },
  { speakerName: "サエ", portraitKey: "sae", text: "あら、気づいた？ そうね……ミライが動いたり、何かしたりすると増えることが多いみたい" },
  { speakerName: "サエ", portraitKey: "sae", text: "でも不思議なのよね。全部が全部そうじゃなくて。朝の会議みたいに、みんなで話してるだけの時は、あんまり増えてないの" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "そうなんだ……じゃあ、何かしてる時だけ、って感じなのかな" },
  { speakerName: "サエ", portraitKey: "sae", text: "かもしれないわね。まだはっきりしたことは言えないけど……覚えておいて" },
];
// まだ最初の影を見ていないとき、サエの会話の最後に続ける。空間研究室のナオキの様子を見に行くきっかけになる。
export const SAE_REQUEST_LINES: DialogueLine[] = [
  { speakerName: "サエ", portraitKey: "sae", text: "……そういえば、さっきナオキがぼやいてたわね。空間研究室の装置の数値が、今朝からずっと落ち着かないって" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "装置の数値が……？" },
  { speakerName: "サエ", portraitKey: "sae", text: "歪曲波と関係あるのかしら。ミライ、ちょっと様子を見てきてくれる？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "うん、行ってみる" },
];
// 空間研究室の様子を見てくるよう頼んだ後、まだ行っていないときにもう一度話しかけた場合。
export const SAE_AFTER_REQUEST_LINES: DialogueLine[] = [
  { speakerName: "サエ", portraitKey: "sae", text: "ナオキの様子、見てきてくれた？ 空間研究室にいるはずよ" },
];
// 歪曲波の鍵マークの記憶（wave-2）を解放した後の周で、まだ最初の影を見ていないとき。短い依頼だけにする。
export const SAE_REPEAT_REQUEST_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "サエさん、歪曲波の様子はどう？" },
  { speakerName: "サエ", portraitKey: "sae", text: "今のところ、大きな変化はないわね。……それより、ナオキがぼやいてたわ。空間研究室の装置の数値が、今朝からずっと落ち着かないって" },
  { speakerName: "サエ", portraitKey: "sae", text: "ミライ、ちょっと様子を見てきてくれる？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "うん、行ってみる" },
];

// 必須の記憶2（shadow-3）：歪曲波が多い状態で影に追われ、ミライが影の増え方に気づいた後にナオキと話す。
export const NAOKI_SHADOW_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "ナオキ、さっき影に追いかけられたの" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "影に！？ 大丈夫だったのか！？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "うん、逃げ切れた。……でもね、前より影の数が増えてた。歪曲波が多いときほど、たくさん出てくる気がするの" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "……歪曲波が増えると、影も増える、か" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "空間制御の装置も、エネルギーが溜まるほど周りの空間が不安定になるんだ。似たようなことが起きてるのかもしれねえ" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "とにかく、歪曲波が多いときは無理すんなよ" },
];

// 影が増えた状態で追われ、逃げ切った後の独り言。ここからナオキと話せるようになる。
export function getMiraiNoticesShadowIncreaseLines(shadowCount: number): DialogueLine[] {
  return [
    { speakerName: "ミライ", portraitKey: "mirai", text: `……はぁ、はぁ……。今の、${shadowCount}体いた……` },
    { speakerName: "ミライ", portraitKey: "mirai", text: "前は1体だけだったのに……。ナオキに伝えなきゃ" },
  ];
}

// 3回目の状態キャプチャの後、ミライが歪曲波の増え方に気づく独り言。
export const MIRAI_NOTICES_CAPTURE_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……あれ？ 今、歪曲波がぐっと増えた……？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "状態キャプチャをするたびに、増えてる気がする……。ヒカリに聞いてみようかな" },
];

// 世界崩壊の手前で、研究員の台詞が一部聞き取れない会話を初めて聞いた後の独り言。
export const MIRAI_NOTICES_GARBLED_SPEECH_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……あれ？ 今、何を言ってたんだろう" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "ところどころ、言葉が聞き取れなかった……。周りの色も、なんだか変……" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "これ以上、状態キャプチャを続けたら……よくない気がする" },
];
// 1周の中で状態キャプチャを繰り返し、世界崩壊に達したときの独り言。初めてのときだけ長くする。
export const MIRAI_FIRST_WORLD_COLLAPSE_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "…………え？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "周りの色が……おかしい。何、これ……" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "何かがおかしい……。誰かに、確かめないと" },
];

export const MIRAI_WORLD_COLLAPSE_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……また、周りがおかしくなった……" },
];

// 世界崩壊の最中に、初めて誰かへ話しかけたとき。ここで記憶「言葉の届かない世界」を解放する。
export const FIRST_COLLAPSED_TALK_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……ねえ、聞こえてる？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……（こっちを見てるのかどうかも、分からない……）" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "言葉が、届いてない……。何かが、壊れちゃったみたい……" },
];

// 歪曲波がタイムマシンを起動できる量に達したときの独り言。ここからメニューにタイムマシン起動が出る。
// ヒカリのヒントを聞いていれば、最後に1行足す。
export function getMiraiNoticesTimeMachineLines(heardHint: boolean): DialogueLine[] {
  return [
    { speakerName: "ミライ", portraitKey: "mirai", text: "……あ" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "今なら、タイムマシンが動く。……なんでだろう、感覚でわかる" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "歪曲波がこのくらい溜まると、使えるようになるんだ" },
    ...(heardHint ? [{ speakerName: "ミライ", portraitKey: "mirai", text: "……ヒカリが言ってたとおりだ" }] : []),
  ];
}
// タイムマシンを起動できる量の手前で、ヒカリが時間制御の動力について推測する。数値は出さない。
export const HIKARI_TIME_MACHINE_HINT_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "ヒカリ、パーツの表示、ちゃんと見えてるよ" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "よかった！ 数字が急に増えたら、すぐに教えてね" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……それとね、ずっと考えてたんだけど。ミライが前に時間を戻せたのって、歪曲波がたくさん溜まってたからじゃないかな" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "時間制御の動力は歪曲波だから。同じくらい溜まったら、また動くかもしれない" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……溜まったら、また……" },
];

// 任意の記憶（time-4）：ミライが気づいた後にヒカリと話す。
export const HIKARI_CAPTURE_RAISES_WAVE_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "ヒカリ、状態キャプチャのことなんだけど……キャプチャをすると、歪曲波が増えてる気がするの" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "キャプチャで……？ ちょっと待ってね" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "パーツの記録、見せてもらうね。……ほんとだ。キャプチャした時刻のところだけ、目に見えて増えてる" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "考えてみれば、キャプチャもミライの状態に手を加える操作だもんね。歪曲波を増やすきっかけになってるのかも" },
];

// 任意の記憶（anomaly-2）：世界崩壊を経験した後、崩壊していない周でヒカリと話す。
export const HIKARI_CAPTURE_DANGER_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "ヒカリ、ちょっと聞きたいんだけど……状態キャプチャのこと" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "キャプチャ？ どうしたの" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "前の朝で、キャプチャを何回も続けたら……みんなの顔がおかしくなって、話も通じなくなったの" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "え……それ、本当？" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……この機能、具体的な用途がまだちゃんと見えてないんだよね。ミライがそんな経験をしたなら、あまり多用しない方がいいかもしれない……" },
];

// 世界崩壊の最中に、2回目以降に研究員へ話しかけたとき。意思疎通がほとんど取れない。
export const COLLAPSED_STAFF_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……（話しかけても、こっちを見てるのかどうかも分からない）" },
];
// 世界崩壊の最中に、何かを調べたとき。調べるたびに次の行を出し、最後まで来たら最初に戻る。
export const COLLAPSED_EXAMINE_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……怖い。いつもの部屋なのに、全部知らないものみたい" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "どうして、こんなふうになっちゃったんだろう……" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "みんな、痛くないのかな……" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……ごめんね、みんな" },
];

// 完全巻き戻しで3月3日の朝に戻ったときの独り言（chapter3.md 3節）。
export const FIRST_RETURN_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……あ。3月3日の朝に、戻ってこられたんだ" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "みんなに報告しないと" },
];

// 世界崩壊した周から、初めて朝に戻ったときの独り言。
export const FIRST_RETURN_FROM_COLLAPSE_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……っ、はぁ……。戻って、これた……？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "周りの色も、ちゃんと元に戻ってる……よかった……" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "あの世界は、いったい何だったんだろう。色も、みんなの様子も、全部おかしくなってた……" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "状態キャプチャを、繰り返しすぎたせい……なのかな" },
];
// 世界崩壊した周から、2回目以降に戻ったとき。
export const RETURN_FROM_COLLAPSE_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……っ、はぁ……。戻って、これた……" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "状態キャプチャは、もう少し控えないと……" },
];
export const RETURN_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……よし、戻れた" },
];

// ループ知識共有会議（chapter3.md 4節）。ミライが話せる内容ごとに、ミライの報告と研究員の反応を持つ。
export const MEETING_QUESTION_LINES: DialogueLine[] = [
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "おはよう、ミライ。……一応確認なんだけど、ミライにとって、この朝は何回目かな？" },
];

export const SHARE_OPENING_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "実はね、この朝は、私にとってもう初めてじゃないの" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……そうか。話してくれるかい" },
];

export const SHARE_LINES_BY_MEMORY_ID: Record<string, DialogueLine[]> = {
  "wave-2": [
    { speakerName: "ミライ", portraitKey: "mirai", text: "前の朝に、サエさんが気づいてくれたことがあるの。歪曲波は、私が動き回ったり何かしたりすると増えることが多いんだって。会議みたいに、話してるだけのときは増えにくいみたい" },
    { speakerName: "サエ", portraitKey: "sae", text: "私が……？ ごめんなさい、私は覚えてないの" },
    { speakerName: "サエ", portraitKey: "sae", text: "でも、言われてみると、3月2日の記録の動き方とも合いそうね。あとで一緒に、もう一度見てみましょう" },
    { speakerName: "サエ", portraitKey: "sae", text: "教えてくれてありがとう、ミライ。前の私の分まで、ちゃんと受け取ったわ" },
  ],
  "shadow-3": [
    { speakerName: "ミライ", portraitKey: "mirai", text: "前の朝に、ナオキと話して分かったんだけど……歪曲波が多いと、影も増えやすいみたい" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "俺と……？ 全然覚えてねえけど、空間制御の理屈で考えると筋は通るな" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "一緒に調べようぜ。ありがとな、ミライ" },
  ],
  "time-3": [
    { speakerName: "ミライ", portraitKey: "mirai", text: `歪曲波が${TIME_MACHINE_WAVE_THRESHOLD}溜まると、タイムマシンを動かせるの。それで、この朝に戻ってこられる` },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "起動の条件が分かったのは大きいですね。記録しておきます" },
  ],
  "time-4": [
    { speakerName: "ミライ", portraitKey: "mirai", text: "状態キャプチャをすると、歪曲波が増えてる気がするの" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "キャプチャで……？ 確かに、あれもミライの状態に手を加える操作だもんね。気をつけて使おう" },
  ],
  "anomaly-2": [
    { speakerName: "ミライ", portraitKey: "mirai", text: "キャプチャを何回も続けたら、みんなの顔がおかしくなって……話も通じなくなったの" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "え……それ、本当？ ……あの機能、まだ用途がちゃんと見えてないんだよね。あまり多用しない方がいいかも" },
  ],
};

export const NOTHING_TO_SHARE_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "えっと……ううん、まだ伝えられることはないや" },
];

// ループ後に、あえて何も伝えないとき。研究員が何も知らないままの一日を確かめる、という理由をミライの心の声で示す。
export const KEEP_SECRET_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "ううん、この朝は私にとっても初めてだよ" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……（今日は、みんなが何も知らないままの一日を見てみたい。そこで分かることも、あるかもしれないから）" },
];

export const SHARE_INCOMPLETE_LINES: DialogueLine[] = [
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ありがとう、ミライ。……まだ分かっていないことがありそうですね。皆さん、今日も気をつけて過ごしましょう" },
];

export const SHARE_COMPLETE_LINES: DialogueLine[] = [
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……今の話、全部繋がっている気がします。少し、皆で整理して考えてみましょう" },
];

export const MEETING_CLOSING_LINES: DialogueLine[] = [
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "それでは、それぞれ持ち場について、今日もよろしくお願いします" },
];

// チャプター3の自由行動が始まった直後に1回だけ流す、記憶とチャプター進行の説明。
export const CHAPTER3_TUTORIAL_LINES: DialogueLine[] = [
  { speakerName: "", portraitKey: "", text: "メニューの「記憶を確認」には、鍵マークの付いた記憶があります" },
  { speakerName: "", portraitKey: "", text: "鍵マークの記憶は、チャプターを進めるために必要な記憶です。すべて解放して、朝の会議で研究員たちに共有すると、物語が先へ進みます" },
  { speakerName: "", portraitKey: "", text: "未解放の記憶を選ぶと、解放の条件を確認できます。まずは、研究内容の「歪曲波」を見てみましょう" },
];

// チャプター3の最初の影（空間研究室の固定イベント）。影が現れた瞬間、ナオキの姿が消える（帳）。
export const FIRST_SHADOW_APPEAR_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……え、ナオキ？ どこ……？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "影……！ また……！" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "逃げなきゃ……！" },
];

// 部屋の外へ逃げ切った後の独り言。
export const FIRST_SHADOW_ESCAPED_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……はぁ、はぁ……。逃げ切れた……" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "ナオキは……！？ 戻らなきゃ" },
];

// 空間研究室に戻ったときの、ナオキへの報告。
export const FIRST_SHADOW_REPORT_LINES: DialogueLine[] = [
  { speakerName: "ナオキ", portraitKey: "naoki", text: "ミライ？ どうした、そんなに慌てて" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "影が出たの！ ナオキのすぐ近くに……！" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "……俺、ずっとここにいたけど、何も見えなかったぞ" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……やっぱり、私にしか見えないんだ" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "……すぐそばにいたってのに、気づいてもやれなかったのか" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "とにかく、無事でよかった。……悔しいけど、今の俺にはミライの話が頼りだ。原因は、俺が必ず突き止める" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "だから、無理に確かめようとはするなよ。もしまた出ちまったら、そのときの様子を教えてくれ" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……うん。分かった" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……（あの影、足は私よりずっと遅かった。十分に離れたら、もう追ってこなかった）" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……（走れば、きっと逃げ切れる。でも、いつどこに出てくるか分からないのは……怖いな）" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……（今の私にできるのは、逃げることと、見たことをナオキに伝えること）" },
  { speakerName: "", portraitKey: "", text: "X キーを押している間は、走って移動できます。影から逃げるときに使いましょう" },
];

// 世界崩壊の最中に、最初の影から逃げ切って空間研究室へ戻ったとき。ナオキには伝わらず、次の周でやり直す。
export const FIRST_SHADOW_COLLAPSED_REPORT_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "ナオキ！ 影が出たの……！" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……ナオキ？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……（聞こえてない……。ナオキにも、届かない……）" },
];

// チャプター2シーン13の会議の最後に、ヒカリが状態キャプチャを取る（チャプター3の最初のセーブの位置になる）。
export const MORNING_CAPTURE_LINES: DialogueLine[] = [
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "それじゃ、今日の状態もキャプチャしておくね" },
];
