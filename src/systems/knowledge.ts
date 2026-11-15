import Phaser from "phaser";

// 知識フラグ（メニューの「記憶」に表示する各項目）を一意に表すキー。
// docs/mechanics.mdの「職員」「研究内容」などの情報項目に対応する。
export type KnowledgeTopic = "staff" | "experiments" | "world";

// 各トピックの表示名と、解放のきっかけになった説明文（仮実装では短い1文のみ）
export const KNOWLEDGE_TOPIC_LABELS: Record<KnowledgeTopic, string> = {
  staff: "職員",
  experiments: "実験",
  world: "この世界",
};

// registryに保存するキーのプレフィックス。トピックごとに別のキーにする。
const REGISTRY_KEY_PREFIX = "knowledge:";

/**
 * 知識フラグは歪曲波と同じ理由（部屋をまたいで値を保持したい）でregistryに保存する。
 * 一度解放した知識は、現在の周回中はどの部屋に移動しても失われない。
 */
export function isKnowledgeUnlocked(
  scene: Phaser.Scene,
  topic: KnowledgeTopic,
): boolean {
  return scene.registry.get(REGISTRY_KEY_PREFIX + topic) === true;
}

export function unlockKnowledge(
  scene: Phaser.Scene,
  topic: KnowledgeTopic,
): void {
  scene.registry.set(REGISTRY_KEY_PREFIX + topic, true);
}

// メニューの「記憶」に表示する順序。表示する項目をここで一括管理する。
export const ALL_KNOWLEDGE_TOPICS: KnowledgeTopic[] = [
  "staff",
  "experiments",
  "world",
];
