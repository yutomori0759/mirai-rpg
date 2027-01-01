import { describe, expect, test } from "vitest";
import { createTestScene } from "./testScene";
import {
  ALL_MEMORY_IDS,
  CORRUPTIBLE_MEMORY_IDS,
  corruptEligibleMemoriesOnRewind,
  findMemoryEntry,
  findMemoryGroup,
  getMemoryUnlockToastText,
  MEMORY_CATEGORIES,
  isMemoryCorrupted,
  isMemoryNew,
  isMemoryUnlocked,
  markMemoryViewed,
  unlockMemory,
} from "../memory";

describe("memory", () => {
  test("initiallyUnlockedの記憶は最初から解放済みとして扱われる", () => {
    const scene = createTestScene();
    expect(isMemoryUnlocked(scene, "tadayuki-1")).toBe(true);
  });

  test("未解放の記憶はisMemoryUnlockedがfalseを返す", () => {
    const scene = createTestScene();
    expect(isMemoryUnlocked(scene, "tadayuki-2")).toBe(false);
  });

  test("unlockMemoryを呼ぶとその記憶だけが解放される", () => {
    const scene = createTestScene();
    unlockMemory(scene, "tadayuki-2");

    expect(isMemoryUnlocked(scene, "tadayuki-2")).toBe(true);
    expect(isMemoryUnlocked(scene, "sae-2")).toBe(false);
  });

  test("解放直後の記憶はnew扱いになる", () => {
    const scene = createTestScene();
    unlockMemory(scene, "tadayuki-2");
    expect(isMemoryNew(scene, "tadayuki-2")).toBe(true);
  });

  test("markMemoryViewedを呼ぶとnew扱いが解除される", () => {
    const scene = createTestScene();
    unlockMemory(scene, "tadayuki-2");
    markMemoryViewed(scene, "tadayuki-2");

    expect(isMemoryNew(scene, "tadayuki-2")).toBe(false);
  });

  test("initiallyUnlockedの記憶はnew扱いにならない", () => {
    const scene = createTestScene();
    expect(isMemoryNew(scene, "tadayuki-1")).toBe(false);
  });

  test("未解放の記憶が巻き戻しの対象でも破損しない", () => {
    const scene = createTestScene();
    // naoki-7は破損対象だが、まだ未解放の状態
    corruptEligibleMemoriesOnRewind(scene);
    expect(isMemoryCorrupted(scene, "naoki-7")).toBe(false);
  });

  test("解放済みの記憶は巻き戻しが起きると破損する", () => {
    const scene = createTestScene();
    unlockMemory(scene, "naoki-7");
    corruptEligibleMemoriesOnRewind(scene);

    expect(isMemoryCorrupted(scene, "naoki-7")).toBe(true);
  });

  test("破損対象でない記憶は巻き戻しが起きても破損しない", () => {
    const scene = createTestScene();
    unlockMemory(scene, "tadayuki-2");
    corruptEligibleMemoriesOnRewind(scene);

    expect(isMemoryCorrupted(scene, "tadayuki-2")).toBe(false);
  });

  test("破損した記憶を再度unlockMemoryすると破損が治る", () => {
    const scene = createTestScene();
    unlockMemory(scene, "naoki-7");
    corruptEligibleMemoriesOnRewind(scene);
    expect(isMemoryCorrupted(scene, "naoki-7")).toBe(true);

    unlockMemory(scene, "naoki-7");

    expect(isMemoryCorrupted(scene, "naoki-7")).toBe(false);
  });

  test("治った記憶も、もう一度巻き戻すと再び破損する", () => {
    const scene = createTestScene();
    unlockMemory(scene, "naoki-7");
    corruptEligibleMemoriesOnRewind(scene);
    unlockMemory(scene, "naoki-7"); // 再取得で治す

    corruptEligibleMemoriesOnRewind(scene);

    expect(isMemoryCorrupted(scene, "naoki-7")).toBe(true);
  });

  test("wave-1（歪曲波とは）は最初は未解放で、解放するとnew扱いになる", () => {
    const scene = createTestScene();
    expect(isMemoryUnlocked(scene, "wave-1")).toBe(false);
    unlockMemory(scene, "wave-1");
    expect(isMemoryNew(scene, "wave-1")).toBe(true);
  });
});
describe("記憶の配置の決まり（docs/memory.md）", () => {
  test("カテゴリはメンバー・研究内容・この世界の3つで、記憶のidは全体で重ならない", () => {
    expect(MEMORY_CATEGORIES.map((category) => category.label)).toEqual(["メンバー", "研究内容", "この世界"]);
    expect(new Set(ALL_MEMORY_IDS).size).toBe(ALL_MEMORY_IDS.length);
  });
  test("最初から解放済みの記憶は、各グループの先頭にまとまっている", () => {
    for (const group of MEMORY_CATEGORIES.flatMap((category) => category.groups)) {
      const flags = group.entries.map((entry) => entry.initiallyUnlocked === true);
      expect(flags.indexOf(false) === -1 || !flags.slice(flags.indexOf(false)).includes(true)).toBe(true);
    }
  });
  test("チャプター3の必須の記憶は、研究内容の歪曲波・この世界の影・研究内容の時間制御にある", () => {
    expect(["wave-2", "shadow-3", "time-3"].map((id) => findMemoryGroup(id)?.label)).toEqual(["歪曲波", "影", "時間制御"]);
  });
  test("チャプター4の必須の記憶は、この世界の異変と、研究内容の歪曲波にある", () => {
    expect(["anomaly-4", "wave-6", "wave-7"].map((id) => findMemoryGroup(id)?.label)).toEqual(["異変", "歪曲波", "歪曲波"]);
  });
  test("破損する記憶には、破損している間に見せる伏せ字の本文がある", () => {
    for (const id of CORRUPTIBLE_MEMORY_IDS) expect(findMemoryEntry(id)?.corruptedContent).toContain("■");
  });
  test("トーストには、グループの名前と記憶の題名を出す", () => {
    expect(getMemoryUnlockToastText("sae-2")).toBe("サエ　／　朝のコーヒーとピクニックの約束");
    expect(getMemoryUnlockToastText("wave-2")).toBe("歪曲波　／　歪曲波とミライの行動");
  });
});
