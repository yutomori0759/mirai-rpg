import Phaser from "phaser";

export class MainScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };
  private readonly movementSpeedPxPerSec = 200;

  // シーンをゲームに登録するための初期化。ここでは重い処理をしない。他のシーンから `this.scene.start("MainScene")` のように呼ぶ際に使う。
  constructor() {
    super("MainScene");
  }

  // シーン開始時に1回だけ呼ばれる。表示物の配置や入力の登録など「準備」を行う。Reactのような仮想DOMの差分更新ではなく、ここで作ったオブジェクトをupdate()側で直接書き換えていく点がPhaserの特徴。
  create(): void {
    this.add.text(16, 16, "矢印キー または WASD で移動", {
      fontSize: "16px",
      color: "#ffffff",
    });

    this.player = this.add.rectangle(400, 300, 32, 32, 0xff69b4);

    this.cursors = this.input.keyboard!.createCursorKeys();

    this.wasd = {
      up: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };
  }

  // 毎フレーム（通常1秒60回）呼ばれ続ける。「今の状態」を毎回更新する処理
  update(_time: number, delta: number): void {
    const moveDistancePx = (this.movementSpeedPxPerSec * delta) / 1000;

    // 上下左右、どちらのキーが押されているかを見て、キャラクターの位置をずらす
    if (this.cursors.left.isDown || this.wasd.left.isDown) {
      this.player.x -= moveDistancePx;
    } else if (this.cursors.right.isDown || this.wasd.right.isDown) {
      this.player.x += moveDistancePx;
    }
    if (this.cursors.up.isDown || this.wasd.up.isDown) {
      this.player.y -= moveDistancePx;
    } else if (this.cursors.down.isDown || this.wasd.down.isDown) {
      this.player.y += moveDistancePx;
    }
  }
}
