import { describe, expect, it } from "vitest";
import { ALL_MEMORY_IDS, findMemoryEntry } from "../memory";
// 台詞データ（events/・phase/・scenes/のソース）を文字列として読み、シナリオ上の決まりごとを確かめる。
// 定数に入っていない（関数の中に直接書いた）台詞も対象にするため、モジュールを読み込まずに文字列から取り出す。
type SourceLine = { file: string; speakerName: string; portraitKey: string; text: string };
const SOURCES: Record<string, string> = import.meta.glob(["../../events/*.ts", "../../phase/*.ts", "../../scenes/*.ts"], { query: "?raw", import: "default", eager: true });
const LINE_PATTERN = /speakerName:\s*"([^"]*)",\s*portraitKey:\s*"([^"]*)",\s*text:\s*(["`])((?:\\.|(?!\3).)*)\3/g;
const lines: SourceLine[] = Object.entries(SOURCES).flatMap(([file, source]) =>
  [...source.matchAll(LINE_PATTERN)].map(([, speakerName, portraitKey, , text]) => ({ file, speakerName, portraitKey, text })),
);
const PORTRAIT_KEY_BY_SPEAKER: Record<string, string> = {
  "": "",
  ミライ: "mirai",
  タダユキ: "tadayuki",
  サエ: "sae",
  ユウジ: "yuji",
  ナオキ: "naoki",
  ヒカリ: "hikari",
};
const describeLine = ({ file, speakerName, text }: SourceLine) => `${file} ${speakerName}「${text}」`;
describe("台詞データの決まりごと", () => {
  it("台詞を取り出せている", () => {
    expect(lines.length).toBeGreaterThan(400);
  });
  it("話し手と立ち絵が一致する", () => {
    const mismatched = lines.filter((line) => PORTRAIT_KEY_BY_SPEAKER[line.speakerName] !== line.portraitKey);
    expect(mismatched.map(describeLine)).toEqual([]);
  });
  it("タダユキはミライを「君」と呼ばず、一人称は「僕」", () => {
    const tadayukiLines = lines.filter((line) => line.speakerName === "タダユキ" && /君|俺/.test(line.text));
    expect(tadayukiLines.map(describeLine)).toEqual([]);
  });
  it("ミライは敬語を使わず、ナオキとヒカリを呼び捨て、古参3人を「さん」付けで呼ぶ（docs/characters.md）", () => {
    const miraiLines = lines.filter((line) => line.speakerName === "ミライ" && (
      /です|ます/.test(line.text) || /(ナオキ|ヒカリ)(さん|くん|ちゃん)/.test(line.text) || /(タダユキ|サエ|ユウジ)(?!さん)/.test(line.text)
    ));
    expect(miraiLines.map(describeLine)).toEqual([]);
  });
  it("登場人物は「セーブ」「ロード」と言わない（作中では「状態キャプチャ」と呼ぶ）", () => {
    const metaLines = lines.filter((line) => line.speakerName !== "" && /セーブ|ロード/.test(line.text));
    expect(metaLines.map(describeLine)).toEqual([]);
  });
  it("記憶の解放条件に、歩数や数値などの細かいゴールを書かない", () => {
    const hints = ALL_MEMORY_IDS.map((id) => findMemoryEntry(id)?.unlockHint ?? "");
    expect(hints.filter((hint) => /[0-9０-９]/.test(hint))).toEqual([]);
  });
  it("歪曲波の値は台詞に直接書かず、distortionWaveThresholds.tsの定数から作る", () => {
    const hardCoded = lines.filter((line) => line.text.includes("歪曲波") && /[0-9０-９]/.test(line.text.replace(/\$\{[^}]*\}/g, "")));
    expect(hardCoded.map(describeLine)).toEqual([]);
  });
});
describe("影から逃げ切る条件の書き方", () => {
  it("台詞と記憶に「部屋を出る・移ると逃げ切れる」と書かない（docs/enemies.md）", () => {
    const pattern = /部屋を(出|移)/;
    const memories = ALL_MEMORY_IDS.map((id) => findMemoryEntry(id)?.content ?? "").filter((content) => pattern.test(content));
    expect([...lines.filter((line) => pattern.test(line.text)).map(describeLine), ...memories]).toEqual([]);
  });
});
