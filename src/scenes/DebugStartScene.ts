import Phaser from "phaser";
import { GamePhase, setGamePhase } from "../systems/gamePhase";

// ブラウザのURLに ?debugPhase=xxx を付けて起動すると、そのフェーズの状態から
// 直接始められるようにするための開発用シーン。例：
//   http://localhost:5173/?debugPhase=day01_morning_meeting_done
// 通常のプレイ（パラメータなし）では、このシーンは一瞬で素通りしてOpeningSceneへ進む。
// 本番公開前に消す・隠すような仕組みは今はまだ用意していない（開発中のみ使う前提）。

// 各デバッグフェーズに対応する、開始シーンのキー。
// そのフェーズになった直後にプレイヤーがいるはずの部屋を指定する。
const START_SCENE_BY_DEBUG_PHASE: Record<GamePhase, string> = {
  opening: "OpeningScene",
  day01_morning: "SharedSpaceScene",
  day01_morning_meeting_done: "TimeLabScene",
  day01_timelab_waiting_for_save: "TimeLabScene",
  day01_timelab_done: "TimeLabScene",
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

    this.scene.start("OpeningScene");
  }
}
