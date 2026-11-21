import { describe, expect, test } from "vitest";
import { createTestScene } from "./testScene";
import {
  getGamePhase,
  getObjectiveForPhase,
  isWaitingForMandatorySave,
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
  });

  describe("isWaitingForMandatorySave", () => {
    test("day01_timelab_waiting_for_saveはセーブ必須待ち状態である", () => {
      expect(isWaitingForMandatorySave("day01_timelab_waiting_for_save")).toBe(true);
    });

    test("それ以外のフェーズはセーブ必須待ち状態ではない", () => {
      expect(isWaitingForMandatorySave("opening")).toBe(false);
      expect(isWaitingForMandatorySave("day01_morning")).toBe(false);
      expect(isWaitingForMandatorySave("day01_morning_meeting_done")).toBe(false);
      expect(isWaitingForMandatorySave("day01_timelab_done")).toBe(false);
    });
  });
});
