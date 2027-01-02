import { expect, test } from "@playwright/test";
import { enterRoom, startFrom, state, stepOnce, waitForScene, hold } from "./helpers";
import { MAPS } from "../src/scenes/mapLinks";

test("地上では瓦礫で止まり、左の階段から西廊下へ戻れる", async ({ page }) => {
  await startFrom(page, "chapter3_free");
  await enterRoom(page, "surface", "west");
  const { widthInTiles, y } = MAPS.surface.room;
  await page.evaluate(([x, y]) => (window as any).game.scene.getScenes(true)[0].placePlayerAt(x, y, "right"), [widthInTiles - 2, y]);
  await hold(page, "ArrowRight", 650);
  expect((await state(page)).gridX).toBe(widthInTiles - 1);
  await enterRoom(page, "west", "surface");
  await stepOnce(page, "ArrowUp");
  await waitForScene(page, MAPS.surface.sceneKey);
  await stepOnce(page, "ArrowLeft");
  await waitForScene(page, MAPS.west.sceneKey);
});

test("一本道の両端から南廊下と初号機の設置跡に出入りできる", async ({ page }) => {
  await startFrom(page, "chapter3_free");
  await enterRoom(page, "road", "hall");
  await stepOnce(page, "ArrowLeft");
  await waitForScene(page, MAPS.hall.sceneKey);
  await stepOnce(page, "ArrowDown");
  await waitForScene(page, MAPS.road.sceneKey);
  await enterRoom(page, "site", "road");
  await stepOnce(page, "ArrowLeft");
  await waitForScene(page, MAPS.road.sceneKey);
  await stepOnce(page, "ArrowRight");
  await waitForScene(page, MAPS.site.sceneKey);
});
