import Phaser from "phaser";
import { getDistortionWave, setDistortionWave } from "./distortionWave";
import {
  getAllMemoryCorrupted,
  getAllMemoryUnlocked,
  getAllMemoryViewed,
  restoreMemoryCorrupted,
  restoreMemoryUnlocked,
  restoreMemoryViewed,
} from "./memory";
import { getAllNpcVisitCounts, restoreNpcVisitCounts } from "./npcVisits";

// 1回分のセーブデータ。docs/mechanics.mdのセーブ／ロードに相当する、仮実装のスナップショット。
// 今回はスロットを1つだけ持つ（「直前のセーブ」のみ）。複数スロットが必要になったら、
// このオブジェクトをキー（スロット番号）付きで複数保存する形に拡張できる。
type SaveSnapshot = {
  sceneKey: string;
  playerGridX: number;
  playerGridY: number;
  distortionWave: number;
  npcVisitCounts: Record<string, number>;
  memoryUnlocked: Record<string, boolean>;
  memoryViewed: Record<string, boolean>;
  memoryCorrupted: Record<string, boolean>;
};

const REGISTRY_KEY = "saveSnapshot";

/**
 * 今の状態をスナップショットとして保存する。Xキーのセーブ操作から呼ぶ。
 * 歪曲波は「セーブという行為そのものが干渉として歪曲波を増やす」という設計
 * （docs/mechanics.md 1章）のため、増やした後の値を保存するのが正しい。
 * 呼び出し側（BaseGameplayScene.save()）で、歪曲波を増やした直後にこの関数を呼ぶ想定。
 */
export function saveSnapshot(
  scene: Phaser.Scene,
  playerGridX: number,
  playerGridY: number,
): void {
  const snapshot: SaveSnapshot = {
    sceneKey: scene.scene.key,
    playerGridX,
    playerGridY,
    distortionWave: getDistortionWave(scene),
    npcVisitCounts: getAllNpcVisitCounts(scene),
    memoryUnlocked: getAllMemoryUnlocked(scene),
    memoryViewed: getAllMemoryViewed(scene),
    memoryCorrupted: getAllMemoryCorrupted(scene),
  };
  scene.registry.set(REGISTRY_KEY, snapshot);
}

// セーブが存在するかどうか（ゲームオーバー画面でロードを選べるかの判定に使う）
export function hasSaveSnapshot(scene: Phaser.Scene): boolean {
  return scene.registry.get(REGISTRY_KEY) != null;
}

/**
 * 保存されているスナップショットから状態を復元し、遷移先のシーンキーと出現位置を返す。
 * 呼び出し側は、この戻り値を使って`scene.start(sceneKey, { spawnGridX, spawnGridY })`する。
 * セーブが存在しない場合はnullを返す（呼び出し側でゲーム開始時点へのフォールバックを行う）。
 *
 * ロードは「ゲームオーバーになってもノーコストでは戻れない」という設計のため、
 * loadDistortionWaveIncrementを歪曲波に加算する（セーブのコストより軽くする想定）。
 */
export function loadSnapshot(
  scene: Phaser.Scene,
  loadDistortionWaveIncrement: number,
): { sceneKey: string; spawnGridX: number; spawnGridY: number } | null {
  const snapshot = scene.registry.get(REGISTRY_KEY) as SaveSnapshot | undefined;
  if (!snapshot) {
    return null;
  }

  restoreNpcVisitCounts(scene, snapshot.npcVisitCounts);
  restoreMemoryUnlocked(scene, snapshot.memoryUnlocked);
  restoreMemoryViewed(scene, snapshot.memoryViewed);
  restoreMemoryCorrupted(scene, snapshot.memoryCorrupted);
  setDistortionWave(scene, snapshot.distortionWave + loadDistortionWaveIncrement);

  return {
    sceneKey: snapshot.sceneKey,
    spawnGridX: snapshot.playerGridX,
    spawnGridY: snapshot.playerGridY,
  };
}
