import Phaser from "phaser";
import { getDistortionWave } from "./distortionWave";
import { REWIND_SUGGEST_WAVE_THRESHOLD, SAFETY_REWIND_WAVE_THRESHOLD, TIME_MACHINE_WAVE_THRESHOLD } from "./gameBalance";
import { findMemoryEntry, isMemoryCorrupted, isMemoryUnlocked } from "./memory";
import { PROGRESS_KEYS } from "./progressKeys";
import { isWorldCollapsedThisLoop } from "./chapter3Progress";
import { getGamePhase, type GamePhase } from "../phase/gamePhase";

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

// ---- その朝に共有したか ----
// 共有しなかった周は、研究員たちは何も知らない。チャプター3の最初の朝と同じように過ごし、ヒカリも同行しない。
// 裏付け探しは進まず、研究所を歩き回るだけになる。
// TODO: 共有しない選択を活かす場面ができたら、この周の扱いを作り直す。
export function markChapter4SharedThisLoop(scene: Phaser.Scene): void {
  scene.registry.set(KEYS.chapter4SharedThisLoop, true);
}
export function isChapter4UnsharedDay(scene: Phaser.Scene): boolean {
  return getGamePhase(scene) === "chapter4_morning" && scene.registry.get(KEYS.chapter4SharedThisLoop) !== true;
}
// 研究員の居場所と同行者を決めるときのフェーズ。共有しなかった周は、チャプター3の最初の朝と同じにする。
export function getPresencePhase(scene: Phaser.Scene): GamePhase {
  return isChapter4UnsharedDay(scene) ? "chapter3_morning" : getGamePhase(scene);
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


// ---- 開発室：博士の記録機を見つけたか（ヒカリのヒントを、探す段階からログ照合の段階へ進める） ----
export function markLogMachineFound(scene: Phaser.Scene): void {
  scene.registry.set(KEYS.logMachineFound, true);
}
export function hasFoundLogMachine(scene: Phaser.Scene): boolean {
  return scene.registry.get(KEYS.logMachineFound) === true;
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
  // 勧めるのは同行しているヒカリ。共有しなかった周はヒカリがいないので勧めない。
  if (isChapter4UnsharedDay(scene)) return null;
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
  if (isChapter4UnsharedDay(scene)) {
    return "目標：今日はみんな何も知らない。タイムマシンで朝に戻り、会議で共有しよう";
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
