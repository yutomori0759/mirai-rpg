import type Phaser from "phaser";
import { addDistortionWave } from "./distortionWave";
import { IDLE_WAVE_INTERVAL_MS, WAVE_INCREMENT_PER_IDLE_INTERVAL } from "./gameBalance";
import { PROGRESS_KEYS } from "./progressKeys";
// 自由行動中に何も操作しないでいると、歪曲波が少しずつ増える（docs/mechanics.md 1章）。
// 数えるのは自由に歩き回れる間だけ。会話・イベント・メニューの間は時間を止め、キーを押すと最初から数え直す。

// 何も操作していない時間を進め、増やす歪曲波の量と、次に持ち越す時間を返す。
export function advanceIdleTime(elapsedMs: number, deltaMs: number): { elapsedMs: number; waveToAdd: number } {
  const total = elapsedMs + deltaMs;
  const intervals = Math.floor(total / IDLE_WAVE_INTERVAL_MS);
  return { elapsedMs: total - intervals * IDLE_WAVE_INTERVAL_MS, waveToAdd: intervals * WAVE_INCREMENT_PER_IDLE_INTERVAL };
}
// 自由に歩き回れる状態で、何も操作していない1フレームごとに呼ぶ。増やした量を返す。
export function tickIdleWave(scene: Phaser.Scene, deltaMs: number): number {
  const { elapsedMs, waveToAdd } = advanceIdleTime(scene.registry.get(PROGRESS_KEYS.idleElapsedMs) ?? 0, deltaMs);
  scene.registry.set(PROGRESS_KEYS.idleElapsedMs, elapsedMs);
  if (waveToAdd > 0) addDistortionWave(scene, waveToAdd);
  return waveToAdd;
}
// キーが押されたときに呼ぶ。
export function resetIdleTime(scene: Phaser.Scene): void {
  scene.registry.set(PROGRESS_KEYS.idleElapsedMs, 0);
}
