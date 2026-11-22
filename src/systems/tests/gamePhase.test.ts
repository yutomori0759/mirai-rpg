import { describe, expect, test } from "vitest";
import { createTestScene } from "./testScene";
import {
  getGamePhase,
  getMovementLockedGuideText,
  getObjectiveForPhase,
  isDistortionWaveCounterVisible,
  isEnemySpawningEnabled,
  isHikariAccompanyingMirai,
  isMovementLocked,
  isYujiAccompanyingMirai,
  setGamePhase,
} from "../gamePhase";

describe("gamePhase", () => {
  test("初期値はopening", () => {
    const scene = createTestScene();
    expect(getGamePhase(scene)).toBe("opening");
  });

  test("setGamePhaseで値が変わる", () => {
    const scene = createTestScene();
    setGamePhase(scene, "day01_morning");

    expect(getGamePhase(scene)).toBe("day01_morning");
  });

  test("day01_morning_meeting_doneまで進められる", () => {
    const scene = createTestScene();
    setGamePhase(scene, "day01_morning");
    setGamePhase(scene, "day01_morning_meeting_done");

    expect(getGamePhase(scene)).toBe("day01_morning_meeting_done");
  });

  test("シーンインスタンスが異なれば値は独立している", () => {
    const sceneA = createTestScene();
    const sceneB = createTestScene();
    setGamePhase(sceneA, "day01_morning");

    expect(getGamePhase(sceneA)).toBe("day01_morning");
    expect(getGamePhase(sceneB)).toBe("opening");
  });

  describe("getObjectiveForPhase", () => {
    test("openingでは目的は空文字（まだ自由行動が始まっていないため）", () => {
      expect(getObjectiveForPhase("opening")).toBe("");
    });

    test("day01_morningでは共有スペースへの挨拶が目的になる", () => {
      expect(getObjectiveForPhase("day01_morning")).toBe("共有スペースに行って、みんなに挨拶しよう");
    });

    test("day01_morning_meeting_doneでは時間研究室へ行くことが目的になる", () => {
      expect(getObjectiveForPhase("day01_morning_meeting_done")).toBe("ヒカリの時間研究室に行こう");
    });

    test("day01_timelab_doneではユウジを呼んでくることが目的になる", () => {
      expect(getObjectiveForPhase("day01_timelab_done")).toBe("開発室にいるユウジを呼んでこよう");
    });

    test("day01_timelab_waiting_for_saveでは目的は空文字（代わりに操作ガイドを表示するため）", () => {
      expect(getObjectiveForPhase("day01_timelab_waiting_for_save")).toBe("");
    });

    test("day01_investigation_waiting_for_saveでは目的は空文字（代わりに操作ガイドを表示するため）", () => {
      expect(getObjectiveForPhase("day01_investigation_waiting_for_save")).toBe("");
    });

    test("day01_corneredでは目的は空文字（詰んでいる状態のため）", () => {
      expect(getObjectiveForPhase("day01_cornered")).toBe("");
    });
  });

  describe("isMovementLocked", () => {
    test("セーブ必須待ち・day01_corneredは移動ロック状態である", () => {
      expect(isMovementLocked("day01_timelab_waiting_for_save")).toBe(true);
      expect(isMovementLocked("day01_investigation_waiting_for_save")).toBe(true);
      expect(isMovementLocked("day01_cornered")).toBe(true);
    });

    test("それ以外のフェーズは移動ロック状態ではない", () => {
      expect(isMovementLocked("opening")).toBe(false);
      expect(isMovementLocked("day01_morning")).toBe(false);
      expect(isMovementLocked("day01_morning_meeting_done")).toBe(false);
      expect(isMovementLocked("day01_timelab_done")).toBe(false);
      expect(isMovementLocked("day01_investigation_done")).toBe(false);
    });
  });

  describe("getMovementLockedGuideText", () => {
    test("セーブ必須待ちのフェーズでは「セーブ」を案内する", () => {
      expect(getMovementLockedGuideText("day01_timelab_waiting_for_save")).toBe(
        "Enterキーでメニューを開き、「セーブ」を選ぼう",
      );
      expect(getMovementLockedGuideText("day01_investigation_waiting_for_save")).toBe(
        "Enterキーでメニューを開き、「セーブ」を選ぼう",
      );
    });

    test("day01_corneredでは「タイムマシン起動」を案内する", () => {
      expect(getMovementLockedGuideText("day01_cornered")).toBe(
        "Enterキーでメニューを開き、「タイムマシン起動」を選ぼう",
      );
    });

    test("移動ロックされていないフェーズでは空文字を返す", () => {
      expect(getMovementLockedGuideText("opening")).toBe("");
      expect(getMovementLockedGuideText("day01_morning")).toBe("");
    });
  });

  describe("isDistortionWaveCounterVisible", () => {
    test("Day1は全フェーズを通して非表示（ミライ自身はまだ計測する手段を持っていないため）", () => {
      expect(isDistortionWaveCounterVisible("opening")).toBe(false);
      expect(isDistortionWaveCounterVisible("day01_morning")).toBe(false);
      expect(isDistortionWaveCounterVisible("day01_morning_meeting_done")).toBe(false);
      expect(isDistortionWaveCounterVisible("day01_timelab_waiting_for_save")).toBe(false);
      expect(isDistortionWaveCounterVisible("day01_timelab_done")).toBe(false);
      expect(isDistortionWaveCounterVisible("day01_corridor_encounter_done")).toBe(false);
      expect(isDistortionWaveCounterVisible("day01_cornered")).toBe(false);
    });
  });

  describe("isEnemySpawningEnabled", () => {
    test("day1.mdのシーン4〜9（一連のチュートリアルイベント中）は自然出現を許可しない", () => {
      expect(isEnemySpawningEnabled("day01_timelab_done")).toBe(false);
      expect(isEnemySpawningEnabled("day01_corridor_encounter_done")).toBe(false);
      expect(isEnemySpawningEnabled("day01_yuji_checking_corridor")).toBe(false);
      expect(isEnemySpawningEnabled("day01_yuji_report_done")).toBe(false);
      expect(isEnemySpawningEnabled("day01_investigation_in_progress")).toBe(false);
      expect(isEnemySpawningEnabled("day01_investigation_waiting_for_save")).toBe(false);
      expect(isEnemySpawningEnabled("day01_investigation_done")).toBe(false);
      expect(isEnemySpawningEnabled("day01_hikari_change_noticed")).toBe(false);
    });

    test("day01_corneredに達した以降は自然出現を許可する", () => {
      expect(isEnemySpawningEnabled("day01_cornered")).toBe(true);
    });

    test("Day1序盤（opening〜day01_morning系）も自然出現を許可しない", () => {
      expect(isEnemySpawningEnabled("opening")).toBe(false);
      expect(isEnemySpawningEnabled("day01_morning")).toBe(false);
      expect(isEnemySpawningEnabled("day01_morning_meeting_done")).toBe(false);
      expect(isEnemySpawningEnabled("day01_timelab_waiting_for_save")).toBe(false);
    });
  });

  describe("isYujiAccompanyingMirai", () => {
    test("ユウジがまだ開発室にいる段階（北廊下での確認を含む）は同行していない", () => {
      expect(isYujiAccompanyingMirai("day01_corridor_encounter_done")).toBe(false);
      expect(isYujiAccompanyingMirai("day01_yuji_checking_corridor")).toBe(false);
    });

    test("開発室での報告を終えた（day01_yuji_report_done）以降、day01_corneredまで同行する", () => {
      expect(isYujiAccompanyingMirai("day01_yuji_report_done")).toBe(true);
      expect(isYujiAccompanyingMirai("day01_investigation_in_progress")).toBe(true);
      expect(isYujiAccompanyingMirai("day01_investigation_waiting_for_save")).toBe(true);
      expect(isYujiAccompanyingMirai("day01_investigation_done")).toBe(true);
      expect(isYujiAccompanyingMirai("day01_hikari_change_noticed")).toBe(true);
      expect(isYujiAccompanyingMirai("day01_cornered")).toBe(true);
    });

    test("それ以外のフェーズ（まだシーン4以前）は同行していない", () => {
      expect(isYujiAccompanyingMirai("day01_morning")).toBe(false);
      expect(isYujiAccompanyingMirai("day01_timelab_done")).toBe(false);
    });
  });

  describe("isHikariAccompanyingMirai", () => {
    test("ヒカリがまだ時間研究室にいる段階（ユウジと合流する前）は同行していない", () => {
      expect(isHikariAccompanyingMirai("day01_yuji_report_done")).toBe(false);
    });

    test("ユウジと合流し会話が始まった（day01_investigation_in_progress）以降、day01_corneredまで同行する", () => {
      expect(isHikariAccompanyingMirai("day01_investigation_in_progress")).toBe(true);
      expect(isHikariAccompanyingMirai("day01_investigation_waiting_for_save")).toBe(true);
      expect(isHikariAccompanyingMirai("day01_investigation_done")).toBe(true);
      expect(isHikariAccompanyingMirai("day01_hikari_change_noticed")).toBe(true);
      expect(isHikariAccompanyingMirai("day01_cornered")).toBe(true);
    });

    test("それ以外のフェーズは同行していない", () => {
      expect(isHikariAccompanyingMirai("day01_morning")).toBe(false);
      expect(isHikariAccompanyingMirai("day01_timelab_done")).toBe(false);
    });
  });
});
