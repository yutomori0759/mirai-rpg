import Phaser from "phaser";
import { DebugStartScene } from "./scenes/DebugStartScene";
import { DemoEndScene } from "./scenes/DemoEndScene";
import { DevRoomScene } from "./scenes/DevRoomScene";
import { CorridorScene } from "./scenes/CorridorScene";
import { SideRouteScene } from "./scenes/SideRouteScene";
import { EastCorridorScene } from "./scenes/EastCorridorScene";
import { MiraisRoomScene } from "./scenes/MiraisRoomScene";
import { NorthCorridorScene } from "./scenes/NorthCorridorScene";
import { OldLabScene } from "./scenes/OldLabScene";
import { OpeningScene } from "./scenes/OpeningScene";
import { SharedSpaceScene } from "./scenes/SharedSpaceScene";
import { SouthCorridorScene } from "./scenes/SouthCorridorScene";
import { SpaceLabScene } from "./scenes/SpaceLabScene";
import { TimeLabScene } from "./scenes/TimeLabScene";
import { TitleScene } from "./scenes/TitleScene";

// index.html → main.ts → Phaserの描画
const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: "app",
  width: 800,
  height: 600,
  backgroundColor: "#100f1e",
  pixelArt: true,
  // 配列の先頭のシーンが最初に起動する。DebugStartSceneが、URLの?debugState=xxxを見て
  // 通常起動（TitleScene）かデバッグ起動（プリセットの部屋）かを振り分ける。
  scene: [
    DebugStartScene,
    TitleScene,
    OpeningScene,
    MiraisRoomScene,
    SouthCorridorScene,
    SharedSpaceScene,
    NorthCorridorScene,
    EastCorridorScene,
    new CorridorScene("west", "西廊下"),
    new SideRouteScene("surface"),
    new SideRouteScene("road"),
    new SideRouteScene("site"),
    DevRoomScene,
    TimeLabScene,
    OldLabScene,
    SpaceLabScene,
    DemoEndScene,
  ],
};

const game = new Phaser.Game(config);
// 通しのテスト（e2e/）から、ゲームの状態を読み書きできるようにする。開発サーバーのときだけ。
if (import.meta.env.DEV) {
  (window as unknown as { game: Phaser.Game }).game = game;
}
