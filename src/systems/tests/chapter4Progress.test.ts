import { describe, expect, test } from "vitest";
import { createTestScene } from "./testScene";
import {
  CHAPTER4_REQUIRED_MEMORIES,
  DOCTOR_NOTE_MEMORY_ID,
  FIRST_UNIT_LOG_MEMORY_ID,
  NAOKI_SECRET_MEMORY_ID,
  WAVE_DIRECTION_MEMORY_ID,
  takeRewindSuggestion,
  getChapter4Hint,
  getPresencePhase,
  hasReadOldLabClue,
  markOldLabClueRead,
  isChapter4HintMilestone,
  takeFirstCorruptionNotice,
  takeYujiGreeting,
} from "../chapter4Progress";
import { DEBUG_STATES } from "../debugStates";
import { setDistortionWave } from "../distortionWave";
import { REWIND_SUGGEST_WAVE_THRESHOLD, TIME_MACHINE_WAVE_THRESHOLD } from "../gameBalance";
import { setSavesThisLoop } from "../saveData";
import { WORLD_COLLAPSE_CAPTURES_PER_LOOP } from "../chapter3Progress";
import { findMemoryEntry, isMemoryCorrupted, isMemoryUnlocked, unlockMemory } from "../memory";
import { CAPTURE_RAISES_WAVE_MEMORY_ID, recordChapter3Capture } from "../chapter3Progress";
import { CAPTURES_UNTIL_MIRAI_NOTICES } from "../gameBalance";
import type { BaseGameplayScene } from "../../scenes/BaseGameplayScene";
import { rewindWorldToMorning } from "../rewind";
import { getGamePhase, setGamePhase } from "../../phase/gamePhase";
// チャプター4（docs/scenario/chapter4.md）の進行の決まり。
function chapter4Scene() {
  const scene = createTestScene();
  DEBUG_STATES.chapter4_start.apply(scene);
  return scene;
}
describe("博士の旧研究室の謎解き", () => {
  test("ソファの走り書きを読んだことは、朝に戻っても覚えている", () => {
    const scene = chapter4Scene();
    expect(hasReadOldLabClue(scene)).toBe(false);
    markOldLabClueRead(scene);
    rewindWorldToMorning(scene);
    expect(hasReadOldLabClue(scene)).toBe(true);
  });
});
async function followerTalkOf(scene: ReturnType<typeof chapter4Scene>) {
  const { getChapter4FollowerTalk } = await import("../../events/chapter4");
  const talkScene = Object.assign(scene, { showMemoryUnlockToast: () => {} }) as unknown as BaseGameplayScene;
  return getChapter4FollowerTalk(talkScene, "ヒカリ");
}
describe("ヒカリのヒント", () => {
  test("ソファの走り書きを読む前はソファを勧め、読んだ後は途中の床を勧める", async () => {
    const { OLD_LAB_NOTE_HINT_LINES, OLD_LAB_SOFA_HINT_LINES } = await import("../../events/chapter4Dialogues");
    const scene = chapter4Scene();
    expect((await followerTalkOf(scene))?.lines).toEqual(OLD_LAB_SOFA_HINT_LINES[0]);
    markOldLabClueRead(scene);
    expect((await followerTalkOf(scene))?.lines).toEqual(OLD_LAB_NOTE_HINT_LINES[0]);
    expect((await followerTalkOf(scene))?.lines).toEqual(OLD_LAB_NOTE_HINT_LINES[1]);
  });
  test("ユウジのあいさつは、その周で初めて開発室に入ったときだけ", () => {
    const scene = chapter4Scene();
    expect([takeYujiGreeting(scene), takeYujiGreeting(scene)]).toEqual([true, false]);
    rewindWorldToMorning(scene);
    expect(takeYujiGreeting(scene)).toBe(true);
  });
});
describe("歪曲波が溜まったときの補助", () => {
  test("朝に戻れる量になったら、その周で一度だけヒカリが勧める", () => {
    const scene = chapter4Scene();
    setDistortionWave(scene, REWIND_SUGGEST_WAVE_THRESHOLD - 1);
    expect(takeRewindSuggestion(scene)).toBe(false);
    setDistortionWave(scene, REWIND_SUGGEST_WAVE_THRESHOLD);
    expect([takeRewindSuggestion(scene), takeRewindSuggestion(scene)]).toEqual([true, false]);
  });
  test("どれだけ溜まっても、タイムマシンは自動では起動しない", async () => {
    const { checkChapter4AfterWaveChange } = await import("../../events/chapter4");
    const scene = chapter4Scene();
    const started: unknown[] = [];
    const talkScene = Object.assign(scene, { startEventDialogue: (lines: unknown) => started.push(lines) }) as unknown as BaseGameplayScene;
    setDistortionWave(scene, TIME_MACHINE_WAVE_THRESHOLD * 10);
    checkChapter4AfterWaveChange(talkScene);
    checkChapter4AfterWaveChange(talkScene);
    expect(getGamePhase(scene)).toBe("chapter4_morning");
    expect(started).toHaveLength(1);
  });
  test("世界崩壊の最中は、ヒカリは勧めない", () => {
    const scene = chapter4Scene();
    setSavesThisLoop(scene, WORLD_COLLAPSE_CAPTURES_PER_LOOP);
    setDistortionWave(scene, REWIND_SUGGEST_WAVE_THRESHOLD);
    expect(takeRewindSuggestion(scene)).toBe(false);
  });
  test("自由行動の外では、勧めない", () => {
    const scene = chapter4Scene();
    setGamePhase(scene, "chapter4_meeting");
    setDistortionWave(scene, REWIND_SUGGEST_WAVE_THRESHOLD);
    expect(takeRewindSuggestion(scene)).toBe(false);
  });
});
describe("最初の記憶の破損", () => {
  test("ぐうたら実験の後に初めて朝に戻ると、ナオキの記憶が破損し、案内は一度だけ出る", () => {
    const scene = chapter4Scene();
    rewindWorldToMorning(scene);
    expect(getGamePhase(scene)).toBe("chapter4_loop_return");
    expect(isMemoryCorrupted(scene, NAOKI_SECRET_MEMORY_ID)).toBe(true);
    expect([takeFirstCorruptionNotice(scene), takeFirstCorruptionNotice(scene)]).toEqual([true, false]);
  });
  test("破損していなければ、案内は出ない", () => {
    expect(takeFirstCorruptionNotice(chapter4Scene())).toBe(false);
  });
});
describe("チャプター4の目的欄", () => {
  test("必須の記憶を、博士のメモ → 初号機の記録 → 歪みの向きの順に1つずつ案内する", () => {
    const scene = chapter4Scene();
    const hints = [getChapter4Hint(scene)];
    for (const { id } of CHAPTER4_REQUIRED_MEMORIES) {
      unlockMemory(scene, id);
      hints.push(getChapter4Hint(scene));
    }
    expect(hints[0]).toBe("目標：" + findMemoryEntry(DOCTOR_NOTE_MEMORY_ID)?.unlockHint);
    expect(hints[1]).toContain("開発室");
    expect(hints[2]).toContain("ナオキ");
    expect(hints[3]).toContain("朝に戻ろう");
  });
  test("3つとも揃ったら、タイムマシンを動かせる量かどうかで案内を変える", () => {
    const scene = chapter4Scene();
    [DOCTOR_NOTE_MEMORY_ID, FIRST_UNIT_LOG_MEMORY_ID, WAVE_DIRECTION_MEMORY_ID].forEach((id) => unlockMemory(scene, id));
    setDistortionWave(scene, TIME_MACHINE_WAVE_THRESHOLD - 1);
    expect(getChapter4Hint(scene)).toContain("溜めて");
    setDistortionWave(scene, TIME_MACHINE_WAVE_THRESHOLD);
    expect(getChapter4Hint(scene)).toContain("会議で記憶を共有しよう");
    expect(isChapter4HintMilestone(scene)).toBe(true);
  });
});
describe("チャプターをまたぐ任意の記憶", () => {
  const followerTalk = followerTalkOf;
  test("状態キャプチャで歪曲波が増えると気づいたのがチャプター4でも、ヒカリに話すと記憶になり、その後は同じ話をしない", async () => {
    const { HIKARI_CAPTURE_RAISES_WAVE_LINES } = await import("../../events/chapter3Dialogues");
    const scene = chapter4Scene();
    for (let i = 0; i < CAPTURES_UNTIL_MIRAI_NOTICES; i++) recordChapter3Capture(scene);
    const talk = await followerTalk(scene);
    expect(talk?.lines).toEqual(HIKARI_CAPTURE_RAISES_WAVE_LINES);
    talk?.onEnd?.();
    expect(isMemoryUnlocked(scene, CAPTURE_RAISES_WAVE_MEMORY_ID)).toBe(true);
    expect((await followerTalk(scene))?.lines).not.toEqual(HIKARI_CAPTURE_RAISES_WAVE_LINES);
  });
  test("チャプター3でヒカリに話して記憶になっていれば、チャプター4では扱わない", async () => {
    const { HIKARI_CAPTURE_RAISES_WAVE_LINES } = await import("../../events/chapter3Dialogues");
    const scene = chapter4Scene();
    for (let i = 0; i < CAPTURES_UNTIL_MIRAI_NOTICES; i++) recordChapter3Capture(scene);
    unlockMemory(scene, CAPTURE_RAISES_WAVE_MEMORY_ID);
    expect((await followerTalk(scene))?.lines).not.toEqual(HIKARI_CAPTURE_RAISES_WAVE_LINES);
  });
});
describe("共有しなかった周", () => {
  function unsharedScene() {
    const scene = chapter4Scene();
    rewindWorldToMorning(scene);
    setGamePhase(scene, "chapter4_morning");
    return scene;
  }
  test("朝の会議で共有しなかった周は、研究員の居場所と同行者がチャプター3の最初の朝と同じになる", () => {
    expect(getPresencePhase(chapter4Scene())).toBe("chapter4_morning");
    expect(getPresencePhase(unsharedScene())).toBe("chapter3_morning");
  });
  test("ヒカリが同行していないので、朝に戻ることを勧めない", () => {
    const scene = unsharedScene();
    setDistortionWave(scene, REWIND_SUGGEST_WAVE_THRESHOLD);
    expect(takeRewindSuggestion(scene)).toBe(false);
  });
  test("裏付け探しの手がかりを調べても進まず、目的欄は朝の会議での共有を勧める", async () => {
    const { getChapter4ExamineEvent } = await import("../../events/chapter4");
    const { SEARCH_ALONE_LINES } = await import("../../events/chapter4Dialogues");
    const scene = unsharedScene();
    const talkScene = scene as unknown as BaseGameplayScene;
    expect(getChapter4ExamineEvent(talkScene, "oldLab:sofa", [])?.lines).toEqual(SEARCH_ALONE_LINES);
    expect(hasReadOldLabClue(scene)).toBe(false);
    expect(getChapter4Hint(scene)).toContain("会議で共有しよう");
  });
});
describe("世界崩壊した周から朝に戻ったとき", () => {
  test("初めてなら崩壊を振り返る独り言、2回目以降は短い独り言になり、崩壊していなければいつもの独り言", async () => {
    const { getReturnLines } = await import("../../events/chapter3Loop");
    const { FIRST_RETURN_FROM_COLLAPSE_LINES, RETURN_FROM_COLLAPSE_LINES, RETURN_LINES } = await import("../../events/chapter3Dialogues");
    const scene = chapter4Scene();
    const rewindFrom = (collapsed: boolean) => {
      setGamePhase(scene, "chapter4_morning");
      setSavesThisLoop(scene, collapsed ? WORLD_COLLAPSE_CAPTURES_PER_LOOP : 0);
      rewindWorldToMorning(scene);
      return getReturnLines(scene);
    };
    expect(rewindFrom(true)).toEqual(FIRST_RETURN_FROM_COLLAPSE_LINES);
    expect(rewindFrom(true)).toEqual(RETURN_FROM_COLLAPSE_LINES);
    expect(rewindFrom(false)).toEqual(RETURN_LINES);
  });
});
