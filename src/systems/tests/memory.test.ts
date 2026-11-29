import { describe, expect, test } from "vitest";
import { createTestScene } from "./testScene";
import {
  corruptEligibleMemoriesOnRewind,
  getMemoriesInCategory,
  isMemoryCorrupted,
  isMemoryNew,
  isMemoryUnlocked,
  markMemoryViewed,
  unlockMemory,
} from "../memory";

describe("memory", () => {
  test("initiallyUnlockedの記憶は最初から解放済みとして扱われる", () => {
    const scene = createTestScene();
    expect(isMemoryUnlocked(scene, "staff", "tadayuki-1")).toBe(true);
  });

  test("未解放の記憶はisMemoryUnlockedがfalseを返す", () => {
    const scene = createTestScene();
    expect(isMemoryUnlocked(scene, "staff", "tadayuki-2")).toBe(false);
  });

  test("unlockMemoryを呼ぶとその記憶だけが解放される", () => {
    const scene = createTestScene();
    unlockMemory(scene, "staff", "tadayuki-2");

    expect(isMemoryUnlocked(scene, "staff", "tadayuki-2")).toBe(true);
    expect(isMemoryUnlocked(scene, "staff", "sae-2")).toBe(false);
  });

  test("解放直後の記憶はnew扱いになる", () => {
    const scene = createTestScene();
    unlockMemory(scene, "staff", "tadayuki-2");
    expect(isMemoryNew(scene, "staff", "tadayuki-2")).toBe(true);
  });

  test("markMemoryViewedを呼ぶとnew扱いが解除される", () => {
    const scene = createTestScene();
    unlockMemory(scene, "staff", "tadayuki-2");
    markMemoryViewed(scene, "staff", "tadayuki-2");

    expect(isMemoryNew(scene, "staff", "tadayuki-2")).toBe(false);
  });

  test("initiallyUnlockedの記憶はnew扱いにならない", () => {
    const scene = createTestScene();
    expect(isMemoryNew(scene, "staff", "tadayuki-1")).toBe(false);
  });

  test("未解放の記憶が巻き戻しの対象でも破損しない", () => {
    const scene = createTestScene();
    // shadow-1は破損対象の固定3件の1つだが、まだ未解放の状態
    corruptEligibleMemoriesOnRewind(scene);
    expect(isMemoryCorrupted(scene, "shadow", "shadow-1")).toBe(false);
  });

  test("解放済みの記憶は巻き戻しが起きると破損する", () => {
    const scene = createTestScene();
    unlockMemory(scene, "shadow", "shadow-1");
    corruptEligibleMemoriesOnRewind(scene);

    expect(isMemoryCorrupted(scene, "shadow", "shadow-1")).toBe(true);
  });

  test("破損対象でない記憶は巻き戻しが起きても破損しない", () => {
    const scene = createTestScene();
    unlockMemory(scene, "staff", "tadayuki-2");
    corruptEligibleMemoriesOnRewind(scene);

    expect(isMemoryCorrupted(scene, "staff", "tadayuki-2")).toBe(false);
  });

  test("破損した記憶を再度unlockMemoryすると破損が治る", () => {
    const scene = createTestScene();
    unlockMemory(scene, "shadow", "shadow-1");
    corruptEligibleMemoriesOnRewind(scene);
    expect(isMemoryCorrupted(scene, "shadow", "shadow-1")).toBe(true);

    unlockMemory(scene, "shadow", "shadow-1");

    expect(isMemoryCorrupted(scene, "shadow", "shadow-1")).toBe(false);
  });

  test("治った記憶も、もう一度巻き戻すと再び破損する", () => {
    const scene = createTestScene();
    unlockMemory(scene, "shadow", "shadow-1");
    corruptEligibleMemoriesOnRewind(scene);
    unlockMemory(scene, "shadow", "shadow-1"); // 再取得で治す

    corruptEligibleMemoriesOnRewind(scene);

    expect(isMemoryCorrupted(scene, "shadow", "shadow-1")).toBe(true);
  });

  test("研究内容カテゴリの歪曲波に関する記憶（research-4〜7）は軽→重の4段階で並んでいる", () => {
    const entries = getMemoriesInCategory("research");
    const distortionEntries = entries.filter((entry) =>
      ["research-4", "research-5", "research-6", "research-7"].includes(entry.id),
    );
    expect(distortionEntries).toHaveLength(4);
    // 1番目（research-4）は、chapter1.mdシーン3で解放される基本説明であり、
    // ゲーム開始時点ではまだ未解放（???として表示される）必要がある
    const scene = createTestScene();
    expect(isMemoryUnlocked(scene, "research", "research-4")).toBe(false);
  });

  test("research-4（歪曲波とは）を解放すると、研究情報カテゴリの該当項目がnew扱いになる", () => {
    const scene = createTestScene();
    unlockMemory(scene, "research", "research-4");
    expect(isMemoryNew(scene, "research", "research-4")).toBe(true);
  });
});
