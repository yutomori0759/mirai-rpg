import { describe, expect, it } from "vitest";
import { createTestScene } from "../../systems/tests/testScene";
import { CHARACTER_PRESENCE_BY_PHASE } from "../characterPresence";
import {
  getCalendarDateLabel,
  getDefaultLoopNo,
  getGamePhase,
  getMovementLockedGuideText,
  getObjectiveForPhase,
  isAutoplayPhase,
  isDistortionWaveCounterVisible,
  isDoorLocked,
  isEnemySpawningEnabled,
  isMovementLocked,
  setGamePhase,
  type GamePhase,
} from "../gamePhase";
const ALL_PHASES = Object.keys(CHARACTER_PRESENCE_BY_PHASE) as GamePhase[];
describe("ゲームの進行フェーズ", () => {
  it("最初はopeningで、シーンごとのregistryに記録する", () => {
    const scene = createTestScene();
    expect(getGamePhase(scene)).toBe("opening");
    setGamePhase(scene, "chapter1_morning");
    expect(getGamePhase(scene)).toBe("chapter1_morning");
    expect(getGamePhase(createTestScene())).toBe("opening");
  });
  it("移動を止めるフェーズでは、目的欄の代わりに操作の案内を出す（自動進行は案内も出さない）", () => {
    for (const phase of ALL_PHASES.filter(isMovementLocked)) {
      expect(getObjectiveForPhase(phase), phase).toBe("");
      expect(getMovementLockedGuideText(phase) !== "", phase).toBe(!isAutoplayPhase(phase));
    }
    expect(getMovementLockedGuideText("chapter1_timelab_waiting_for_save")).toContain("「セーブ」");
    expect(getMovementLockedGuideText("chapter1_cornered")).toContain("「タイムマシン起動」");
  });
  it("自動進行の間は移動できず、チャプター3からは自由に動ける", () => {
    for (const phase of ["chapter2_morning_meeting_done", "chapter2_evening_meeting", "chapter2_bedtime", "chapter2_next_morning"] as const) {
      expect(isAutoplayPhase(phase), phase).toBe(true);
    }
    expect(isMovementLocked("chapter3_morning")).toBe(false);
  });
  it("歪曲波の表示はチャプター3から（チャプター2シーン13で計測パーツを付けた後）", () => {
    for (const phase of ALL_PHASES) {
      expect(isDistortionWaveCounterVisible(phase), phase).toBe(/^chapter[34]/.test(phase));
    }
  });
  it("影が自然に出るのは、チャプター1で追い詰められた後と、チャプター3・4の自由行動だけ", () => {
    expect(ALL_PHASES.filter(isEnemySpawningEnabled)).toEqual(["chapter1_cornered", "chapter3_morning", "chapter4_morning"]);
  });
  it("日付はチャプター2の就寝の後から3月3日、周回はチャプター2から2周目", () => {
    expect(getCalendarDateLabel("chapter2_bedtime")).toBe("2445.03.02");
    expect(getCalendarDateLabel("chapter2_next_morning")).toBe("2445.03.03");
    expect(getCalendarDateLabel("chapter3_morning")).toBe("2445.03.03");
    expect(getCalendarDateLabel("chapter4_morning")).toBe("2445.03.03");
    expect(getDefaultLoopNo("chapter1_cornered")).toBe(1);
    expect(getDefaultLoopNo("chapter2_morning")).toBe(2);
    expect(getDefaultLoopNo("chapter3_morning")).toBe(2);
  });
  it("チャプター1の間だけ、空間研究室の扉に鍵がかかる", () => {
    expect(isDoorLocked("SpaceLabScene", "chapter1_morning")).toBe(true);
    expect(isDoorLocked("SpaceLabScene", "chapter1_cornered")).toBe(true);
    expect(isDoorLocked("SpaceLabScene", "chapter3_morning")).toBe(false);
    expect(isDoorLocked("TimeLabScene", "chapter1_morning")).toBe(false);
  });
});
