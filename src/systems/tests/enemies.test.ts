import { describe, expect, test } from "vitest";
import { createTestScene } from "./testScene";
import {
  calculateEnemySpawnPosition,
  ENEMY_SPAWN_DISTORTION_THRESHOLD,
  getTargetEnemyCount,
  shouldSpawnEnemyOnMove,
  updateEnemyPosition,
} from "../enemies";
import { addDistortionWave } from "../distortionWave";
import { setGamePhase } from "../../phase/gamePhase";

// 敵の自然出現は、chapter1.mdの一連のチュートリアルイベントを終えたフェーズ（chapter1_cornered以降）
// でのみ有効になる（gamePhase.ts isEnemySpawningEnabled参照）。歪曲波の値だけを見るテストでは、
// このヘルパーで出現が有効なフェーズに設定したシーンを使う。
function createSceneWithEnemySpawningEnabled(): ReturnType<typeof createTestScene> {
  const scene = createTestScene();
  setGamePhase(scene, "chapter1_cornered");
  return scene;
}

describe("enemies", () => {
  describe("getTargetEnemyCount", () => {
    // 境界値を1つずつ明示することで、閾値の数式を変更したときに壊れる場所がすぐ分かるようにする。
    test.each([
      [0, 0],
      [199, 0],
      [200, 1],
      [399, 1],
      [400, 2],
      [600, 3],
      [800, 4],
      [1000, 5],
      [1200, 6],
      [1999, 9],
      [2000, 10],
      [5000, 10],
    ])("歪曲波%iのとき、目標の敵数は%i体", (distortionWave, expectedCount) => {
      const scene = createSceneWithEnemySpawningEnabled();
      addDistortionWave(scene, distortionWave);

      expect(getTargetEnemyCount(scene)).toBe(expectedCount);
    });

    test("自然出現が無効なフェーズでは、歪曲波の値に関わらず常に0体になる", () => {
      const scene = createTestScene(); // phaseはopening（自然出現が無効なフェーズ）のまま
      addDistortionWave(scene, 1000);

      expect(getTargetEnemyCount(scene)).toBe(0);
    });
  });

  describe("shouldSpawnEnemyOnMove", () => {
    test("歪曲波が閾値未満のときは常にfalseを返す", () => {
      const scene = createSceneWithEnemySpawningEnabled();
      addDistortionWave(scene, ENEMY_SPAWN_DISTORTION_THRESHOLD - 1);

      // 確率要素があるため、何度呼んでも閾値未満なら必ずfalseになることを確認する
      for (let i = 0; i < 20; i++) {
        expect(shouldSpawnEnemyOnMove(scene)).toBe(false);
      }
    });

    // Math.random()に依存するテスト。SPAWN_CHANCE_PER_MOVE=0.05なので、500回試行してtrueが
    // 一度も出ない確率は天文学的に低いが、理論上はごくまれに失敗しうる（フレーキーテスト）。
    test("歪曲波が閾値以上のときは出現イベントが起こりうる（確率的にtrueが混ざる）", () => {
      const scene = createSceneWithEnemySpawningEnabled();
      addDistortionWave(scene, ENEMY_SPAWN_DISTORTION_THRESHOLD);

      const results = Array.from({ length: 500 }, () => shouldSpawnEnemyOnMove(scene));

      expect(results.some((result) => result === true)).toBe(true);
    });

    test("自然出現が無効なフェーズでは、歪曲波が閾値以上でも常にfalseを返す", () => {
      const scene = createTestScene(); // phaseはopening（自然出現が無効なフェーズ）のまま
      addDistortionWave(scene, ENEMY_SPAWN_DISTORTION_THRESHOLD);

      for (let i = 0; i < 20; i++) {
        expect(shouldSpawnEnemyOnMove(scene)).toBe(false);
      }
    });
  });

  describe("calculateEnemySpawnPosition", () => {
    test("角度0ならプレイヤーの右側（+x方向）に出現する", () => {
      const position = calculateEnemySpawnPosition({ x: 100, y: 100 }, 0, 50);
      expect(position.x).toBeCloseTo(150);
      expect(position.y).toBeCloseTo(100);
    });

    test("角度Math.PI（半周）ならプレイヤーの左側（-x方向）に出現する", () => {
      const position = calculateEnemySpawnPosition({ x: 100, y: 100 }, Math.PI, 50);
      expect(position.x).toBeCloseTo(50);
      expect(position.y).toBeCloseTo(100);
    });

    test("角度Math.PI/2（4分の1周）ならプレイヤーの下側（+y方向）に出現する", () => {
      const position = calculateEnemySpawnPosition({ x: 100, y: 100 }, Math.PI / 2, 50);
      expect(position.x).toBeCloseTo(100);
      expect(position.y).toBeCloseTo(150);
    });
  });

  describe("updateEnemyPosition", () => {
    test("接触距離以下ならtouchedPlayer: trueになり、座標は変化しない", () => {
      const result = updateEnemyPosition(
        { x: 100, y: 100 },
        { x: 105, y: 100 },
        10,
        20,
      );
      expect(result.touchedPlayer).toBe(true);
      expect(result.position).toEqual({ x: 100, y: 100 });
    });

    test("移動距離がプレイヤーまでの距離以上なら、プレイヤーの座標まで一気に詰める", () => {
      const result = updateEnemyPosition(
        { x: 100, y: 100 },
        { x: 130, y: 100 },
        50, // moveDistancePxが30の距離より大きい
        5,
      );
      expect(result.touchedPlayer).toBe(false);
      expect(result.position).toEqual({ x: 130, y: 100 });
    });

    test("通常は、プレイヤー方向にmoveDistancePxだけ進む", () => {
      const result = updateEnemyPosition(
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        10,
        5,
      );
      expect(result.touchedPlayer).toBe(false);
      expect(result.position.x).toBeCloseTo(10);
      expect(result.position.y).toBeCloseTo(0);
    });

    test("敵とプレイヤーが同じ座標のとき、無限ループせずプレイヤーの座標を返す", () => {
      const result = updateEnemyPosition(
        { x: 50, y: 50 },
        { x: 50, y: 50 },
        10,
        0,
      );
      expect(result.touchedPlayer).toBe(true);
    });
  });
});
