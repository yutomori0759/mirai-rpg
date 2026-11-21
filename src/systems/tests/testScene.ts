import Phaser from "phaser";

// systems/配下のロジックは、実際には`scene.registry.get`/`scene.registry.set`と
// `scene.scene.key`しか使っていない。本物のPhaser.Sceneを起動するとWebGL・DOMが必要になり
// Node上のテストでは動かせないため、この2つだけを再現した最小限のモックを用意する。
// 各テストファイルはこれを使って「毎回まっさらな状態のシーン」を1つ作り、
// registryへの読み書きだけで動くsystems関数の振る舞いを検証する。
export function createTestScene(sceneKey = "TestScene"): Phaser.Scene {
  const store = new Map<string, unknown>();

  const registry = {
    get: (key: string) => store.get(key),
    set: (key: string, value: unknown) => {
      store.set(key, value);
    },
  };

  return {
    registry,
    scene: { key: sceneKey },
  } as unknown as Phaser.Scene;
}
