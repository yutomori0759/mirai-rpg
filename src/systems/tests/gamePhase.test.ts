import { describe, expect, it } from "vitest";
import {
  getCalendarDateLabel,
  getDefaultLoopNo,
  isAutoplayPhase,
  isDistortionWaveCounterVisible,
  isMovementLocked,
} from "../../phase/gamePhase";

describe("チャプター2の終盤のフェーズ", () => {
  it("歪曲波はシーン13の会議が終わるまで表示しない", () => {
    expect(isDistortionWaveCounterVisible("chapter2_morning")).toBe(false);
    expect(isDistortionWaveCounterVisible("chapter2_next_morning")).toBe(false);
    expect(isDistortionWaveCounterVisible("chapter3_morning")).toBe(true);
  });

  it("就寝の後から日付が3月3日になる", () => {
    expect(getCalendarDateLabel("chapter1_morning")).toBe("2445.03.02");
    expect(getCalendarDateLabel("chapter2_bedtime")).toBe("2445.03.02");
    expect(getCalendarDateLabel("chapter2_next_morning")).toBe("2445.03.03");
    expect(getCalendarDateLabel("chapter3_morning")).toBe("2445.03.03");
  });

  it("自動進行の間は移動できず、チャプター3からは自由に動ける", () => {
    for (const phase of ["chapter2_morning_meeting_done", "chapter2_evening_meeting", "chapter2_bedtime", "chapter2_next_morning"] as const) {
      expect(isAutoplayPhase(phase)).toBe(true);
      expect(isMovementLocked(phase)).toBe(true);
    }
    expect(isAutoplayPhase("chapter3_morning")).toBe(false);
    expect(isMovementLocked("chapter3_morning")).toBe(false);
  });

  it("チャプター3は2周目のまま続く", () => {
    expect(getDefaultLoopNo("opening")).toBe(1);
    expect(getDefaultLoopNo("chapter1_cornered")).toBe(1);
    expect(getDefaultLoopNo("chapter2_morning")).toBe(2);
    expect(getDefaultLoopNo("chapter3_morning")).toBe(2);
  });
});

describe("空間研究室の立入禁止と、調べたときの文", () => {
  it("チャプター1の間だけ、空間研究室の扉に鍵がかかる", async () => {
    const { isDoorLocked } = await import("../../phase/gamePhase");
    expect(isDoorLocked("SpaceLabScene", "chapter1_morning")).toBe(true);
    expect(isDoorLocked("SpaceLabScene", "chapter1_cornered")).toBe(true);
    expect(isDoorLocked("SpaceLabScene", "chapter3_morning")).toBe(false);
    expect(isDoorLocked("TimeLabScene", "chapter1_morning")).toBe(false);
  });

  it("計測器の文が、歪曲波が出る前・チャプター1・それ以降で変わる", async () => {
    const { getExamineMessages } = await import("../../phase/examineMessages");
    const base = ["base"];
    expect(getExamineMessages("timeLab", "scanner", base, "chapter1_morning")[0]).toContain("ゼロのまま");
    expect(getExamineMessages("timeLab", "scanner", base, "chapter1_timelab_done")[0]).toContain("今日は動いてる");
    expect(getExamineMessages("timeLab", "scanner", base, "chapter3_morning")[0]).toContain("パーツの表示");
    expect(getExamineMessages("timeLab", "checklist", base, "chapter3_morning")).toBe(base);
  });
});
