import type Phaser from "phaser";
import { setGamePhase } from "../phase/gamePhase";
import {
  markReachedChapter4,
  setSharedRequiredCount,
  TIME_MACHINE_REQUIRED_MEMORY_ID,
  NAOKI_REQUIRED_MEMORY_ID,
  recordChapter3Capture,
  SAE_REQUIRED_MEMORY_ID,
  setFirstShadowStage,
  markRequiredMemoryChecked,
  markSaeRequested,
} from "./chapter3Progress";
import { addDistortionWave, attachDistortionWaveGauge, setDistortionWave } from "./distortionWave";
import { CAPTURE_BREAKDOWN_STAGE_COUNTS, FIRST_SHADOW_WAVE_THRESHOLD, WAVE_INCREMENT_FOR_IDLE_EXPERIMENT } from "./gameBalance";
import {
  DOCTOR_NOTE_MEMORY_ID,
  FIRST_UNIT_LOG_MEMORY_ID,
  IDLE_EXPERIMENT_MEMORY_ID,
  NAOKI_SECRET_MEMORY_ID,
  OBSERVATION_THEORY_MEMORY_ID,
  WAVE_DIRECTION_MEMORY_ID,
  markChapter4SharedThisLoop,
} from "./chapter4Progress";
import { unlockMemory } from "./memory";
import { PROGRESS_KEYS } from "./progressKeys";
import { rewindWorldToMorning } from "./rewind";
import { saveSnapshot, setSavesThisLoop } from "./saveData";
export type DebugState = { description: string; sceneKey: string; apply: (scene: Phaser.Scene) => void };
const CHAPTER1_MEMORY_IDS = ["tadayuki-2", "sae-2", "yuji-2", "naoki-2", "hikari-2", "wave-1", "shadow-1"];
const CHAPTER2_MEMORY_IDS = ["time-1", "time-2"];
const [, GARBLED_SPEECH_CAPTURES, WORLD_COLLAPSE_CAPTURES] = CAPTURE_BREAKDOWN_STAGE_COUNTS;
function unlockAll(scene: Phaser.Scene, ids: readonly string[]): void {
  ids.forEach((id) => unlockMemory(scene, id));
}
function captureTimes(scene: Phaser.Scene, count: number): void {
  for (let saves = 1; saves <= count; saves++) {
    setSavesThisLoop(scene, saves);
    recordChapter3Capture(scene);
  }
}
function chapter2Start(scene: Phaser.Scene): void {
  unlockAll(scene, CHAPTER1_MEMORY_IDS);
  setGamePhase(scene, "chapter1_cornered");
  rewindWorldToMorning(scene);
}
function chapter3Start(scene: Phaser.Scene): void {
  chapter2Start(scene);
  unlockAll(scene, CHAPTER2_MEMORY_IDS);
  attachDistortionWaveGauge(scene);
  setGamePhase(scene, "chapter3_morning");
}
function chapter3Free(scene: Phaser.Scene): void {
  chapter3Start(scene);
  markRequiredMemoryChecked(scene);
}
function chapter3FirstShadowDone(scene: Phaser.Scene): void {
  chapter3Free(scene);
  markSaeRequested(scene);
  unlockMemory(scene, SAE_REQUIRED_MEMORY_ID);
  setFirstShadowStage(scene, "done");
  setDistortionWave(scene, FIRST_SHADOW_WAVE_THRESHOLD);
}
function chapter3BeforeFullShare(scene: Phaser.Scene): void {
  chapter3FirstShadowDone(scene);
  scene.registry.set(PROGRESS_KEYS.noticedShadowIncrease, true);
  unlockMemory(scene, NAOKI_REQUIRED_MEMORY_ID);
  rewindWorldToMorning(scene);
}
// チャプター3の会議で3つとも共有し、チャプター4の最初の会議（ぐうたら実験まで）を終えたところ。
// 実際の進行（chapter3Loop.ts・chapter4.ts）と同じ順に記録する。会議の席で状態キャプチャを取る。
// 共有スペースの会議でミライが座る席（chapter1MorningMeeting.tsのgetMiraiMeetingSeat）。
const CHAPTER4_START_SEAT = { gridX: 9, gridY: 12 };
function chapter4Start(scene: Phaser.Scene): void {
  chapter3BeforeFullShare(scene);
  unlockMemory(scene, TIME_MACHINE_REQUIRED_MEMORY_ID);
  setSharedRequiredCount(scene, 3);
  markReachedChapter4(scene);
  addDistortionWave(scene, WAVE_INCREMENT_FOR_IDLE_EXPERIMENT);
  unlockAll(scene, [IDLE_EXPERIMENT_MEMORY_ID, NAOKI_SECRET_MEMORY_ID, OBSERVATION_THEORY_MEMORY_ID]);
  setGamePhase(scene, "chapter4_morning");
  markChapter4SharedThisLoop(scene);
  saveSnapshot(scene, CHAPTER4_START_SEAT.gridX, CHAPTER4_START_SEAT.gridY, "eventRefresh");
}
export const DEBUG_STATES = {
  chapter2_start: {
    description: "チャプター1の終わりにタイムマシンで戻り、チャプター2の朝に目覚めたところ。",
    sceneKey: "MiraisRoomScene",
    apply: chapter2Start,
  },
  chapter3_start: {
    description: "チャプター2の終わり。計測パーツを付け、チャプター3の自由行動の始まりで鍵マークの記憶を見るまで動けない。",
    sceneKey: "SharedSpaceScene",
    apply: chapter3Start,
  },
  chapter3_free: {
    description: "チャプター3の自由行動。鍵マークの記憶を見て、動けるようになったところ。",
    sceneKey: "SharedSpaceScene",
    apply: chapter3Free,
  },
  chapter3_first_shadow_done: {
    description: "サエの依頼を受け、最初の影のことをナオキに伝え終えたところ。",
    sceneKey: "SpaceLabScene",
    apply: chapter3FirstShadowDone,
  },
  chapter3_garbled_speech: {
    description: "セーブを重ね、研究員の台詞が一部聞き取れなくなっているところ。",
    sceneKey: "TimeLabScene",
    apply: (scene) => {
      chapter3Free(scene);
      captureTimes(scene, GARBLED_SPEECH_CAPTURES);
    },
  },
  chapter3_world_collapsed: {
    description: "さらにセーブを重ね、世界崩壊したところ。",
    sceneKey: "TimeLabScene",
    apply: (scene) => {
      chapter3Free(scene);
      captureTimes(scene, WORLD_COLLAPSE_CAPTURES);
    },
  },
  chapter3_before_full_share: {
    description: "必須の記憶のうち研究員から聞く2つを集め、初めてタイムマシンで朝に戻ったところ。目覚めると3つ目が解放され、会議で全部共有できる。",
    sceneKey: "MiraisRoomScene",
    apply: chapter3BeforeFullShare,
  },
  chapter4_start: {
    description: "チャプター4の最初の会議（ぐうたら実験・観測者の仮説）を終え、ヒカリと裏付け探しを始めるところ。",
    sceneKey: "SharedSpaceScene",
    apply: chapter4Start,
  },
  chapter4_note_found: {
    description: "博士の旧研究室で、博士のメモを見つけたところ。次は開発室で初号機の記録を探す。",
    sceneKey: "OldLabScene",
    apply: (scene) => {
      chapter4Start(scene);
      unlockMemory(scene, DOCTOR_NOTE_MEMORY_ID);
    },
  },
  chapter4_log_found: {
    description: "開発室で初号機の記録を見つけたところ。次は空間研究室でナオキに測ってもらう。",
    sceneKey: "SpaceLabScene",
    apply: (scene) => {
      chapter4Start(scene);
      unlockAll(scene, [DOCTOR_NOTE_MEMORY_ID, FIRST_UNIT_LOG_MEMORY_ID]);
    },
  },
  chapter4_first_rewind: {
    description: "チャプター4で初めてタイムマシンを起動して朝に戻ったところ。ぐうたら実験の記憶が破損し、案内が出る。",
    sceneKey: "MiraisRoomScene",
    apply: (scene) => {
      chapter4Start(scene);
      rewindWorldToMorning(scene);
    },
  },
  chapter4_before_full_share: {
    description: "チャプター4の必須の記憶を3つとも集めて朝に戻ったところ。会議で共有すると、体験版の終わりの場面になる。",
    sceneKey: "MiraisRoomScene",
    apply: (scene) => {
      chapter4Start(scene);
      unlockAll(scene, [DOCTOR_NOTE_MEMORY_ID, FIRST_UNIT_LOG_MEMORY_ID, WAVE_DIRECTION_MEMORY_ID]);
      rewindWorldToMorning(scene);
    },
  },
} satisfies Record<string, DebugState>;
export type DebugStateName = keyof typeof DEBUG_STATES;
export function findDebugState(name: string): DebugState | null {
  return (DEBUG_STATES as Record<string, DebugState>)[name] ?? null;
}
