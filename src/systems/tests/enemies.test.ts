import { describe, expect, test } from "vitest";
import { createTestScene } from "./testScene";
import { getTargetEnemyCount, shouldSpawnEnemyOnMove, ENEMY_SPAWN_DISTORTION_THRESHOLD } from "../enemies";
import { addDistortionWave } from "../distortionWave";

describe("enemies", () => {
  describe("getTargetEnemyCount", () => {
    // 境界値を1つずつ明示することで、閾値の数式を変更したときに壊れる場所がすぐ分かるようにする。
    test.each([
      [0, 0],
      [99, 0],
      [100, 1],
      [199, 1],
      [200, 2],
      [299, 2],
      [300, 3],
      [499, 4],
      [500, 5],
      [599, 5],
      [600, 10],
      [1000, 10],
    ])("歪曲波%iのとき、目標の敵数は%i体", (distortionWave, expectedCount) => {
      const scene = createTestScene();
      addDistortionWave(scene, distortionWave);

      expect(getTargetEnemyCount(scene)).toBe(expectedCount);
    });
  });

  describe("shouldSpawnEnemyOnMove", () => {
    test("歪曲波が閾値未満のときは常にfalseを返す", () => {
      const scene = createTestScene();
      addDistortionWave(scene, ENEMY_SPAWN_DISTORTION_THRESHOLD - 1);

      // 確率要素があるため、何度呼んでも閾値未満なら必ずfalseになることを確認する
      for (let i = 0; i < 20; i++) {
        expect(shouldSpawnEnemyOnMove(scene)).toBe(false);
      }
    });

    // Math.random()に依存するテスト。SPAWN_CHANCE_PER_MOVE=0.05なので、500回試行してtrueが
    // 一度も出ない確率は天文学的に低いが、理論上はごくまれに失敗しうる（フレーキーテスト）。
    test("歪曲波が閾値以上のときは出現イベントが起こりうる（確率的にtrueが混ざる）", () => {
      const scene = createTestScene();
      addDistortionWave(scene, ENEMY_SPAWN_DISTORTION_THRESHOLD);

      const results = Array.from({ length: 500 }, () => shouldSpawnEnemyOnMove(scene));

      expect(results.some((result) => result === true)).toBe(true);
    });
  });
});
