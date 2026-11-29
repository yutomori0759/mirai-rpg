import { DialogueLine } from "../systems/dialogue";

// chapter1.mdシーン4〜9の、ヒカリの時間研究室で歪曲波が初めて観測された（chapter1_timelab_done）
// 以降の一連のイベントで使う会話データ。各イベント本体はsrc/events/配下に置き、
// 会話データ（定数）だけをここに集約する（AGENTS.md「ディレクトリ構成」参照）。

// シーン4：北廊下で黒い影に初遭遇したときのイベント会話（chapter1TimeLabStateCapture.tsの続きで、
// 開発室へ向かう途中に発生する）。前半（影を見つけるまで）と後半（カメラを広角にした後、
// 怯えて逃げ出すまで）に分けている（chapter1CorridorFirstEncounter.ts参照）。
export const CORRIDOR_FIRST_ENCOUNTER_LINES_BEFORE_CAMERA_WIDEN: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "ユウジさん、開発室かな〜" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……ん？ 誰かいる？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……え？" },
];

export const CORRIDOR_FIRST_ENCOUNTER_LINES_AFTER_CAMERA_WIDEN: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "ちょ、ちょっと……！" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "なにあれ！？ なんなの！？" },
];

// シーン5：開発室でユウジに報告する会話。北廊下から開発室へ逃げ込んだ直後に自動再生する。
// 「確認しましょう」で一旦止め、ユウジと一緒に北廊下へ移動して「何もいません」を実際に
// その場で見せる（chapter1YujiReport.ts参照）。3つに分割している：
// 1. 開発室での報告（YUJI_REPORT_LINES_IN_DEV_ROOM）
// 2. 北廊下に移動した直後の確認（YUJI_REPORT_LINES_IN_CORRIDOR）
// 3. 開発室に戻ってからの続き（YUJI_REPORT_LINES_BACK_IN_DEV_ROOM）
export const YUJI_REPORT_LINES_IN_DEV_ROOM: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "ユウジさん！！" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "どうしました？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "廊下に、黒い影みたいなのがいて！ 追いかけてきたの！" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "黒い影……？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "黒いもやみたいで、真ん中に目があって……ずっと私を見てたの！" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "……空間の歪みが、何らかの形で見えていた可能性はありますね" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "それって危ないの？" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "まだ分かりません。確認しましょう" },
];

export const YUJI_REPORT_LINES_IN_CORRIDOR: DialogueLine[] = [
  { speakerName: "ユウジ", portraitKey: "yuji", text: "……何もいません" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "えっ！？ さっきまでいたのに！" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "見失ったのか、消えたのか。今の情報では判断できませんね" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……信じてくれるの？" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "ミライが見たと言うなら、何かを見たのでしょう" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……ありがと" },
];

export const YUJI_REPORT_LINES_BACK_IN_DEV_ROOM: DialogueLine[] = [
  { speakerName: "ユウジ", portraitKey: "yuji", text: "それで、私に何か用事があったのでは？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "あっ！ ヒカリが呼んでるの！ 歪曲波が出たんだって！" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "…………それは重要な情報です。すぐに行きましょう" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "はーい！" },
];

// シーン6：時間研究室に戻り、歪曲波の調査を進める会話（chapter1.mdの観測ログ・補助計測器・
// 初号機資料の3つの探索は仮実装のスコープ外とし、会話だけで要点を進める簡略版）。
export const INVESTIGATION_LINES: DialogueLine[] = [
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "ユウジさん、来てくれたんですね！" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "計測結果を見せてください" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "はい！ ここです" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "……確かに。これまでの観測値と異なります" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "ですよね！ 故障じゃないか、何度も見たんですけど……" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "あのね、私、変な影に追いかけられたんだよ" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "えっ！？ ミライ、大丈夫！？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "うん。ユウジさんのところまで逃げたら、いなくなっちゃった" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "よかったぁ……怪我してない？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "してないよ！" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "空間制御に関連する現象かもしれません。決めつけることはできませんが" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "じゃあ、周辺の計測データも確認してみましょうか" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "先ほど影が現れた場所も確認したいですね" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "私も行きます。計測器を持っていきたいので" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……また、あそこに？" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "危険を感じたら、すぐに引き返します" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "一緒に行こ、ミライ" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……うん" },
];

// シーン6終盤：2回目のセーブを促す直前の短いイベント会話（セーブ必須イベントの導入部分）。
export const BEFORE_SECOND_SAVE_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "（……また、あいつがいたらどうしよう）" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "（念のために、記録しておこっかな……）" },
];

// 2回目のセーブが完了した直後の短い一言。そのまま北廊下への移動（シーン7）に続く。
export const AFTER_SECOND_SAVE_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……よし" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "行きましょう" },
];

// シーン7：初遭遇地点付近の廊下で、ヒカリの変化に気づく会話。北廊下に戻ってきた直後に自動再生する。
export const HIKARI_CHANGE_NOTICED_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……いないね" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "ええ。今のところ視認できません" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……よかったぁ" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "ヒカリさん、そちらの数値は？" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……異常なしです" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……ヒカリ？" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "何？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "さっき、すごく心配してくれたよね" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……何のこと？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "ほら、影に追いかけられたって話したとき……" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……その話、聞いたっけ" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "え……？" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "ごめん。覚えてない" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "…………（……顔も、なんだか……）" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "ミライ、どうしました？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……ヒカリ、ちょっと変じゃない？" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "……私には、判断できる異常は見当たりません" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……そっか" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "歪曲波の件はタダユキさんにも共有しましょう" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "……応答がありませんね" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……直接行きますか" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "タダユキさん、何かあったのかな……" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "分かりません。確認しに行きましょう" },
];

// シーン8：帳の発生。博士の旧研究室へ向かう途中、ヒカリとユウジが姿を消し、影が複数現れる。
// 北廊下から博士の旧研究室へ向かう扉に触れた直後に自動再生する（旧研究室には実際には入らない）。
export const VEIL_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……静かだね" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……うん" },
];

// 画面が暗くなり、ヒカリ・ユウジが消えた直後の一言。
export const VEIL_AFTERMATH_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……ヒカリ？ ユウジさん……？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……え……？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "どこ行ったの……！？ ねえ！！" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……来ないで……" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "こっちにも……！" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "（……誰もいない。誰も、助けてくれない……）" },
];

// シーン9：空間研究室前の袋小路で退路を失う。空間研究室の扉（施錠）に触れた直後に自動再生する。
export const CORNERED_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "こっちなら……！" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……開かない！" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "ナオキの研究室……実験用のロックだ……" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……どうしよう……" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……誰か……" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……！" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "（……動く？）" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "（今なら、時間を戻せる……？）" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……みんなを、助けるから！" },
];
