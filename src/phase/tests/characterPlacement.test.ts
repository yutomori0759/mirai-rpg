import { describe, expect, test } from "vitest";
import {
  ALL_STAFF_CHARACTERS,
  CHARACTER_LOCATION_BY_PHASE,
  getCharacterLocation,
  isCharacterAccompanyingMirai,
  isCharacterInRoom,
} from "../characterPlacement";
import { GamePhase } from "../gamePhase";

// CHARACTER_LOCATION_BY_PHASEに書いた全フェーズのキー。Record<GamePhase, ...>で定義しているため、
// GamePhaseに新しい値を追加したときに書き忘れるとTypeScriptの型チェックでコンパイルエラーになる
// （このテストが通る＝実際に全キーが埋まっていることの実行時の確認でもある）。
const ALL_PHASES = Object.keys(CHARACTER_LOCATION_BY_PHASE) as GamePhase[];

describe("characterPlacement", () => {
  test("全フェーズ×全キャラクターに居場所が定義されている", () => {
    ALL_PHASES.forEach((phase) => {
      ALL_STAFF_CHARACTERS.forEach((character) => {
        const location = getCharacterLocation(phase, character);
        expect(location).toBeDefined();
      });
    });
  });

  test("day01_morningでは5人とも共有スペースにいる", () => {
    ALL_STAFF_CHARACTERS.forEach((character) => {
      expect(isCharacterInRoom("day01_morning", character, "SharedSpaceScene")).toBe(true);
    });
  });

  test("day01_morning_meeting_done以降、5人はそれぞれの持ち場に散る（サエはタダユキと一緒に博士の旧研究室）", () => {
    expect(isCharacterInRoom("day01_morning_meeting_done", "tadayuki", "OldLabScene")).toBe(true);
    expect(isCharacterInRoom("day01_morning_meeting_done", "sae", "OldLabScene")).toBe(true);
    expect(isCharacterInRoom("day01_morning_meeting_done", "yuji", "DevRoomScene")).toBe(true);
    expect(isCharacterInRoom("day01_morning_meeting_done", "naoki", "SpaceLabScene")).toBe(true);
    expect(isCharacterInRoom("day01_morning_meeting_done", "hikari", "TimeLabScene")).toBe(true);
  });

  test("day01_corridor_encounter_doneでは、ユウジはまだ開発室にいる（ミライが報告する前）", () => {
    expect(isCharacterInRoom("day01_corridor_encounter_done", "yuji", "DevRoomScene")).toBe(true);
    expect(isCharacterAccompanyingMirai("day01_corridor_encounter_done", "yuji")).toBe(false);
  });

  test("day01_yuji_checking_corridorの間、ユウジはミライに同行して北廊下の確認に出ている", () => {
    expect(isCharacterAccompanyingMirai("day01_yuji_checking_corridor", "yuji")).toBe(true);
  });

  test("day01_yuji_checking_corridor_doneでは、ユウジは開発室に戻ってきて残りの報告会話をしている最中（同行扱いに戻さない）", () => {
    expect(isCharacterInRoom("day01_yuji_checking_corridor_done", "yuji", "DevRoomScene")).toBe(true);
    expect(isCharacterAccompanyingMirai("day01_yuji_checking_corridor_done", "yuji")).toBe(false);
  });

  test("day01_yuji_report_done以降、ユウジは再びミライに同行する", () => {
    expect(isCharacterAccompanyingMirai("day01_yuji_report_done", "yuji")).toBe(true);
  });

  test("day01_yuji_report_doneでは、ヒカリはまだ時間研究室で待っている（ユウジと合流する前）", () => {
    expect(isCharacterInRoom("day01_yuji_report_done", "hikari", "TimeLabScene")).toBe(true);
    expect(isCharacterAccompanyingMirai("day01_yuji_report_done", "hikari")).toBe(false);
  });

  test("day01_investigation_in_progress以降、ユウジ・ヒカリ両方がミライに同行する", () => {
    const phasesWhereBothAccompany: GamePhase[] = [
      "day01_investigation_in_progress",
      "day01_investigation_waiting_for_save",
      "day01_investigation_done",
      "day01_hikari_change_noticed",
      "day01_cornered",
    ];
    phasesWhereBothAccompany.forEach((phase) => {
      expect(isCharacterAccompanyingMirai(phase, "yuji")).toBe(true);
      expect(isCharacterAccompanyingMirai(phase, "hikari")).toBe(true);
    });
  });

  test("タダユキ・サエ・ナオキは、朝の会議以降ずっとそれぞれの持ち場に留まる（day1.mdではシーン4〜9に登場しないため）", () => {
    const phasesAfterMeeting: GamePhase[] = [
      "day01_morning_meeting_done",
      "day01_timelab_done",
      "day01_corridor_encounter_done",
      "day01_investigation_done",
      "day01_cornered",
    ];
    phasesAfterMeeting.forEach((phase) => {
      expect(isCharacterInRoom(phase, "tadayuki", "OldLabScene")).toBe(true);
      expect(isCharacterInRoom(phase, "sae", "OldLabScene")).toBe(true);
      expect(isCharacterInRoom(phase, "naoki", "SpaceLabScene")).toBe(true);
    });
  });

  test("isCharacterInRoomは、同行中のキャラについてはどの部屋でもfalseを返す", () => {
    expect(isCharacterInRoom("day01_cornered", "yuji", "DevRoomScene")).toBe(false);
    expect(isCharacterInRoom("day01_cornered", "hikari", "TimeLabScene")).toBe(false);
  });
});
