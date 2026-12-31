// チャプター3の進行状況を保存するregistryのキー。chapter3Progress.tsが読み書きし、saveData.tsがセーブに含める。
export const CHAPTER3_KEYS = {
  capturesInChapter3: "chapter3:capturesInChapter3",
  noticedCaptureRaisesWave: "chapter3:noticedCaptureRaisesWave",
  worldCollapseCount: "chapter3:worldCollapseCount",
  pendingShadowIncreaseNotice: "chapter3:pendingShadowIncreaseNotice",
  noticedShadowIncrease: "chapter3:noticedShadowIncrease",
  hasReturnedToMorning: "chapter3:hasReturnedToMorning",
  noticedTimeMachineThisLoop: "chapter3:noticedTimeMachineThisLoop",
  sharedRequiredCountThisLoop: "chapter3:sharedRequiredCountThisLoop",
  reachedChapter4: "chapter3:reachedChapter4",
  checkedRequiredMemory: "chapter3:checkedRequiredMemory",
  firstShadowStage: "chapter3:firstShadowStage",
  noticedGarbledSpeech: "chapter3:noticedGarbledSpeech",
  hasReturnedFromCollapse: "chapter3:hasReturnedFromCollapse",
  saeRequestedThisLoop: "chapter3:saeRequestedThisLoop",
  heardTimeMachineHint: "chapter3:heardTimeMachineHint",
};

// セーブ・ロードで一緒に保存・復元するキー。世界崩壊の累積回数は、ロードやタイムマシンをまたいで残す
// 特別なカウンタ（docs/mechanics.md 3.2節）なので含めない。
export const SAVED_CHAPTER3_KEYS: readonly string[] = Object.values(CHAPTER3_KEYS)
  .filter((key) => key !== CHAPTER3_KEYS.worldCollapseCount);
