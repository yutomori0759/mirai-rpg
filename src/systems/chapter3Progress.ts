import Phaser from "phaser";
import { getDistortionWave } from "./distortionWave";
import { CHAPTER3_KEYS } from "./progressKeys";
import { FIRST_SHADOW_WAVE_THRESHOLD, NAOKI_CHASE_WAVE_THRESHOLD, TIME_MACHINE_WAVE_THRESHOLD } from "./distortionWaveThresholds";
import { findStaffMemoryEntry, isMemoryUnlocked, type StaffMember } from "./memory";
import { savesThisLoop } from "./saveData";

// チャプター3（docs/scenario/chapter3.md）の進行状況。巻き戻しをまたいで残るもの（ミライが覚えている
// 経験）と、1周ごとに戻るもの（その朝の会議で共有した内容など）を分けて、registryに持つ。

// チャプター4へ進むための必須の記憶（研究所メンバーカテゴリ）。並び順がヒントで案内する順番になる。
export const CHAPTER3_REQUIRED_MEMORIES: readonly { member: StaffMember; id: string }[] = [
  { member: "sae", id: "sae-8" },
  { member: "naoki", id: "naoki-7" },
  { member: "mirai", id: "mirai-7" },
];
export const [SAE_REQUIRED_MEMORY_ID, NAOKI_REQUIRED_MEMORY_ID, TIME_MACHINE_REQUIRED_MEMORY_ID] = CHAPTER3_REQUIRED_MEMORIES.map(({ id }) => id);
export const CAPTURE_RAISES_WAVE_MEMORY_ID = "research-24";
export const CAPTURE_DANGER_MEMORY_ID = "research-25";

export { SAE_TALK_WAVE_THRESHOLD } from "./distortionWaveThresholds";
export const CAPTURES_UNTIL_MIRAI_NOTICES = 3;
export const WORLD_COLLAPSE_CAPTURES_PER_LOOP = 7;

const KEYS = CHAPTER3_KEYS;

function getNumber(scene: Phaser.Scene, key: string): number {
  return scene.registry.get(key) ?? 0;
}

function getFlag(scene: Phaser.Scene, key: string): boolean {
  return scene.registry.get(key) === true;
}

export function isRequiredMemoryUnlocked(scene: Phaser.Scene, id: string): boolean {
  return isMemoryUnlocked(scene, "staff", id);
}

export function getUnlockedRequiredCount(scene: Phaser.Scene): number {
  return CHAPTER3_REQUIRED_MEMORIES.filter(({ id }) => isRequiredMemoryUnlocked(scene, id)).length;
}

// チャプター3の最初の影（空間研究室の固定イベント）の進み具合。
// none：まだ起きていない／chasing：影から逃げている／returning：逃げ切って空間研究室へ戻る途中／done：ナオキに報告済み。
// unreported：世界崩壊中に戻ったため、ナオキに伝わらなかった。この周ではもう起きず、次の周でやり直す。
export type FirstShadowStage = "none" | "chasing" | "returning" | "unreported" | "done";

export function getFirstShadowStage(scene: Phaser.Scene): FirstShadowStage {
  return scene.registry.get(KEYS.firstShadowStage) ?? "none";
}

export function setFirstShadowStage(scene: Phaser.Scene, stage: FirstShadowStage): void {
  scene.registry.set(KEYS.firstShadowStage, stage);
}

// 朝に戻ったときに呼ぶ。報告まで終わっていなければ、次の周でもう一度最初から起きるようにする。
export function resetUnfinishedFirstShadow(scene: Phaser.Scene): void {
  if (getFirstShadowStage(scene) !== "done") {
    setFirstShadowStage(scene, "none");
  }
}

// ロードした直後に呼ぶ。影から逃げている途中でセーブしていた場合は、影がいないので最初からにする。
export function resetChaseAfterLoad(scene: Phaser.Scene): void {
  if (getFirstShadowStage(scene) === "chasing") {
    setFirstShadowStage(scene, "none");
  }
}

// メニューの「記憶を確認」でサエの記憶を開いたときに呼ぶ。最初のヒントをここで切り替える。
export function markSaeMemoryChecked(scene: Phaser.Scene): void {
  scene.registry.set(KEYS.checkedSaeMemory, true);
}

// 状態キャプチャを1回行ったときに呼ぶ。この回で新しく起きたこと（ミライが歪曲波の増加に気づいた、
// 世界崩壊に達した）を返す。
export function recordChapter3Capture(scene: Phaser.Scene): { miraiNoticed: boolean; worldCollapsed: boolean } {
  const captures = getNumber(scene, KEYS.capturesInChapter3) + 1;
  scene.registry.set(KEYS.capturesInChapter3, captures);
  const miraiNoticed = captures >= CAPTURES_UNTIL_MIRAI_NOTICES && !getFlag(scene, KEYS.noticedCaptureRaisesWave);
  if (miraiNoticed) {
    scene.registry.set(KEYS.noticedCaptureRaisesWave, true);
  }
  const worldCollapsed = savesThisLoop(scene) === WORLD_COLLAPSE_CAPTURES_PER_LOOP;
  if (worldCollapsed) {
    scene.registry.set(KEYS.worldCollapseCount, getNumber(scene, KEYS.worldCollapseCount) + 1);
  }
  return { miraiNoticed, worldCollapsed };
}

export function hasNoticedCaptureRaisesWave(scene: Phaser.Scene): boolean {
  return getFlag(scene, KEYS.noticedCaptureRaisesWave);
}

// 世界崩壊の累積回数（docs/mechanics.md 3.2節）。巻き戻しをまたいで残る。
export function getWorldCollapseCount(scene: Phaser.Scene): number {
  return getNumber(scene, KEYS.worldCollapseCount);
}

// 今が世界崩壊の最中かどうか。この間は研究員と意思疎通がほとんど取れない。
// 1周のセーブ回数（セーブデータに含まれる）だけで決めるので、崩壊後のセーブをロードすると崩壊した状態に戻る。
export function isWorldCollapsedThisLoop(scene: Phaser.Scene): boolean {
  return savesThisLoop(scene) >= WORLD_COLLAPSE_CAPTURES_PER_LOOP;
}

// 影の追跡が始まったときに呼ぶ。歪曲波が多い状態で追われたら、逃げ切った後にミライが影の増え方に気づく。
export function recordChaseStart(scene: Phaser.Scene): void {
  if (getDistortionWave(scene) > NAOKI_CHASE_WAVE_THRESHOLD && !getFlag(scene, KEYS.noticedShadowIncrease)) {
    scene.registry.set(KEYS.pendingShadowIncreaseNotice, true);
  }
}

// 追跡が終わった後に呼ぶ。気づきの独り言をまだ流していなければtrueを返し、ナオキと話す条件を満たす。
export function noticeShadowIncreaseIfPending(scene: Phaser.Scene): boolean {
  if (!getFlag(scene, KEYS.pendingShadowIncreaseNotice)) {
    return false;
  }
  scene.registry.set(KEYS.pendingShadowIncreaseNotice, false);
  scene.registry.set(KEYS.noticedShadowIncrease, true);
  return true;
}

export function hasNoticedShadowIncrease(scene: Phaser.Scene): boolean {
  return getFlag(scene, KEYS.noticedShadowIncrease);
}

// 歪曲波がタイムマシンを起動できる量に達したことに、この周でまだ気づいていなければtrueを返して記録する。
export function noticeTimeMachineIfReady(scene: Phaser.Scene): boolean {
  if (getDistortionWave(scene) < TIME_MACHINE_WAVE_THRESHOLD || getFlag(scene, KEYS.noticedTimeMachineThisLoop)) {
    return false;
  }
  scene.registry.set(KEYS.noticedTimeMachineThisLoop, true);
  return true;
}

// 完全巻き戻しで3月3日の朝へ戻るときに呼ぶ。1周ごとの状態を戻し、初めて戻ったかどうかを返す。
export function startNextChapter3Loop(scene: Phaser.Scene): { isFirstReturn: boolean } {
  const isFirstReturn = !getFlag(scene, KEYS.hasReturnedToMorning);
  scene.registry.set(KEYS.hasReturnedToMorning, true);
  scene.registry.set(KEYS.noticedTimeMachineThisLoop, false);
  scene.registry.set(KEYS.sharedRequiredCountThisLoop, 0);
  resetUnfinishedFirstShadow(scene);
  return { isFirstReturn };
}

export function hasReturnedToMorning(scene: Phaser.Scene): boolean {
  return getFlag(scene, KEYS.hasReturnedToMorning);
}

// その朝の会議で研究員に共有した必須の記憶の数。研究員の台詞と立ち位置はこの数で変わる。
export function getSharedRequiredCount(scene: Phaser.Scene): number {
  return getNumber(scene, KEYS.sharedRequiredCountThisLoop);
}

export function setSharedRequiredCount(scene: Phaser.Scene, count: number): void {
  scene.registry.set(KEYS.sharedRequiredCountThisLoop, count);
}

// TODO: チャプター4は未実装。必須の記憶を3つとも共有した後の進行先が決まったら、この記録を使う。
export function markReachedChapter4(scene: Phaser.Scene): void {
  scene.registry.set(KEYS.reachedChapter4, true);
}

export function hasReachedChapter4(scene: Phaser.Scene): boolean {
  return getFlag(scene, KEYS.reachedChapter4);
}

// チャプター3の画面下に表示するヒント。最初はサエの記憶を確認するよう案内し、
// その後は、まだ解放していない必須の記憶のうち最初の1つの解放条件を「おすすめ」として出す。
export function getChapter3Hint(scene: Phaser.Scene): string {
  if (hasReachedChapter4(scene)) {
    return "ここから先はチャプター4（準備中）";
  }
  const firstShadow = getFirstShadowStage(scene);
  if (firstShadow === "chasing") {
    return "目標：部屋の外へ逃げよう";
  }
  if (firstShadow === "returning") {
    return "目標：空間研究室に戻って、ナオキの無事を確かめよう";
  }
  if (isWorldCollapsedThisLoop(scene)) {
    return getDistortionWave(scene) >= TIME_MACHINE_WAVE_THRESHOLD
      ? "目標：何かがおかしい……。タイムマシンで、朝に戻らないと"
      : `目標：何かがおかしい……。歪曲波を${TIME_MACHINE_WAVE_THRESHOLD}まで溜めて、朝に戻らないと`;
  }
  if (!isRequiredMemoryUnlocked(scene, SAE_REQUIRED_MEMORY_ID)) {
    return getFlag(scene, KEYS.checkedSaeMemory)
      ? "目標：サエの鍵マークの記憶を解放しよう"
      : "目標：サエの鍵マークの記憶を解放しよう。まずはメニューの「記憶を確認」でサエを見てみよう";
  }
  if (firstShadow !== "done" && getDistortionWave(scene) >= FIRST_SHADOW_WAVE_THRESHOLD) {
    return "おすすめ：空間研究室にいるナオキの様子を見に行こう";
  }
  const next = CHAPTER3_REQUIRED_MEMORIES.find(({ id }) => !isRequiredMemoryUnlocked(scene, id));
  if (next) {
    return "おすすめ：" + (findStaffMemoryEntry(next.id)?.unlockHint ?? "");
  }
  return "おすすめ：タイムマシンで朝に戻り、会議で記憶を共有しよう";
}
