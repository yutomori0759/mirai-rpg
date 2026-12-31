import type Phaser from "phaser";
import { setGamePhase } from "../phase/gamePhase";
import {
  NAOKI_REQUIRED_MEMORY_ID,
  recordChapter3Capture,
  SAE_REQUIRED_MEMORY_ID,
  setFirstShadowStage,
  markRequiredMemoryChecked,
  markSaeRequested,
} from "./chapter3Progress";
import { attachDistortionWaveGauge, setDistortionWave } from "./distortionWave";
import { CAPTURE_BREAKDOWN_STAGE_COUNTS, FIRST_SHADOW_WAVE_THRESHOLD } from "./gameBalance";
import { unlockMemory } from "./memory";
import { PROGRESS_KEYS } from "./progressKeys";
import { rewindWorldToMorning } from "./rewind";
import { setSavesThisLoop } from "./saveData";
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
    apply: (scene) => {
      chapter3FirstShadowDone(scene);
      scene.registry.set(PROGRESS_KEYS.noticedShadowIncrease, true);
      unlockMemory(scene, NAOKI_REQUIRED_MEMORY_ID);
      rewindWorldToMorning(scene);
    },
  },
} satisfies Record<string, DebugState>;
export type DebugStateName = keyof typeof DEBUG_STATES;
export function findDebugState(name: string): DebugState | null {
  return (DEBUG_STATES as Record<string, DebugState>)[name] ?? null;
}
