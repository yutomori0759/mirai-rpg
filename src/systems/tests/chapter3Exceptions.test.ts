import { describe, expect, it } from "vitest";
import { createTestScene, rewindChapter3Loop } from "./testScene";
import type { BaseGameplayScene } from "../../scenes/BaseGameplayScene";
import { getChapter3TalkEvent } from "../../events/chapter3Loop";
import { SAE_AFTER_REQUEST_LINES, SAE_REPEAT_REQUEST_LINES, SAE_REQUEST_LINES, SAE_WAVE_PATTERN_LINES } from "../../events/chapter3Dialogues";
import {
  getChapter3Hint,
  getFirstShadowStage,
  isWaitingForRequiredMemoryCheck,
  isFirstRequiredMemoryGroup,
  canSaveNow,
  captureIfChapter3HasNoSave,
  markRequiredMemoryChecked,
  hasSaeRequestedThisLoop,
  markSaeRequested,
  resetChaseAfterLoad,
  setFirstShadowStage,
} from "../chapter3Progress";
import { setDistortionWave } from "../distortionWave";
import { CAPTURE_BREAKDOWN_STAGE_COUNTS, ENEMY_COUNT_WAVE_THRESHOLDS, SAE_TALK_WAVE_THRESHOLD, TIME_MACHINE_WAVE_THRESHOLD } from "../gameBalance";
const WORLD_COLLAPSE_CAPTURES = CAPTURE_BREAKDOWN_STAGE_COUNTS[2];
import { getTargetEnemyCount, shouldSpawnEnemyOnMove } from "../enemies";
import { unlockMemory } from "../memory";
import { hasSaveSnapshot, loadSnapshot, saveSnapshot, savesThisLoop } from "../saveData";
import { setGamePhase } from "../../phase/gamePhase";
function createChapter3Scene() {
  const scene = createTestScene();
  setGamePhase(scene, "chapter3_morning");
  return scene;
}
const talk = (scene: ReturnType<typeof createTestScene>, npcName: string) =>
  getChapter3TalkEvent(scene as unknown as BaseGameplayScene, npcName);
describe("最初の影（空間研究室の固定イベント）", () => {
  it("報告を終えるまでは、影が自然には出ない", () => {
    const scene = createChapter3Scene();
    setDistortionWave(scene, ENEMY_COUNT_WAVE_THRESHOLDS[1]);
    for (const stage of ["none", "chasing", "returning", "unreported"] as const) {
      setFirstShadowStage(scene, stage);
      expect(getTargetEnemyCount(scene)).toBe(0);
      expect(shouldSpawnEnemyOnMove(scene)).toBe(false);
    }
    setFirstShadowStage(scene, "done");
    expect(getTargetEnemyCount(scene)).toBe(2);
  });
  it("世界崩壊中で報告できなかった影は、次の周でやり直す。報告済みならやり直さない", async () => {
    const scene = createChapter3Scene();
    setFirstShadowStage(scene, "unreported");
    await rewindChapter3Loop(scene);
    expect(getFirstShadowStage(scene)).toBe("none");
    setFirstShadowStage(scene, "returning");
    await rewindChapter3Loop(scene);
    expect(getFirstShadowStage(scene)).toBe("none");
    setFirstShadowStage(scene, "done");
    await rewindChapter3Loop(scene);
    expect(getFirstShadowStage(scene)).toBe("done");
  });
  it("逃げている途中のセーブをロードすると最初からになり、戻る途中ならそのまま続く", () => {
    const scene = createChapter3Scene();
    setFirstShadowStage(scene, "chasing");
    saveSnapshot(scene, 0, 0);
    setFirstShadowStage(scene, "done");
    loadSnapshot(scene, 0);
    resetChaseAfterLoad(scene);
    expect(getFirstShadowStage(scene)).toBe("none");
    setFirstShadowStage(scene, "returning");
    resetChaseAfterLoad(scene);
    expect(getFirstShadowStage(scene)).toBe("returning");
  });
});
describe("チャプター3の始まりの移動ロック（歪曲波の記憶を見るまで）", () => {
  it("鍵マークの記憶を見るまで動けず、見た後や記憶を解放済みなら動ける", () => {
    const scene = createChapter3Scene();
    expect(isWaitingForRequiredMemoryCheck(scene)).toBe(true);
    markRequiredMemoryChecked(scene);
    expect(isWaitingForRequiredMemoryCheck(scene)).toBe(false);
    const unlocked = createChapter3Scene();
    unlockMemory(unlocked, "wave-2");
    expect(isWaitingForRequiredMemoryCheck(unlocked)).toBe(false);
    const chapter2 = createTestScene();
    setGamePhase(chapter2, "chapter2_next_morning");
    expect(isWaitingForRequiredMemoryCheck(chapter2)).toBe(false);
  });
  it("チャプター1・2の記憶を解放済みで始まっても、歪曲波の記憶を見るまで動けない", () => {
    const scene = createChapter3Scene();
    for (const id of ["wave-1", "time-1", "time-2", "shadow-1", "sae-2", "hikari-2"]) unlockMemory(scene, id);
    expect(isWaitingForRequiredMemoryCheck(scene)).toBe(true);
    expect(canSaveNow(scene)).toBe(false);
  });
  it("チャプター3の最初の状態キャプチャをロードしても、まだ動けないまま", () => {
    const scene = createChapter3Scene();
    saveSnapshot(scene, 0, 0, "eventRefresh");
    markRequiredMemoryChecked(scene);
    loadSnapshot(scene, 0);
    expect(isWaitingForRequiredMemoryCheck(scene)).toBe(true);
  });
  it("研究内容の歪曲波を開いたときだけ解き、時間制御や影では解かない", () => {
    expect(isFirstRequiredMemoryGroup("wave")).toBe(true);
    expect(isFirstRequiredMemoryGroup("time")).toBe(false);
    expect(isFirstRequiredMemoryGroup("shadow")).toBe(false);
    expect(isFirstRequiredMemoryGroup("sae")).toBe(false);
  });
  it("動けない間はセーブできず、記憶を見た後はできる", () => {
    const scene = createChapter3Scene();
    expect(canSaveNow(scene)).toBe(false);
    markRequiredMemoryChecked(scene);
    expect(canSaveNow(scene)).toBe(true);
  });
});
describe("チャプター3でセーブが1つもないとき", () => {
  it("自由行動に入った時点の状態を記録し、すでにあるセーブは上書きしない", () => {
    const scene = createChapter3Scene();
    captureIfChapter3HasNoSave(scene, 4, 5);
    expect(hasSaveSnapshot(scene)).toBe(true);
    expect(savesThisLoop(scene)).toBe(0);
    captureIfChapter3HasNoSave(scene, 9, 9);
    expect(loadSnapshot(scene, 0)).toMatchObject({ spawnGridX: 4, spawnGridY: 5 });
    const chapter1 = createTestScene();
    setGamePhase(chapter1, "chapter1_morning");
    captureIfChapter3HasNoSave(chapter1, 0, 0);
    expect(hasSaveSnapshot(chapter1)).toBe(false);
  });
});
describe("サエの依頼", () => {
  it("最初の影をまだ見ていなければ、サエの会話の最後に空間研究室への依頼を付ける", () => {
    const scene = createChapter3Scene();
    setDistortionWave(scene, SAE_TALK_WAVE_THRESHOLD - 1);
    expect(talk(scene, "サエ")).toBeNull();
    setDistortionWave(scene, SAE_TALK_WAVE_THRESHOLD);
    expect(talk(scene, "サエ")?.lines).toEqual([...SAE_WAVE_PATTERN_LINES, ...SAE_REQUEST_LINES]);
  });
  it("サエより先に最初の影を見ていたら、依頼は付けない", () => {
    const scene = createChapter3Scene();
    setDistortionWave(scene, SAE_TALK_WAVE_THRESHOLD);
    setFirstShadowStage(scene, "done");
    expect(talk(scene, "サエ")?.lines).toEqual(SAE_WAVE_PATTERN_LINES);
  });
  it("記憶を解放した後の周では、短い依頼を1周に1回だけ流し、頼んだ後は様子を見てきたかを聞く", async () => {
    const scene = createChapter3Scene();
    setDistortionWave(scene, SAE_TALK_WAVE_THRESHOLD);
    unlockMemory(scene, "wave-2");
    expect(talk(scene, "サエ")?.lines).toBe(SAE_REPEAT_REQUEST_LINES);
    markSaeRequested(scene);
    expect(talk(scene, "サエ")?.lines).toBe(SAE_AFTER_REQUEST_LINES);
    await rewindChapter3Loop(scene);
    expect(hasSaeRequestedThisLoop(scene)).toBe(false);
    setDistortionWave(scene, SAE_TALK_WAVE_THRESHOLD);
    expect(talk(scene, "サエ")?.lines).toBe(SAE_REPEAT_REQUEST_LINES);
    setFirstShadowStage(scene, "done");
    expect(talk(scene, "サエ")).toBeNull();
  });
});
describe("世界崩壊中の会話と目的", () => {
  it("必須の記憶の会話は起きず、言葉が届かない会話になる", () => {
    const scene = createChapter3Scene();
    setDistortionWave(scene, SAE_TALK_WAVE_THRESHOLD);
    scene.registry.set("savesThisLoop", WORLD_COLLAPSE_CAPTURES);
    const saeTalk = talk(scene, "サエ");
    expect(saeTalk?.lines).not.toContain(SAE_WAVE_PATTERN_LINES[0]);
    expect(saeTalk?.lines.every((line) => line.speakerName === "ミライ")).toBe(true);
  });
  it("目的欄は、タイムマシンを起動できる量の前後で文が変わる", () => {
    const scene = createChapter3Scene();
    scene.registry.set("savesThisLoop", WORLD_COLLAPSE_CAPTURES);
    setDistortionWave(scene, TIME_MACHINE_WAVE_THRESHOLD - 1);
    expect(getChapter3Hint(scene)).toContain("歪曲波を溜めて、朝に戻らないと");
    setDistortionWave(scene, TIME_MACHINE_WAVE_THRESHOLD);
    expect(getChapter3Hint(scene)).toContain("タイムマシンで、朝に戻らないと");
  });
});
describe("世界崩壊の回数に数えないセーブ", () => {
  it("イベントの状態キャプチャ（チャプター2シーン13の会議の最後）は数えない", () => {
    const scene = createChapter3Scene();
    saveSnapshot(scene, 0, 0, "eventRefresh");
    expect(savesThisLoop(scene)).toBe(0);
    saveSnapshot(scene, 0, 0);
    saveSnapshot(scene, 0, 0, "eventRefresh");
    expect(savesThisLoop(scene)).toBe(1);
  });
});
describe("目的の出し方", () => {
  it("影から逃げている間と戻る途中は、目的を書き換えない", async () => {
    const { getCurrentObjective } = await import("../objective");
    const scene = createChapter3Scene();
    markRequiredMemoryChecked(scene);
    unlockMemory(scene, "wave-2");
    markSaeRequested(scene);
    const before = getCurrentObjective(scene).text;
    for (const stage of ["chasing", "returning"] as const) {
      setFirstShadowStage(scene, stage);
      expect(getCurrentObjective(scene).text).toBe(before);
    }
  });
  it("チャプター3の始まり・世界崩壊・必須の記憶が揃ったときだけを節目にする", async () => {
    const { getCurrentObjective } = await import("../objective");
    const scene = createChapter3Scene();
    expect(getCurrentObjective(scene).isMilestone).toBe(true);
    markRequiredMemoryChecked(scene);
    expect(getCurrentObjective(scene).isMilestone).toBe(false);
    unlockMemory(scene, "wave-2");
    expect(getCurrentObjective(scene).isMilestone).toBe(false);
    scene.registry.set("savesThisLoop", WORLD_COLLAPSE_CAPTURES);
    expect(getCurrentObjective(scene).isMilestone).toBe(true);
    scene.registry.set("savesThisLoop", 0);
    unlockMemory(scene, "shadow-3");
    unlockMemory(scene, "time-3");
    expect(getCurrentObjective(scene).isMilestone).toBe(true);
  });
  it("チャプター1の自動の演出の最中は、直前の目的を残す", async () => {
    const { getCurrentObjective } = await import("../objective");
    const scene = createTestScene();
    setGamePhase(scene, "chapter1_timelab_done");
    const before = getCurrentObjective(scene).text;
    setGamePhase(scene, "chapter1_corridor_encounter_done");
    expect(getCurrentObjective(scene).text).toBe(before);
  });
});
describe("タイムマシンのヒント", () => {
  it("ヒカリは、タイムマシンの記憶がまだのときに1回だけ歪曲波と時間制御の話をする", async () => {
    const { HIKARI_TIME_MACHINE_HINT_LINES } = await import("../../events/chapter3Dialogues");
    const scene = createChapter3Scene();
    const first = talk(scene, "ヒカリ");
    expect(first?.lines).toBe(HIKARI_TIME_MACHINE_HINT_LINES);
    first?.onEnd?.();
    expect(talk(scene, "ヒカリ")).toBeNull();
    await rewindChapter3Loop(scene);
    expect(talk(scene, "ヒカリ")).toBeNull();
    const other = createChapter3Scene();
    unlockMemory(other, "time-3");
    expect(talk(other, "ヒカリ")).toBeNull();
  });
  it("起動できるようになったときの独り言は数値を出さず、ヒントを聞いていれば1行足す", async () => {
    const { getMiraiNoticesTimeMachineLines } = await import("../../events/chapter3Dialogues");
    const without = getMiraiNoticesTimeMachineLines(false).map((line) => line.text);
    const withHint = getMiraiNoticesTimeMachineLines(true).map((line) => line.text);
    expect(without.some((text) => /[0-9]/.test(text))).toBe(false);
    expect(withHint).toEqual([...without, "……ヒカリが言ってたとおりだ"]);
  });
});
