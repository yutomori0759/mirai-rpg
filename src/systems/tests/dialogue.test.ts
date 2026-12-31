import { describe, expect, it } from "vitest";
import { DialogueSession, isNarrationLine, resolveLineSetIndex, type DialogueLine } from "../dialogue";
const line = (speakerName: string, text: string): DialogueLine => ({ speakerName, portraitKey: speakerName === "ミライ" ? "mirai" : "hikari", text });
describe("会話の進行", () => {
  it("1行ずつ進み、最後の行で止まる", () => {
    const session = new DialogueSession([line("ミライ", "1"), line("ヒカリ", "2")]);
    expect(session.currentLine.text).toBe("1");
    expect(session.advance()).toBe(true);
    expect(session.currentLine.text).toBe("2");
    expect(session.advance()).toBe(false);
    expect(session.currentLine.text).toBe("2");
  });
  it("選んだ返答のあと共通の会話に戻り、元の台本は書き換えない", () => {
    const common = line("ミライ", "続き");
    const script = [{ ...common, choices: ["はい", "いいえ"].map(label => ({ label, lines: [{ ...common, text: label }] })) }, common];
    const session = new DialogueSession(script);
    session.advance(1);
    expect(session.currentLine.text).toBe("いいえ");
    session.advance();
    expect(session.currentLine.text).toBe("続き");
    expect(script).toHaveLength(2);
  });
  it("会話の相手の立ち絵を出し続け、独り言には出さない", () => {
    const session = new DialogueSession([line("ミライ", "おはよう"), line("ヒカリ", "おはよう")]);
    expect(session.otherSpeaker).toBe("hikari");
    session.advance();
    expect(session.otherSpeaker).toBe("mirai");
    expect(new DialogueSession([line("ミライ", "……")]).otherSpeaker).toBe("");
  });
  it("話し手のいない行だけを、プレイヤー向けの説明として扱う", () => {
    expect(isNarrationLine({ speakerName: "" })).toBe(true);
    expect(isNarrationLine({ speakerName: "ミライ" })).toBe(false);
  });
});
describe("話しかけた回数による会話の切り替え", () => {
  it("回数の分だけ次の会話に進み、最後の会話を繰り返す", () => {
    expect([0, 1, 2, 5].map((count) => resolveLineSetIndex(count, 3))).toEqual([0, 1, 2, 2]);
    expect(resolveLineSetIndex(4, 1)).toBe(0);
  });
});
