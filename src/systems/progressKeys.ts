import type Phaser from "phaser";
// registryに持つ進行状況の記録と、その扱い（docs/progress.md）。
// 記録を足すときは、ここに「セーブに含めるか」「完全巻き戻しで朝に戻ったときにどうするか」を宣言する。
// セーブ・ロード（saveData.ts）と完全巻き戻し（rewind.ts）は、この宣言どおりに処理する。
// 歪曲波・1周のセーブ回数・周回番号・進行フェーズ・記憶・話しかけた回数は、それぞれの仕組みが自分で扱うので、ここには書かない。

// keep：そのまま残す（ミライが覚えている経験など）。reset：初期値に戻す（その周だけの出来事）。
// 関数：今の値から、朝に戻った後の値を決める。
type OnRewind = "keep" | "reset" | ((value: unknown) => unknown);
export type ProgressRule = { key: string; saved: boolean; onRewind: OnRewind; initial?: unknown };

const remembered = (key: string): ProgressRule => ({ key, saved: true, onRewind: "keep" });
const thisLoop = (key: string, initial: unknown): ProgressRule => ({ key, saved: true, onRewind: "reset", initial });
const transient = (key: string): ProgressRule => ({ key, saved: false, onRewind: "keep" });

export const PROGRESS_RULES = {
  // チャプター2シーン13で計測パーツを付けたか。付けた後は外さない。
  distortionWaveGaugeAttached: remembered("distortionWaveGaugeAttached"),
  // 目的欄に直前に出していた目的。場面の指示の間は、これを出し続ける（objective.ts）。
  lastObjective: transient("objective:last"),
  // ---- チャプター2の演出の途中経過（自動進行の間はセーブできないので、セーブに含めない） ----
  chapter2DaytimeTransit: transient("chapter2:daytimeTransit"),
  chapter3TutorialPending: transient("chapter2:chapter3TutorialPending"),
  chapter2MorningLinesPlayed: transient("miraisRoom:chapter2MorningLinesPlayed"),
  // ---- チャプター3：ミライの経験として周をまたいで残す ----
  capturesInChapter3: remembered("chapter3:capturesInChapter3"),
  noticedCaptureRaisesWave: remembered("chapter3:noticedCaptureRaisesWave"),
  noticedShadowIncrease: remembered("chapter3:noticedShadowIncrease"),
  hasReturnedToMorning: remembered("chapter3:hasReturnedToMorning"),
  hasReturnedFromCollapse: remembered("chapter3:hasReturnedFromCollapse"),
  reachedChapter4: remembered("chapter3:reachedChapter4"),
  checkedRequiredMemory: remembered("chapter3:checkedRequiredMemory"),
  noticedGarbledSpeech: remembered("chapter3:noticedGarbledSpeech"),
  heardTimeMachineHint: remembered("chapter3:heardTimeMachineHint"),
  // 最初の影は、ナオキに報告し終えたときだけ次の周に残す。途中なら次の周で最初からやり直す。
  firstShadowStage: { key: "chapter3:firstShadowStage", saved: true, onRewind: (stage) => (stage === "done" ? "done" : "none") },
  // ---- チャプター3：その周だけの出来事 ----
  noticedTimeMachineThisLoop: thisLoop("chapter3:noticedTimeMachineThisLoop", false),
  sharedRequiredCountThisLoop: thisLoop("chapter3:sharedRequiredCountThisLoop", 0),
  saeRequestedThisLoop: thisLoop("chapter3:saeRequestedThisLoop", false),
  // 影に追われている途中で朝に戻ったら、その追跡での気づきは持ち越さない。
  pendingShadowIncreaseNotice: thisLoop("chapter3:pendingShadowIncreaseNotice", 0),
  // ---- 段階つきのヒント（hints.ts）を、手順ごとに何段目まで聞いたか。周をまたいで残す ----
  hintStagesHeard: remembered("hint:stagesHeard"),
  // ---- チャプター4：ミライの経験として周をまたいで残す ----
  oldLabClueRead: remembered("chapter4:oldLabClueRead"),
  logMachineFound: remembered("chapter4:logMachineFound"),
  hasSeenFirstCorruption: remembered("chapter4:hasSeenFirstCorruption"),
  reachedDemoEnd: remembered("chapter4:reachedDemoEnd"),
  // ---- チャプター4：その周だけの出来事 ----
  yujiGreetedThisLoop: thisLoop("chapter4:yujiGreetedThisLoop", false),
  // その朝の会議で、研究員たちに共有したか（「特にないよ」を選んだ周はfalse）。
  chapter4SharedThisLoop: thisLoop("chapter4:sharedThisLoop", false),
  rewindSuggestedThisLoop: thisLoop("chapter4:rewindSuggestedThisLoop", false),
  // 世界崩壊で同行をやめ、その場に止まった同行者と、止まった部屋・位置。
  followersStoppedByCollapse: thisLoop("chapter4:followersStoppedByCollapse", []),
  // ---- 自由行動中に何も操作していない時間。部屋をまたいで数えるが、セーブには含めない ----
  idleElapsedMs: transient("idleWave:elapsedMs"),
  // 破損した記憶を、メニューで見終えたか。メニューを閉じたら、ループ知識共有会議へ進む。
  corruptionChecked: transient("chapter4:corruptionChecked"),
  // ---- チャプター3：セーブに含めないもの ----
  // 世界崩壊の累積回数。ロードしても戻さない特別なカウンタ（docs/mechanics.md 3.2節）。
  worldCollapseCount: { key: "chapter3:worldCollapseCount", saved: false, onRewind: "keep" },
  // 朝に戻った直後の起床の独り言を選ぶための、その場だけの印。
  isFirstReturn: transient("chapter3:isFirstReturn"),
  isFirstReturnFromCollapse: transient("chapter3:isFirstReturnFromCollapse"),
  isReturnFromCollapse: transient("chapter3:isReturnFromCollapse"),
  // 世界崩壊の最中に調べた回数。調べたときの独り言を、順に巡らせる。
  collapsedExamineCount: transient("chapter3:collapsedExamineCount"),
} satisfies Record<string, ProgressRule>;

export type ProgressName = keyof typeof PROGRESS_RULES;
export const PROGRESS_KEYS = Object.fromEntries(
  Object.entries(PROGRESS_RULES).map(([name, rule]) => [name, rule.key]),
) as { [Name in ProgressName]: string };
export const SAVED_PROGRESS_KEYS: readonly string[] = Object.values(PROGRESS_RULES as Record<string, ProgressRule>)
  .filter((rule) => rule.saved).map((rule) => rule.key);

// 完全巻き戻しで朝に戻ったときに呼ぶ。宣言どおりに、残す記録は残し、その周だけの記録は戻す。
export function applyProgressRewind(scene: Phaser.Scene): void {
  for (const rule of Object.values(PROGRESS_RULES as Record<string, ProgressRule>)) {
    if (rule.onRewind === "reset") scene.registry.set(rule.key, rule.initial);
    else if (typeof rule.onRewind === "function") scene.registry.set(rule.key, rule.onRewind(scene.registry.get(rule.key)));
  }
}
