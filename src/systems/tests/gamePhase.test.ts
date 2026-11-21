import { describe, expect, test } from "vitest";
import { createTestScene } from "./testScene";
import { getGamePhase, setGamePhase } from "../gamePhase";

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
});
