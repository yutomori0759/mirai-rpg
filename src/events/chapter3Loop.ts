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
  hasNoticedShadowIncrease,
  noticeShadowIncreaseIfPending,
  hasNoticedCaptureRaisesWave,
  isWorldCollapsedThisLoop,
  markReachedChapter4,
  noticeTimeMachineIfReady,
  recordChapter3Capture,
  SAE_TALK_WAVE_THRESHOLD,
  setSharedRequiredCount,
} from "../systems/chapter3Progress";
import { DialogueLine } from "../systems/dialogue";
import { getDistortionWave } from "../systems/distortionWave";
import { getMemoryUnlockToastText, isMemoryUnlocked, unlockMemory, type MemoryCategory } from "../systems/memory";
import { getGamePhase, setGamePhase } from "../phase/gamePhase";
import { getMiraiMeetingSeat, gatherAtMeetingTable } from "./chapter1MorningMeeting";
import {
  COLLAPSED_STAFF_LINES,
  FIRST_RETURN_LINES,
  HIKARI_CAPTURE_DANGER_LINES,
  HIKARI_CAPTURE_RAISES_WAVE_LINES,
  KEEP_SECRET_LINES,
  MEETING_CLOSING_LINES,
  MEETING_QUESTION_LINES,
  MIRAI_NOTICES_CAPTURE_LINES,
  MIRAI_NOTICES_SHADOW_INCREASE_LINES,
  MIRAI_NOTICES_TIME_MACHINE_LINES,
  MIRAI_WORLD_COLLAPSE_LINES,
  NAOKI_SHADOW_LINES,
  NOTHING_TO_SHARE_LINES,
  RETURN_LINES,
  SAE_WAVE_PATTERN_LINES,
  SHARE_COMPLETE_LINES,
  SHARE_INCOMPLETE_LINES,
  SHARE_LINES_BY_MEMORY_ID,
  SHARE_OPENING_LINES,
} from "./chapter3Dialogues";

const OPTIONAL_MEMORY_IDS = [CAPTURE_RAISES_WAVE_MEMORY_ID, CAPTURE_DANGER_MEMORY_ID];

function unlockMemoryWithToast(scene: BaseGameplayScene, category: MemoryCategory, entryId: string): void {
  if (!isMemoryUnlocked(scene, category, entryId)) {
    unlockMemory(scene, category, entryId);
    scene.showMemoryUnlockToast(getMemoryUnlockToastText(category, entryId));
  }
}

const unlockResearchMemory = (scene: BaseGameplayScene, entryId: string) => unlockMemoryWithToast(scene, "research", entryId);
const unlockRequiredMemory = (scene: BaseGameplayScene, entryId: string) => unlockMemoryWithToast(scene, "staff", entryId);

// 任意の記憶のうち、ミライが経験済みで、まだ記憶として残していないもの。
function getPendingOptionalMemoryIds(scene: BaseGameplayScene): string[] {
  return OPTIONAL_MEMORY_IDS.filter((id) => {
    if (isMemoryUnlocked(scene, "research", id)) return false;
    return id === CAPTURE_RAISES_WAVE_MEMORY_ID ? hasNoticedCaptureRaisesWave(scene) : getWorldCollapseCount(scene) > 0;
  });
}

// チャプター3で研究員に話しかけたとき、条件がそろっていれば通常の会話の代わりに再生するイベント会話。
export function getChapter3TalkEvent(
  scene: BaseGameplayScene,
  npcName: string,
): { lines: DialogueLine[]; onEnd?: () => void } | null {
  if (getGamePhase(scene) !== "chapter3_morning") return null;
  if (isWorldCollapsedThisLoop(scene)) return { lines: COLLAPSED_STAFF_LINES };
  const wave = getDistortionWave(scene);
  if (npcName === "サエ" && wave >= SAE_TALK_WAVE_THRESHOLD && !isRequiredMemoryUnlocked(scene, SAE_REQUIRED_MEMORY_ID)) {
    return { lines: SAE_WAVE_PATTERN_LINES, onEnd: () => unlockRequiredMemory(scene, SAE_REQUIRED_MEMORY_ID) };
  }
  if (npcName === "ナオキ" && hasNoticedShadowIncrease(scene) && !isRequiredMemoryUnlocked(scene, NAOKI_REQUIRED_MEMORY_ID)) {
    return { lines: NAOKI_SHADOW_LINES, onEnd: () => unlockRequiredMemory(scene, NAOKI_REQUIRED_MEMORY_ID) };
  }
  if (npcName === "ヒカリ") {
    const [pending] = getPendingOptionalMemoryIds(scene);
    if (pending) {
      const lines = pending === CAPTURE_RAISES_WAVE_MEMORY_ID ? HIKARI_CAPTURE_RAISES_WAVE_LINES : HIKARI_CAPTURE_DANGER_LINES;
      return { lines, onEnd: () => unlockResearchMemory(scene, pending) };
    }
  }
  return null;
}

// 状態キャプチャの直後に呼ぶ。3回目の気づき・世界崩壊の独り言を再生する。
export function checkChapter3AfterCapture(scene: BaseGameplayScene): void {
  if (getGamePhase(scene) !== "chapter3_morning") return;
  const { miraiNoticed, worldCollapsed } = recordChapter3Capture(scene);
  const lines = [...(miraiNoticed ? MIRAI_NOTICES_CAPTURE_LINES : []), ...(worldCollapsed ? MIRAI_WORLD_COLLAPSE_LINES : [])];
  if (lines.length) scene.startEventDialogue(lines);
}

// 1マス移動するたびに呼ぶ。影から逃げ切った後の気づきと、タイムマシンを起動できる量に達したときの気づきを流す。
export function checkChapter3AfterMove(scene: BaseGameplayScene, isBeingChased: boolean): void {
  if (getGamePhase(scene) !== "chapter3_morning" || isBeingChased) return;
  if (noticeShadowIncreaseIfPending(scene)) {
    scene.startEventDialogue(MIRAI_NOTICES_SHADOW_INCREASE_LINES);
    return;
  }
  if (noticeTimeMachineIfReady(scene)) {
    scene.startEventDialogue(MIRAI_NOTICES_TIME_MACHINE_LINES);
  }
}

// 完全巻き戻しで3月3日の朝に目覚めた直後。初めて戻ったときに、必須の記憶3（タイムマシン）を解放する。
export function runChapter3WakeUp(scene: MiraisRoomScene, isFirstReturn: boolean): void {
  scene.fadeOutWhiteFlash(() => {
    scene.startEventDialogue(isFirstReturn ? FIRST_RETURN_LINES : RETURN_LINES, () => {
      unlockRequiredMemory(scene, TIME_MACHINE_REQUIRED_MEMORY_ID);
      scene.playWhiteFlash(() => {
        scene.scene.start("SharedSpaceScene", { startWithWhiteFlash: true });
      });
    });
  });
}

// ループ知識共有会議。共有を選ぶと、解放済みの必須の記憶と、経験済みの任意の記憶をまとめて話す。
export function runChapter3LoopMeeting(scene: SharedSpaceScene, deskGridX: number, deskGridY: number): void {
  const required = CHAPTER3_REQUIRED_MEMORIES.map(({ id }) => id).filter((id) => isRequiredMemoryUnlocked(scene, id));
  const optional = OPTIONAL_MEMORY_IDS.filter((id) => isMemoryUnlocked(scene, "research", id));
  const pending = getPendingOptionalMemoryIds(scene);
  const topics = [...required, ...optional, ...pending];
  const isComplete = required.length === CHAPTER3_REQUIRED_MEMORIES.length;
  const shareLines = topics.length
    ? [
      ...SHARE_OPENING_LINES,
      ...topics.flatMap((id) => SHARE_LINES_BY_MEMORY_ID[id]),
      ...(isComplete ? SHARE_COMPLETE_LINES : SHARE_INCOMPLETE_LINES),
    ]
    : NOTHING_TO_SHARE_LINES;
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
            pending.forEach((id) => unlockResearchMemory(scene, id));
            if (isComplete) markReachedChapter4(scene);
          },
        },
        { label: "特にないよ", lines: KEEP_SECRET_LINES, onSelect: () => setSharedRequiredCount(scene, 0) },
      ],
    },
    ...MEETING_CLOSING_LINES,
  ];
  gatherAtMeetingTable(scene, deskGridX, deskGridY);
  scene.fadeOutWhiteFlash(() => {
    scene.startEventDialogue(lines, () => {
      scene.playWhiteFlash(() => {
        setGamePhase(scene, "chapter3_morning");
        const seat = getMiraiMeetingSeat(deskGridX, deskGridY);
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