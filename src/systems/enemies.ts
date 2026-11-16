import Phaser from "phaser";
import { getDistortionWave } from "./distortionWave";

// 歪曲波がこの値を超えると、移動のたびに敵が出現する可能性が生まれる（docs/enemies.md想定の仮実装）。
// 「蓄積が増えるほど敵が増員する」という仕様は未実装。今はまず1体だけ出現するかどうかだけを扱う。
// TODO: 動作確認しやすいよう仮に100にしている。バランス調整が済んだら適切な値に変更する。
export const ENEMY_SPAWN_DISTORTION_THRESHOLD = 100;

// 1マス移動するたびに敵が出現する確率（0〜1）。値は仮。小さいほど「たまに出る」感覚になる。
const SPAWN_CHANCE_PER_MOVE = 0.05;

/**
 * 歪曲波の蓄積量が閾値を超えている状態で、1マス移動するたびに呼ぶ。
 * 確率的にtrueを返す（この移動で敵を出現させるべきかどうか）。
 * 歪曲波が閾値以下のときは常にfalseを返す。
 */
export function shouldSpawnEnemyOnMove(scene: Phaser.Scene): boolean {
  if (getDistortionWave(scene) <= ENEMY_SPAWN_DISTORTION_THRESHOLD) {
    return false;
  }
  return Math.random() < SPAWN_CHANCE_PER_MOVE;
}
