import { expect, test } from "@playwright/test";
import { startFrom, state } from "./helpers";
import type { DebugStateName } from "../src/systems/debugStates";
// ?debugState= のプリセット（src/systems/debugStates.ts）が、どれも指定の部屋で起動できる。
test("どのプリセットでも、指定の部屋で起動できる", async ({ page }) => {
  await page.goto("/");
  const presets = await page.evaluate(async () => {
    const { DEBUG_STATES } = await import("/src/systems/debugStates.ts" as string);
    return Object.entries(DEBUG_STATES as Record<string, { sceneKey: string }>).map(([name, { sceneKey }]) => ({ name, sceneKey }));
  });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const { name, sceneKey } of presets) {
    await startFrom(page, name as DebugStateName);
    expect({ name, sceneKey: (await state(page)).sceneKey }).toEqual({ name, sceneKey });
  }
  expect(errors).toEqual([]);
});
