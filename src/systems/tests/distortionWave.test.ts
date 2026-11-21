import { describe, expect, test } from "vitest";
import { createTestScene } from "./testScene";
import {
  addDistortionWave,
  getDistortionWave,
  resetDistortionWave,
  setDistortionWave,
} from "../distortionWave";

describe("distortionWave", () => {
  test("初期値は0", () => {
    const scene = createTestScene();
    expect(getDistortionWave(scene)).toBe(0);
  });

  test("addDistortionWaveは加算した後の値を返す", () => {
    const scene = createTestScene();
    const result = addDistortionWave(scene, 30);
    expect(result).toBe(30);
  });

  test("addDistortionWaveを複数回呼ぶと積み重なる", () => {
    const scene = createTestScene();
    addDistortionWave(scene, 30);
    addDistortionWave(scene, 15);

    expect(getDistortionWave(scene)).toBe(45);
  });

  test("setDistortionWaveは加算ではなく値そのものを置き換える", () => {
    const scene = createTestScene();
    addDistortionWave(scene, 100);
    setDistortionWave(scene, 10);

    expect(getDistortionWave(scene)).toBe(10);
  });

  test("resetDistortionWaveで0に戻る", () => {
    const scene = createTestScene();
    addDistortionWave(scene, 200);
    resetDistortionWave(scene);

    expect(getDistortionWave(scene)).toBe(0);
  });

  test("シーンインスタンスが異なれば値は独立している", () => {
    const sceneA = createTestScene();
    const sceneB = createTestScene();
    addDistortionWave(sceneA, 50);

    expect(getDistortionWave(sceneA)).toBe(50);
    expect(getDistortionWave(sceneB)).toBe(0);
  });
});
