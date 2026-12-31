import { expect, it } from "vitest";
import { getExamineMessages } from "../examineMessages";
it("計測器の文が、歪曲波が出る前・チャプター1・それ以降で変わり、対象外の物は元の文のまま", () => {
  const base = ["base"];
  expect(getExamineMessages("timeLab", "scanner", base, "chapter1_morning")[0]).toContain("ゼロのまま");
  expect(getExamineMessages("timeLab", "scanner", base, "chapter1_timelab_done")[0]).toContain("今日は動いてる");
  expect(getExamineMessages("timeLab", "scanner", base, "chapter3_morning")[0]).toContain("パーツの表示");
  expect(getExamineMessages("timeLab", "checklist", base, "chapter3_morning")).toBe(base);
});
