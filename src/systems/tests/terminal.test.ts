import { describe, expect, it } from "vitest";
import { createTestScene } from "./testScene";
import { readArchive } from "../ui/archive";
import { STAFF_MEMORIES, unlockMemory, isMemoryNew } from "../memory";
import { saveSnapshot, loadSnapshot } from "../saveData";
import { DialogueSession } from "../dialogue";

describe("観測端末", () => {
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

  it("ロード時に周回数を復元する", () => {
    const scene = createTestScene();
    scene.registry.set("loopNo", 3);
    saveSnapshot(scene, 1, 2);
    scene.registry.set("loopNo", 4);
    loadSnapshot(scene, 0);
    expect(scene.registry.get("loopNo")).toBe(3);
  });

  it("会話中は相手の立ち絵を維持し、独白には出さない", () => {
    const mirai = { speakerName: "ミライ", portraitKey: "mirai", text: "おはよう" };
    const hikari = { speakerName: "ヒカリ", portraitKey: "hikari", text: "おはよう" };
    const session = new DialogueSession([mirai, hikari]);
    expect(session.otherSpeaker).toBe("hikari");
    session.advance();
    expect(session.otherSpeaker).toBe("mirai");
    expect(new DialogueSession([mirai]).otherSpeaker).toBe("");
  });
});

it("選んだ返答のあと共通の会話に復帰し、元のシナリオは書き換えない", () => {
  const line = { speakerName: "ミライ", portraitKey: "mirai", text: "続き" };
  const script = [
    { ...line, choices: ["はい", "いいえ"].map(label => ({ label, lines: [{ ...line, text: label }] })) },
    line,
  ];
  const session = new DialogueSession(script);
  session.advance(1);
  expect(session.currentLine.text).toBe("いいえ");
  session.advance();
  expect(session.currentLine.text).toBe("続き");
  expect(script).toHaveLength(2);
});
