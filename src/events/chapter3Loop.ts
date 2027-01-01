import type { BaseGameplayScene } from "../scenes/BaseGameplayScene";
import type { MiraisRoomScene } from "../scenes/MiraisRoomScene";
import type { SharedSpaceScene } from "../scenes/SharedSpaceScene";
import {
  CAPTURE_DANGER_MEMORY_ID,
  CAPTURE_RAISES_WAVE_MEMORY_ID,
  CHAPTER3_REQUIRED_MEMORIES,
  isRequiredMemoryUnlocked,
  NAOKI_REQUIRED_MEMORY_ID,
  SAE_REQUIRED_MEMORY_ID,
  TIME_MACHINE_REQUIRED_MEMORY_ID,
  getWorldCollapseCount,
  getFirstShadowStage,
  hasNoticedShadowIncrease,
  setFirstShadowStage,
  noticeShadowIncreaseIfPending,
  hasHeardTimeMachineHint,
  markTimeMachineHintHeard,
  hasSaeRequestedThisLoop,
  markSaeRequested,
  noticeGarbledSpeechIfFirst,
  hasNoticedCaptureRaisesWave,
  isWorldCollapsedThisLoop,
  hasReachedChapter4,
  markReachedChapter4,
  noticeTimeMachineIfReady,
  recordChapter3Capture,
  SAE_TALK_WAVE_THRESHOLD,
  setSharedRequiredCount,
} from "../systems/chapter3Progress";
import { DialogueLine } from "../systems/dialogue";
import { getDistortionWave } from "../systems/distortionWave";
import { FIRST_SHADOW_DISTANCE_TILES, FIRST_SHADOW_STEPS_AFTER_ENTERING, FIRST_SHADOW_WAVE_THRESHOLD } from "../systems/gameBalance";
import { SPACE_LAB } from "../scenes/roomLayouts";
import { getArrival, LINKS, MAPS, type MapId } from "../scenes/mapLinks";
import type { Direction } from "../systems/interaction";
import { getMemoryUnlockToastText, isMemoryUnlocked, unlockMemory } from "../systems/memory";
import { getGamePhase, isFreeRoamPhase, setGamePhase } from "../phase/gamePhase";
import { PROGRESS_KEYS } from "../systems/progressKeys";
import { runChapter4OpeningMeeting } from "./chapter4";
import { getMiraiMeetingSeat, gatherAtMeetingTable } from "./chapter1MorningMeeting";
import {
  COLLAPSED_EXAMINE_LINES,
  COLLAPSED_STAFF_LINES,
  FIRST_COLLAPSED_TALK_LINES,
  FIRST_SHADOW_COLLAPSED_REPORT_LINES,
  FIRST_SHADOW_APPEAR_LINES,
  FIRST_SHADOW_ESCAPED_LINES,
  FIRST_SHADOW_REPORT_LINES,
  FIRST_RETURN_FROM_COLLAPSE_LINES,
  MIRAI_NOTICES_GARBLED_SPEECH_LINES,
  MORNING_CAPTURE_LINES,
  FIRST_RETURN_LINES,
  HIKARI_CAPTURE_DANGER_LINES,
  HIKARI_CAPTURE_RAISES_WAVE_LINES,
  KEEP_SECRET_LINES,
  MEETING_CLOSING_LINES,
  MEETING_QUESTION_LINES,
  MIRAI_NOTICES_CAPTURE_LINES,
  getMiraiNoticesShadowIncreaseLines,
  getMiraiNoticesTimeMachineLines,
  HIKARI_TIME_MACHINE_HINT_LINES,
  MIRAI_FIRST_WORLD_COLLAPSE_LINES,
  MIRAI_WORLD_COLLAPSE_LINES,
  NAOKI_SHADOW_LINES,
  NOTHING_TO_SHARE_LINES,
  RETURN_FROM_COLLAPSE_LINES,
  RETURN_LINES,
  SAE_AFTER_REQUEST_LINES,
  SAE_REPEAT_REQUEST_LINES,
  SAE_REQUEST_LINES,
  SAE_WAVE_PATTERN_LINES,
  SHARE_COMPLETE_LINES,
  SHARE_INCOMPLETE_LINES,
  SHARE_LINES_BY_MEMORY_ID,
  SHARE_OPENING_LINES,
} from "./chapter3Dialogues";

const OPTIONAL_MEMORY_IDS = [CAPTURE_RAISES_WAVE_MEMORY_ID, CAPTURE_DANGER_MEMORY_ID];

function unlockMemoryWithToast(scene: BaseGameplayScene, entryId: string): void {
  if (!isMemoryUnlocked(scene, entryId)) {
    unlockMemory(scene, entryId);
    scene.showMemoryUnlockToast(getMemoryUnlockToastText(entryId));
  }
}

// 任意の記憶のうち、ミライが経験済みで、まだ記憶として残していないもの。
function getPendingOptionalMemoryIds(scene: BaseGameplayScene): string[] {
  return OPTIONAL_MEMORY_IDS.filter((id) => {
    if (isMemoryUnlocked(scene, id)) return false;
    return id === CAPTURE_RAISES_WAVE_MEMORY_ID ? hasNoticedCaptureRaisesWave(scene) : getWorldCollapseCount(scene) > 0;
  });
}

// ミライが経験したがまだ記憶になっていない任意の記憶を、ヒカリと話して記憶にする会話。
// 経験した記録と記憶の解放はチャプターをまたいで残るので、どのチャプターで経験しても、記憶になるのは一度だけ。
export function getPendingOptionalMemoryTalk(scene: BaseGameplayScene): { lines: DialogueLine[]; onEnd: () => void } | null {
  const [pending] = getPendingOptionalMemoryIds(scene);
  if (!pending) return null;
  const lines = pending === CAPTURE_RAISES_WAVE_MEMORY_ID ? HIKARI_CAPTURE_RAISES_WAVE_LINES : HIKARI_CAPTURE_DANGER_LINES;
  return { lines, onEnd: () => unlockMemoryWithToast(scene, pending) };
}
// ループ知識共有会議で共有したときに呼ぶ。まだ記憶になっていない経験も、話したことで記憶になる。
export function unlockPendingOptionalMemories(scene: BaseGameplayScene): void {
  getPendingOptionalMemoryIds(scene).forEach((id) => unlockMemoryWithToast(scene, id));
}

// チャプター3で研究員に話しかけたとき、条件がそろっていれば通常の会話の代わりに再生するイベント会話。
export function getChapter3TalkEvent(
  scene: BaseGameplayScene,
  npcName: string,
): { lines: DialogueLine[]; onEnd?: () => void } | null {
  if (getGamePhase(scene) !== "chapter3_morning") return null;
  if (isWorldCollapsedThisLoop(scene)) return getCollapsedTalk(scene);
  const wave = getDistortionWave(scene);
  if (npcName === "サエ" && wave >= SAE_TALK_WAVE_THRESHOLD) {
    const isBeforeFirstShadow = getFirstShadowStage(scene) === "none";
    if (isBeforeFirstShadow && hasSaeRequestedThisLoop(scene)) return { lines: SAE_AFTER_REQUEST_LINES };
    const asksToCheckNaoki = isBeforeFirstShadow && !hasSaeRequestedThisLoop(scene);
    if (!isRequiredMemoryUnlocked(scene, SAE_REQUIRED_MEMORY_ID)) {
      return {
        lines: asksToCheckNaoki ? [...SAE_WAVE_PATTERN_LINES, ...SAE_REQUEST_LINES] : SAE_WAVE_PATTERN_LINES,
        onEnd: () => {
          if (asksToCheckNaoki) markSaeRequested(scene);
          unlockMemoryWithToast(scene, SAE_REQUIRED_MEMORY_ID);
        },
      };
    }
    if (asksToCheckNaoki) {
      return { lines: SAE_REPEAT_REQUEST_LINES, onEnd: () => markSaeRequested(scene) };
    }
  }
  if (npcName === "ナオキ" && hasNoticedShadowIncrease(scene) && !isRequiredMemoryUnlocked(scene, NAOKI_REQUIRED_MEMORY_ID)) {
    return { lines: NAOKI_SHADOW_LINES, onEnd: () => unlockMemoryWithToast(scene, NAOKI_REQUIRED_MEMORY_ID) };
  }
  if (npcName === "ヒカリ") {
    const pendingTalk = getPendingOptionalMemoryTalk(scene);
    if (pendingTalk) return pendingTalk;
    if (!hasHeardTimeMachineHint(scene) && !isRequiredMemoryUnlocked(scene, TIME_MACHINE_REQUIRED_MEMORY_ID)) {
      return { lines: HIKARI_TIME_MACHINE_HINT_LINES, onEnd: () => markTimeMachineHintHeard(scene) };
    }
  }
  return null;
}

// 世界が崩壊した世界で、言葉が届かないと初めて気づいたときに解放する記憶。
const UNREACHABLE_WORLD_MEMORY_ID = "anomaly-1";

// 世界崩壊の最中に何かを調べたとき（チャプター4でも使う）。崩壊していなければnull。
export function getCollapsedExamineEvent(scene: BaseGameplayScene): { lines: DialogueLine[]; onEnd?: () => void } | null {
  if (!isFreeRoamPhase(getGamePhase(scene)) || !isWorldCollapsedThisLoop(scene)) return null;
  const count: number = scene.registry.get(PROGRESS_KEYS.collapsedExamineCount) ?? 0;
  scene.registry.set(PROGRESS_KEYS.collapsedExamineCount, count + 1);
  return { lines: [COLLAPSED_EXAMINE_LINES[count % COLLAPSED_EXAMINE_LINES.length]] };
}
// 世界崩壊の最中に話しかけたときの会話（チャプター4でも使う）。
export function getCollapsedTalkEvent(scene: BaseGameplayScene): { lines: DialogueLine[]; onEnd?: () => void } {
  return getCollapsedTalk(scene);
}
// 世界崩壊の最中に話しかけたときの会話。初めてのときだけ長くし、記憶を解放する。
function getCollapsedTalk(scene: BaseGameplayScene, firstLines: DialogueLine[] = []): { lines: DialogueLine[]; onEnd?: () => void } {
  if (isMemoryUnlocked(scene, UNREACHABLE_WORLD_MEMORY_ID)) {
    return { lines: firstLines.length ? firstLines : COLLAPSED_STAFF_LINES };
  }
  return {
    lines: [...firstLines, ...FIRST_COLLAPSED_TALK_LINES],
    onEnd: () => unlockMemoryWithToast(scene, UNREACHABLE_WORLD_MEMORY_ID),
  };
}

// 状態キャプチャの直後に呼ぶ。3回目の気づき・世界崩壊の独り言を再生する。
export function checkChapter3AfterCapture(scene: BaseGameplayScene): void {
  if (!isFreeRoamPhase(getGamePhase(scene))) return;
  const { miraiNoticed, worldCollapsed } = recordChapter3Capture(scene);
  const collapseLines = getWorldCollapseCount(scene) === 1 ? MIRAI_FIRST_WORLD_COLLAPSE_LINES : MIRAI_WORLD_COLLAPSE_LINES;
  const lines = [...(miraiNoticed ? MIRAI_NOTICES_CAPTURE_LINES : []), ...(worldCollapsed ? collapseLines : [])];
  if (lines.length) scene.startEventDialogue(lines);
}

// 聞き取れない台詞を含む会話が終わった直後に呼ぶ。初めてのときだけ、ミライの気づきの独り言を流す。
export function checkChapter3AfterGarbledTalk(scene: BaseGameplayScene): void {
  if (noticeGarbledSpeechIfFirst(scene)) scene.startEventDialogue(MIRAI_NOTICES_GARBLED_SPEECH_LINES);
}
// 1マス移動するたびに呼ぶ。影から逃げ切った後の気づきと、タイムマシンを起動できる量に達したときの気づきを流す。
export function checkChapter3AfterMove(scene: BaseGameplayScene, isBeingChased: boolean): void {
  if (getGamePhase(scene) !== "chapter3_morning" || isBeingChased) return;
  if (checkFirstShadowAfterMove(scene)) return;
  const increasedShadowCount = noticeShadowIncreaseIfPending(scene);
  if (increasedShadowCount) {
    scene.startEventDialogue(getMiraiNoticesShadowIncreaseLines(increasedShadowCount));
    return;
  }
  if (noticeTimeMachineIfReady(scene)) {
    scene.startEventDialogue(getMiraiNoticesTimeMachineLines(hasHeardTimeMachineHint(scene)));
  }
}

// 完全巻き戻しで3月3日の朝に目覚めた直後。初めて戻ったときに、必須の記憶3（タイムマシン）を解放する。
// 世界崩壊した周から初めて戻ったときは、崩壊した世界を振り返る独り言にする。
function getWakeUpLines(scene: Phaser.Scene, isFirstReturn: boolean, isFirstReturnFromCollapse: boolean): DialogueLine[] {
  if (isFirstReturnFromCollapse) {
    return isFirstReturn ? [...FIRST_RETURN_FROM_COLLAPSE_LINES, FIRST_RETURN_LINES[FIRST_RETURN_LINES.length - 1]] : FIRST_RETURN_FROM_COLLAPSE_LINES;
  }
  if (isFirstReturn) return FIRST_RETURN_LINES;
  return getReturnLines(scene);
}
// 2回目以降に朝へ戻ったときの独り言（チャプター4でも使う）。世界崩壊した周から戻ったときは、崩壊を振り返る。
export function getReturnLines(scene: Phaser.Scene): DialogueLine[] {
  if (scene.registry.get(PROGRESS_KEYS.isFirstReturnFromCollapse) === true) return FIRST_RETURN_FROM_COLLAPSE_LINES;
  return scene.registry.get(PROGRESS_KEYS.isReturnFromCollapse) === true ? RETURN_FROM_COLLAPSE_LINES : RETURN_LINES;
}
export function runChapter3WakeUp(scene: MiraisRoomScene, isFirstReturn: boolean, isFirstReturnFromCollapse: boolean): void {
  scene.fadeOutWhiteFlash(() => {
    scene.startEventDialogue(getWakeUpLines(scene, isFirstReturn, isFirstReturnFromCollapse), () => {
      unlockMemoryWithToast(scene, TIME_MACHINE_REQUIRED_MEMORY_ID);
      scene.playWhiteFlash(() => {
        scene.scene.start("SharedSpaceScene", { startWithWhiteFlash: true });
      });
    });
  });
}

// ループ知識共有会議。共有を選ぶと、解放済みの必須の記憶と、経験済みの任意の記憶をまとめて話す。
export function runChapter3LoopMeeting(scene: SharedSpaceScene, deskGridX: number, deskGridY: number): void {
  const required = CHAPTER3_REQUIRED_MEMORIES.map(({ id }) => id).filter((id) => isRequiredMemoryUnlocked(scene, id));
  const optional = OPTIONAL_MEMORY_IDS.filter((id) => isMemoryUnlocked(scene, id));
  const pending = getPendingOptionalMemoryIds(scene);
  const topics = [...required, ...optional, ...pending];
  const isComplete = required.length === CHAPTER3_REQUIRED_MEMORIES.length;
  const shareLines = topics.length
    ? [
      ...SHARE_OPENING_LINES,
      ...topics.flatMap((id) => SHARE_LINES_BY_MEMORY_ID[id]),
      ...(isComplete ? SHARE_COMPLETE_LINES : [...SHARE_INCOMPLETE_LINES, ...MEETING_CLOSING_LINES]),
    ]
    : [...NOTHING_TO_SHARE_LINES, ...MEETING_CLOSING_LINES];
  const lines: DialogueLine[] = [
    ...MEETING_QUESTION_LINES,
    {
      speakerName: "",
      portraitKey: "",
      text: "「ループ知識共有」を選ぶと、ミライの記憶を研究員たちへ伝えられます",
      choices: [
        {
          label: "ループ知識共有",
          lines: shareLines,
          onSelect: () => {
            setSharedRequiredCount(scene, required.length);
            pending.forEach((id) => unlockMemoryWithToast(scene, id));
            if (isComplete) markReachedChapter4(scene);
          },
        },
        { label: "特にないよ", lines: [...KEEP_SECRET_LINES, ...MEETING_CLOSING_LINES], onSelect: () => setSharedRequiredCount(scene, 0) },
      ],
    },
  ];
  gatherAtMeetingTable(scene, deskGridX, deskGridY);
  scene.fadeOutWhiteFlash(() => {
    scene.startEventDialogue(lines, () => {
      if (hasReachedChapter4(scene)) {
        // 3つとも共有したときは、会議を締めずにチャプター4の会議へそのまま続ける（chapter4.md 1章）。
        runChapter4OpeningMeeting(scene, deskGridX, deskGridY);
        return;
      }
      const seat = getMiraiMeetingSeat(deskGridX, deskGridY);
      setGamePhase(scene, "chapter3_morning");
      scene.playWhiteFlash(() => {
        scene.scene.start("SharedSpaceScene", {
          startWithWhiteFlash: true,
          spawnGridX: seat.gridX,
          spawnGridY: seat.gridY,
          facingDirection: "right",
        });
      });
    });
  });
}
// チャプター3の最初の影。歪曲波がFIRST_SHADOW_WAVE_THRESHOLD以上で空間研究室に入り、数歩歩くと現れる。
// 影は、ミライから部屋の中央（装置）の方へ4マス離れた位置に出す。画面内に見えて、入ってきた扉の側が空く。
let stepsInSpaceLab = 0;
function checkFirstShadowAfterMove(scene: BaseGameplayScene): boolean {
  const stage = getFirstShadowStage(scene);
  if (stage === "chasing" && scene.scene.key !== "SpaceLabScene") {
    setFirstShadowStage(scene, "returning");
    scene.startEventDialogue(FIRST_SHADOW_ESCAPED_LINES, () => walkBackToSpaceLab(scene));
    return true;
  }
  if (stage !== "none" || scene.scene.key !== "SpaceLabScene" || getDistortionWave(scene) < FIRST_SHADOW_WAVE_THRESHOLD) {
    return false;
  }
  stepsInSpaceLab += 1;
  if (stepsInSpaceLab < FIRST_SHADOW_STEPS_AFTER_ENTERING) {
    return false;
  }
  setFirstShadowStage(scene, "chasing");
  const player = scene.getPlayerGrid();
  const centerX = SPACE_LAB.x + SPACE_LAB.widthInTiles / 2;
  const centerY = SPACE_LAB.y + SPACE_LAB.heightInTiles / 2;
  const length = Math.hypot(centerX - player.gridX, centerY - player.gridY) || 1;
  scene.spawnScriptedEnemyAtGrid(
    Math.round(player.gridX + ((centerX - player.gridX) / length) * FIRST_SHADOW_DISTANCE_TILES),
    Math.round(player.gridY + ((centerY - player.gridY) / length) * FIRST_SHADOW_DISTANCE_TILES),
  );
  scene.startEventDialogue(FIRST_SHADOW_APPEAR_LINES);
  return true;
}

const OPPOSITE: Record<Direction, Direction> = { up: "down", down: "up", left: "right", right: "left" };

// 逃げ切った後、空間研究室の扉の前まで自動で歩き、白フラッシュで部屋に戻る。
// 空間研究室とつながっていない場所にいる場合は、自分で戻ってもらう（目的欄で案内する）。
function walkBackToSpaceLab(scene: BaseGameplayScene): void {
  const here = (Object.keys(MAPS) as MapId[]).find((id) => MAPS[id].sceneKey === scene.scene.key);
  const link = here && LINKS.some(([a, b]) => (a.map === here && b.map === "spaceLab") || (b.map === here && a.map === "spaceLab"));
  if (!here || !link) return;
  const { spawnGridX, spawnGridY, facingDirection } = getArrival(here, "spaceLab");
  scene.walkEvent([{ goal: { gridX: spawnGridX, gridY: spawnGridY }, facing: OPPOSITE[facingDirection] }], () => {
    scene.playWhiteFlash(() => {
      scene.scene.start("SpaceLabScene", { startWithWhiteFlash: true, ...getArrival("spaceLab", here) });
    });
  });
}

// 空間研究室に入るたび（SpaceLabScene.onRoomReady）に呼ぶ。歩数を数え直し、逃げ切った後ならナオキへの報告を始める。
export function continueFirstShadowInSpaceLab(scene: BaseGameplayScene): void {
  stepsInSpaceLab = 0;
  if (getGamePhase(scene) !== "chapter3_morning" || getFirstShadowStage(scene) !== "returning") return;
  if (isWorldCollapsedThisLoop(scene)) {
    // 世界崩壊中はナオキに伝わらない。この周では報告できなかったことにして、次の周でやり直す。
    const talk = getCollapsedTalk(scene, FIRST_SHADOW_COLLAPSED_REPORT_LINES);
    scene.fadeOutWhiteFlash(() => {
      scene.startEventDialogue(talk.lines, () => {
        setFirstShadowStage(scene, "unreported");
        talk.onEnd?.();
      });
    });
    return;
  }
  scene.fadeOutWhiteFlash(() => {
    scene.startEventDialogue(FIRST_SHADOW_REPORT_LINES, () => setFirstShadowStage(scene, "done"));
  });
}

// チャプター3の最初の自由行動が始まる直前（チャプター2シーン13の会議の最後）に呼ぶ。
// 会議の席で状態キャプチャを取り、そこをセーブの位置にする。ループ後の朝の会議では行わない。
// 世界崩壊の回数やチャプター3のキャプチャ回数には数えず、歪曲波も増やさない。
export function captureAtChapter3Start(scene: BaseGameplayScene, seat: { gridX: number; gridY: number }): void {
  setGamePhase(scene, "chapter3_morning");
  scene.captureStateForEvent(seat.gridX, seat.gridY);
}

export { MORNING_CAPTURE_LINES };
