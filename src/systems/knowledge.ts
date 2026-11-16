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

/**
 * セーブ機能（systems/saveData.ts）用：全トピックの解放状態をまとめて取得する。
 */
export function getAllKnowledgeUnlocked(
  scene: Phaser.Scene,
): Record<KnowledgeTopic, boolean> {
  const snapshot = {} as Record<KnowledgeTopic, boolean>;
  ALL_KNOWLEDGE_TOPICS.forEach((topic) => {
    snapshot[topic] = isKnowledgeUnlocked(scene, topic);
  });
  return snapshot;
}

/**
 * セーブ機能用：保存しておいたスナップショットから、知識フラグの解放状態を復元する。
 * NPC訪問回数と同じく、ロードはセーブ時点の状態にそのまま置き換える（trueでもfalseでも上書きする）。
 * セーブ後に新しく解放した知識は、ロードすると失われる。
 */
export function restoreKnowledgeUnlocked(
  scene: Phaser.Scene,
  snapshot: Record<KnowledgeTopic, boolean>,
): void {
  ALL_KNOWLEDGE_TOPICS.forEach((topic) => {
    scene.registry.set(REGISTRY_KEY_PREFIX + topic, snapshot[topic]);
  });
}
