import { describe, expect, test } from "vitest";
import { createTestScene } from "./testScene";
import { applyProgressRewind, PROGRESS_RULES, type ProgressRule } from "../progressKeys";
import { loadSnapshot, saveSnapshot } from "../saveData";
// progressKeys.tsの宣言どおりに、セーブ・ロードと完全巻き戻しが記録を扱うことを確かめる（docs/progress.md）。
const RULES = Object.values(PROGRESS_RULES as Record<string, ProgressRule>);
const SOURCES: Record<string, string> = import.meta.glob(["../../**/*.ts", "!../../**/tests/**", "!../progressKeys.ts"], { query: "?raw", import: "default", eager: true });
describe("進行状況の記録の宣言", () => {
  test("記録のキーは重複しない", () => {
    const keys = RULES.map((rule) => rule.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
  test("記録のキーはprogressKeys.tsの外に直接書かない", () => {
    expect(Object.keys(SOURCES)).toContain("../saveData.ts");
    const offenders = RULES.flatMap(({ key }) =>
      Object.entries(SOURCES).filter(([, source]) => [`"${key}"`, `'${key}'`, `\`${key}\``].some((literal) => source.includes(literal))).map(([file]) => `${file}: ${key}`));
    expect(offenders).toEqual([]);
  });
  test("セーブに含める記録は、セーブ後に変えてもロードでセーブ時点に戻る", () => {
    const scene = createTestScene();
    for (const rule of RULES) scene.registry.set(rule.key, "atSave");
    saveSnapshot(scene, 0, 0);
    for (const rule of RULES) scene.registry.set(rule.key, "afterSave");
    loadSnapshot(scene, 0);
    for (const rule of RULES) {
      expect({ key: rule.key, value: scene.registry.get(rule.key) }).toEqual({ key: rule.key, value: rule.saved ? "atSave" : "afterSave" });
    }
  });
  test("朝に戻ったとき、keepの記録は残り、resetの記録は初期値に戻る", () => {
    const scene = createTestScene();
    for (const rule of RULES) scene.registry.set(rule.key, "beforeRewind");
    applyProgressRewind(scene);
    for (const rule of RULES.filter((r) => typeof r.onRewind !== "function")) {
      const expected = rule.onRewind === "keep" ? "beforeRewind" : rule.initial;
      expect({ key: rule.key, value: scene.registry.get(rule.key) }).toEqual({ key: rule.key, value: expected });
    }
  });
  test("最初の影をナオキに報告し終えていれば、朝に戻っても終えたまま残る", () => {
    const scene = createTestScene();
    scene.registry.set(PROGRESS_RULES.firstShadowStage.key, "done");
    applyProgressRewind(scene);
    expect(scene.registry.get(PROGRESS_RULES.firstShadowStage.key)).toBe("done");
  });
  test("最初の影の途中で朝に戻ると、次の周で最初からやり直す", () => {
    const scene = createTestScene();
    scene.registry.set(PROGRESS_RULES.firstShadowStage.key, "returning");
    applyProgressRewind(scene);
    expect(scene.registry.get(PROGRESS_RULES.firstShadowStage.key)).toBe("none");
  });
  test("世界崩壊の累積回数は、ロードしても朝に戻っても減らない", () => {
    const scene = createTestScene();
    const key = PROGRESS_RULES.worldCollapseCount.key;
    scene.registry.set(key, 1);
    saveSnapshot(scene, 0, 0);
    scene.registry.set(key, 2);
    loadSnapshot(scene, 0);
    applyProgressRewind(scene);
    expect(scene.registry.get(key)).toBe(2);
  });
});
