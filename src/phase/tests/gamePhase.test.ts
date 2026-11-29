import { describe, expect, test } from "vitest";
import { createTestScene } from "../../systems/tests/testScene";
import {
  getGamePhase,
  getMovementLockedGuideText,
  getObjectiveForPhase,
  isDistortionWaveCounterVisible,
  isEnemySpawningEnabled,
  isMovementLocked,
  setGamePhase,
} from "../gamePhase";

describe("gamePhase", () => {
  test("初期値はopening", () => {
    const scene = createTestScene();
    expect(getGamePhase(scene)).toBe("opening");
  });

  test("setGamePhaseで値が変わる", () => {
    const scene = createTestScene();
    setGamePhase(scene, "chapter1_morning");

    expect(getGamePhase(scene)).toBe("chapter1_morning");
  });

  test("chapter1_morning_meeting_doneまで進められる", () => {
    const scene = createTestScene();
    setGamePhase(scene, "chapter1_morning");
    setGamePhase(scene, "chapter1_morning_meeting_done");

    expect(getGamePhase(scene)).toBe("chapter1_morning_meeting_done");
  });

  test("シーンインスタンスが異なれば値は独立している", () => {
    const sceneA = createTestScene();
    const sceneB = createTestScene();
    setGamePhase(sceneA, "chapter1_morning");

    expect(getGamePhase(sceneA)).toBe("chapter1_morning");
    expect(getGamePhase(sceneB)).toBe("opening");
  });

  describe("getObjectiveForPhase", () => {
    test("openingでは目的は空文字（まだ自由行動が始まっていないため）", () => {
      expect(getObjectiveForPhase("opening")).toBe("");
    });

    test("chapter1_morningでは共有スペースへの挨拶が目的になる", () => {
      expect(getObjectiveForPhase("chapter1_morning")).toBe("共有スペースに行って、みんなに挨拶しよう");
    });

    test("chapter1_morning_meeting_doneでは時間研究室へ行くことが目的になる", () => {
      expect(getObjectiveForPhase("chapter1_morning_meeting_done")).toBe("ヒカリの時間研究室に行こう");
    });

    test("chapter1_timelab_doneではユウジを呼んでくることが目的になる", () => {
      expect(getObjectiveForPhase("chapter1_timelab_done")).toBe("開発室にいるユウジを呼んでこよう");
    });

    test("chapter1_timelab_waiting_for_saveでは目的は空文字（代わりに操作ガイドを表示するため）", () => {
      expect(getObjectiveForPhase("chapter1_timelab_waiting_for_save")).toBe("");
    });

    test("chapter1_investigation_waiting_for_saveでは目的は空文字（代わりに操作ガイドを表示するため）", () => {
      expect(getObjectiveForPhase("chapter1_investigation_waiting_for_save")).toBe("");
    });

    test("chapter1_corneredでは目的は空文字（詰んでいる状態のため）", () => {
      expect(getObjectiveForPhase("chapter1_cornered")).toBe("");
    });
  });

  describe("isMovementLocked", () => {
    test("セーブ必須待ち・chapter1_corneredは移動ロック状態である", () => {
      expect(isMovementLocked("chapter1_timelab_waiting_for_save")).toBe(true);
      expect(isMovementLocked("chapter1_investigation_waiting_for_save")).toBe(true);
      expect(isMovementLocked("chapter1_cornered")).toBe(true);
    });

    test("それ以外のフェーズは移動ロック状態ではない", () => {
      expect(isMovementLocked("opening")).toBe(false);
      expect(isMovementLocked("chapter1_morning")).toBe(false);
      expect(isMovementLocked("chapter1_morning_meeting_done")).toBe(false);
      expect(isMovementLocked("chapter1_timelab_done")).toBe(false);
      expect(isMovementLocked("chapter1_investigation_done")).toBe(false);
    });
  });

  describe("getMovementLockedGuideText", () => {
    test("セーブ必須待ちのフェーズでは「セーブ」を案内する", () => {
      expect(getMovementLockedGuideText("chapter1_timelab_waiting_for_save")).toBe(
        "Enterキーでメニューを開き、「セーブ」を選ぼう",
      );
      expect(getMovementLockedGuideText("chapter1_investigation_waiting_for_save")).toBe(
        "Enterキーでメニューを開き、「セーブ」を選ぼう",
      );
    });

    test("chapter1_corneredでは「タイムマシン起動」を案内する", () => {
      expect(getMovementLockedGuideText("chapter1_cornered")).toBe(
        "Enterキーでメニューを開き、「タイムマシン起動」を選ぼう",
      );
    });

    test("移動ロックされていないフェーズでは空文字を返す", () => {
      expect(getMovementLockedGuideText("opening")).toBe("");
      expect(getMovementLockedGuideText("chapter1_morning")).toBe("");
    });
  });

  describe("isDistortionWaveCounterVisible", () => {
    test("チャプター1は全フェーズを通して非表示（ミライ自身はまだ計測する手段を持っていないため）", () => {
      expect(isDistortionWaveCounterVisible("opening")).toBe(false);
      expect(isDistortionWaveCounterVisible("chapter1_morning")).toBe(false);
      expect(isDistortionWaveCounterVisible("chapter1_morning_meeting_done")).toBe(false);
      expect(isDistortionWaveCounterVisible("chapter1_timelab_waiting_for_save")).toBe(false);
      expect(isDistortionWaveCounterVisible("chapter1_timelab_done")).toBe(false);
      expect(isDistortionWaveCounterVisible("chapter1_corridor_encounter_done")).toBe(false);
      expect(isDistortionWaveCounterVisible("chapter1_cornered")).toBe(false);
    });
  });

  describe("isEnemySpawningEnabled", () => {
    test("chapter1.mdのシーン4〜9（一連のチュートリアルイベント中）は自然出現を許可しない", () => {
      expect(isEnemySpawningEnabled("chapter1_timelab_done")).toBe(false);
      expect(isEnemySpawningEnabled("chapter1_corridor_encounter_done")).toBe(false);
      expect(isEnemySpawningEnabled("chapter1_yuji_checking_corridor")).toBe(false);
      expect(isEnemySpawningEnabled("chapter1_yuji_report_done")).toBe(false);
      expect(isEnemySpawningEnabled("chapter1_investigation_in_progress")).toBe(false);
      expect(isEnemySpawningEnabled("chapter1_investigation_waiting_for_save")).toBe(false);
      expect(isEnemySpawningEnabled("chapter1_investigation_done")).toBe(false);
      expect(isEnemySpawningEnabled("chapter1_hikari_change_noticed")).toBe(false);
    });

    test("chapter1_corneredに達した以降は自然出現を許可する", () => {
      expect(isEnemySpawningEnabled("chapter1_cornered")).toBe(true);
    });

    test("チャプター1序盤（opening〜chapter1_morning系）も自然出現を許可しない", () => {
      expect(isEnemySpawningEnabled("opening")).toBe(false);
      expect(isEnemySpawningEnabled("chapter1_morning")).toBe(false);
      expect(isEnemySpawningEnabled("chapter1_morning_meeting_done")).toBe(false);
      expect(isEnemySpawningEnabled("chapter1_timelab_waiting_for_save")).toBe(false);
    });
  });

});
