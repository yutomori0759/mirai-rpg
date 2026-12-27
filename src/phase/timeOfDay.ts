import Phaser from "phaser";

export type TimeOfDay = "morning" | "evening";

const REGISTRY_KEY = "timeOfDay";

// TODO: 夕方になるシナリオ上の条件が未定。決まったらフェーズに応じてsetTimeOfDay()を呼ぶ。
export function getTimeOfDay(scene: Phaser.Scene): TimeOfDay {
  return scene.registry.get(REGISTRY_KEY) ?? "morning";
}

export function setTimeOfDay(scene: Phaser.Scene, timeOfDay: TimeOfDay): void {
  scene.registry.set(REGISTRY_KEY, timeOfDay);
}
