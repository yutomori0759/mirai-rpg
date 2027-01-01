import { GamePhase } from "./gamePhase";

// 調べたときの文を、進行状況（フェーズ）ごとに切り替える。部屋の配置データ（layout.json）の文が基本で、
// ここに書いた部屋・対象だけ、当てはまる時期の文に差し替える。上から順に見て、最初に当てはまったものを使う。
type Variant = { when: (phase: GamePhase) => boolean; messages: string[] };

const isChapter1 = (phase: GamePhase) => phase === "opening" || phase.startsWith("chapter1");

// チャプター1で、状態キャプチャで初めて歪曲波が出る前（chapter1.mdシーン3より前）。
const BEFORE_FIRST_WAVE: ReadonlySet<GamePhase> = new Set<GamePhase>([
  "opening",
  "chapter1_morning",
  "chapter1_morning_meeting_done",
  "chapter1_timelab_waiting_for_save",
]);

const isChapter4 = (phase: GamePhase) => phase.startsWith("chapter4");

const VARIANTS: Record<string, Variant[]> = {
  // チャプター4の博士の旧研究室の謎解き（chapter4.md 2.3）。ソファの走り書きが、メモの置き場所の手がかりになる。
  "oldLab:sofa": [{ when: isChapter4, messages: ["ソファの肘掛けに、博士の字で走り書きがある。『考え事をするときは、ソファからガラスの装置まで歩く。大事なものは、その途中に置く』"] }],
  // ソファとガラスの装置の間の床に落ちている書類。チャプター4の間だけ調べられる。
  "oldLab:doctorNote": [{ when: isChapter4, messages: ["床に書類が散らばってる。どれも博士の字だけど、どれが大事なのか分からない"] }],
  // ナオキはチャプター2の緊急会議から実験を止めている。
  "spaceLab:device": [
    { when: isChapter1, messages: ["空間制御の実験、今日もやってるんだ", "ナオキ、今日も頑張ってるんだなあ"] },
    { when: () => true, messages: ["装置が止まってる。ナオキ、影を調べるために実験を休んでるんだ", "いつもは低い音がしてるのに、今日は静か……"] },
  ],
  "north:notice": [
    { when: isChapter1, messages: ["『本日：空間研究室・実験中につき立入禁止』……ナオキ、今日も実験中なんだ", "掲示の内容は変わってないみたい"] },
    { when: () => true, messages: ["『空間研究室：実験休止中』……ナオキ、掲示を書き換えたんだ", "掲示の内容は変わってないみたい"] },
  ],
  // 歪曲波は、チャプター1シーン3の状態キャプチャで初めて出る。チャプター3ではミライの計測パーツと同じ値を示す。
  "timeLab:scanner": [
    { when: (phase) => BEFORE_FIRST_WAVE.has(phase), messages: ["歪曲波の計測器。いつもゼロのまま、数字が動かないんだよね", "……今日も、ゼロのまま"] },
    { when: isChapter1, messages: ["いつも数字が動かないのに、今日は動いてる……！", "……うん、やっぱり動いてる。気のせいじゃなかった"] },
    { when: () => true, messages: ["計測器の数字、私のパーツの表示と同じだ", "……うん、ちゃんと合ってる"] },
  ],
};

export function getExamineMessages(roomName: string, targetKey: string, defaultMessages: string[], phase: GamePhase): string[] {
  return VARIANTS[`${roomName}:${targetKey}`]?.find(({ when }) => when(phase))?.messages ?? defaultMessages;
}
