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
