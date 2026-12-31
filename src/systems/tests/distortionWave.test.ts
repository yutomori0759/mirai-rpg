import { expect, it } from "vitest";
import { createTestScene } from "./testScene";
import { addDistortionWave, getDistortionWave, resetDistortionWave, setDistortionWave } from "../distortionWave";
it("歪曲波は0から始まり、足す・置き換える・0に戻すができる", () => {
  const scene = createTestScene();
  expect(getDistortionWave(scene)).toBe(0);
  expect(addDistortionWave(scene, 5)).toBe(5);
  addDistortionWave(scene, 3);
  expect(getDistortionWave(scene)).toBe(8);
  setDistortionWave(scene, 100);
  expect(getDistortionWave(scene)).toBe(100);
  resetDistortionWave(scene);
  expect(getDistortionWave(scene)).toBe(0);
});
