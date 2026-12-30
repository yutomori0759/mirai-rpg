import Phaser from "phaser";

// ゲーム全体のデータストア(registry)でこの値を管理するためのキー
const REGISTRY_KEY = "distortionWave";

// 歪曲波の蓄積が一定量に達するたびに敵が増える、という仮の閾値（docs/enemies.md想定の仮実装用）
export { TIME_MACHINE_WAVE_THRESHOLD as CRITICAL_THRESHOLD } from "./distortionWaveThresholds";

// 移動1回あたりの歪曲波の増加量（docs/mechanics.md「移動・操作で増える」の仮実装）
export const MOVE_INCREMENT = 1;

// セーブ1回あたりの歪曲波の増加量（docs/mechanics.md「セーブ／ロードは不可逆な負荷」の仮実装）
export const SAVE_INCREMENT = 15;

/**
 * 歪曲波の蓄積値は、どの部屋（シーン）にいても共通で1つだけ存在する値。
 * 各シーンのインスタンス変数ではなく、Phaserがゲーム全体に対して1つ持つ
 * `this.registry`（Phaser.Data.DataManager）にキーを決めて保存することで、
 * 部屋を移動してシーンが切り替わっても値が引き継がれる。
 */
export function getDistortionWave(scene: Phaser.Scene): number {
  return scene.registry.get(REGISTRY_KEY) ?? 0;
}

export function addDistortionWave(scene: Phaser.Scene, amount: number): number {
  const next = getDistortionWave(scene) + amount;
  scene.registry.set(REGISTRY_KEY, next);
  return next;
}

// セーブ機能（systems/saveData.ts）でスナップショットを復元するときに使う。
// addDistortionWave()と違い、増減ではなく値そのものを置き換える。
export function setDistortionWave(scene: Phaser.Scene, value: number): void {
  scene.registry.set(REGISTRY_KEY, value);
}

/**
 * 完全巻き戻し（docs/mechanics.mdの「時間を戻す」）で歪曲波を0に戻す。
 * 世界側の状態（歪曲波の蓄積）はリセットされるが、プレイヤー側の記憶（知識フラグ）は
 * 別のレジストリキーで管理しているため、これを呼んでもリセットされない。
 */
export function resetDistortionWave(scene: Phaser.Scene): void {
  scene.registry.set(REGISTRY_KEY, 0);
}

// 歪曲波を画面に表示するかどうか。フェーズで決まるほか、チャプター2シーン13で計測パーツを付けた瞬間から表示する。
export const DISTORTION_WAVE_GAUGE_ATTACHED_KEY = "distortionWaveGaugeAttached";
const GAUGE_ATTACHED_KEY = DISTORTION_WAVE_GAUGE_ATTACHED_KEY;

export function attachDistortionWaveGauge(scene: Phaser.Scene): void {
  scene.registry.set(GAUGE_ATTACHED_KEY, true);
}

export function isDistortionWaveGaugeAttached(scene: Phaser.Scene): boolean {
  return scene.registry.get(GAUGE_ATTACHED_KEY) === true;
}

export function isDistortionWaveGaugeVisible(scene: Phaser.Scene, phaseAllowsGauge: boolean): boolean {
  return phaseAllowsGauge || scene.registry.get(GAUGE_ATTACHED_KEY) === true;
}
