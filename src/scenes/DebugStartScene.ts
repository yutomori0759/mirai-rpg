import Phaser from "phaser";
import { setTimeOfDay } from "../phase/timeOfDay";
import { DEBUG_STATES, findDebugState } from "../systems/debugStates";

// ブラウザのURLに ?debugState=xxx を付けて起動すると、記憶や進行状況も含めた途中の状態（systems/debugStates.ts）から
// 直接始められるようにするための開発用シーン。例：http://localhost:5173/?debugState=chapter3_free
// 通常のプレイ（パラメータなし）では、このシーンは一瞬で素通りしてTitleSceneへ進む。
export class DebugStartScene extends Phaser.Scene {
  // シーンをゲームに登録するための初期化。main.tsのシーン一覧の先頭に置き、最初に起動させる。
  constructor() {
    super("DebugStartScene");
  }
  // シーン開始時に1回だけ呼ばれる。URLを見て、プリセットの部屋かタイトルへ進める。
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
    this.scene.start("TitleScene");
  }
}
