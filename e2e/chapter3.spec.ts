import { expect, test, type Page } from "@playwright/test";
import {
  enterRoom,
  expectSameProgressAsDebugState,
  hold,
  isMemoryUnlocked,
  mainMenuLabels,
  openMenuItem,
  readDialogues,
  registry,
  saveFromMenu,
  setDistortionWave,
  startFrom,
  state,
  stepOnce,
  talkTo,
  tap,
  waitForPhase,
  waitForScene,
} from "./helpers";
import {
  CAPTURE_BREAKDOWN_STAGE_COUNTS,
  CAPTURES_UNTIL_MIRAI_NOTICES,
  ENEMY_COUNT_WAVE_THRESHOLDS,
  FIRST_SHADOW_STEPS_AFTER_ENTERING,
  SAE_TALK_WAVE_THRESHOLD,
  SHADOW_COUNT_FOR_NAOKI_NOTICE,
  TIME_MACHINE_WAVE_THRESHOLD,
  WAVE_INCREMENT_FOR_IDLE_EXPERIMENT,
} from "../src/systems/gameBalance";
const [, GARBLED_SPEECH_CAPTURES, WORLD_COLLAPSE_CAPTURES] = CAPTURE_BREAKDOWN_STAGE_COUNTS;

// chapter3.md：3月3日のループ。
async function startChapter3(page: Page): Promise<void> {
  await startFrom(page, "chapter3_start");
  await readDialogues(page);
}
// 鍵マークの記憶を見て、動けるようになったところから始める。
async function startChapter3Free(page: Page): Promise<void> {
  await startFrom(page, "chapter3_free");
  await readDialogues(page);
}

// チャプター3の最初の移動ロックを、案内どおりメニューの研究内容「歪曲波」を開いて解く。
async function checkWaveMemory(page: Page): Promise<void> {
  await tap(page, "Enter");
  await tap(page, "z");
  await tap(page, "ArrowRight");
  await tap(page, "z");
  for (let i = 0; i < 3; i++) await tap(page, "x");
}

function objective(page: Page): Promise<string> {
  return page.evaluate(async () => {
    const { getCurrentObjective } = await import("/src/systems/objective.ts" as string);
    return getCurrentObjective((window as any).game.scene.getScenes(true)[0]).text;
  });
}

test("鍵マークの記憶を見るまで動けず、見ると動ける", async ({ page }) => {
  await startChapter3(page);
  const before = await state(page);
  expect(before.isControlLocked).toBe(true);
  await hold(page, "ArrowDown", 400);
  expect((await state(page)).gridY).toBe(before.gridY);

  await checkWaveMemory(page);
  expect((await state(page)).isControlLocked).toBe(false);
  expect(await mainMenuLabels(page)).toContain("セーブ");
  await hold(page, "ArrowDown", 400);
  expect((await state(page)).gridY).not.toBe(before.gridY);
});

test("サエの依頼から最初の影を経て、影が増えたことをナオキに伝えるまで", async ({ page }) => {
  await startChapter3Free(page);
  await setDistortionWave(page, SAE_TALK_WAVE_THRESHOLD);

  await enterRoom(page, "oldLab", "north");
  const saeTalk = await talkTo(page, "サエ");
  expect(saeTalk).toContain("歪曲波と関係あるのかしら。ミライ、ちょっと様子を見てきてくれる？");
  expect(await isMemoryUnlocked(page, "wave-2")).toBe(true);
  expect(await objective(page)).toContain("空間研究室のナオキの様子");
  expect(await talkTo(page, "サエ")).toEqual(["ナオキの様子、見てきてくれた？ 空間研究室にいるはずよ"]);

  // 空間研究室で最初の影が出る。逃げている間は目的欄を書き換えない。
  await enterRoom(page, "spaceLab", "north");
  for (let i = 0; i < FIRST_SHADOW_STEPS_AFTER_ENTERING; i++) await stepOnce(page, "ArrowRight");
  expect(await readDialogues(page)).toContain("逃げなきゃ……！");
  expect(await registry(page, "chapter3:firstShadowStage")).toBe("chasing");
  expect(await objective(page)).toContain("空間研究室のナオキの様子");
  await hold(page, "ArrowLeft", 1200);
  await waitForScene(page, "NorthCorridorScene");
  await stepOnce(page, "ArrowDown");
  const report = await waitForPhaseOf(page, "chapter3:firstShadowStage", "done");
  expect(report).toContain("だから、無理に確かめようとはするなよ。もしまた出ちまったら、そのときの様子を教えてくれ");
  expect(report.at(-1)).toContain("X キーを押している間は");
  expect(await objective(page)).toBe("おすすめ：また影が出たら、ナオキに様子を伝えよう");

  // 影が増えた状態で追われ、別の部屋へ逃げ切ると、影の数に気づく。
  await setDistortionWave(page, ENEMY_COUNT_WAVE_THRESHOLDS[SHADOW_COUNT_FOR_NAOKI_NOTICE - 1]);
  await withRandom(page, 0, () => stepOnce(page, "ArrowDown"));
  expect(await page.evaluate(() => (window as any).game.scene.getScenes(true)[0].enemies.length)).toBe(SHADOW_COUNT_FOR_NAOKI_NOTICE);
  // 逃げ切った後の1歩で、また影が出て追跡が始まらないようにする。
  await enterRoom(page, "north", "spaceLab");
  await withRandom(page, 0.999, () => stepOnce(page, "ArrowLeft"));
  const noticed = await readDialogues(page);
  expect(noticed[0]).toBe(`……はぁ、はぁ……。今の、${SHADOW_COUNT_FOR_NAOKI_NOTICE}体いた……`);
  expect(await objective(page)).toBe("おすすめ：影が増えていたことを、ナオキに伝えよう");

  await enterRoom(page, "spaceLab", "north");
  await talkTo(page, "ナオキ");
  expect(await isMemoryUnlocked(page, "shadow-3")).toBe(true);
});

test("タイムマシンを起動できる量に気づき、朝に戻って会議で共有する", async ({ page }) => {
  await startChapter3Free(page);
  await enterRoom(page, "timeLab", "hall");
  expect((await talkTo(page, "ヒカリ")).join("")).toContain("同じくらい溜まったら、また動くかもしれない");

  await setDistortionWave(page, TIME_MACHINE_WAVE_THRESHOLD - 1);
  await stepOnce(page, "ArrowDown");
  const noticed = await readDialogues(page);
  expect(noticed).toEqual([
    "……あ",
    "今なら、タイムマシンが動く。……なんでだろう、感覚でわかる",
    "歪曲波がこのくらい溜まると、使えるようになるんだ",
    "……ヒカリが言ってたとおりだ",
  ]);

  await saveFromMenu(page);
  await readDialogues(page);
  expect((await state(page)).savesThisLoop).toBe(1);
  await openMenuItem(page, "タイムマシン起動");
  await tap(page, "z");
  const returned = await waitForPhase(page, "chapter3_loop_return", { readAlong: false });
  expect(returned).toEqual([]);
  const meeting = await waitForPhase(page, "chapter3_morning");
  expect(meeting).toContain("……あ。3月3日の朝に、戻ってこられたんだ");
  expect(meeting).toContain("実はね、この朝は、私にとってもう初めてじゃないの");
  expect(await isMemoryUnlocked(page, "time-3")).toBe(true);
  const after = await state(page);
  expect(after.savesThisLoop).toBe(0);
  expect(after.distortionWave).toBe(0);
  expect(after.loopNo).toBe(3);
});

test("セーブを重ねると崩壊の手前で台詞が崩れ、さらに重ねると世界崩壊し、朝に戻ると崩壊から戻った反応になる", async ({ page }) => {
  await startChapter3Free(page);
  await enterRoom(page, "timeLab", "hall");
  for (let i = 1; i <= GARBLED_SPEECH_CAPTURES; i++) {
    await saveFromMenu(page);
    const lines = await readDialogues(page);
    if (i === CAPTURES_UNTIL_MIRAI_NOTICES) expect(lines[0]).toBe("……あれ？ 今、歪曲波がぐっと増えた……？");
  }
  expect((await state(page)).savesThisLoop).toBe(GARBLED_SPEECH_CAPTURES);
  const garbled = await talkTo(page, "ヒカリ");
  expect(garbled).toContain("……あれ？ 今、何を言ってたんだろう");
  for (let i = GARBLED_SPEECH_CAPTURES + 1; i < WORLD_COLLAPSE_CAPTURES; i++) {
    await saveFromMenu(page);
    await readDialogues(page);
  }
  await saveFromMenu(page);
  expect(await readDialogues(page)).toContain("周りの色が……おかしい。何、これ……");
  expect(await objective(page)).toContain("何かがおかしい");
  await talkTo(page, "ヒカリ");
  expect(await isMemoryUnlocked(page, "anomaly-1")).toBe(true);

  await setDistortionWave(page, TIME_MACHINE_WAVE_THRESHOLD);
  await stepOnce(page, "ArrowDown");
  await readDialogues(page);
  await openMenuItem(page, "タイムマシン起動");
  await tap(page, "z");
  await waitForPhase(page, "chapter3_loop_return", { readAlong: false });
  const meeting = await waitForPhase(page, "chapter3_morning");
  expect(meeting[0]).toBe("……っ、はぁ……。戻って、これた……？");
  expect((await state(page)).savesThisLoop).toBe(0);
});

test("研究員から聞く必須の記憶を集めて朝に戻ると、会議で3つとも共有でき、チャプター4の会議へそのまま続く", async ({ page }) => {
  await startFrom(page, "chapter3_before_full_share");
  const meeting = await waitForPhaseOf(page, "chapter3:reachedChapter4", true);
  expect(meeting[0]).toBe("……あ。3月3日の朝に、戻ってこられたんだ");
  expect(await isMemoryUnlocked(page, "time-3")).toBe(true);
  const chapter4Meeting = [...meeting, ...(await waitForPhase(page, "chapter4_morning"))];
  expect(chapter4Meeting).toContain("ナオキ、このカセット……全部、恋愛ものじゃない？");
  expect(chapter4Meeting).toContain("――3時間後――");
  expect(chapter4Meeting).toContain("博士の勘、ですね。何やら根拠もあったようですが、僕たちは詳しく聞いていません");
  await waitForScene(page, "SharedSpaceScene");
  await readDialogues(page);
  for (const id of ["wave-5", "naoki-7", "wave-3"]) expect(await isMemoryUnlocked(page, id), id).toBe(true);
  expect((await state(page)).distortionWave).toBe(WAVE_INCREMENT_FOR_IDLE_EXPERIMENT);
  await expectSameProgressAsDebugState(page, "chapter4_start");
});
test("影に捕まっても、ロードでセーブした時点に戻れる", async ({ page }) => {
  await startChapter3Free(page);
  await saveFromMenu(page);
  const saved = await state(page);
  await enterRoom(page, "hall", "shared");
  await page.evaluate(() => {
    const scene = (window as any).game.scene.getScenes(true)[0];
    scene.spawnScriptedEnemyAtGrid(scene.playerGridX + 1, scene.playerGridY);
  });
  await page.waitForFunction(() => (window as any).game.scene.getScenes(true)[0]?.isGameOver === true);
  if (await page.evaluate(() => (window as any).game.scene.getScenes(true)[0].gameOver.needsOK)) {
    await page.waitForFunction(() => (window as any).game.scene.getScenes(true)[0].gameOver.complete);
    await page.locator("canvas").click({ position: { x: 400, y: 345 } });
  } else {
    await tap(page, "z");
  }
  await page.waitForFunction(() => (window as any).game.scene.getScenes(true)[0]?.isGameOver === false);
  await waitForScene(page, saved.sceneKey);
  const loaded = await state(page);
  expect(loaded.isGameOver).toBe(false);
  expect([loaded.gridX, loaded.gridY]).toEqual([saved.gridX, saved.gridY]);
  expect(loaded.savesThisLoop).toBe(1);
});

// 確率で起きること（影の出現）を、その間だけ決まった結果にする。
async function withRandom(page: Page, value: number, action: () => Promise<void>): Promise<void> {
  await page.evaluate((v) => { (window as any).originalRandom = Math.random; Math.random = () => v; }, value);
  try {
    await action();
  } finally {
    await page.evaluate(() => { Math.random = (window as any).originalRandom; });
  }
}
// registryの値が期待どおりになるまで、会話を送りながら待つ。
async function waitForPhaseOf(page: Page, key: string, expected: unknown, timeoutMs = 60_000): Promise<string[]> {
  const lines: string[] = [];
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if ((await registry(page, key)) === expected) return [...lines, ...(await readDialogues(page))];
    const { dialogue } = await state(page);
    if (dialogue !== null) {
      lines.push(dialogue);
      await tap(page, "z");
    } else {
      await page.waitForTimeout(150);
    }
  }
  throw new Error(`${key}が${String(expected)}にならない`);
}
