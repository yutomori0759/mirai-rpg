import { describe, expect, test } from "vitest";
import { createTestScene } from "./testScene";
import { hasSaveSnapshot, loadSnapshot, saveSnapshot, savesThisLoop } from "../saveData";
import { addDistortionWave, attachDistortionWaveGauge, getDistortionWave } from "../distortionWave";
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
    unlockMemory(scene, "tadayuki-2");
    saveSnapshot(scene, 0, 0);

    // セーブ後にさらに別の記憶を解放しても、ロードするとセーブ時点の状態に戻る
    unlockMemory(scene, "sae-2");
    loadSnapshot(scene, 0);

    expect(isMemoryUnlocked(scene, "tadayuki-2")).toBe(true);
    expect(isMemoryUnlocked(scene, "sae-2")).toBe(false);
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

describe("周回番号", () => {
  test("ロードすると、セーブした時点の周回番号に戻る", () => {
    const scene = createTestScene();
    scene.registry.set("loopNo", 3);
    saveSnapshot(scene, 1, 2);
    scene.registry.set("loopNo", 4);
    loadSnapshot(scene, 0);
    expect(scene.registry.get("loopNo")).toBe(3);
  });
});
describe("世界崩壊の回数", () => {
  test("チャプター2で計測パーツを付けるまでは、セーブしても数えない", () => {
    const scene = createTestScene();
    setGamePhase(scene, "chapter2_morning");
    saveSnapshot(scene, 0, 0);
    saveSnapshot(scene, 0, 0);
    expect(savesThisLoop(scene)).toBe(0);
    attachDistortionWaveGauge(scene);
    saveSnapshot(scene, 0, 0);
    expect(savesThisLoop(scene)).toBe(1);
  });

  test("チャプター1では数えず、チャプター3では数える", () => {
    const chapter1 = createTestScene();
    setGamePhase(chapter1, "chapter1_morning");
    saveSnapshot(chapter1, 0, 0);
    expect(savesThisLoop(chapter1)).toBe(0);
    const chapter3 = createTestScene();
    setGamePhase(chapter3, "chapter3_morning");
    saveSnapshot(chapter3, 0, 0);
    expect(savesThisLoop(chapter3)).toBe(1);
  });
});

describe("セーブに含める進行状況", () => {
  test("ロードすると、セーブした時点のイベントの進み具合と目的に戻る", () => {
    const scene = createTestScene();
    setGamePhase(scene, "chapter3_morning");
    scene.registry.set("chapter3:firstShadowStage", "none");
    saveSnapshot(scene, 0, 0);
    scene.registry.set("chapter3:firstShadowStage", "returning");
    scene.registry.set("chapter3:worldCollapseCount", 2);
    loadSnapshot(scene, 0);
    expect(scene.registry.get("chapter3:firstShadowStage")).toBe("none");
    expect(scene.registry.get("chapter3:worldCollapseCount")).toBe(2);
  });
});
