import { describe, expect, it } from "vitest";
import { createTestScene } from "./testScene";
import { readArchive } from "../ui/archive";
import { STAFF_MEMORIES, unlockMemory, isMemoryNew, corruptEligibleMemoriesOnRewind, findMemoryEntry } from "../memory";
import { CORRUPTED_MEMORY_NOTE } from "../ui/archive";
import { setGamePhase } from "../../phase/gamePhase";

describe("メニューの記憶の一覧", () => {
  it("未解放分も一枠ずつ確保し、タイトルと本文は渡さない", () => {
    const scene = createTestScene();
    const archive = readArchive(scene);
    const hikari = archive.categories[0].groups.find(person => person.label === "ヒカリ")!;
    expect(hikari.entries).toHaveLength(STAFF_MEMORIES.hikari.length);
    expect(hikari.entries[0]?.id).toBe("hikari-1");
    expect(hikari.entries.slice(1).every(entry => entry === null)).toBe(true);
  });
  it("メンバー以外のグループとカテゴリは、解放済みの記憶ができるまで表示しない", () => {
    const scene = createTestScene();
    const labels = () => readArchive(scene).categories.map(category => category.label + ":" + category.groups.map(group => group.label).join(","));
    expect(labels()).toEqual(["メンバー:博士,タダユキ,サエ,ユウジ,ナオキ,ヒカリ,ミライ", "この世界:歴史"]);
    unlockMemory(scene, "wave-1");
    unlockMemory(scene, "shadow-1");
    expect(labels()).toEqual(["メンバー:博士,タダユキ,サエ,ユウジ,ナオキ,ヒカリ,ミライ", "研究内容:歪曲波", "この世界:歴史,影"]);
  });

  it("カーソルを合わせた一件だけが既読になる", () => {
    const scene = createTestScene();
    unlockMemory(scene, "hikari-2");
    unlockMemory(scene, "hikari-3");
    const archive = readArchive(scene);
    const hikari = archive.categories[0].groups.find(person => person.label === "ヒカリ")!;
    expect(archive.fresh.has("hikari-2")).toBe(true);
    hikari.entries[1]!.markRead();
    expect(isMemoryNew(scene, "hikari-2")).toBe(false);
    expect(archive.fresh.has("hikari-2")).toBe(false);
    expect(isMemoryNew(scene, "hikari-3")).toBe(true);
  });
  it("破損している記憶は、冒頭に破損の一文を足し、伏せ字の本文を見せる", () => {
    const scene = createTestScene();
    unlockMemory(scene, "naoki-7");
    corruptEligibleMemoriesOnRewind(scene);
    const naoki = readArchive(scene).categories[0].groups.find(person => person.id === "naoki")!;
    const entry = naoki.entries.find(e => e?.id === "naoki-7")!;
    expect(entry.corrupted).toBe(true);
    expect(entry.body).toBe(CORRUPTED_MEMORY_NOTE + "\n" + findMemoryEntry("naoki-7")?.corruptedContent);
  });
  it("鍵マークと解放条件は、その記憶が必要なチャプターの間だけ見せる", () => {
    const scene = createTestScene();
    const waveGuides = () => readArchive(scene).categories.flatMap(c => c.groups).find(g => g.id === "wave")?.guides ?? [];
    setGamePhase(scene, "chapter3_morning");
    unlockMemory(scene, "wave-1");
    expect(waveGuides().filter(g => g.required)).toHaveLength(1);
    setGamePhase(scene, "chapter4_morning");
    expect(waveGuides().filter(g => g.required)).toHaveLength(2);
  });
});
