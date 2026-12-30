import { describe, expect, it } from "vitest";
import { createTestScene } from "./testScene";
import {
  getChapter3Hint,
  markSaeMemoryChecked,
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
import { unlockMemory } from "../memory";
import { getRoomPresenceIfPresent } from "../../phase/characterPresence";
import { isTimeTravelMenuItemVisible } from "../../phase/gamePhase";

function capture(scene: ReturnType<typeof createTestScene>) {
  scene.registry.set("savesThisLoop", (scene.registry.get("savesThisLoop") ?? 0) + 1);
  return recordChapter3Capture(scene);
}

describe("チャプター3の状態キャプチャ", () => {
  it("チャプター3に入ってから3回目のキャプチャで、ミライが歪曲波の増加に気づく", () => {
    const scene = createTestScene();
    expect(capture(scene).miraiNoticed).toBe(false);
    capture(scene);
    startNextChapter3Loop(scene, false);
    scene.registry.set("savesThisLoop", 0);
    expect(capture(scene).miraiNoticed).toBe(true);
    expect(capture(scene).miraiNoticed).toBe(false);
    expect(hasNoticedCaptureRaisesWave(scene)).toBe(true);
  });

  it("1周で9回キャプチャすると台詞が聞き取れなくなり、世界崩壊で終わる。気づきは1回だけ", () => {
    const scene = createTestScene();
    const garbled = Array.from({ length: 11 }, () => {
      capture(scene);
      return isSpeechGarbledThisLoop(scene);
    });
    expect(garbled).toEqual([false, false, false, false, false, false, false, false, true, false, false]);
    expect(noticeGarbledSpeechIfFirst(scene)).toBe(true);
    expect(noticeGarbledSpeechIfFirst(scene)).toBe(false);
  });
  it("世界崩壊した周から初めて朝に戻ったときだけ、崩壊から戻った反応になる", () => {
    const scene = createTestScene();
    expect(startNextChapter3Loop(scene, false)).toEqual({ isFirstReturn: true, isFirstReturnFromCollapse: false });
    expect(startNextChapter3Loop(scene, true)).toEqual({ isFirstReturn: false, isFirstReturnFromCollapse: true });
    expect(startNextChapter3Loop(scene, true).isFirstReturnFromCollapse).toBe(false);
  });
  it("1周で10回キャプチャすると世界崩壊になり、累積回数は巻き戻しをまたいで残る", () => {
    const scene = createTestScene();
    const results = Array.from({ length: 11 }, () => capture(scene).worldCollapsed);
    expect(results.indexOf(true)).toBe(9);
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
    scene.registry.set("savesThisLoop", 10);
    expect(isWorldCollapsedThisLoop(scene)).toBe(true);
  });
});

describe("チャプター3のヒント", () => {
  it("最初はサエの記憶の確認を促し、その後は残りの必須の記憶を1つずつ勧める", () => {
    const scene = createTestScene();
    expect(getChapter3Hint(scene)).toContain("「記憶を確認」でサエを見てみよう");
    markSaeMemoryChecked(scene);
    expect(getChapter3Hint(scene)).toBe("目標：サエの鍵マークの記憶を解放しよう");
    unlockMemory(scene, "staff", "sae-8");
    expect(getChapter3Hint(scene)).toBe("おすすめ：歪曲波が150以上になったら、サエに話しかけてみよう");
    setDistortionWave(scene, 150);
    expect(getChapter3Hint(scene)).toBe("おすすめ：サエに話しかけてみよう");
    markSaeRequested(scene);
    expect(getChapter3Hint(scene)).toBe("おすすめ：サエに頼まれたとおり、空間研究室のナオキの様子を見に行こう");
    setFirstShadowStage(scene, "done");
    expect(getChapter3Hint(scene)).toBe("おすすめ：また影が出たら、ナオキに様子を伝えよう");
    recordChaseStart(scene, 2);
    noticeShadowIncreaseIfPending(scene);
    expect(getChapter3Hint(scene)).toBe("おすすめ：影が増えていたことを、ナオキに伝えよう");
    unlockMemory(scene, "staff", "naoki-7");
    expect(getChapter3Hint(scene)).toBe("おすすめ：歪曲波が450に達したら、メニューからタイムマシンを起動して朝に戻ってみよう");
    unlockMemory(scene, "staff", "mirai-7");
    expect(getChapter3Hint(scene)).toBe("おすすめ：タイムマシンで朝に戻り、会議で記憶を共有しよう");
  });
});

describe("ナオキと話す条件", () => {
  it("影2体以上に追われ、逃げ切った後に1回だけ気づく", () => {
    const scene = createTestScene();
    recordChaseStart(scene, 1);
    expect(noticeShadowIncreaseIfPending(scene)).toBe(0);
    recordChaseStart(scene, 3);
    expect(noticeShadowIncreaseIfPending(scene)).toBe(3);
    expect(noticeShadowIncreaseIfPending(scene)).toBe(0);
    recordChaseStart(scene, 2);
    expect(noticeShadowIncreaseIfPending(scene)).toBe(0);
  });
});

describe("チャプター3のタイムマシン", () => {
  it("歪曲波が450に達したときだけ、メニューに出してミライが1回気づく", () => {
    const scene = createTestScene();
    setDistortionWave(scene, 449);
    expect(isTimeTravelMenuItemVisible("chapter3_morning", 449)).toBe(false);
    expect(noticeTimeMachineIfReady(scene)).toBe(false);
    setDistortionWave(scene, 450);
    expect(isTimeTravelMenuItemVisible("chapter3_morning", 450)).toBe(true);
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
