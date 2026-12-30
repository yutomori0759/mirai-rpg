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
    const hikari = archive.staff.find(person => person.label === "ヒカリ")!;
    expect(hikari.entries).toHaveLength(STAFF_MEMORIES.hikari.length);
    expect(hikari.entries[0]?.id).toBe("hikari-1");
    expect(hikari.entries.slice(1).every(entry => entry === null)).toBe(true);
    expect(archive.shadowVisible).toBe(false);
    unlockMemory(scene, "shadow", "shadow-1");
    expect(readArchive(scene).shadowVisible).toBe(true);
  });

  it("本文の表示だけでは既読にならず、決定した一件のみ既読にする", () => {
    const scene = createTestScene();
    unlockMemory(scene, "staff", "hikari-2");
    unlockMemory(scene, "staff", "hikari-3");
    const archive = readArchive(scene);
    const hikari = archive.staff.find(person => person.label === "ヒカリ")!;
    expect(archive.fresh.has("hikari-2")).toBe(true);
    hikari.entries[1]!.markRead();
    expect(isMemoryNew(scene, "staff", "hikari-2")).toBe(false);
    expect(archive.fresh.has("hikari-2")).toBe(false);
    expect(isMemoryNew(scene, "staff", "hikari-3")).toBe(true);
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
