import { expect, test, type Page } from "@playwright/test";
import { enterRoom, hold, readDialogues, startAt, startFrom, state, stepOnce, tap, waitForScene } from "./helpers";
// 部屋の移動そのもの。ほかの通しのテストはenterRoomで部屋を始めるので、ここで扉を実際に歩いて通る。
type DoorStep = { from: string; to: string; key: string; toSceneKey: string; arrival: { spawnGridX: number; spawnGridY: number } };
const KEY_BY_DELTA: Record<string, string> = { "1,0": "ArrowRight", "-1,0": "ArrowLeft", "0,1": "ArrowDown", "0,-1": "ArrowUp" };
async function doorSteps(page: Page): Promise<DoorStep[]> {
  const steps = await page.evaluate(async () => {
    const { LINKS, MAPS, getArrival } = await import("/src/scenes/mapLinks.ts" as string);
    return (LINKS as any[]).flatMap(([a, b]) => [[a, b], [b, a]]).map(([here, there]) => ({
      from: here.map,
      to: there.map,
      delta: `${here.door[0] - here.arrive[0]},${here.door[1] - here.arrive[1]}`,
      toSceneKey: MAPS[there.map].sceneKey,
      arrival: getArrival(there.map, here.map),
    }));
  });
  return steps.map(({ delta, ...step }) => ({ ...step, key: KEY_BY_DELTA[delta] }));
}
// 扉の1マス内側に立ち、扉の方へ1歩歩く。
async function walkThroughDoor(page: Page, step: DoorStep): Promise<void> {
  await enterRoom(page, step.from, step.to);
  await readDialogues(page);
  await stepOnce(page, step.key);
  await waitForScene(page, step.toSceneKey);
}
test("どの扉も、歩いて通ると行き先の部屋の扉の前に出て、そこから歩ける", async ({ page }) => {
  await startFrom(page, "chapter3_free");
  await readDialogues(page);
  for (const step of await doorSteps(page)) {
    await walkThroughDoor(page, step);
    const arrived = await state(page);
    expect({ step: `${step.from}→${step.to}`, scene: arrived.sceneKey, grid: [arrived.gridX, arrived.gridY] }).toEqual({
      step: `${step.from}→${step.to}`,
      scene: step.toSceneKey,
      grid: [step.arrival.spawnGridX, step.arrival.spawnGridY],
    });
    await readDialogues(page);
    expect((await state(page)).isControlLocked).toBe(false);
  }
});
test("チャプター1の間は、空間研究室の扉に鍵がかかっていて入れない", async ({ page }) => {
  await startAt(page, "chapter1_morning");
  await readDialogues(page);
  await enterRoom(page, "north", "spaceLab");
  const before = await state(page);
  await hold(page, "ArrowRight", 400);
  const message = await readDialogues(page);
  expect(message.join("")).toContain("鍵がかかってる");
  const after = await state(page);
  expect([after.sceneKey, after.gridX, after.gridY]).toEqual([before.sceneKey, before.gridX, before.gridY]);
});
test("ダッシュのキーを押したまま扉を通ると、次の部屋でもダッシュのまま歩ける", async ({ page }) => {
  await startFrom(page, "chapter3_free");
  await readDialogues(page);
  const step = (await doorSteps(page)).find(({ from, to }) => from === "shared" && to === "hall")!;
  await enterRoom(page, step.from, step.to);
  await page.keyboard.down("x");
  try {
    await stepOnce(page, step.key);
    await waitForScene(page, step.toSceneKey);
    await page.keyboard.down(step.key);
    const timeScale = await page.evaluate(async () => {
      for (let i = 0; i < 100; i++) {
        const scene = (window as any).game.scene.getScenes(true)[0];
        if (scene.isMoving) return scene.player.anims.timeScale as number;
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
      return null;
    });
    expect(timeScale).toBeGreaterThan(1);
  } finally {
    await page.keyboard.up(step.key);
    await page.keyboard.up("x");
  }
});
