import { describe, expect, test } from "vitest";
import type Phaser from "phaser";
import { createTestScene } from "./testScene";
import { findCurrentHintStep, takeHint, type HintStep } from "../hints";
// 段階つきのヒント（hints.ts）の決まり。
const line = (text: string) => [{ speakerName: "ヒカリ", portraitKey: "hikari", text }];
const done = (key: string) => (scene: Phaser.Scene) => scene.registry.get(key) === true;
const STEPS: HintStep[] = [
  { id: "first", isDone: done("firstDone"), hints: [line("1-1"), line("1-2")] },
  { id: "second", isDone: done("secondDone"), hints: [line("2-1")] },
];
describe("段階つきのヒント", () => {
  test("同じ手順の間は聞くたびに1段進み、最後の段の後は最後を繰り返す", () => {
    const scene = createTestScene();
    expect([takeHint(scene, STEPS), takeHint(scene, STEPS), takeHint(scene, STEPS)].map((l) => l?.[0].text)).toEqual(["1-1", "1-2", "1-2"]);
  });
  test("手順を終えると、次の手順の最初の段から出す", () => {
    const scene = createTestScene();
    takeHint(scene, STEPS);
    scene.registry.set("firstDone", true);
    expect(findCurrentHintStep(scene, STEPS)?.id).toBe("second");
    expect(takeHint(scene, STEPS)?.[0].text).toBe("2-1");
  });
  test("前の手順を飛ばして終えても、終えていない最初の手順のヒントを出す。すべて終えたらnull", () => {
    const scene = createTestScene();
    scene.registry.set("secondDone", true);
    expect(takeHint(scene, STEPS)?.[0].text).toBe("1-1");
    scene.registry.set("firstDone", true);
    expect(takeHint(scene, STEPS)).toBe(null);
  });
});
