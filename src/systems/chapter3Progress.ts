import Phaser from "phaser";
import { getDistortionWave } from "./distortionWave";
import { CHAPTER3_KEYS } from "./progressKeys";
import { CAPTURE_BREAKDOWN_STAGE_COUNTS, CAPTURES_UNTIL_MIRAI_NOTICES, SAE_TALK_WAVE_THRESHOLD, SHADOW_COUNT_FOR_NAOKI_NOTICE, TIME_MACHINE_WAVE_THRESHOLD } from "./gameBalance";
import { findMemoryEntry, findMemoryGroup, isMemoryUnlocked } from "./memory";
import { hasSaveSnapshot, saveSnapshot, savesThisLoop } from "./saveData";
import { getGamePhase } from "../phase/gamePhase";

// チャプター3（docs/scenario/chapter3.md）の進行状況。巻き戻しをまたいで残るもの（ミライが覚えている
// 経験）と、1周ごとに戻るもの（その朝の会議で共有した内容など）を分けて、registryに持つ。

// チャプター4へ進むための必須の記憶。並び順がヒントで案内する順番になる。
// サエから聞く歪曲波の記憶、ナオキから聞く影の記憶、ミライ自身が確かめるタイムマシンの記憶。
export const CHAPTER3_REQUIRED_MEMORIES: readonly { id: string }[] = [
  { id: "wave-2" },
  { id: "shadow-3" },
  { id: "time-3" },
];
export const [SAE_REQUIRED_MEMORY_ID, NAOKI_REQUIRED_MEMORY_ID, TIME_MACHINE_REQUIRED_MEMORY_ID] = CHAPTER3_REQUIRED_MEMORIES.map(({ id }) => id);
export const CAPTURE_RAISES_WAVE_MEMORY_ID = "time-4";
export const CAPTURE_DANGER_MEMORY_ID = "anomaly-2";

export { SAE_TALK_WAVE_THRESHOLD } from "./gameBalance";
export { CAPTURES_UNTIL_MIRAI_NOTICES } from "./gameBalance";
export const WORLD_COLLAPSE_CAPTURES_PER_LOOP = CAPTURE_BREAKDOWN_STAGE_COUNTS[2];

const KEYS = CHAPTER3_KEYS;

function getNumber(scene: Phaser.Scene, key: string): number {
  return scene.registry.get(key) ?? 0;
}

function getFlag(scene: Phaser.Scene, key: string): boolean {
  return scene.registry.get(key) === true;
}

export function isRequiredMemoryUnlocked(scene: Phaser.Scene, id: string): boolean {
  return isMemoryUnlocked(scene, id);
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

// チャプター3の最初は、メニューの「記憶を確認」で鍵マークの記憶を見るまで動けない（チャプター1の最初の状態キャプチャと同じ扱い）。
export const REQUIRED_MEMORY_CHECK_GUIDE_TEXT = "Enterキーでメニューを開き、「記憶を確認」の研究内容から「歪曲波」を見てみよう";
export function isWaitingForRequiredMemoryCheck(scene: Phaser.Scene): boolean {
  return getGamePhase(scene) === "chapter3_morning" && !getFlag(scene, KEYS.checkedRequiredMemory) &&
    !isRequiredMemoryUnlocked(scene, SAE_REQUIRED_MEMORY_ID);
}
// 鍵マークの記憶を見るまでの間は、メニューも「記憶を確認」しか選べない（セーブを繰り返して世界を崩壊させられないようにする）。
export function canSaveNow(scene: Phaser.Scene): boolean {
  return !isWaitingForRequiredMemoryCheck(scene);
}
// チャプター3の自由行動に入った時点でセーブが1つもない場合（デバッグ起動など）に、その場の状態を
// 記録しておく。影に捕まったときに、ゲームの最初からやり直しにならないようにする。
export function captureIfChapter3HasNoSave(scene: Phaser.Scene, gridX: number, gridY: number): void {
  if (getGamePhase(scene) === "chapter3_morning" && !hasSaveSnapshot(scene)) {
    saveSnapshot(scene, gridX, gridY, "eventRefresh");
  }
}
// チャプター3の最初の移動ロックを解くグループ。案内文どおり、研究内容の「歪曲波」を開いたときだけ解く。
export function isFirstRequiredMemoryGroup(groupId: string): boolean {
  return findMemoryGroup(SAE_REQUIRED_MEMORY_ID)?.id === groupId;
}
// メニューの「記憶を確認」で、最初の鍵マークの記憶（歪曲波）のグループを開いたときに呼ぶ。最初のヒントをここで切り替える。
export function markRequiredMemoryChecked(scene: Phaser.Scene): void {
  scene.registry.set(KEYS.checkedRequiredMemory, true);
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

// 世界崩壊の手前で、研究員の台詞が一部聞き取れなくなっているかどうか。
export function isSpeechGarbledThisLoop(scene: Phaser.Scene): boolean {
  return savesThisLoop(scene) >= CAPTURE_BREAKDOWN_STAGE_COUNTS[1] && !isWorldCollapsedThisLoop(scene);
}

// 聞き取れない台詞を含む会話が終わったときに呼ぶ。初めてならtrueを返し、ミライの気づきの独り言を流す。
export function noticeGarbledSpeechIfFirst(scene: Phaser.Scene): boolean {
  if (getFlag(scene, KEYS.noticedGarbledSpeech)) {
    return false;
  }
  scene.registry.set(KEYS.noticedGarbledSpeech, true);
  return true;
}

// 影の追跡が始まったときに呼ぶ。影が増えた状態で追われたら、逃げ切った後にミライが影の増え方に気づく。
export function recordChaseStart(scene: Phaser.Scene, shadowCount: number): void {
  if (shadowCount >= SHADOW_COUNT_FOR_NAOKI_NOTICE && !getFlag(scene, KEYS.noticedShadowIncrease)) {
    scene.registry.set(KEYS.pendingShadowIncreaseNotice, shadowCount);
  }
}

// 追跡が終わった後に呼ぶ。気づきの独り言をまだ流していなければ、そのとき追ってきた影の数を返し、
// ナオキと話す条件を満たす。流さないときは0を返す。
export function noticeShadowIncreaseIfPending(scene: Phaser.Scene): number {
  const shadowCount = getNumber(scene, KEYS.pendingShadowIncreaseNotice);
  if (!shadowCount) {
    return 0;
  }
  scene.registry.set(KEYS.pendingShadowIncreaseNotice, 0);
  scene.registry.set(KEYS.noticedShadowIncrease, true);
  return shadowCount;
}

// ヒカリから「歪曲波が溜まったら時間制御がまた動くかもしれない」と聞いたかどうか。ミライの経験として周をまたいで残す。
export function hasHeardTimeMachineHint(scene: Phaser.Scene): boolean {
  return getFlag(scene, KEYS.heardTimeMachineHint);
}
export function markTimeMachineHintHeard(scene: Phaser.Scene): void {
  scene.registry.set(KEYS.heardTimeMachineHint, true);
}
// この周で、サエから空間研究室のナオキの様子を見てくるよう頼まれたかどうか。
export function hasSaeRequestedThisLoop(scene: Phaser.Scene): boolean {
  return getFlag(scene, KEYS.saeRequestedThisLoop);
}

export function markSaeRequested(scene: Phaser.Scene): void {
  scene.registry.set(KEYS.saeRequestedThisLoop, true);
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
export function startNextChapter3Loop(scene: Phaser.Scene, wasWorldCollapsed: boolean): { isFirstReturn: boolean; isFirstReturnFromCollapse: boolean } {
  const isFirstReturn = !getFlag(scene, KEYS.hasReturnedToMorning);
  scene.registry.set(KEYS.hasReturnedToMorning, true);
  const isFirstReturnFromCollapse = wasWorldCollapsed && !getFlag(scene, KEYS.hasReturnedFromCollapse);
  if (isFirstReturnFromCollapse) {
    scene.registry.set(KEYS.hasReturnedFromCollapse, true);
  }
  scene.registry.set(KEYS.noticedTimeMachineThisLoop, false);
  scene.registry.set(KEYS.sharedRequiredCountThisLoop, 0);
  scene.registry.set(KEYS.saeRequestedThisLoop, false);
  resetUnfinishedFirstShadow(scene);
  return { isFirstReturn, isFirstReturnFromCollapse };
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

// 目的のうち、会話だけでは気づけない節目（チャプター3の始まり、世界崩壊、必須の記憶が揃った、など）。
// このときだけトーストで知らせる。それ以外の「次の一手」は、目的欄を静かに書き換えるだけにする。
export function isChapter3HintMilestone(scene: Phaser.Scene): boolean {
  if (hasReachedChapter4(scene) || isWorldCollapsedThisLoop(scene)) return true;
  if (!isRequiredMemoryUnlocked(scene, SAE_REQUIRED_MEMORY_ID)) return !getFlag(scene, KEYS.checkedRequiredMemory);
  return CHAPTER3_REQUIRED_MEMORIES.every(({ id }) => isRequiredMemoryUnlocked(scene, id));
}
// チャプター3の画面下に表示するヒント。最初は鍵マークの記憶を確認するよう案内し、
// その後は、まだ解放していない必須の記憶のうち最初の1つの解放条件を「おすすめ」として出す。
export function getChapter3Hint(scene: Phaser.Scene): string {
  if (hasReachedChapter4(scene)) {
    return "ここから先はチャプター4（準備中）";
  }
  const firstShadow = getFirstShadowStage(scene);
  if (isWorldCollapsedThisLoop(scene)) {
    return getDistortionWave(scene) >= TIME_MACHINE_WAVE_THRESHOLD
      ? "目標：何かがおかしい……。タイムマシンで、朝に戻らないと"
      : "目標：何かがおかしい……。歪曲波を溜めて、朝に戻らないと";
  }
  if (!isRequiredMemoryUnlocked(scene, SAE_REQUIRED_MEMORY_ID)) {
    return getFlag(scene, KEYS.checkedRequiredMemory)
      ? "目標：歪曲波の鍵マークの記憶を解放しよう"
      : "目標：鍵マークの記憶を解放しよう。まずはメニューの「記憶を確認」の研究内容から「歪曲波」を見てみよう";
  }
  if (firstShadow !== "done") {
    if (hasSaeRequestedThisLoop(scene)) {
      return "おすすめ：サエに頼まれたとおり、空間研究室のナオキの様子を見に行こう";
    }
    return getDistortionWave(scene) >= SAE_TALK_WAVE_THRESHOLD
      ? "おすすめ：サエに話しかけてみよう"
      : "おすすめ：歪曲波が溜まってきたら、サエに話しかけてみよう";
  }
  if (!isRequiredMemoryUnlocked(scene, NAOKI_REQUIRED_MEMORY_ID)) {
    return hasNoticedShadowIncrease(scene)
      ? "おすすめ：影が増えていたことを、ナオキに伝えよう"
      : "おすすめ：また影が出たら、ナオキに様子を伝えよう";
  }
  const next = CHAPTER3_REQUIRED_MEMORIES.find(({ id }) => !isRequiredMemoryUnlocked(scene, id));
  if (next) {
    return "おすすめ：" + (findMemoryEntry(next.id)?.unlockHint ?? "");
  }
  return "おすすめ：タイムマシンで朝に戻り、会議で記憶を共有しよう";
}
