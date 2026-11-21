import Phaser from "phaser";
import { getDistortionWave } from "./distortionWave";

// 歪曲波がこの値を超えると、移動のたびに敵が出現する可能性が生まれる（docs/enemies.md想定の仮実装）。
// TODO: 動作確認しやすいよう仮に100にしている。バランス調整が済んだら適切な値に変更する。
export const ENEMY_SPAWN_DISTORTION_THRESHOLD = 100;

// 1マス移動するたびに敵が出現する確率（0〜1）。値は仮。小さいほど「たまに出る」感覚になる。
const SPAWN_CHANCE_PER_MOVE = 0.05;

/**
 * 歪曲波の蓄積量から、同時に出現させるべき敵の数（目標数）を決める。
 * 100〜599は100刻みで1体ずつ増え（100で1体、200で2体、…、500で5体）、
 * 600以上で一気に10体になる（docs/enemies.md想定の仮実装）。
 */
export function getTargetEnemyCount(scene: Phaser.Scene): number {
  const distortionWave = getDistortionWave(scene);
  if (distortionWave < ENEMY_SPAWN_DISTORTION_THRESHOLD) {
    return 0;
  }
  if (distortionWave >= 600) {
    return 10;
  }
  return Math.floor(distortionWave / 100);
}

/**
 * 歪曲波の蓄積量が閾値を超えている状態で、1マス移動するたびに呼ぶ。
 * 確率的にtrueを返す（この移動で敵の出現イベントを起こすべきかどうか）。
 * 歪曲波が閾値以下のときは常にfalseを返す。trueが返ったとき、不足している体数
 * （目標数との差。getTargetEnemyCount参照）は呼び出し側（RoomScene.tryMove）が
 * まとめて一括出現させることで、複数体になるタイミングを揃える。
 */
export function shouldSpawnEnemyOnMove(scene: Phaser.Scene): boolean {
  if (getDistortionWave(scene) < ENEMY_SPAWN_DISTORTION_THRESHOLD) {
    return false;
  }
  return Math.random() < SPAWN_CHANCE_PER_MOVE;
}
