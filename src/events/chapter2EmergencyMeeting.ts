import { SharedSpaceScene } from "../scenes/SharedSpaceScene";
import { DialogueLine } from "../systems/dialogue";
import { setGamePhase } from "../phase/gamePhase";
import { setDistortionWave } from "../systems/distortionWave";
import { getMemoryUnlockToastText, isMemoryUnlocked, unlockMemory } from "../systems/memory";
import { getMeetingSeats, getMiraiMeetingSeat } from "./chapter1MorningMeeting";

// chapter2.mdシーン2「緊急会議の始まり」の冒頭。共有スペースに入ってきた直後、まだ各自の
// 立ち位置にいる状態で再生する。この直後に場面転換を挟んで円卓へ移動する
// （runChapter2EmergencyMeeting参照）。
const MEETING_INTRO_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "皆！聞いて欲しいことがある...！！！あのね、、、" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "大丈夫か！？ミライ！！ゆっくりで大丈夫、落ち着いて落ち着いて" },
];

// 円卓に集まった後に再生する、会議本編前半（シーン2〜3）の会話。
const MEETING_LINES_PART1: DialogueLine[] = [
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……ミライ、顔色が悪いね" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "タダユキさん……あの、聞いてほしいことがあって" },
  { speakerName: "サエ", portraitKey: "sae", text: "どうしたの？ ゆっくりでいいから話して" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "昨日……ううん、たぶん昨日のことなんだけど……" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……え" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "私とユウジさんが、消えた……？" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "……それは、私にとっても初めて聞く話ですね。私自身は、何も覚えていません" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "うん。本当に、ふっと目の前からいなくなって……" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "ちょ、ちょっと待って。それ、いつの話？今日じゃなくて？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "分からない……でも、はっきり覚えてるの。本当に起きたことだと思う" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……信じるよ。ミライがそんな話を作る理由がない" },
  { speakerName: "サエ", portraitKey: "sae", text: "そうね。まず、落ち着いて状況を整理しましょう" },
];

// シーン2.5「歪曲波の異常な蓄積」。
const MEETING_LINES_PART2: DialogueLine[] = [
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……あ、待って。もし本当にそんなことが起きたなら、歪曲波に何か出てるかもしれない" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "ミライ、ちょっと計測させて" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……うん" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……え" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "どうした？" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "歪曲波、すごい量……溜まってる" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "初号機が動いたときから数えて、ミライが生まれてからは一度も観測されなかったのに……" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "それが、ここに来て急に、こんなに……" },
  { speakerName: "サエ", portraitKey: "sae", text: "……本当だ。ミライの話、裏付けが取れたわね" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……これは、ただの思い違いや夢の話じゃない。本当に何かが起きている" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……それ、私のせい？" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "分からない。でも、何かが昨日までとは違う" },
];

// シーン3「目的の一本化」。
const MEETING_LINES_PART3: DialogueLine[] = [
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……分かった。今日から、僕たちの研究目的を一つに絞ろう" },
  { speakerName: "サエ", portraitKey: "sae", text: "博士の研究の後追いも、ミライ以外の方法で地球を救う研究も、一旦全部止めましょう" },
  { speakerName: "サエ", portraitKey: "sae", text: "今一番大事なのは、ミライの状況を理解して、安全を確保すること" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "同意します。優先順位の変更に異論はありません" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "俺の実験も止める、ってことっすよね" },
  { speakerName: "サエ", portraitKey: "sae", text: "ええ。しばらくお休みしてもらうわ" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "……分かりました" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "私も、今のテストは一旦止めるね" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ありがとう、みんな。今日から、ミライに集中しよう" },
];

// シーン4「影の正体についての仮説」。
const MEETING_LINES_PART4: DialogueLine[] = [
  { speakerName: "ユウジ", portraitKey: "yuji", text: "その『影』について、心当たりのある情報はありますか" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "真っ黒い、もやみたいなやつで……真ん中に目があって、ずっと私を見てた" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……歪曲波が原因、という可能性はあると思う" },
  { speakerName: "サエ", portraitKey: "sae", text: "でも、初号機を動かしたときは、そんなものは出なかったはずよね" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "そうなんだ。あのときの歪曲波は、本当にわずかな量だったはずだからね。ミライへの蓄積は、それよりずっと大きい。だから影も、量の違いで出た可能性はある" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "別の可能性もあります。他国によるタイムマシン開発の妨害、という線も排除できません" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "俺の空間制御実験の副作用、ってのもあるかもしれない……俺のせいだったら、ごめん" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "まだ何も分かっていない。誰のせいとも決めつけないでおこう" },
];

// シーン5「安全対策の決定」前半（警備員配置の見送り）。
const MEETING_LINES_PART5A: DialogueLine[] = [
  { speakerName: "サエ", portraitKey: "sae", text: "とにかく、ミライの安全を最優先に対策を考えましょう" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "警備員、増やしてもらうのはどうっすか？ 廊下に立ってもらうとか" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……ミライの話を聞く限り、それは難しいと思う" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "え、なんでっすか" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ヒカリも、ユウジくんも、影が現れた瞬間にミライの目の前から消えたんだろう？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "うん……本当に、一瞬で" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "つまり、ミライ以外の誰かが同じ場にいても、その誰かには影そのものが見えていない可能性が高い。警備員を置いても、きっと何も見えないまま、何も起こせない" },
  { speakerName: "サエ", portraitKey: "sae", text: "……そうね。見えない相手に、人を配置する意味はないわ" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "現状、影が反応するのはミライに対してだけのようです。警備員の配置は効果が見込めません" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "それに、研究所内であれば、何かあったときはすぐに声をかけ合える距離にいる" },
];

// シーン5後半（計測パーツの取り付け）。終了後に歪曲波を50に設定し、ゲージを表示開始する。
const MEETING_LINES_PART5B: DialogueLine[] = [
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "それと……さっきは私の端末で計測しただけだから、ミライ自身が歪曲波の量を把握できるようにしたいな" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "計測器のパーツを転用できないか？" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "やってみる。ミライ、ちょっと触らせてね" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "これで、ミライ自身にも歪曲波の蓄積が見えるようになるはず" },
];

// シーン6「タイムリープの定義を固める」。
const MEETING_LINES_PART6: DialogueLine[] = [
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……ミライ" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "なに？" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "一つ、確認したいことがあるんだけど" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "君は、さっき話してくれた出来事のあと、どうやって『今』に戻ってきたんだと思う？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "時間を、戻した……んだと思う。みんなを助けたくて" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "そうだよね。ミライ。今、君は一人だよね" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……うん？ 当たり前だけど" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "つまり、時間を戻る前の君と、戻った後の君が、同時に存在しているわけじゃない" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……あ" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "もし本当に『あの瞬間』に存在ごと戻っているなら、今この場にミライが2人いてもおかしくない。でも、いない" },
  { speakerName: "サエ", portraitKey: "sae", text: "……ということは？" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "戻っているのは、ミライの身体や存在そのものじゃなく、記憶と経験……つまり情報だけなんだと思う" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "本体は常に『現在』に一つだけ存在していて、そこに過去の記憶が上書きされる、という理解でしょうか" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "僕はそう考えてる。断定はできないけど" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……私の身体は、変わってない……？" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "うん。君という存在は、今もここに一つしかいない" },
  { speakerName: "サエ", portraitKey: "sae", text: "もう一つ、大事なことがあるわ" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ああ。この会議自体だ" },
  { speakerName: "サエ", portraitKey: "sae", text: "ミライ、前の周回でこの会議をした記憶はある？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……ない。今日が初めて" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "つまり、前の周回ではこの会議は起きなかった。僕たちはさっき、初めて違う行動を取った" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……それって" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "過去に戻って、前と違う未来を作れた、ということだ。やり直しがきくということ" },
  { speakerName: "サエ", portraitKey: "sae", text: "……本当に？" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "まだ一例だけど。少なくとも、『同じ一日を何も変えずに繰り返すしかない』わけじゃない" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……じゃあ、地球も……" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "可能性はあると思う。今はまだ希望に近いけどね" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "もう一点、確認しておきたいことがあります" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ああ" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "もう一つ気になるのは、戻った先の時点です。ミライが戻ったのは今日の朝、ここに全員がいた時点ですよね" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "うん。私の部屋で目が覚めて……それからみんなに会いに来た" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "その朝の時点で、私やヒカリさんは、前の記憶を持っていません" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "……そうだね。私、何も覚えてない" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "つまり、ミライ以外の人間は、巻き戻った先で前の記憶を持っていない。ミライだけが覚えている" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……そうだね。巻き戻しの範囲が、ミライ本人に限られる可能性が高い" },
  { speakerName: "サエ", portraitKey: "sae", text: "私たちごと戻せるかどうかは、まだ分からない、ってことね" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "うん。今の時点では分からない、というのが正確なところだ" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……覚えておく。全部" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ありがとう、ミライ。これは、今日分かった一番大事なことだと思う" },
];

// シーン7「タダユキの内心（伏線）」。
const MEETING_LINES_PART7: DialogueLine[] = [
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "タダユキさん？" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……いや、何でもない。続けよう" },
];

// シーン8「巻き戻し先の日付についての約束」。
const MEETING_LINES_PART8: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "あの……一つだけ、気になってることがあって" },
  { speakerName: "サエ", portraitKey: "sae", text: "なに？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "時間を戻したとき、今日の朝に戻ったんだけど……これって、いつにでも戻れるものなのかな" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……今のところは分からない。たまたま今朝だったのかもしれない" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "そうだよね。ミライの時間制御自体、まだ実証できていないことばかりだから" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "でも、ミライがいつ時間を戻すことになっても、僕たちの目指す場所は変わらない" },
  { speakerName: "サエ", portraitKey: "sae", text: "初号機が動いた、あの隕石の前の日。そこに戻ることが、そもそもの研究所の目的だったものね" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ミライが今日みたいに自分の意思で時間を戻せるなら、戻る先をあの日に合わせられるように調整する研究を進めよう" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……うん！ お願いします" },
];

// シーン9「会議の締め」前半。
const MEETING_LINES_PART9A: DialogueLine[] = [
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ミライ。もしまた同じようなことが起きても……ちゃんと覚えていてほしい" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "うん" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "次に戻る先が、今日の朝と同じとは限らない。昨日かもしれないし、もっと前かもしれない" },
  { speakerName: "サエ", portraitKey: "sae", text: "でも、それでいいの。ミライの記憶が、この問題を解決していく一番の手がかりになる" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "どの時点に戻ったとしても、私たちは変わらずミライの味方です" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "そうだよ。だから、安心して" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "俺らが忘れてても、ミライが覚えてるから大丈夫っす" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……うん。ありがとう、みんな" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "今日話したことは、全部ミライの記憶に残しておいてほしい。次にどの朝から始まっても、まずそれを思い出してくれればいい" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "分かった。約束する" },
];

// シーン9後半（役割分担）。
const MEETING_LINES_PART9B: DialogueLine[] = [
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "それじゃ、今日からそれぞれ持ち場を決めよう" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ヒカリは、ミライについていてあげてほしい。何かあったとき、一番近くにいてほしいから" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "うん、分かった。ミライ、今日は一緒にいるね" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……ありがとう、ヒカリ" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "歪曲波と、その根源については、僕とサエで整理し直す" },
  { speakerName: "サエ", portraitKey: "sae", text: "そうね。記録を洗い直してみましょう" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ユウジくんは、タイムマシンの日付指定の方法と、ミライの仕様をもう一度確認してほしい" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "承知しました。接続パーツの構造から、調整できる範囲を洗い出します" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ナオキは、空間制御との関連を調べてくれ。影の正体に一番近いのは、君の専門分野だと思う" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "……俺のせいじゃないといいんすけど。やってみます" },
  { speakerName: "タダユキ", portraitKey: "tadayuki", text: "それじゃ、よろしく。何かあったら、すぐに声をかけてほしい" },
  { speakerName: "ユウジ", portraitKey: "yuji", text: "了解しました" },
  { speakerName: "ナオキ", portraitKey: "naoki", text: "おっす" },
  { speakerName: "ヒカリ", portraitKey: "hikari", text: "うん！" },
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
// 現在の立ち位置で再生し、白フラッシュを挟んで円卓に集まる構成はrunChapter1MorningMeetingと
// 同じパターンを踏襲する。会議は非常に長いため、記憶解放のタイミングごとに会話を分割し、
// 入れ子のコールバックで繋いでいく。シーン9末尾でchapter2_morning_meeting_doneへ進め、
// 本来は自動操作ムービー（chapter2.mdシーン10〜12）に続くが、今回はそのまま自由行動に戻す。
export function runChapter2EmergencyMeeting(
  scene: SharedSpaceScene,
  deskGridX: number,
  deskGridY: number,
): void {
  const seats = getMeetingSeats(deskGridX, deskGridY);
  const miraiSeat = getMiraiMeetingSeat(deskGridX, deskGridY);

  scene.startEventDialogue(MEETING_INTRO_LINES, () => {
    scene.playWhiteFlash(() => {
      Object.entries(seats).forEach(([name, seat]) => {
        const npc = scene.findNpcByName(name);
        if (npc) {
          scene.moveNpcSpriteTo(npc, seat.gridX, seat.gridY);
        }
      });
      scene.movePlayerSpriteTo(miraiSeat.gridX, miraiSeat.gridY);
      scene.focusCameraOnGrid(deskGridX + 0.5, deskGridY);

      scene.startEventDialogue(MEETING_LINES_PART1, () => {
        unlockMemoryIfNeeded(scene, "research-14"); // 緊急会議の始まり

        scene.startEventDialogue(MEETING_LINES_PART2, () => {
          unlockMemoryIfNeeded(scene, "research-15"); // 歪曲波の異常な蓄積

          scene.startEventDialogue(MEETING_LINES_PART3, () => {
            unlockMemoryIfNeeded(scene, "research-16"); // 目的の一本化

            scene.startEventDialogue(MEETING_LINES_PART4, () => {
              unlockMemoryIfNeeded(scene, "research-17"); // 影の正体についての仮説

              scene.startEventDialogue(MEETING_LINES_PART5A, () => {
                scene.startEventDialogue(MEETING_LINES_PART5B, () => {
                  // 計測パーツを取り付けた瞬間、歪曲波を50に設定しゲージ表示を開始する
                  // （ゲームとストーリーの都合上、観測パーツ取り付け時点の値として50を使う）。
                  setDistortionWave(scene, 50);
                  scene.updateGamePhaseText();

                  scene.startEventDialogue(MEETING_LINES_PART6, () => {
                    unlockMemoryIfNeeded(scene, "research-10"); // タイムリープの定義

                    scene.startEventDialogue(MEETING_LINES_PART7, () => {
                      scene.startEventDialogue(MEETING_LINES_PART8, () => {
                        unlockMemoryIfNeeded(scene, "research-18"); // 巻き戻し先の調整という研究目標

                        scene.startEventDialogue(MEETING_LINES_PART9A, () => {
                          unlockMemoryIfNeeded(scene, "research-19"); // ループ知識共有会議

                          scene.startEventDialogue(MEETING_LINES_PART9B, () => {
                            setGamePhase(scene, "chapter2_morning_meeting_done");
                            // シーンを再始動してbuildRoom()から作り直すことで、円卓に集めていた
                            // NPC・プレイヤーの見た目・カメラ追従を通常の立ち位置へ戻す
                            // （chapter2_morning_meeting_doneでは5人とも通常の持ち場に散る想定。
                            // phase/characterPresence.ts参照）。
                            scene.scene.start("SharedSpaceScene");
                          });
                        });
                      });
                    });
                  });
                });
              });
            });
          });
        });
      });
    });
  });
}
