import { describe, expect, test } from "vitest";
import { DialogueLine, DialogueSession, resolveLineSetIndex } from "../dialogue";

function makeLines(count: number): DialogueLine[] {
  return Array.from({ length: count }, (_, i) => ({
    speakerName: `話者${i}`,
    portraitKey: `portrait-${i}`,
    text: `セリフ${i}`,
  }));
}

describe("DialogueSession", () => {
  test("作成直後はcurrentLineが1行目を指す", () => {
    const session = new DialogueSession(makeLines(3));
    expect(session.currentLine.text).toBe("セリフ0");
  });

  test("1行しかない場合、hasNextはfalse", () => {
    const session = new DialogueSession(makeLines(1));
    expect(session.hasNext).toBe(false);
  });

  test("複数行ある場合、最後の行に到達するまでhasNextはtrue", () => {
    const session = new DialogueSession(makeLines(3));
    expect(session.hasNext).toBe(true);
    session.advance();
    expect(session.hasNext).toBe(true);
    session.advance();
    expect(session.hasNext).toBe(false);
  });

  test("advance()を呼ぶとcurrentLineが次の行に進み、trueを返す", () => {
    const session = new DialogueSession(makeLines(2));
    const advanced = session.advance();
    expect(advanced).toBe(true);
    expect(session.currentLine.text).toBe("セリフ1");
  });

  test("最後の行でadvance()を呼ぶとfalseを返し、currentLineは変わらない", () => {
    const session = new DialogueSession(makeLines(2));
    session.advance(); // 2行目（最後）へ
    const advanced = session.advance();
    expect(advanced).toBe(false);
    expect(session.currentLine.text).toBe("セリフ1");
  });

  test("1行だけの会話でadvance()を呼ぶと即座にfalseを返す", () => {
    const session = new DialogueSession(makeLines(1));
    expect(session.advance()).toBe(false);
  });
});

describe("resolveLineSetIndex", () => {
  test("訪問回数がセット数未満なら、そのままの回数がインデックスになる", () => {
    expect(resolveLineSetIndex(0, 3)).toBe(0);
    expect(resolveLineSetIndex(1, 3)).toBe(1);
    expect(resolveLineSetIndex(2, 3)).toBe(2);
  });

  test("訪問回数がセット数以上になったら、最後のインデックスで止まる（繰り返し）", () => {
    expect(resolveLineSetIndex(3, 3)).toBe(2);
    expect(resolveLineSetIndex(100, 3)).toBe(2);
  });

  test("会話セットが1つだけの場合、常にインデックス0を返す", () => {
    expect(resolveLineSetIndex(0, 1)).toBe(0);
    expect(resolveLineSetIndex(50, 1)).toBe(0);
  });
});
