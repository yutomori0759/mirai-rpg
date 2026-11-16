import Phaser from "phaser";
import { DevRoomScene } from "./scenes/DevRoomScene";
import { MiraisRoomScene } from "./scenes/MiraisRoomScene";
import { NorthCorridorScene } from "./scenes/NorthCorridorScene";
import { OldLabScene } from "./scenes/OldLabScene";
import { OpeningScene } from "./scenes/OpeningScene";
import { SharedSpaceScene } from "./scenes/SharedSpaceScene";
import { SouthCorridorScene } from "./scenes/SouthCorridorScene";
import { SpaceLabScene } from "./scenes/SpaceLabScene";
import { TimeLabScene } from "./scenes/TimeLabScene";

// index.html → main.ts → Phaserの描画
const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: "app",
  width: 800,
  height: 600,
  backgroundColor: "#2323aa",
  pixelArt: true,
  // 配列の先頭のシーンが最初に起動する。オープニングナレーション→ミライの個室の順。
  scene: [
    OpeningScene,
    MiraisRoomScene,
    SouthCorridorScene,
    SharedSpaceScene,
    NorthCorridorScene,
    DevRoomScene,
    TimeLabScene,
    OldLabScene,
    SpaceLabScene,
  ],
};

new Phaser.Game(config);
