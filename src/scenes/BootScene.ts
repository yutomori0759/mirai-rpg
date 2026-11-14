import Phaser from "phaser";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  create(): void {
    this.add
      .text(400, 300, "my-first-rpg\n環境構築 完了", {
        fontSize: "28px",
        color: "#ffffff",
        align: "center",
      })
      .setOrigin(0.5);
  }
}
