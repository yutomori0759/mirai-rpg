import { expect, test, type Page } from "@playwright/test";
import {
  enterRoom,
  isMemoryUnlocked,
  mainMenuLabels,
  readDialogues,
  registry,
  setDistortionWave,
  startFrom,
  state,
  stepOnce,
  tap,
  talkTo,
  waitForPhase,
} from "./helpers";
import { SAFETY_REWIND_WAVE_THRESHOLD, TIME_MACHINE_WAVE_THRESHOLD } from "../src/systems/gameBalance";

// chapter4.md：観測者の裏付けを探す自由行動と、体験版の終わり。

// 部屋の調べられる物（id：部屋の名前:配置データのキー）の前に立って調べ、会話を最後まで読む。
async function examine(page: Page, id: string): Promise<string[]> {
  await page.evaluate((targetId) => {
    const scene = (window as any).game.scene.getScenes(true)[0];
    const target = scene.examinables.find((e: any) => e.id === targetId);
    if (!target) throw new Error(`${targetId}がこの部屋で調べられない`);
    const { gridX, gridY, facing } = target.interactions[0];
    scene.placePlayerAt(gridX, gridY, facing);
  }, id);
  await page.waitForTimeout(150);
  // 負荷が高いとキーを押した瞬間をフレームで取りこぼすので、会話が出るまで押し直す。
  for (let i = 0; i < 3 && (await state(page)).dialogue === null; i++) {
    await tap(page, "z");
    await page.waitForTimeout(300);
  }
  return readDialogues(page);
}
// 選択肢の行まで会話を送り、上から数えてindex番目を選ぶ。選ぶまでに読んだ台詞を返す。
async function choose(page: Page, prompt: string, index: number): Promise<string[]> {
  const lines: string[] = [];
  for (let i = 0; i < 40 && (await state(page)).dialogue !== prompt; i++) {
    const { dialogue } = await state(page);
    if (dialogue !== null) {
      lines.push(dialogue);
      await tap(page, "z");
    } else {
      await page.waitForTimeout(200);
    }
  }
  for (let i = 0; i < index; i++) await tap(page, "ArrowDown");
  await tap(page, "z");
  return lines;
}
// 確率で起きること（影の出現）を、その間だけ起きないようにする。
async function withoutShadows(page: Page, action: () => Promise<void>): Promise<void> {
  await page.evaluate(() => { (window as any).originalRandom = Math.random; Math.random = () => 0.99; });
  try {
    await action();
  } finally {
    await page.evaluate(() => { Math.random = (window as any).originalRandom; });
  }
}
// 破損の案内どおり、メニューのメンバー「ナオキ」を開いてから閉じる。
async function checkCorruptedMemory(page: Page): Promise<void> {
  await tap(page, "Enter");
  await tap(page, "z");
  for (let i = 0; i < 4; i++) await tap(page, "ArrowDown");
  await tap(page, "z");
  for (let i = 0; i < 3; i++) await tap(page, "x");
}
const SHARE_PROMPT = "「ループ知識共有」を選ぶと、ミライの記憶を研究員たちへ伝えられます";
const LOG_PROMPT = "端末に、計測ログが4本並んでいる。博士のメモにあったのは「初号機の日」";

test("博士の旧研究室で、ソファの走り書きを読むと、ソファとガラスの装置の間の書類から博士のメモが見つかる", async ({ page }) => {
  await startFrom(page, "chapter4_start");
  await readDialogues(page);
  expect(await registry(page, "gamePhase")).toBe("chapter4_morning");
  await enterRoom(page, "oldLab", "north");
  expect(await examine(page, "oldLab:doctorNote")).toEqual(["床に書類が散らばってる。どれも博士の字だけど、どれが大事なのか分からない"]);
  expect((await examine(page, "oldLab:sofa"))[0]).toContain("大事なものは、その途中に置く");
  const note = await examine(page, "oldLab:doctorNote");
  expect(note).toContain("『また、あれが来た。誰もいないのに、ずっと見られている。動くものを追うように、歪みが起きる』");
  expect(await isMemoryUnlocked(page, "anomaly-4")).toBe(true);
});

test("開発室のログ照合で、外れを選ぶとヒカリが外れだと伝え、正しい日を選ぶと初号機の記録が見つかる", async ({ page }) => {
  await startFrom(page, "chapter4_note_found");
  await readDialogues(page);
  await enterRoom(page, "devRoom", "north");
  expect(await readDialogues(page)).toContain("私の散らかしには、何の根拠もありません。博士の部屋のようなものを期待しないでくださいね");
  await page.evaluate(() => {
    const scene = (window as any).game.scene.getScenes(true)[0];
    const target = scene.examinables.find((e: any) => e.id === "devRoom:files");
    const { gridX, gridY, facing } = target.interactions[0];
    scene.placePlayerAt(gridX, gridY, facing);
  });
  await page.waitForTimeout(150);
  await tap(page, "z");
  await choose(page, LOG_PROMPT, 0);
  const afterWrong = await choose(page, LOG_PROMPT, 4);
  const afterHint = await choose(page, LOG_PROMPT, 1);
  expect(afterWrong).toEqual(["歪みの記録が、ほとんどないね。……前の日かな"]);
  expect(afterHint).toEqual(["博士のメモには、『初号機の日』って書いてあったよね"]);
  const found = await readDialogues(page);
  expect(found).toContain("ですが、今のミライに溜まっている量は、桁が違います。ヒカリさんに渡した計測器のパーツも、測れる範囲を大きく広げて調整する必要がありました");
  expect(await isMemoryUnlocked(page, "wave-6")).toBe(true);
});

test("初号機の記録を持ってナオキに測ってもらうと、ミライが画面の手前を見つめる間を挟んで、歪みの向きが分かる", async ({ page }) => {
  await startFrom(page, "chapter4_log_found");
  await readDialogues(page);
  const measured = await talkTo(page, "ナオキ");
  expect(measured.at(-1)).toBe("……斜め、上……");
  const afterGaze = await readDialogues(page, { settleMs: 3000 });
  expect(afterGaze[0]).toBe("同じ何かが、ずっと外から見てる。……そういう話になっちまうな");
  expect(await isMemoryUnlocked(page, "wave-7")).toBe(true);
});

test("朝に戻れる量になるとヒカリが勧め、危ない量になるとミライが自分でタイムマシンを起動する", async ({ page }) => {
  await startFrom(page, "chapter4_start");
  await readDialogues(page);
  await withoutShadows(page, async () => {
    await setDistortionWave(page, TIME_MACHINE_WAVE_THRESHOLD - 1);
    await stepOnce(page, "ArrowLeft");
    expect((await readDialogues(page))[0]).toBe("歪曲波、かなり溜まってきたね。このままだと、影がどんどん増えちゃう");
    await tap(page, "Enter");
    expect(await mainMenuLabels(page)).toContain("タイムマシン起動");
    await tap(page, "Enter");
    await setDistortionWave(page, SAFETY_REWIND_WAVE_THRESHOLD - 1);
    await stepOnce(page, "ArrowUp");
  });
  // 部屋の切り替えはMath.randomを使うので、元に戻してから会話を送る（送り終えると朝に戻る）。
  const lines = await readDialogues(page);
  expect(lines.slice(0, 3)).toEqual(["……これ以上は、危ない", "みんなが危なくなる前に、戻らないと", "……？"]);
  expect(await registry(page, "gamePhase")).toBe("chapter4_corruption_check");
});

test("ぐうたら実験の後に初めて朝に戻ると記憶が破損し、破損した記憶を見るまで動けず、見ると朝の会議に進む", async ({ page }) => {
  await startFrom(page, "chapter4_first_rewind");
  const woke = await readDialogues(page);
  expect(woke).toEqual(["……？", "タイムリープのタイミングで、ミライの記憶に破損が生じました", "Enterキーでメニューを開き、「記憶を確認」から、赤くひび割れた記憶を見てみよう"]);
  expect(await registry(page, "memoryCorrupted:naoki-7")).toBe(true);
  expect((await state(page)).isControlLocked).toBe(true);
  expect(await mainMenuLabels(page)).toEqual(["記憶を確認"]);
  await checkCorruptedMemory(page);
  const meeting = await choose(page, SHARE_PROMPT, 0);
  expect(meeting[0]).toBe("……みんなのところに行かなきゃ");
  const rest = await waitForPhase(page, "chapter4_morning");
  expect(rest).toEqual([
    "ミライは、今分かっていることをみんなに共有した",
    "ありがとう、ミライ。……まだ分かっていないことがありそうですね。皆さん、今日も気をつけて過ごしましょう",
    "それでは、それぞれ持ち場について、今日もよろしくお願いします",
  ]);
});

test("必須の記憶を3つとも共有すると、紫の選択肢だけの画面になり、選ぶと体験版の終わりになる", async ({ page }) => {
  await startFrom(page, "chapter4_before_full_share");
  await readDialogues(page);
  await checkCorruptedMemory(page);
  await choose(page, SHARE_PROMPT, 0);
  const beforeChoice: string[] = [];
  while ((await state(page)).dialogue !== "……") {
    beforeChoice.push((await state(page)).dialogue ?? "");
    await tap(page, "z");
  }
  expect(beforeChoice.at(-1)).toBe("……今の話、全部繋がっている気がします。少し、皆で整理して考えてみましょう");
  const choices = await page.evaluate(() => (window as any).game.scene.getScenes(true)[0].activeDialogue.currentLine.choices.map((c: any) => c.tone));
  expect(choices).toEqual(["observer"]);
  await tap(page, "z");
  const ending: string[] = [];
  while (await page.evaluate(() => (window as any).game.scene.getScenes(true)[0]?.activeDialogue != null)) {
    ending.push(await page.evaluate(() => (window as any).game.scene.getScenes(true)[0].activeDialogue.currentLine.text));
    await tap(page, "z");
  }
  expect(ending[0]).toBe("ナオキは、恋愛シミュレーションゲームが好きなんだよね");
  expect(ending.at(-1)).toBe("調べ直しましょう。観測者が、どういう存在なのかを");
  await page.waitForFunction(() => (window as any).game.scene.isActive("DemoEndScene"), undefined, { timeout: 15_000 });
  expect(await registry(page, "memoryCorrupted:naoki-7")).toBe(false);
  expect(await registry(page, "chapter4:reachedDemoEnd")).toBe(true);
});

test("向いていない方向のキーを短く押すと振り向くだけで、後ろのヒカリに話しかけられる。押し続けると、入れ替わって歩ける", async ({ page }) => {
  await startFrom(page, "chapter4_start");
  await readDialogues(page);
  await stepOnce(page, "ArrowLeft");
  const before = await state(page);
  await tap(page, "ArrowRight");
  const turned = await state(page);
  expect([turned.gridX, turned.gridY]).toEqual([before.gridX, before.gridY]);
  expect(await page.evaluate(() => (window as any).game.scene.getScenes(true)[0].interactionPrompt())).toBe("ヒカリと話す");
  await tap(page, "z");
  expect(await readDialogues(page)).toEqual(["博士の部屋って、置き場所に意味があるんだよね。散らかって見えても、ばらばらじゃないはず"]);
  await stepOnce(page, "ArrowRight");
  expect((await state(page)).gridX).toBe(before.gridX + 1);
});

test("朝の会議で共有しなかった周は、ヒカリが同行せず、手がかりを調べても裏付け探しは進まない", async ({ page }) => {
  await startFrom(page, "chapter4_first_rewind");
  await readDialogues(page);
  await checkCorruptedMemory(page);
  await choose(page, SHARE_PROMPT, 1);
  await waitForPhase(page, "chapter4_morning");
  await readDialogues(page);
  expect(await page.evaluate(() => [...(window as any).game.scene.getScenes(true)[0].companionSprites.keys()])).toEqual([]);
  await enterRoom(page, "oldLab", "north");
  expect(await examine(page, "oldLab:sofa")).toEqual(["……一人じゃ、ちゃんと調べられない。朝の会議で、みんなに話してみよう"]);
  expect(await registry(page, "chapter4:oldLabClueRead")).not.toBe(true);
});
