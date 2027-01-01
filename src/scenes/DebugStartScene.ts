import Phaser from "phaser";
import { GamePhase, setGamePhase } from "../phase/gamePhase";
import { setTimeOfDay } from "../phase/timeOfDay";
import { DEBUG_STATES, findDebugState } from "../systems/debugStates";

// ブラウザのURLに ?debugState=xxx（記憶や進行状況も含めた途中の状態。systems/debugStates.ts）または
// ?debugPhase=xxx（フェーズだけ）を付けて起動すると、その状態から直接始められるようにするための開発用シーン。例：
//   http://localhost:5173/?debugState=chapter3_free
//   http://localhost:5173/?debugPhase=chapter1_morning_meeting_done
// 通常のプレイ（パラメータなし）では、このシーンは一瞬で素通りしてTitleSceneへ進む。
// デバッグ起動時はタイトル画面を経由せず、指定フェーズの部屋へ直接飛ぶ。
// 本番公開前に消す・隠すような仕組みは今はまだ用意していない（開発中のみ使う前提）。

// 各デバッグフェーズに対応する、開始シーンのキー。
// そのフェーズになった直後にプレイヤーがいるはずの部屋を指定する。
const START_SCENE_BY_DEBUG_PHASE: Record<GamePhase, string> = {
  opening: "OpeningScene",
  chapter1_morning: "SharedSpaceScene",
  chapter1_morning_meeting_done: "TimeLabScene",
  chapter1_timelab_waiting_for_save: "TimeLabScene",
  chapter1_timelab_done: "TimeLabScene",
  chapter1_corridor_encounter_done: "DevRoomScene",
  chapter1_yuji_checking_corridor: "NorthCorridorScene",
  chapter1_yuji_report_done: "TimeLabScene",
  // chapter1_investigation_in_progressは、runChapter1Investigation()の会話が進行中であることを
  // 示すマーカー的なフェーズ（TimeLabScene.onRoomReadyの対象外）。このフェーズでデバッグ起動
  // すると、会話の途中からではなく通常のフリー状態で時間研究室に立つだけになる。
  chapter1_investigation_in_progress: "TimeLabScene",
  chapter1_investigation_waiting_for_save: "TimeLabScene",
  chapter1_investigation_done: "NorthCorridorScene",
  // chapter1_hikari_change_noticedは、runChapter1Veil()の自動演出の途中で一瞬だけ経由する
  // マーカー的なフェーズになった（帳の発生〜詰みまで一本道で自動進行するため）。
  // このフェーズでデバッグ起動すると、演出の途中の状態ではなく通常のフリー状態で
  // 北廊下に立つだけになる（onRoomReadyの対象外）。
  chapter1_hikari_change_noticed: "NorthCorridorScene",
  chapter1_cornered: "NorthCorridorScene",
  chapter2_morning: "MiraisRoomScene",
  chapter2_morning_meeting_done: "OldLabScene",
  chapter2_evening_meeting: "SharedSpaceScene",
  chapter2_bedtime: "MiraisRoomScene",
  chapter2_next_morning: "MiraisRoomScene",
  chapter3_morning: "SharedSpaceScene",
  chapter3_loop_return: "MiraisRoomScene",
  chapter4_meeting: "SharedSpaceScene",
  chapter4_morning: "SharedSpaceScene",
  chapter4_corruption_check: "MiraisRoomScene",
  chapter4_loop_return: "MiraisRoomScene",
  chapter4_demo_end: "SharedSpaceScene",
};

// 文字列がGamePhaseとして妥当な値かどうかを判定する（URLパラメータは何でも入力できるため）。
function isValidGamePhase(value: string): value is GamePhase {
  return value in START_SCENE_BY_DEBUG_PHASE;
}

export class DebugStartScene extends Phaser.Scene {
  constructor() {
    super("DebugStartScene");
  }

  create(): void {
    if (new URLSearchParams(window.location.search).get("timeOfDay") === "evening") {
      setTimeOfDay(this, "evening");
    }

    const debugStateName = new URLSearchParams(window.location.search).get("debugState");
    const debugState = debugStateName ? findDebugState(debugStateName) : null;
    if (debugState) {
      debugState.apply(this);
      this.scene.start(debugState.sceneKey);
      return;
    }
    if (debugStateName) {
      console.warn(`[DebugStartScene] 不明なdebugState: "${debugStateName}"。使える名前：${Object.keys(DEBUG_STATES).join(", ")}`);
    }
    const debugPhase = new URLSearchParams(window.location.search).get("debugPhase");

    if (debugPhase && isValidGamePhase(debugPhase)) {
      setGamePhase(this, debugPhase);
      this.scene.start(START_SCENE_BY_DEBUG_PHASE[debugPhase]);
      return;
    }

    if (debugPhase) {
      // 指定されたが無効な値だった場合、気づけるようコンソールに警告を出しつつ通常起動する。
      console.warn(`[DebugStartScene] 不明なdebugPhase: "${debugPhase}"。通常起動します。`);
    }

    this.scene.start("TitleScene");
  }
}
