import { expect, it } from "vitest";
import { garbleText, isGarbleTargetLine } from "../dialogueGarble";
it("garbles part of the text deterministically and keeps punctuation", () => {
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
it("garbles only researchers' lines", () => {
  expect(isGarbleTargetLine({ speakerName: "サエ", portraitKey: "sae", text: "" })).toBe(true);
  expect(isGarbleTargetLine({ speakerName: "ミライ", portraitKey: "mirai", text: "" })).toBe(false);
  expect(isGarbleTargetLine({ speakerName: "", portraitKey: "", text: "" })).toBe(false);
});
