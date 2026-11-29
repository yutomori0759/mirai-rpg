import { describe, expect, test } from "vitest";
import {
  ALL_STAFF_CHARACTERS,
  CHARACTER_PRESENCE_BY_PHASE,
  getCharacterPresence,
  isCharacterAccompanyingMirai,
  isCharacterInRoom,
} from "../characterPresence";
import { GamePhase } from "../gamePhase";

// CHARACTER_PRESENCE_BY_PHASEに書いた全フェーズのキー。Record<GamePhase, ...>で定義しているため、
// GamePhaseに新しい値を追加したときに書き忘れるとTypeScriptの型チェックでコンパイルエラーになる
// （このテストが通る＝実際に全キーが埋まっていることの実行時の確認でもある）。
const ALL_PHASES = Object.keys(CHARACTER_PRESENCE_BY_PHASE) as GamePhase[];

describe("characterPresence", () => {
  test("全フェーズ×全キャラクターに居場所が定義されている", () => {
    ALL_PHASES.forEach((phase) => {
      ALL_STAFF_CHARACTERS.forEach((character) => {
        const presence = getCharacterPresence(phase, character);
        expect(presence).toBeDefined();
      });
    });
  });

  test("chapter1_morningでは5人とも共有スペースにいる", () => {
    ALL_STAFF_CHARACTERS.forEach((character) => {
      expect(isCharacterInRoom("chapter1_morning", character, "SharedSpaceScene")).toBe(true);
    });
  });

  test("chapter1_morning_meeting_done以降、5人はそれぞれの持ち場に散る（サエはタダユキと一緒に博士の旧研究室）", () => {
    expect(isCharacterInRoom("chapter1_morning_meeting_done", "tadayuki", "OldLabScene")).toBe(true);
    expect(isCharacterInRoom("chapter1_morning_meeting_done", "sae", "OldLabScene")).toBe(true);
    expect(isCharacterInRoom("chapter1_morning_meeting_done", "yuji", "DevRoomScene")).toBe(true);
    expect(isCharacterInRoom("chapter1_morning_meeting_done", "naoki", "SpaceLabScene")).toBe(true);
    expect(isCharacterInRoom("chapter1_morning_meeting_done", "hikari", "TimeLabScene")).toBe(true);
  });

  test("chapter1_corridor_encounter_doneでは、ユウジはまだ開発室にいる（ミライが報告する前）", () => {
    expect(isCharacterInRoom("chapter1_corridor_encounter_done", "yuji", "DevRoomScene")).toBe(true);
    expect(isCharacterAccompanyingMirai("chapter1_corridor_encounter_done", "yuji")).toBe(false);
  });

  test("chapter1_yuji_checking_corridorの間、ユウジはミライに同行して北廊下の確認に出ている", () => {
    expect(isCharacterAccompanyingMirai("chapter1_yuji_checking_corridor", "yuji")).toBe(true);
  });

  test("chapter1_yuji_checking_corridor_doneでは、ユウジは開発室に戻ってきて残りの報告会話をしている最中（同行扱いに戻さない）", () => {
    expect(isCharacterInRoom("chapter1_yuji_checking_corridor_done", "yuji", "DevRoomScene")).toBe(true);
    expect(isCharacterAccompanyingMirai("chapter1_yuji_checking_corridor_done", "yuji")).toBe(false);
  });

  test("chapter1_yuji_report_done以降、ユウジは再びミライに同行する", () => {
    expect(isCharacterAccompanyingMirai("chapter1_yuji_report_done", "yuji")).toBe(true);
  });

  test("chapter1_yuji_report_doneでは、ヒカリはまだ時間研究室で待っている（ユウジと合流する前）", () => {
    expect(isCharacterInRoom("chapter1_yuji_report_done", "hikari", "TimeLabScene")).toBe(true);
    expect(isCharacterAccompanyingMirai("chapter1_yuji_report_done", "hikari")).toBe(false);
  });

  test("chapter1_investigation_in_progress以降、ユウジ・ヒカリ両方がミライに同行する", () => {
    const phasesWhereBothAccompany: GamePhase[] = [
      "chapter1_investigation_in_progress",
      "chapter1_investigation_waiting_for_save",
      "chapter1_investigation_done",
      "chapter1_hikari_change_noticed",
      "chapter1_cornered",
    ];
    phasesWhereBothAccompany.forEach((phase) => {
      expect(isCharacterAccompanyingMirai(phase, "yuji")).toBe(true);
      expect(isCharacterAccompanyingMirai(phase, "hikari")).toBe(true);
    });
  });

  test("タダユキ・サエ・ナオキは、朝の会議以降ずっとそれぞれの持ち場に留まる（chapter1.mdではシーン4〜9に登場しないため）", () => {
    const phasesAfterMeeting: GamePhase[] = [
      "chapter1_morning_meeting_done",
      "chapter1_timelab_done",
      "chapter1_corridor_encounter_done",
      "chapter1_investigation_done",
      "chapter1_cornered",
    ];
    phasesAfterMeeting.forEach((phase) => {
      expect(isCharacterInRoom(phase, "tadayuki", "OldLabScene")).toBe(true);
      expect(isCharacterInRoom(phase, "sae", "OldLabScene")).toBe(true);
      expect(isCharacterInRoom(phase, "naoki", "SpaceLabScene")).toBe(true);
    });
  });

  test("isCharacterInRoomは、同行中のキャラについてはどの部屋でもfalseを返す", () => {
    expect(isCharacterInRoom("chapter1_cornered", "yuji", "DevRoomScene")).toBe(false);
    expect(isCharacterInRoom("chapter1_cornered", "hikari", "TimeLabScene")).toBe(false);
  });
});
