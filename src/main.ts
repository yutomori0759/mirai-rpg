import Phaser from "phaser";
import { MainScene } from "./scenes/MainScene";

// index.html → main.ts → Phaserの描画
const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: "app",
  width: 800,
  height: 600,
  backgroundColor: "#2323aa",
  pixelArt: true,
  scene: [MainScene],
};

new Phaser.Game(config);
