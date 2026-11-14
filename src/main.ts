import Phaser from "phaser";
import { MiraisRoomScene } from "./scenes/MiraisRoomScene";
import { SharedSpaceScene } from "./scenes/SharedSpaceScene";

// index.html → main.ts → Phaserの描画
const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: "app",
  width: 800,
  height: 600,
  backgroundColor: "#2323aa",
  pixelArt: true,
  // 配列の先頭のシーンが最初に起動する。ミライの個室から始まる。
  scene: [MiraisRoomScene, SharedSpaceScene],
};

new Phaser.Game(config);
