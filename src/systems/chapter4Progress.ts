import Phaser from "phaser";
import { getDistortionWave } from "./distortionWave";
import { REWIND_SUGGEST_WAVE_THRESHOLD, SAFETY_REWIND_WAVE_THRESHOLD, TIME_MACHINE_WAVE_THRESHOLD } from "./gameBalance";
import { findMemoryEntry, isMemoryCorrupted, isMemoryUnlocked } from "./memory";
import { PROGRESS_KEYS } from "./progressKeys";
import { isWorldCollapsedThisLoop } from "./chapter3Progress";
import { getGamePhase } from "../phase/gamePhase";

// チャプター4（docs/scenario/chapter4.md）の進行状況。

// チャプター4の必須の記憶。並び順が、案内する順番になる（博士のメモ → 初号機の記録 → 歪みの向き）。
export const CHAPTER4_REQUIRED_MEMORIES: readonly { id: string }[] = [
  { id: "anomaly-4" },
  { id: "wave-6" },
  { id: "wave-7" },
];
export const [DOCTOR_NOTE_MEMORY_ID, FIRST_UNIT_LOG_MEMORY_ID, WAVE_DIRECTION_MEMORY_ID] = CHAPTER4_REQUIRED_MEMORIES.map(({ id }) => id);
// ぐうたら実験で解放する任意の記憶と、最初の会議で解放する任意の記憶。
export const IDLE_EXPERIMENT_MEMORY_ID = "wave-5";
export const NAOKI_SECRET_MEMORY_ID = "naoki-7";
export const OBSERVATION_THEORY_MEMORY_ID = "wave-3";

const KEYS = PROGRESS_KEYS;

export function getUnlockedChapter4RequiredIds(scene: Phaser.Scene): string[] {
  return CHAPTER4_REQUIRED_MEMORIES.map(({ id }) => id).filter((id) => isMemoryUnlocked(scene, id));
}
function hasAllChapter4RequiredMemories(scene: Phaser.Scene): boolean {
  return getUnlockedChapter4RequiredIds(scene).length === CHAPTER4_REQUIRED_MEMORIES.length;
}

// ---- 博士の旧研究室の謎解き（chapter4.md 2.3） ----
// ソファの走り書き（ソファからガラスの装置まで歩く。大事なものは、その途中に置く）を読むと、
// その間の床に落ちている書類の中から、博士のメモを見分けられるようになる。
export const OLD_LAB_CLUE_TARGET = "sofa";
export const OLD_LAB_NOTE_TARGET = "doctorNote";
export function markOldLabClueRead(scene: Phaser.Scene): void {
  scene.registry.set(KEYS.oldLabClueRead, true);
}
export function hasReadOldLabClue(scene: Phaser.Scene): boolean {
  return scene.registry.get(KEYS.oldLabClueRead) === true;
}

// ---- ヒカリのヒント（話しかけるたびに1段進む。chapter4.md 2.3・2.4） ----
export const HIKARI_HINT_STAGE_COUNT = 3;
export type HikariHintTopic = "oldLab" | "log";
const HINT_STAGE_KEYS: Record<HikariHintTopic, string> = { oldLab: KEYS.oldLabHintStage, log: KEYS.logHintStage };
// 次に聞くヒントの段階（0始まり）を返し、1段進める。最後の段階まで来たら、最後の段階を繰り返す。
export function takeNextHintStage(scene: Phaser.Scene, topic: HikariHintTopic): number {
  const stage = Math.min(scene.registry.get(HINT_STAGE_KEYS[topic]) ?? 0, HIKARI_HINT_STAGE_COUNT - 1);
  scene.registry.set(HINT_STAGE_KEYS[topic], stage + 1);
  return stage;
}

// ---- 開発室：ユウジのあいさつ（その周で初めて入ったとき） ----
export function takeYujiGreeting(scene: Phaser.Scene): boolean {
  if (scene.registry.get(KEYS.yujiGreetedThisLoop) === true) return false;
  scene.registry.set(KEYS.yujiGreetedThisLoop, true);
  return true;
}

// ---- 歪曲波が溜まったとき（chapter4.md 2.6） ----
// suggest：ヒカリが朝に戻ることを勧める（その周で1回）。safetyRewind：ミライが自分でタイムマシンを起動する。
export type RewindAssist = "suggest" | "safetyRewind" | null;
export function checkRewindAssist(scene: Phaser.Scene): RewindAssist {
  if (getGamePhase(scene) !== "chapter4_morning") return null;
  const wave = getDistortionWave(scene);
  if (wave >= SAFETY_REWIND_WAVE_THRESHOLD) return "safetyRewind";
  if (wave >= REWIND_SUGGEST_WAVE_THRESHOLD && scene.registry.get(KEYS.rewindSuggestedThisLoop) !== true) {
    scene.registry.set(KEYS.rewindSuggestedThisLoop, true);
    return "suggest";
  }
  return null;
}
export function hasSuggestedRewindThisLoop(scene: Phaser.Scene): boolean {
  return scene.registry.get(KEYS.rewindSuggestedThisLoop) === true;
}

// ---- 最初の記憶の破損（chapter4.md 2.7） ----
// 朝に戻ったときに呼ぶ。ぐうたら実験の記憶が初めて破損したならtrueを返し、案内の演出を出す。
export function takeFirstCorruptionNotice(scene: Phaser.Scene): boolean {
  if (scene.registry.get(KEYS.hasSeenFirstCorruption) === true || !isMemoryCorrupted(scene, NAOKI_SECRET_MEMORY_ID)) return false;
  scene.registry.set(KEYS.hasSeenFirstCorruption, true);
  return true;
}
// 破損した記憶のグループ（メンバー／ナオキ）を開いたら、案内の移動ロックを解く。
export function isCorruptionCheckGroup(groupId: string): boolean {
  return groupId === "naoki";
}

// ---- 体験版の終わり（chapter4.md 4.1） ----
export function markReachedDemoEnd(scene: Phaser.Scene): void {
  scene.registry.set(KEYS.reachedDemoEnd, true);
}
export function hasReachedDemoEnd(scene: Phaser.Scene): boolean {
  return scene.registry.get(KEYS.reachedDemoEnd) === true;
}

// ---- 目的欄（chapter4.md 3章） ----
export function isChapter4HintMilestone(scene: Phaser.Scene): boolean {
  if (isWorldCollapsedThisLoop(scene)) return true;
  if (!isMemoryUnlocked(scene, DOCTOR_NOTE_MEMORY_ID)) return true;
  return hasAllChapter4RequiredMemories(scene);
}
export function getChapter4Hint(scene: Phaser.Scene): string {
  const wave = getDistortionWave(scene);
  if (isWorldCollapsedThisLoop(scene)) {
    return wave >= TIME_MACHINE_WAVE_THRESHOLD
      ? "目標：何かがおかしい……。タイムマシンで、朝に戻らないと"
      : "目標：何かがおかしい……。歪曲波を溜めて、朝に戻らないと";
  }
  if (hasAllChapter4RequiredMemories(scene)) {
    return wave >= TIME_MACHINE_WAVE_THRESHOLD
      ? "おすすめ：タイムマシンで朝に戻り、会議で記憶を共有しよう"
      : "おすすめ：タイムマシンを動かせる量まで歪曲波を溜めて、朝に戻ろう";
  }
  if (hasSuggestedRewindThisLoop(scene) && wave >= TIME_MACHINE_WAVE_THRESHOLD) {
    return "おすすめ：タイムマシンで朝に戻ろう";
  }
  if (!isMemoryUnlocked(scene, DOCTOR_NOTE_MEMORY_ID)) {
    return "目標：" + (findMemoryEntry(DOCTOR_NOTE_MEMORY_ID)?.unlockHint ?? "");
  }
  if (!isMemoryUnlocked(scene, FIRST_UNIT_LOG_MEMORY_ID)) {
    return "おすすめ：博士のメモにあった記録を、開発室で探そう";
  }
  return "おすすめ：ナオキに、記録と今を比べてもらおう";
}
