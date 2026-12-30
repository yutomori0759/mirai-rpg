import { describe, expect, it } from "vitest";
import { createTestScene } from "./testScene";
import {
  getChapter3Hint,
  markSaeMemoryChecked,
  getWorldCollapseCount,
  hasNoticedCaptureRaisesWave,
  isWorldCollapsedThisLoop,
  noticeTimeMachineIfReady,
  recordChapter3Capture,
  noticeShadowIncreaseIfPending,
  recordChaseStart,
  startNextChapter3Loop,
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
    startNextChapter3Loop(scene);
    scene.registry.set("savesThisLoop", 0);
    expect(capture(scene).miraiNoticed).toBe(true);
    expect(capture(scene).miraiNoticed).toBe(false);
    expect(hasNoticedCaptureRaisesWave(scene)).toBe(true);
  });

  it("1周で7回キャプチャすると世界崩壊になり、累積回数は巻き戻しをまたいで残る", () => {
    const scene = createTestScene();
    const results = Array.from({ length: 8 }, () => capture(scene).worldCollapsed);
    expect(results.indexOf(true)).toBe(6);
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(isWorldCollapsedThisLoop(scene)).toBe(true);
    // 朝に戻ると1周のセーブ回数が0になり、崩壊も解ける（BaseGameplayScene.rewindTime）。
    startNextChapter3Loop(scene);
    scene.registry.set("savesThisLoop", 0);
    expect(isWorldCollapsedThisLoop(scene)).toBe(false);
    expect(getWorldCollapseCount(scene)).toBe(1);
  });

  it("崩壊した後のセーブをロードすると、崩壊した状態に戻る", () => {
    const scene = createTestScene();
    scene.registry.set("savesThisLoop", 7);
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
    expect(getChapter3Hint(scene)).toBe("おすすめ：歪曲波が400を超えた状態で影に追われて逃げ切ったら、ナオキに話しかけてみよう");
    unlockMemory(scene, "staff", "naoki-7");
    expect(getChapter3Hint(scene)).toBe("おすすめ：歪曲波が600に達したら、メニューからタイムマシンを起動して朝に戻ってみよう");
    unlockMemory(scene, "staff", "mirai-7");
    expect(getChapter3Hint(scene)).toBe("おすすめ：タイムマシンで朝に戻り、会議で記憶を共有しよう");
  });
});

describe("ナオキと話す条件", () => {
  it("歪曲波が400を超えた状態で追われ、逃げ切った後に1回だけ気づく", () => {
    const scene = createTestScene();
    setDistortionWave(scene, 400);
    recordChaseStart(scene);
    expect(noticeShadowIncreaseIfPending(scene)).toBe(false);
    setDistortionWave(scene, 401);
    recordChaseStart(scene);
    expect(noticeShadowIncreaseIfPending(scene)).toBe(true);
    expect(noticeShadowIncreaseIfPending(scene)).toBe(false);
    recordChaseStart(scene);
    expect(noticeShadowIncreaseIfPending(scene)).toBe(false);
  });
});

describe("チャプター3のタイムマシン", () => {
  it("歪曲波が600に達したときだけ、メニューに出してミライが1回気づく", () => {
    const scene = createTestScene();
    setDistortionWave(scene, 599);
    expect(isTimeTravelMenuItemVisible("chapter3_morning", 599)).toBe(false);
    expect(noticeTimeMachineIfReady(scene)).toBe(false);
    setDistortionWave(scene, 600);
    expect(isTimeTravelMenuItemVisible("chapter3_morning", 600)).toBe(true);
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
