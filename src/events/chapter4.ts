import type Phaser from "phaser";
import type { BaseGameplayScene } from "../scenes/BaseGameplayScene";
import type { MiraisRoomScene } from "../scenes/MiraisRoomScene";
import type { SharedSpaceScene } from "../scenes/SharedSpaceScene";
import { DialogueLine } from "../systems/dialogue";
import { addDistortionWave } from "../systems/distortionWave";
import { WAVE_INCREMENT_FOR_IDLE_EXPERIMENT } from "../systems/gameBalance";
import { getMemoryUnlockToastText, isMemoryCorrupted, isMemoryUnlocked, unlockMemory } from "../systems/memory";
import { setSharedRequiredCount, isWorldCollapsedThisLoop } from "../systems/chapter3Progress";
import {
  CHAPTER4_REQUIRED_MEMORIES,
  DOCTOR_NOTE_MEMORY_ID,
  FIRST_UNIT_LOG_MEMORY_ID,
  IDLE_EXPERIMENT_MEMORY_ID,
  NAOKI_SECRET_MEMORY_ID,
  OBSERVATION_THEORY_MEMORY_ID,
  OLD_LAB_CLUE_TARGET,
  OLD_LAB_NOTE_TARGET,
  WAVE_DIRECTION_MEMORY_ID,
  takeRewindSuggestion,
  getUnlockedChapter4RequiredIds,
  hasReadOldLabClue,
  markOldLabClueRead,
  markReachedDemoEnd,
  takeFirstCorruptionNotice,
  takeCorruptionCheckFinished,
  hasFoundLogMachine,
  isChapter4UnsharedDay,
  markChapter4SharedThisLoop,
  markLogMachineFound,
  takeYujiGreeting,
} from "../systems/chapter4Progress";
import { getGamePhase, setGamePhase } from "../phase/gamePhase";
import { takeHint, type HintStep } from "../systems/hints";
import { PROGRESS_KEYS } from "../systems/progressKeys";
import { playMemoryCrackSound } from "../systems/ui/sounds";
import { gatherAtMeetingTable, getMiraiMeetingSeat } from "./chapter1MorningMeeting";
import { getCollapsedTalkEvent, getPendingOptionalMemoryTalk, getReturnLines, unlockPendingOptionalMemories } from "./chapter3Loop";
import { KEEP_SECRET_LINES, MEETING_CLOSING_LINES, MEETING_QUESTION_LINES } from "./chapter3Dialogues";
import {
  CHAPTER4_IDLE_EXPERIMENT_LINES,
  CHAPTER4_IDLE_EXPERIMENT_RESULT_LINES,
  CHAPTER4_OBSERVER_THEORY_LINES,
  CHAPTER4_SEARCH_PLAN_LINES,
  CHAPTER4_SHARE_CLOSING_LINES_BY_COUNT,
  CHAPTER4_SHARE_NARRATION_LINES,
  CHAPTER4_STAY_STILL_LINES,
  DEV_ROOM_YUJI_GREETING_LINES,
  FIRST_CORRUPTION_LINES,
  HIKARI_ALL_FOUND_LINES,
  HIKARI_MEASURE_HINT_LINES,
  HIKARI_SUGGEST_REWIND_LINES,
  LOG_BEFORE_NOTE_LINES,
  LOG_CHOICE_LABELS,
  LOG_CHOICE_PROMPT,
  LOG_CORRECT_LABEL,
  LOG_CORRECT_LINES,
  LOG_FIND_HINT_LINES,
  LOG_HINT_LINES,
  LOG_INTRO_LINES,
  LOG_WRONG_LINES,
  NAOKI_MEASURE_AFTER_GAZE_LINES,
  NAOKI_MEASURE_LINES,
  OBSERVER_CHOICE_LABEL,
  OBSERVER_CHOICE_LINES,
  OBSERVER_CHOICE_PROMPT,
  OLD_LAB_DOCTOR_NOTE_LINES,
  OLD_LAB_NOTE_HINT_LINES,
  OLD_LAB_SOFA_HINT_LINES,
  SEARCH_ALONE_LINES,
} from "./chapter4Dialogues";

type TalkEvent = { lines: DialogueLine[]; onEnd?: () => void };

function unlockWithToast(scene: BaseGameplayScene, entryId: string): void {
  if (!isMemoryUnlocked(scene, entryId)) {
    unlockMemory(scene, entryId);
    scene.showMemoryUnlockToast(getMemoryUnlockToastText(entryId));
  }
}

// ---- 1章：チャプター3の必須の記憶を3つとも共有した直後の会議（chapter4.md 1-1〜1-4） ----
export function runChapter4OpeningMeeting(scene: SharedSpaceScene, deskGridX: number, deskGridY: number): void {
  setGamePhase(scene, "chapter4_meeting");
  scene.updateGamePhaseText();
  scene.startEventDialogue([...CHAPTER4_STAY_STILL_LINES, ...CHAPTER4_IDLE_EXPERIMENT_LINES], () => {
    scene.playBlackout(() => {
      addDistortionWave(scene, WAVE_INCREMENT_FOR_IDLE_EXPERIMENT);
      scene.updateGamePhaseText();
      scene.fadeOutWhiteFlash(() => {
        scene.startEventDialogue(CHAPTER4_IDLE_EXPERIMENT_RESULT_LINES, () => {
          unlockWithToast(scene, IDLE_EXPERIMENT_MEMORY_ID);
          unlockWithToast(scene, NAOKI_SECRET_MEMORY_ID);
          scene.startEventDialogue(CHAPTER4_OBSERVER_THEORY_LINES, () => {
            unlockWithToast(scene, OBSERVATION_THEORY_MEMORY_ID);
            scene.startEventDialogue(CHAPTER4_SEARCH_PLAN_LINES, () => startChapter4FreeRoam(scene, deskGridX, deskGridY));
          });
        });
      });
    });
  });
}

// 会議の席から自由行動を始める。チャプター4の始まりを状態キャプチャの位置にする（世界崩壊の回数には数えない）。
function startChapter4FreeRoam(scene: SharedSpaceScene, deskGridX: number, deskGridY: number): void {
  const seat = getMiraiMeetingSeat(deskGridX, deskGridY);
  setGamePhase(scene, "chapter4_morning");
  markChapter4SharedThisLoop(scene);
  scene.captureStateForEvent(seat.gridX, seat.gridY);
  scene.playWhiteFlash(() => {
    scene.scene.start("SharedSpaceScene", { startWithWhiteFlash: true, spawnGridX: seat.gridX, spawnGridY: seat.gridY, facingDirection: "right" });
  });
}

// ---- 2章：自由行動中に研究員へ話しかけたとき ----
export function getChapter4TalkEvent(scene: BaseGameplayScene, npcName: string): TalkEvent | null {
  if (getGamePhase(scene) !== "chapter4_morning") return null;
  if (isWorldCollapsedThisLoop(scene)) return getCollapsedTalkEvent(scene);
  if (isChapter4UnsharedDay(scene)) return npcName === "ヒカリ" ? getPendingOptionalMemoryTalk(scene) : null;
  if (npcName === "ナオキ" && isMemoryUnlocked(scene, FIRST_UNIT_LOG_MEMORY_ID) && !isMemoryUnlocked(scene, WAVE_DIRECTION_MEMORY_ID)) {
    return {
      lines: NAOKI_MEASURE_LINES,
      onEnd: () => scene.lookUpAtObserver(() => {
        scene.startEventDialogue(NAOKI_MEASURE_AFTER_GAZE_LINES, () => unlockWithToast(scene, WAVE_DIRECTION_MEMORY_ID));
      }),
    };
  }
  return null;
}

// 同行しているヒカリのヒントの手順（chapter4.md 2.3〜2.5）。進み具合で、今の手順のヒントを出す。
const isUnlocked = (id: string) => (scene: Phaser.Scene) => isMemoryUnlocked(scene, id);
const HIKARI_HINT_STEPS: readonly HintStep[] = [
  { id: "chapter4-oldLab-sofa", isDone: (scene) => hasReadOldLabClue(scene) || isMemoryUnlocked(scene, DOCTOR_NOTE_MEMORY_ID), hints: OLD_LAB_SOFA_HINT_LINES },
  { id: "chapter4-oldLab-note", isDone: isUnlocked(DOCTOR_NOTE_MEMORY_ID), hints: OLD_LAB_NOTE_HINT_LINES },
  { id: "chapter4-devRoom-find", isDone: (scene) => hasFoundLogMachine(scene) || isMemoryUnlocked(scene, FIRST_UNIT_LOG_MEMORY_ID), hints: LOG_FIND_HINT_LINES },
  { id: "chapter4-devRoom-log", isDone: isUnlocked(FIRST_UNIT_LOG_MEMORY_ID), hints: LOG_HINT_LINES },
  { id: "chapter4-spaceLab-measure", isDone: isUnlocked(WAVE_DIRECTION_MEMORY_ID), hints: [HIKARI_MEASURE_HINT_LINES] },
];

// 同行しているヒカリに話しかけられるか。
export function canTalkToChapter4Follower(scene: BaseGameplayScene, name: string): boolean {
  return getGamePhase(scene) === "chapter4_morning" && name === "ヒカリ";
}
// 同行しているヒカリに話しかけたとき。今の手がかりに合わせたヒントを、話しかけるたびに1段ずつ出す。
export function getChapter4FollowerTalk(scene: BaseGameplayScene, name: string): TalkEvent | null {
  if (!canTalkToChapter4Follower(scene, name)) return null;
  if (isWorldCollapsedThisLoop(scene)) return getCollapsedTalkEvent(scene);
  const pendingTalk = getPendingOptionalMemoryTalk(scene);
  if (pendingTalk) return pendingTalk;
  return { lines: takeHint(scene, HIKARI_HINT_STEPS) ?? HIKARI_ALL_FOUND_LINES };
}

// ---- 2.3・2.4：調べたとき ----
// defaultLinesは、その物を調べたときのいつもの文。
export function getChapter4ExamineEvent(scene: BaseGameplayScene, targetId: string, defaultLines: DialogueLine[]): TalkEvent | null {
  if (getGamePhase(scene) !== "chapter4_morning") return null;
  const [room, target] = targetId.split(":");
  if (isChapter4UnsharedDay(scene)) return isSearchTarget(scene, room, target) ? { lines: SEARCH_ALONE_LINES } : null;
  if (room === "oldLab" && !isMemoryUnlocked(scene, DOCTOR_NOTE_MEMORY_ID)) return getOldLabExamineEvent(scene, target, defaultLines);
  if (room === "devRoom" && target === "files") {
    if (!isMemoryUnlocked(scene, DOCTOR_NOTE_MEMORY_ID)) return { lines: LOG_BEFORE_NOTE_LINES };
    if (!isMemoryUnlocked(scene, FIRST_UNIT_LOG_MEMORY_ID)) {
      markLogMachineFound(scene);
      return { lines: LOG_INTRO_LINES, onEnd: () => runLogMatching(scene) };
    }
  }
  return null;
}

// 裏付け探しの手がかりになる物（まだ調べ終えていないもの）。
function isSearchTarget(scene: BaseGameplayScene, room: string, target: string): boolean {
  if (room === "oldLab") return (target === OLD_LAB_CLUE_TARGET || target === OLD_LAB_NOTE_TARGET) && !isMemoryUnlocked(scene, DOCTOR_NOTE_MEMORY_ID);
  return room === "devRoom" && target === "files" && isMemoryUnlocked(scene, DOCTOR_NOTE_MEMORY_ID) && !isMemoryUnlocked(scene, FIRST_UNIT_LOG_MEMORY_ID);
}

function getOldLabExamineEvent(scene: BaseGameplayScene, target: string, defaultLines: DialogueLine[]): TalkEvent | null {
  if (target === OLD_LAB_CLUE_TARGET) return { lines: defaultLines, onEnd: () => markOldLabClueRead(scene) };
  if (target === OLD_LAB_NOTE_TARGET && hasReadOldLabClue(scene)) {
    return { lines: OLD_LAB_DOCTOR_NOTE_LINES, onEnd: () => unlockWithToast(scene, DOCTOR_NOTE_MEMORY_ID) };
  }
  return null;
}

// ログ照合（chapter4.md 2.4）。正しい日付を選ぶか、やめるまで選び直せる。
const ASK_HIKARI_LABEL = "ヒカリに相談する";
const QUIT_LABEL = "やめる";
export function runLogMatching(scene: BaseGameplayScene): void {
  let finished = false;
  let quit = false;
  let pendingHint: readonly DialogueLine[] | null = null;
  const choices = [
    ...LOG_CHOICE_LABELS.map((label) => label === LOG_CORRECT_LABEL
      ? { label, lines: LOG_CORRECT_LINES, onSelect: () => { finished = true; } }
      : { label, lines: LOG_WRONG_LINES[label] }),
    { label: ASK_HIKARI_LABEL, lines: [] as DialogueLine[], onSelect: () => { pendingHint = takeHint(scene, HIKARI_HINT_STEPS); } },
    { label: QUIT_LABEL, lines: [] as DialogueLine[], onSelect: () => { finished = true; quit = true; } },
  ];
  scene.startEventDialogue([{ speakerName: "", portraitKey: "", text: LOG_CHOICE_PROMPT, choices }], () => {
    if (pendingHint) {
      const hint = pendingHint;
      scene.startEventDialogue([...hint], () => runLogMatching(scene));
      return;
    }
    if (!finished) {
      runLogMatching(scene);
      return;
    }
    if (!quit) unlockWithToast(scene, FIRST_UNIT_LOG_MEMORY_ID);
  });
}

// ---- 2.4：開発室に、その周で初めて入ったとき ----
export function greetInDevRoom(scene: BaseGameplayScene): void {
  if (getGamePhase(scene) !== "chapter4_morning" || isWorldCollapsedThisLoop(scene) || isChapter4UnsharedDay(scene) || !takeYujiGreeting(scene)) return;
  scene.fadeOutWhiteFlash(() => scene.startEventDialogue(DEV_ROOM_YUJI_GREETING_LINES));
}

// ---- 2.6：歪曲波が増えるたびに呼ぶ（移動の後、放置で増えた後） ----
export function checkChapter4AfterWaveChange(scene: BaseGameplayScene): void {
  if (takeRewindSuggestion(scene)) scene.startEventDialogue(HIKARI_SUGGEST_REWIND_LINES);
}

// ---- 2.7・4章：朝に戻ったとき ----
export function runChapter4WakeUp(scene: MiraisRoomScene): void {
  const showsCorruption = takeFirstCorruptionNotice(scene);
  scene.fadeOutWhiteFlash(() => {
    if (!showsCorruption) {
      if (isMemoryCorrupted(scene, NAOKI_SECRET_MEMORY_ID)) playMemoryCrackSound(scene);
      scene.startEventDialogue(getReturnLines(scene), () => goToChapter4LoopMeeting(scene));
      return;
    }
    const showCorruption = () => {
      playMemoryCrackSound(scene);
      scene.startEventDialogue(FIRST_CORRUPTION_LINES, () => {
        setGamePhase(scene, "chapter4_corruption_check");
        scene.updateGamePhaseText();
      });
    };
    if (scene.registry.get(PROGRESS_KEYS.isReturnFromCollapse) === true) scene.startEventDialogue(getReturnLines(scene), showCorruption);
    else showCorruption();
  });
}
// メニューが閉じている間、毎フレーム呼ぶ。破損した記憶を見終えてメニューを閉じていたら、朝の会議へ進めてtrueを返す。
export function checkChapter4AfterMenuClosed(scene: BaseGameplayScene): boolean {
  if (!takeCorruptionCheckFinished(scene)) return false;
  continueAfterCorruptionCheck(scene);
  return true;
}
function continueAfterCorruptionCheck(scene: BaseGameplayScene): void {
  setGamePhase(scene, "chapter4_loop_return");
  scene.startEventDialogue([{ speakerName: "ミライ", portraitKey: "mirai", text: "……みんなのところに行かなきゃ" }], () => goToChapter4LoopMeeting(scene));
}
function goToChapter4LoopMeeting(scene: BaseGameplayScene): void {
  scene.playWhiteFlash(() => scene.scene.start("SharedSpaceScene", { startWithWhiteFlash: true }));
}

export function runChapter4LoopMeeting(scene: SharedSpaceScene, deskGridX: number, deskGridY: number): void {
  const shared = getUnlockedChapter4RequiredIds(scene);
  const isComplete = shared.length === CHAPTER4_REQUIRED_MEMORIES.length;
  const closing = CHAPTER4_SHARE_CLOSING_LINES_BY_COUNT[shared.length];
  const lines: DialogueLine[] = [
    ...MEETING_QUESTION_LINES,
    {
      speakerName: "",
      portraitKey: "",
      text: "「ループ知識共有」を選ぶと、ミライの記憶を研究員たちへ伝えられます",
      choices: [
        {
          label: "ループ知識共有",
          lines: [...CHAPTER4_SHARE_NARRATION_LINES, ...closing, ...(isComplete ? [observerChoiceLine(scene)] : [])],
          onSelect: () => {
            setSharedRequiredCount(scene, shared.length);
            markChapter4SharedThisLoop(scene);
            unlockPendingOptionalMemories(scene);
          },
        },
        { label: "特にないよ", lines: [...KEEP_SECRET_LINES, ...MEETING_CLOSING_LINES], onSelect: () => setSharedRequiredCount(scene, 0) },
      ],
    },
  ];
  gatherAtMeetingTable(scene, deskGridX, deskGridY);
  scene.fadeOutWhiteFlash(() => {
    scene.startEventDialogue(lines, () => {
      if (getGamePhase(scene) === "chapter4_demo_end") {
        scene.playBlackout(() => scene.scene.start("DemoEndScene"));
        return;
      }
      const seat = getMiraiMeetingSeat(deskGridX, deskGridY);
      setGamePhase(scene, "chapter4_morning");
      scene.playWhiteFlash(() => {
        scene.scene.start("SharedSpaceScene", { startWithWhiteFlash: true, spawnGridX: seat.gridX, spawnGridY: seat.gridY, facingDirection: "right" });
      });
    });
  });
}

// 4.1：紫の選択肢だけの画面。選ぶ以外の操作はできない。選ぶと、観測者が補った形で破損が治る。
function observerChoiceLine(scene: SharedSpaceScene): DialogueLine {
  return {
    ...OBSERVER_CHOICE_PROMPT,
    choices: [{
      label: OBSERVER_CHOICE_LABEL,
      tone: "observer",
      lines: OBSERVER_CHOICE_LINES,
      onSelect: () => {
        unlockMemory(scene, NAOKI_SECRET_MEMORY_ID);
        markReachedDemoEnd(scene);
        setGamePhase(scene, "chapter4_demo_end");
      },
    }],
  };
}
