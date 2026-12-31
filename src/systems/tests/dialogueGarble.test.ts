import { expect, it } from "vitest";
import { garbleText, isGarbleTargetLine } from "../dialogueGarble";
it("台詞の一部を、毎回同じ位置で記号に置き換え、句読点は残す", () => {
  const text = "おはよう、ミライ。今日はいい天気だね！";
  const garbled = garbleText(text);
  expect(garbled).toBe(garbleText(text));
  expect([...garbled]).toHaveLength([...text].length);
  expect(garbled).not.toBe(text);
  for (const [index, character] of [...text].entries()) {
    if ("、。！".includes(character)) expect([...garbled][index]).toBe(character);
  }
  const replaced = [...garbled].filter((character, index) => character !== [...text][index]).length;
  expect(replaced).toBeGreaterThan(0);
  expect(replaced).toBeLessThan([...text].length / 2);
});
it("崩すのは研究員の台詞だけで、ミライと説明の行は崩さない", () => {
  expect(isGarbleTargetLine({ speakerName: "サエ", portraitKey: "sae", text: "" })).toBe(true);
  expect(isGarbleTargetLine({ speakerName: "ミライ", portraitKey: "mirai", text: "" })).toBe(false);
  expect(isGarbleTargetLine({ speakerName: "", portraitKey: "", text: "" })).toBe(false);
});
