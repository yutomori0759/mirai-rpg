import Phaser from "phaser";
import { DEMO_END_OBJECTIVE } from "../events/chapter4Dialogues";

// 体験版の終わりの画面（docs/scenario/chapter4.md 4.1）。Zキーで最初から遊び直す。
export class DemoEndScene extends Phaser.Scene {
  private confirmKey!: Phaser.Input.Keyboard.Key;

  // シーンをゲームに登録するための初期化。紫の選択肢の場面の後に `this.scene.start("DemoEndScene")` で呼ぶ。
  constructor() {
    super("DemoEndScene");
  }

  // シーン開始時に1回だけ呼ばれる。最後の目的と、終わりの文を並べる。
  create(): void {
    this.cameras.main.setBackgroundColor("#000000");
    this.confirmKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
    this.add.text(400, 180, DEMO_END_OBJECTIVE, { fontSize: "20px", color: "#93dfef" }).setOrigin(0.5);
    this.add.text(400, 280, "体験版はここまでです", { fontSize: "28px", color: "#ffffff" }).setOrigin(0.5);
    this.add.text(400, 330, "遊んでいただき、ありがとうございました", { fontSize: "18px", color: "#d4e7f6" }).setOrigin(0.5);
    this.add.text(400, 540, "Zキーでタイトルに戻る", { fontSize: "14px", color: "#888888" }).setOrigin(0.5);
    this.cameras.main.fadeIn(800);
  }

  // 毎フレーム呼ばれる。Zキーが押されたら、ページを読み込み直して最初の状態に戻す。
  update(): void {
    if (Phaser.Input.Keyboard.JustDown(this.confirmKey)) {
      window.location.assign(window.location.pathname);
    }
  }
}
