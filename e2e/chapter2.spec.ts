import { expect, test } from "@playwright/test";
import { SAE_TALK_WAVE_THRESHOLD } from "../src/systems/gameBalance";
import { enterRoom, expectSameProgressAsDebugState, isMemoryUnlocked, mainMenuLabels, readDialogues, registry, startFrom, state, tap, waitForPhase } from "./helpers";

// chapter2.md：緊急会議から、日中の自動進行、夜の会議、翌朝の報告を経て、チャプター3の自由行動に入るまで。
test("チャプター2を通して、チャプター3の始まりで止まる", async ({ page }) => {
  await startFrom(page, "chapter2_start");
  const wakeUp = await readDialogues(page);
  expect(wakeUp).toContain("……え？");
  await enterRoom(page, "shared", "hall");

  await waitForPhase(page, "chapter2_morning_meeting_done");
  expect(await isMemoryUnlocked(page, "time-1")).toBe(true);
  expect(await isMemoryUnlocked(page, "time-2")).toBe(true);

  // 日中は自動進行で、移動もセーブもできない。歪曲波もほとんど増えない。
  const daytime = await state(page);
  expect(daytime.isControlLocked, `日中の自動進行中の状態：${JSON.stringify(daytime)}`).toBe(true);
  await waitForPhase(page, "chapter2_evening_meeting");
  await waitForPhase(page, "chapter2_bedtime");
  await waitForPhase(page, "chapter2_next_morning");
  await waitForPhase(page, "chapter3_morning");
  const tutorial = await readDialogues(page);
  expect(tutorial.join("")).toContain("研究内容の「歪曲波」");

  // チャプター3の始まり：状態キャプチャがあり、セーブの回数は0。鍵マークの記憶を見るまで動けない。
  const start = await state(page);
  expect(start.hasSave).toBe(true);
  expect(start.savesThisLoop).toBe(0);
  expect(start.distortionWave).toBeLessThan(SAE_TALK_WAVE_THRESHOLD);
  expect(start.isControlLocked).toBe(true);
  expect(await registry(page, "distortionWaveGaugeAttached")).toBe(true);
  expect(await mainMenuLabels(page)).toEqual(["記憶を確認"]);

  await tap(page, "ArrowDown");
  expect((await state(page)).gridY).toBe(start.gridY);
  await expectSameProgressAsDebugState(page, "chapter3_start");
});
