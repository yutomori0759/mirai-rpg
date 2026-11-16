import Phaser from "phaser";

// registryに保存するキーのプレフィックス。NPCごとに別のキーにする。
const REGISTRY_KEY_PREFIX = "npcVisits:";

// 全てのNPCの訪問回数キーを覚えておき、resetAllNpcVisits()で一括リセットできるようにする。
// registryにはキーの一覧を取得する手段がないため、使われたキーをここに集めておく。
const knownKeys = new Set<string>();

/**
 * NPCの会話は部屋を出入りしても覚えていてほしい（同じDayの中で何度訪れても会話が進む）ため、
 * 歪曲波・知識フラグと同じ理由でシーンのプロパティではなくregistryに保存する。
 * npcKeyは「シーン名:NPC名」のような、NPCを一意に識別する文字列を想定する。
 */
export function getNpcVisitCount(scene: Phaser.Scene, npcKey: string): number {
  return scene.registry.get(REGISTRY_KEY_PREFIX + npcKey) ?? 0;
}

export function incrementNpcVisitCount(scene: Phaser.Scene, npcKey: string): void {
  const registryKey = REGISTRY_KEY_PREFIX + npcKey;
  knownKeys.add(registryKey);
  scene.registry.set(registryKey, getNpcVisitCount(scene, npcKey) + 1);
}

/**
 * 「時間を戻す」操作で呼ぶ。研究員たちは巻き戻しの記憶を持たないため、
 * NPCとの会話も最初から（1回目の会話から）やり直しになる。
 */
export function resetAllNpcVisits(scene: Phaser.Scene): void {
  knownKeys.forEach((registryKey) => scene.registry.set(registryKey, 0));
}
