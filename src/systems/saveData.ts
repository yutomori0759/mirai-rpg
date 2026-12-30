import Phaser from "phaser";
import { DISTORTION_WAVE_GAUGE_ATTACHED_KEY, getDistortionWave, isDistortionWaveGaugeAttached, setDistortionWave } from "./distortionWave";
import { SAVED_CHAPTER3_KEYS } from "./progressKeys";
import { getDefaultLoopNo, getGamePhase, GamePhase, setGamePhase } from "../phase/gamePhase";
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
// gamePhaseを保存しないと、ゲームオーバー→ロードで「セーブした時点より進行フェーズが
// 先に進んだ状態」に戻ってしまい、進行中のイベントが二重発火防止ガードに引っかかって
// 再発生しなくなる不具合が起きるため、必ず一緒に保存・復元する。
type SaveSnapshot = {
  sceneKey: string;
  playerGridX: number;
  playerGridY: number;
  distortionWave: number;
  gamePhase: GamePhase;
  loopNo?: number;
  savesThisLoop?: number;
  npcVisitCounts: Record<string, number>;
  memoryUnlocked: Record<string, boolean>;
  memoryViewed: Record<string, boolean>;
  memoryCorrupted: Record<string, boolean>;
  // 目的欄やイベントの進み具合。ロードすると、セーブした時点の目的に戻る。
  progress?: Record<string, unknown>;
};

const REGISTRY_KEY = "saveSnapshot";
const SAVE_COUNT = "savesThisLoop";

export function savesThisLoop(scene: Phaser.Scene): number {
  return scene.registry.get(SAVE_COUNT) ?? 0;
}

export function resetLoopSaves(scene: Phaser.Scene): void {
  scene.registry.set(SAVE_COUNT, 0);
}

/**
 * 今の状態をスナップショットとして保存する。Xキーのセーブ操作から呼ぶ。
 * 歪曲波は「セーブという行為そのものが干渉として歪曲波を増やす」という設計
 * （docs/mechanics.md 1章）のため、増やした後の値を保存するのが正しい。
 * 呼び出し側（BaseGameplayScene.save()）で、歪曲波を増やした直後にこの関数を呼ぶ想定。
 */
const SAVED_PROGRESS_KEYS: readonly string[] = [...SAVED_CHAPTER3_KEYS, DISTORTION_WAVE_GAUGE_ATTACHED_KEY];

// 歪曲波の計測パーツを付けるまで（チャプター1〜チャプター2シーン13）は、セーブしても世界崩壊の回数
// （1周のセーブ回数）に数えない。
function countsTowardWorldCollapse(scene: Phaser.Scene): boolean {
  return getGamePhase(scene).startsWith("chapter3") || isDistortionWaveGaugeAttached(scene);
}

export function saveSnapshot(
  scene: Phaser.Scene,
  playerGridX: number,
  playerGridY: number,
  reason: "player" | "eventRefresh" = "player",
): void {
  const snapshot: SaveSnapshot = {
    sceneKey: scene.scene.key,
    savesThisLoop: savesThisLoop(scene) + (reason === "player" && countsTowardWorldCollapse(scene) ? 1 : 0),
    playerGridX,
    playerGridY,
    distortionWave: getDistortionWave(scene),
    gamePhase: getGamePhase(scene),
    loopNo: scene.registry.get("loopNo") ?? getDefaultLoopNo(getGamePhase(scene)),
    npcVisitCounts: getAllNpcVisitCounts(scene),
    memoryUnlocked: getAllMemoryUnlocked(scene),
    memoryViewed: getAllMemoryViewed(scene),
    memoryCorrupted: getAllMemoryCorrupted(scene),
    progress: Object.fromEntries(SAVED_PROGRESS_KEYS.map((key) => [key, scene.registry.get(key)])),
  };
  scene.registry.set(REGISTRY_KEY, snapshot);
  scene.registry.set(SAVE_COUNT, snapshot.savesThisLoop);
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

  scene.registry.set(SAVE_COUNT, snapshot.savesThisLoop ?? 0);
  scene.registry.set("loopNo", snapshot.loopNo ?? getDefaultLoopNo(snapshot.gamePhase ?? "opening"));
  restoreNpcVisitCounts(scene, snapshot.npcVisitCounts);
  restoreMemoryUnlocked(scene, snapshot.memoryUnlocked);
  restoreMemoryViewed(scene, snapshot.memoryViewed);
  restoreMemoryCorrupted(scene, snapshot.memoryCorrupted);
  if (snapshot.progress) {
    for (const key of SAVED_PROGRESS_KEYS) {
      scene.registry.set(key, snapshot.progress[key]);
    }
  }
  setDistortionWave(scene, snapshot.distortionWave + loadDistortionWaveIncrement);
  // gamePhaseが古いスナップショット（このフィールドが無い時代のセーブ）だった場合に
  // undefinedで上書きしてしまわないよう、値がある場合だけ復元する。
  if (snapshot.gamePhase) {
    setGamePhase(scene, snapshot.gamePhase);
  }

  return {
    sceneKey: snapshot.sceneKey,
    spawnGridX: snapshot.playerGridX,
    spawnGridY: snapshot.playerGridY,
  };
}
