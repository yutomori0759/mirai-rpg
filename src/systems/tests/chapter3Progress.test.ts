import { describe, expect, it } from "vitest";
import { createTestScene } from "./testScene";
import {
  getChapter3Hint,
  markRequiredMemoryChecked,
  getWorldCollapseCount,
  hasNoticedCaptureRaisesWave,
  isWorldCollapsedThisLoop,
  isSpeechGarbledThisLoop,
  noticeGarbledSpeechIfFirst,
  noticeTimeMachineIfReady,
  recordChapter3Capture,
  noticeShadowIncreaseIfPending,
  recordChaseStart,
  startNextChapter3Loop,
  markSaeRequested,
  setFirstShadowStage,
} from "../chapter3Progress";
import { setDistortionWave } from "../distortionWave";
import { CAPTURE_BREAKDOWN_STAGE_COUNTS, CAPTURES_UNTIL_MIRAI_NOTICES, SAE_TALK_WAVE_THRESHOLD, SHADOW_COUNT_FOR_NAOKI_NOTICE, TIME_MACHINE_WAVE_THRESHOLD } from "../gameBalance";
import { unlockMemory } from "../memory";
import { getRoomPresenceIfPresent } from "../../phase/characterPresence";
import { isTimeTravelMenuItemVisible } from "../../phase/gamePhase";

const [, GARBLED_SPEECH_CAPTURES, WORLD_COLLAPSE_CAPTURES] = CAPTURE_BREAKDOWN_STAGE_COUNTS;
function capture(scene: ReturnType<typeof createTestScene>) {
  scene.registry.set("savesThisLoop", (scene.registry.get("savesThisLoop") ?? 0) + 1);
  return recordChapter3Capture(scene);
}

describe("チャプター3の状態キャプチャ", () => {
  it("チャプター3に入ってから決まった回数目のキャプチャで、ミライが歪曲波の増加に気づく（周回をまたいで数える）", () => {
    const scene = createTestScene();
    for (let i = 1; i < CAPTURES_UNTIL_MIRAI_NOTICES; i++) {
      expect(capture(scene).miraiNoticed).toBe(false);
      startNextChapter3Loop(scene, false);
      scene.registry.set("savesThisLoop", 0);
    }
    expect(capture(scene).miraiNoticed).toBe(true);
    expect(capture(scene).miraiNoticed).toBe(false);
    expect(hasNoticedCaptureRaisesWave(scene)).toBe(true);
  });

  it("崩壊の手前の回数から台詞が聞き取れなくなり、世界崩壊で終わる。気づきは1回だけ", () => {
    const scene = createTestScene();
    const garbled = Array.from({ length: WORLD_COLLAPSE_CAPTURES + 1 }, (_, i) => {
      capture(scene);
      return [i + 1, isSpeechGarbledThisLoop(scene)] as const;
    });
    expect(garbled.filter(([, isGarbled]) => isGarbled).map(([count]) => count))
      .toEqual(Array.from({ length: WORLD_COLLAPSE_CAPTURES - GARBLED_SPEECH_CAPTURES }, (_, i) => GARBLED_SPEECH_CAPTURES + i));
    expect(noticeGarbledSpeechIfFirst(scene)).toBe(true);
    expect(noticeGarbledSpeechIfFirst(scene)).toBe(false);
  });
  it("世界崩壊した周から初めて朝に戻ったときだけ、崩壊から戻った反応になる", () => {
    const scene = createTestScene();
    expect(startNextChapter3Loop(scene, false)).toEqual({ isFirstReturn: true, isFirstReturnFromCollapse: false });
    expect(startNextChapter3Loop(scene, true)).toEqual({ isFirstReturn: false, isFirstReturnFromCollapse: true });
    expect(startNextChapter3Loop(scene, true).isFirstReturnFromCollapse).toBe(false);
  });
  it("1周のキャプチャが崩壊の回数に達すると世界崩壊になり、累積回数は巻き戻しをまたいで残る", () => {
    const scene = createTestScene();
    const results = Array.from({ length: WORLD_COLLAPSE_CAPTURES + 1 }, () => capture(scene).worldCollapsed);
    expect(results.indexOf(true) + 1).toBe(WORLD_COLLAPSE_CAPTURES);
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(isWorldCollapsedThisLoop(scene)).toBe(true);
    // 朝に戻ると1周のセーブ回数が0になり、崩壊も解ける（BaseGameplayScene.rewindTime）。
    startNextChapter3Loop(scene, false);
    scene.registry.set("savesThisLoop", 0);
    expect(isWorldCollapsedThisLoop(scene)).toBe(false);
    expect(getWorldCollapseCount(scene)).toBe(1);
  });

  it("崩壊した後のセーブをロードすると、崩壊した状態に戻る", () => {
    const scene = createTestScene();
    scene.registry.set("savesThisLoop", WORLD_COLLAPSE_CAPTURES);
    expect(isWorldCollapsedThisLoop(scene)).toBe(true);
  });
});

describe("チャプター3のヒント", () => {
  it("最初は鍵マークの記憶の確認を促し、その後は残りの必須の記憶を1つずつ勧める", () => {
    const scene = createTestScene();
    expect(getChapter3Hint(scene)).toContain("研究内容から「歪曲波」を見てみよう");
    markRequiredMemoryChecked(scene);
    expect(getChapter3Hint(scene)).toBe("目標：歪曲波の鍵マークの記憶を解放しよう");
    unlockMemory(scene, "wave-2");
    expect(getChapter3Hint(scene)).toBe("おすすめ：歪曲波が溜まってきたら、サエに話しかけてみよう");
    setDistortionWave(scene, SAE_TALK_WAVE_THRESHOLD);
    expect(getChapter3Hint(scene)).toBe("おすすめ：サエに話しかけてみよう");
    markSaeRequested(scene);
    expect(getChapter3Hint(scene)).toBe("おすすめ：サエに頼まれたとおり、空間研究室のナオキの様子を見に行こう");
    setFirstShadowStage(scene, "done");
    expect(getChapter3Hint(scene)).toBe("おすすめ：また影が出たら、ナオキに様子を伝えよう");
    recordChaseStart(scene, SHADOW_COUNT_FOR_NAOKI_NOTICE);
    noticeShadowIncreaseIfPending(scene);
    expect(getChapter3Hint(scene)).toBe("おすすめ：影が増えていたことを、ナオキに伝えよう");
    unlockMemory(scene, "shadow-3");
    expect(getChapter3Hint(scene)).toBe("おすすめ：タイムマシンを起動してみよう");
    unlockMemory(scene, "time-3");
    expect(getChapter3Hint(scene)).toBe("おすすめ：タイムマシンで朝に戻り、会議で記憶を共有しよう");
  });
});

describe("ナオキと話す条件", () => {
  it("決まった体数以上の影に追われ、逃げ切った後に1回だけ気づく（追ってきた数を覚えている）", () => {
    const scene = createTestScene();
    recordChaseStart(scene, SHADOW_COUNT_FOR_NAOKI_NOTICE - 1);
    expect(noticeShadowIncreaseIfPending(scene)).toBe(0);
    recordChaseStart(scene, SHADOW_COUNT_FOR_NAOKI_NOTICE + 1);
    expect(noticeShadowIncreaseIfPending(scene)).toBe(SHADOW_COUNT_FOR_NAOKI_NOTICE + 1);
    expect(noticeShadowIncreaseIfPending(scene)).toBe(0);
    recordChaseStart(scene, SHADOW_COUNT_FOR_NAOKI_NOTICE);
    expect(noticeShadowIncreaseIfPending(scene)).toBe(0);
  });
});

describe("チャプター3のタイムマシン", () => {
  it("タイムマシンを起動できる量に達したときだけ、メニューに出してミライが1回気づく", () => {
    const scene = createTestScene();
    setDistortionWave(scene, TIME_MACHINE_WAVE_THRESHOLD - 1);
    expect(isTimeTravelMenuItemVisible("chapter3_morning", TIME_MACHINE_WAVE_THRESHOLD - 1)).toBe(false);
    expect(noticeTimeMachineIfReady(scene)).toBe(false);
    setDistortionWave(scene, TIME_MACHINE_WAVE_THRESHOLD);
    expect(isTimeTravelMenuItemVisible("chapter3_morning", TIME_MACHINE_WAVE_THRESHOLD)).toBe(true);
    expect(noticeTimeMachineIfReady(scene)).toBe(true);
    expect(noticeTimeMachineIfReady(scene)).toBe(false);
  });
});

describe("共有した必須の記憶の数による配置", () => {
  it("1つでサエが時間研究室へ、2つでナオキが共有スペースへ移る", () => {
    expect(getRoomPresenceIfPresent("chapter3_morning", "sae", "OldLabScene", 0)).not.toBeNull();
    expect(getRoomPresenceIfPresent("chapter3_morning", "sae", "TimeLabScene", 1)).not.toBeNull();
    expect(getRoomPresenceIfPresent("chapter3_morning", "naoki", "SpaceLabScene", 1)).not.toBeNull();
    expect(getRoomPresenceIfPresent("chapter3_morning", "naoki", "SharedSpaceScene", 2)).not.toBeNull();
  });
});
