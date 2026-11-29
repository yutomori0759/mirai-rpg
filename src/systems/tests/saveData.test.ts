import { describe, expect, test } from "vitest";
import { createTestScene } from "./testScene";
import { hasSaveSnapshot, loadSnapshot, saveSnapshot } from "../saveData";
import { addDistortionWave, getDistortionWave } from "../distortionWave";
import { incrementNpcVisitCount, getNpcVisitCount } from "../npcVisits";
import { isMemoryUnlocked, unlockMemory } from "../memory";
import { getGamePhase, setGamePhase } from "../../phase/gamePhase";

describe("saveData", () => {
  test("セーブ前はhasSaveSnapshotがfalseを返す", () => {
    const scene = createTestScene();
    expect(hasSaveSnapshot(scene)).toBe(false);
  });

  test("セーブするとhasSaveSnapshotがtrueになる", () => {
    const scene = createTestScene();
    saveSnapshot(scene, 3, 4);
    expect(hasSaveSnapshot(scene)).toBe(true);
  });

  test("セーブ時点のプレイヤー位置・シーンキーがロードで復元される", () => {
    const scene = createTestScene("SharedSpaceScene");
    saveSnapshot(scene, 7, 9);

    const result = loadSnapshot(scene, 0);

    expect(result).toEqual({
      sceneKey: "SharedSpaceScene",
      spawnGridX: 7,
      spawnGridY: 9,
    });
  });

  test("セーブ時点の歪曲波がロードで復元される（loadDistortionWaveIncrementは加算されない場合0でそのまま戻る）", () => {
    const scene = createTestScene();
    addDistortionWave(scene, 42);
    saveSnapshot(scene, 0, 0);

    // セーブ後にさらに歪曲波を増やしても、ロードするとセーブ時点の値に戻る
    addDistortionWave(scene, 100);
    loadSnapshot(scene, 0);

    expect(getDistortionWave(scene)).toBe(42);
  });

  test("ロード時にloadDistortionWaveIncrementが加算される", () => {
    const scene = createTestScene();
    addDistortionWave(scene, 42);
    saveSnapshot(scene, 0, 0);

    loadSnapshot(scene, 15);

    expect(getDistortionWave(scene)).toBe(42 + 15);
  });

  test("セーブ時点のNPC会話回数がロードで復元される", () => {
    const scene = createTestScene();
    incrementNpcVisitCount(scene, "SharedSpaceScene:タダユキ");
    incrementNpcVisitCount(scene, "SharedSpaceScene:タダユキ");
    saveSnapshot(scene, 0, 0);

    // セーブ後にさらに増やしても、ロードするとセーブ時点の値に戻る
    incrementNpcVisitCount(scene, "SharedSpaceScene:タダユキ");
    loadSnapshot(scene, 0);

    expect(getNpcVisitCount(scene, "SharedSpaceScene:タダユキ")).toBe(2);
  });

  test("セーブ時点の記憶の解放状態がロードで復元される", () => {
    const scene = createTestScene();
    unlockMemory(scene, "staff", "tadayuki-2");
    saveSnapshot(scene, 0, 0);

    // セーブ後にさらに別の記憶を解放しても、ロードするとセーブ時点の状態に戻る
    unlockMemory(scene, "staff", "sae-2");
    loadSnapshot(scene, 0);

    expect(isMemoryUnlocked(scene, "staff", "tadayuki-2")).toBe(true);
    expect(isMemoryUnlocked(scene, "staff", "sae-2")).toBe(false);
  });

  test("セーブ時点のgamePhaseがロードで復元される（ゲームオーバー→ロードでイベント進行が巻き戻るのを防ぐ）", () => {
    const scene = createTestScene();
    setGamePhase(scene, "chapter1_corridor_encounter_done");
    saveSnapshot(scene, 0, 0);

    // セーブ後にさらにフェーズが進んでも（ゲームオーバー時点などを想定）、
    // ロードするとセーブ時点のフェーズに戻る
    setGamePhase(scene, "chapter1_yuji_report_done");
    loadSnapshot(scene, 0);

    expect(getGamePhase(scene)).toBe("chapter1_corridor_encounter_done");
  });

  test("セーブが存在しない場合、loadSnapshotはnullを返し何も変更しない", () => {
    const scene = createTestScene();
    addDistortionWave(scene, 10);

    const result = loadSnapshot(scene, 999);

    expect(result).toBeNull();
    expect(getDistortionWave(scene)).toBe(10);
  });
});
