import { SharedSpaceScene } from "../scenes/SharedSpaceScene";
import { DialogueLine } from "../systems/dialogue";
import { setDistortionWave } from "../systems/distortionWave";
import { getMemoryUnlockToastText, isMemoryUnlocked, unlockMemory } from "../systems/memory";
import { walkToMeeting } from "./chapter1MorningMeeting";
import { startChapter2Daytime } from "./chapter2Daytime";

// chapter2.mdシーン2の冒頭。共有スペースに入ってきた直後、まだ各自の立ち位置にいる状態で再生し、
// この後に歩いて円卓へ移動する。台詞はchapter2.mdの全文から、ゲーム用に短くしたもの
// （省いた行は台本に［ゲームでは省略］と書いてある）。
const MEETING_INTRO_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "みんな！ 聞いてほしいことがあるの……！ あのね……" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "ど、どうした！？ ミライ、大丈夫か？ ゆっくりでいいから、落ち着いて、な？" },
];

// シーン2〜5。前の周回の報告、歪曲波の計測、方針、影の仮説、安全対策。
const MEETING_LINES_REPORT: DialogueLine[] = [
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……ミライ、顔色が悪いね" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "今日の……ううん、私にとっては、さっきまでのことなんだけど……" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "黒い影が出てきて……ヒカリとユウジさんが、目の前から消えちゃったの。私、ひとりで追い詰められて……気づいたら、時間を戻してた" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "私とユウジさんが、消えた……？" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……信じるよ。ミライがそんな話を作る理由がない" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "ミライ、ちょっと計測させて" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "歪曲波、すごい量……溜まってる" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "ミライが生まれてから、こんな量は一度も観測されたことがないのに……" },
  { speakerName: "サエ", portraitKey: "sae", text: "……本当だ。ミライの話、裏付けが取れたわね" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……分かりました。今日から、僕たちの研究目的を一つに絞りましょう" },
  { speakerName: "サエ", portraitKey: "sae", text: "今一番大事なのは、ミライの状況を理解して、安全を確保すること" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "俺の実験も止める、ってことっすよね" },
  { speakerName: "サエ", portraitKey: "sae", text: "ええ。しばらくお休みしてもらうわ" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "……分かった。もしかしたら、影は俺の空間制御実験の副作用かもしれない……。もしそうなら、俺が必ず突き止める" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "まだ何も分かっていません。誰のせいとも決めつけないでおきましょう" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "警備員、増やしてもらうのはどうっすか？ 廊下に立ってもらうとか" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ミライ。ヒカリさんもユウジくんも、影が現れた瞬間に、目の前から消えたんだよね？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "うん……本当に、一瞬で" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "つまり、ミライ以外の誰かが同じ場にいても、影そのものは見えていない可能性が高いです。警備員を置いても、何も見えないまま、何もできないでしょう" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "それと……さっきは私の端末で測っただけだから、ミライ自身が歪曲波の量を見られるようにしたいな" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "計測器のパーツを転用できませんか？" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "できると思う。でも、ミライの身体に付けるものだから、ちゃんと調整したいの。少し時間をちょうだい" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "それまでは、私がそばにいて、ときどき測るね" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "うん、お願い" },
];

// シーン6「タイムリープの定義を固める」。終わったら記憶「タイムリープの定義」を解放する。
const MEETING_LINES_TIME_LEAP: DialogueLine[] = [
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ミライは、さっき話してくれた出来事のあと、どうやって『今』に戻ってきたんだと思う？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "時間を、戻した……んだと思う。みんなを助けたくて" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "そうだよね。……ミライ、今ここにいるミライは、一人だよね" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……うん？ 当たり前だけど" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "もし本当に『あの瞬間』に存在ごと戻っているなら、今この場にミライが2人いてもおかしくない。でも、いない" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "戻っているのは、ミライの身体や存在そのものじゃなく、記憶と経験……つまり情報だけなんだと思う" },
  { speakerName: "サエ", portraitKey: "sae", text: "ミライ、戻る前の『今日』に、この会議をした記憶はある？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……ない。今日が初めて" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "つまり、戻る前の今日には、この会議は起きなかった。僕たちはさっき、初めて違う行動を取ったんです" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "過去に戻って、前と違う未来を作れた、ということです。やり直しがきくんですよ" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……じゃあ、地球も……" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "可能性はあると思う。今はまだ希望に近いけどね" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "一つ、確認させてください。ミライが戻った朝の時点で、私やヒカリさんは、前の記憶を持っていませんでした。戻ったのは、ミライだけです" },
  { speakerName: "サエ", portraitKey: "sae", text: "私たちごと戻せるかどうかは、まだ分からない、ってことね" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……覚えておく。全部" },
];

// シーン7〜9前半。タダユキの内心（伏線）、巻き戻し先の目標、会議の締め。終わったら記憶「ループ知識共有会議」を解放する。
const MEETING_LINES_PROMISE: DialogueLine[] = [
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "タダユキさん？" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……いえ、何でもありません。続けましょう" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "時間を戻したとき、今日の朝に戻ったんだけど……これって、いつにでも戻れるものなのかな" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……今のところは分からない。たまたま今朝だったのかもしれない" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "でも、ミライがいつ時間を戻すことになっても、僕たちの目指す場所は変わらない" },
  { speakerName: "サエ", portraitKey: "sae", text: "隕石が落ちる前の、初号機が動いたあの日。そこに戻ることが、そもそもの研究所の目的だったものね" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ミライが今日みたいに自分の意思で時間を戻せるなら、戻る先をあの日に合わせられるよう、調整する研究を進めましょう" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "次に戻る先が、今日の朝と同じとは限らない。昨日かもしれないし、もっと前かもしれない" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "どの時点に戻ったとしても、私たちは変わらずミライの味方です" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "俺らが忘れてても、ミライが話してくれたら、何回だって一緒に考えるからな" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……うん。ありがとう、みんな" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "今日話したことは、全部ミライの記憶に残しておいてほしい。次にどの朝から始まっても、まずそれを思い出してくれればいい" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "分かった。約束する" },
];

// シーン9後半（役割分担）。
const MEETING_LINES_ROLES: DialogueLine[] = [
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ヒカリさんは、ミライについていてあげてください。何かあったとき、一番近くにいてほしいので" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "うん、分かった。ミライ、今日は一緒にいるね" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "歪曲波と、その根源については、僕とサエさんで整理し直します" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ユウジくんは、タイムマシンの日付指定の方法と、ミライの仕様をもう一度確認してもらえるかな" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ナオキくんは、空間制御との関連を調べてください。影の正体に一番近いのは、ナオキくんの専門分野だと思います" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "任せてくれ。ミライをこれ以上怖い目にあわせないためにも、俺が調べる" },
  { speakerName: "サエ", portraitKey: "sae", text: "気をつけてね、ミライ" },
];

// 会議中に初めて解放される記憶を、重複して解放・通知しないようにするヘルパー。
function unlockMemoryIfNeeded(scene: SharedSpaceScene, entryId: string): void {
  if (!isMemoryUnlocked(scene, "research", entryId)) {
    unlockMemory(scene, "research", entryId);
    scene.showMemoryUnlockToast(getMemoryUnlockToastText("research", entryId));
  }
}

// chapter2.mdシーン1〜9。chapter2_morningの間に共有スペースへ入ってきた直後、自動で再生する
// （SharedSpaceScene.onRoomReady参照）。シーン2冒頭の「ドアを激しく開けて切り出す」を
// 現在の立ち位置で再生し、歩いて円卓に集まる構成はrunChapter1MorningMeetingと
// 同じパターンを踏襲する。記憶を解放するタイミングごとに会話を分け、
// 入れ子のコールバックで繋いでいく。シーン9の後は、シーン10の自動進行（chapter2Daytime.ts）に続く。
export function runChapter2EmergencyMeeting(
  scene: SharedSpaceScene,
  deskGridX: number,
  deskGridY: number,
): void {
  scene.startEventDialogue(MEETING_INTRO_LINES, () => {
    walkToMeeting(scene, deskGridX, deskGridY, () => {

      scene.startEventDialogue(MEETING_LINES_REPORT, () => {
        // ヒカリが端末で測った値。ゲームとストーリーの都合上、この時点の蓄積量として50を使う。
        // 画面への表示は、シーン13で計測パーツを取り付けた後から始まる。
        setDistortionWave(scene, 50);
        scene.startEventDialogue(MEETING_LINES_TIME_LEAP, () => {
          unlockMemoryIfNeeded(scene, "research-10"); // タイムリープの定義
          scene.startEventDialogue(MEETING_LINES_PROMISE, () => {
            unlockMemoryIfNeeded(scene, "research-19"); // ループ知識共有会議
            scene.startEventDialogue(MEETING_LINES_ROLES, () => {
              // シーン10の自動進行へ。白フラッシュの間に最初の部屋（博士の旧研究室）へ移る。
              scene.playWhiteFlash(() => startChapter2Daytime(scene));
            });
          });
        });
      });
    });
  });
}
