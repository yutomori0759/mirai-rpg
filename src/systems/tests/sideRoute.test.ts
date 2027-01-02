import { expect, it } from "vitest";
import { shadowOffset } from "../sideRoute";
import { MAPS } from "../../scenes/mapLinks";
import { TILE_SIZE_PX } from "../../scenes/roomLayouts";

it.each([MAPS.road, MAPS.surface, MAPS.site])("$sceneKeyで複数の影が出るときは左右から挟む", ({ room }) => {
  const widthPx = room.widthInTiles * TILE_SIZE_PX;
  for (let x = 1.5 * TILE_SIZE_PX; x < widthPx - TILE_SIZE_PX; x += TILE_SIZE_PX) {
    const left = shadowOffset(0, 2, x, widthPx);
    const right = shadowOffset(1, 2, x, widthPx);
    expect(left).toBeLessThan(0);
    expect(right).toBeGreaterThan(0);
    expect(x + left).toBeGreaterThanOrEqual(0);
    expect(x + right).toBeLessThan(widthPx);
  }
});
