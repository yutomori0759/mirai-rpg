import Phaser from "phaser";
import { getDistortionWave } from "./distortionWave";
import { ENEMY_COUNT_WAVE_THRESHOLDS, ENEMY_SPAWN_CHANCE_PER_MOVE } from "./distortionWaveThresholds";
import { getGamePhase, isEnemySpawningEnabled } from "../phase/gamePhase";
import { getFirstShadowStage } from "./chapter3Progress";

// 歪曲波がこの値を超えると、移動のたびに敵が出現する可能性が生まれる（docs/enemies.md想定の仮実装）。
// TODO: 動作確認しやすいよう仮に100にしている。バランス調整が済んだら適切な値に変更する。
export const ENEMY_SPAWN_DISTORTION_THRESHOLD = ENEMY_COUNT_WAVE_THRESHOLDS[0];

// 1マス移動するたびに敵が出現する確率（0〜1）。値は仮。小さいほど「たまに出る」感覚になる。
/**
 * 歪曲波の蓄積量から、同時に出現させるべき敵の数（目標数）を決める。
 * ENEMY_COUNT_WAVE_THRESHOLDS（distortionWaveThresholds.ts）の値を超えるごとに1体ずつ増える。
 */
export function getTargetEnemyCount(scene: Phaser.Scene): number {
  if (!isEnemySpawningEnabled(getGamePhase(scene)) || isWaitingForFirstShadow(scene)) {
    return 0; // チャプター1序盤・歪曲波カウンター非表示の間は、自然出現の敵を一切出さない
  }
  const distortionWave = getDistortionWave(scene);
  return ENEMY_COUNT_WAVE_THRESHOLDS.filter((threshold) => distortionWave >= threshold).length;
}

/**
 * 歪曲波の蓄積量が閾値を超えている状態で、1マス移動するたびに呼ぶ。
 * 確率的にtrueを返す（この移動で敵の出現イベントを起こすべきかどうか）。
 * 歪曲波が閾値以下のときは常にfalseを返す。trueが返ったとき、不足している体数
 * （目標数との差。getTargetEnemyCount参照）は呼び出し側（BaseGameplayScene.tryMove）が
 * まとめて一括出現させることで、複数体になるタイミングを揃える。
 */
export function shouldSpawnEnemyOnMove(scene: Phaser.Scene): boolean {
  if (!isEnemySpawningEnabled(getGamePhase(scene)) || isWaitingForFirstShadow(scene)) {
    return false; // チャプター1序盤・歪曲波カウンター非表示の間は、自然出現の敵を一切出さない
  }
  if (getDistortionWave(scene) < ENEMY_SPAWN_DISTORTION_THRESHOLD) {
    return false;
  }
  return Math.random() < ENEMY_SPAWN_CHANCE_PER_MOVE;
}

// チャプター3では、空間研究室の固定イベントで最初の影が出るまで、影を自然に出さない。
function isWaitingForFirstShadow(scene: Phaser.Scene): boolean {
  return getGamePhase(scene) === "chapter3_morning" && getFirstShadowStage(scene) !== "done";
}

export type Point = { x: number; y: number };

/**
 * 敵（黒い影）を1体出現させる座標を計算する。プレイヤーの位置から、指定した角度・距離だけ
 * 離れた場所を返す。angleはMath.random()等で呼び出し側が決めた値を渡す
 * （この関数自体はランダム性を持たない純粋な計算にして、テストしやすくする）。
 */
export function calculateEnemySpawnPosition(
  player: Point,
  angleRadians: number,
  spawnDistancePx: number,
): Point {
  return {
    x: player.x + Math.cos(angleRadians) * spawnDistancePx,
    y: player.y + Math.sin(angleRadians) * spawnDistancePx,
  };
}

// updateEnemyPosition()の結果。敵が十分近づいた場合はtouchedPlayer: trueになり、
// 呼び出し側（BaseGameplayScene）はこれを見てゲームオーバーの処理を行う。
export type EnemyStepResult = { position: Point; touchedPlayer: boolean };

/**
 * 敵を1フレーム分、プレイヤーに向けて近づける計算。
 * - プレイヤーとの距離がcontactDistancePx以下ならtouchedPlayer: trueを返す（接触）。
 * - 距離がmoveDistancePx以下（今回の移動でプレイヤーの位置を飛び越える場合）は、
 *   プレイヤーの座標そのものを返す。
 * - それ以外は、プレイヤー方向にmoveDistancePxだけ進んだ座標を返す。
 * 壁やタイルとの当たり判定は行わない（docs未確定のため、素通りする仮実装）。
 */
export function updateEnemyPosition(
  enemy: Point,
  player: Point,
  moveDistancePx: number,
  contactDistancePx: number,
): EnemyStepResult {
  const dx = player.x - enemy.x;
  const dy = player.y - enemy.y;
  const distance = Math.hypot(dx, dy);

  if (distance <= contactDistancePx) {
    return { position: { x: enemy.x, y: enemy.y }, touchedPlayer: true };
  }

  if (distance <= moveDistancePx || distance === 0) {
    return { position: { x: player.x, y: player.y }, touchedPlayer: false };
  }

  return {
    position: {
      x: enemy.x + (dx / distance) * moveDistancePx,
      y: enemy.y + (dy / distance) * moveDistancePx,
    },
    touchedPlayer: false,
  };
}
