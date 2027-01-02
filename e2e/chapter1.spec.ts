import { expect, test } from "@playwright/test";
import {
  enterRoom,
  expectSameProgressAsDebugState,
  hold,
  isMemoryUnlocked,
  readDialogues,
  saveFromMenu,
  startFrom,
  state,
  talkTo,
  tap,
  openMenuItem,
  waitForPhase,
  waitForScene,
} from "./helpers";

// chapter1.md：朝の挨拶から、初めて時間を戻してチャプター2の朝に目覚めるまで。
test("チャプター1を最後まで通せる", async ({ page }) => {
  await startFrom(page, "chapter1_start");
  await readDialogues(page);
  await enterRoom(page, "shared", "hall");

  for (const name of ["タダユキ", "サエ", "ユウジ", "ナオキ", "ヒカリ"]) await talkTo(page, name);
  expect(await isMemoryUnlocked(page, "hikari-2")).toBe(true);

  // シーン3：日課の状態キャプチャ。セーブするまで動けない。
  await waitForPhase(page, "chapter1_timelab_waiting_for_save");
  expect((await state(page)).isControlLocked).toBe(true);
  await saveFromMenu(page);
  await waitForPhase(page, "chapter1_timelab_done");
  const discovery = await readDialogues(page);
  expect(discovery).toContain("……歪曲波、あるんだけど");
  expect(await isMemoryUnlocked(page, "wave-1")).toBe(true);
  expect((await state(page)).savesThisLoop).toBe(0);

  // シーン4・5：北廊下で影に会い、自動で開発室へ逃げ込み、ユウジと廊下を確かめる。
  await enterRoom(page, "north", "shared");
  await hold(page, "ArrowUp", 1300);
  await hold(page, "ArrowLeft", 900);
  await waitForPhase(page, "chapter1_corridor_encounter_done");
  await waitForScene(page, "DevRoomScene");
  await waitForPhase(page, "chapter1_yuji_report_done");
  expect((await state(page)).sceneKey).toBe("NorthCorridorScene");
  expect(await isMemoryUnlocked(page, "shadow-1")).toBe(true);
  const followsMirai = await page.evaluate(() => (window as any).game.scene.getScenes(true)[0].companionSprites.has("ユウジ"));
  expect(followsMirai).toBe(true);

  // シーン6：時間研究室で調査し、2回目のセーブをする。
  await enterRoom(page, "timeLab", "hall");
  await waitForPhase(page, "chapter1_investigation_waiting_for_save");
  expect((await state(page)).isControlLocked).toBe(true);
  await saveFromMenu(page);
  await waitForPhase(page, "chapter1_investigation_done");
  await readDialogues(page);
  await waitForScene(page, "SouthCorridorScene");

  // シーン7〜9：北廊下でヒカリの変化に気づき、帳が起きて追い詰められる。
  await enterRoom(page, "north", "shared");
  await hold(page, "ArrowUp", 900);
  await waitForPhase(page, "chapter1_cornered");
  await readDialogues(page);
  expect((await state(page)).isControlLocked).toBe(true);

  // タイムマシンを起動して、チャプター2の朝に戻る。
  await openMenuItem(page, "タイムマシン起動");
  await tap(page, "z");
  await waitForPhase(page, "chapter2_morning", { readAlong: false });
  await waitForScene(page, "MiraisRoomScene");
  const wakeUp = await readDialogues(page);
  expect(wakeUp[0]).toBe("……え？");
  expect((await state(page)).loopNo).toBe(2);
  await expectSameProgressAsDebugState(page, "chapter2_start");
});
