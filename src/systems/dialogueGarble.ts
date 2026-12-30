import type { DialogueLine } from "./dialogue";
const GARBLE_SYMBOLS = "□■▒";
const KEPT_CHARACTERS = new Set([..."　 、。，．！？!?…ー―「」『』（）()・"]);
const GARBLE_CYCLE_LENGTH = 7;
const GARBLED_CHARACTERS_PER_CYCLE = 2;
// 世界崩壊の手前（docs/mechanics.md 3.1節）で、研究員の台詞を一部だけ聞き取れなくする。
// 同じ台詞は何度表示しても同じ崩れ方にするため、文字列から決まる位置だけを置き換える。
export function garbleText(text: string): string {
  const characters = [...text];
  const offset = characters.reduce((sum, character) => sum + character.charCodeAt(0), 0) % GARBLE_CYCLE_LENGTH;
  let countedIndex = 0;
  return characters.map((character) => {
    if (KEPT_CHARACTERS.has(character)) return character;
    const position = (countedIndex + offset) % GARBLE_CYCLE_LENGTH;
    countedIndex++;
    if (position >= GARBLED_CHARACTERS_PER_CYCLE) return character;
    return GARBLE_SYMBOLS[(countedIndex + offset) % GARBLE_SYMBOLS.length];
  }).join("");
}
export function isGarbleTargetLine(line: DialogueLine): boolean {
  return line.speakerName !== "" && line.speakerName !== "ミライ";
}
