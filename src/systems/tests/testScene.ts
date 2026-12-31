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
// チャプター3の自由行動からタイムマシンで朝に戻り、朝の会議を終えて次の周の自由行動に入ったところまで進める。
export async function rewindChapter3Loop(scene: Phaser.Scene): Promise<void> {
  const { setGamePhase } = await import("../../phase/gamePhase");
  const { rewindWorldToMorning } = await import("../rewind");
  setGamePhase(scene, "chapter3_morning");
  rewindWorldToMorning(scene);
  setGamePhase(scene, "chapter3_morning");
}
