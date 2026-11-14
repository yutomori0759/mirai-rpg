import Phaser from "phaser";

export class MainScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle & {
    body: Phaser.Physics.Arcade.Body;
  };
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };
  private readonly movementSpeedPxPerSec = 200;
  private readonly roomBounds = { x: 100, y: 100, width: 600, height: 400 };

  // シーンをゲームに登録するための初期化。ここでは重い処理をしない。他のシーンから `this.scene.start("MainScene")` のように呼ぶ際に使う。
  constructor() {
    super("MainScene");
  }

  // シーン開始時に1回だけ呼ばれる。表示物の配置や入力の登録など「準備」を行う。Reactのような仮想DOMの差分更新ではなく、ここで作ったオブジェクトをupdate()側で直接書き換えていく点がPhaserの特徴。
  create(): void {
    this.add.text(16, 16, "矢印キー または WASD で移動（共有スペース）", {
      fontSize: "16px",
      color: "#ffffff",
    });

    // 床：見た目だけの矩形（当たり判定なし）
    const { x, y, width, height } = this.roomBounds;
    this.add.rectangle(x + width / 2, y + height / 2, width, height, 0x3a3a3a);

    // 壁：床の外周に4本の矩形を置き、静的な物理ボディ（動かない当たり判定）を持たせる
    const wallThickness = 20;
    const walls = this.physics.add.staticGroup();
    walls.add(
      this.add.rectangle(x + width / 2, y, width, wallThickness, 0x888888),
    );
    walls.add(
      this.add.rectangle(
        x + width / 2,
        y + height,
        width,
        wallThickness,
        0x888888,
      ),
    );
    walls.add(
      this.add.rectangle(x, y + height / 2, wallThickness, height, 0x888888),
    );
    walls.add(
      this.add.rectangle(
        x + width,
        y + height / 2,
        wallThickness,
        height,
        0x888888,
      ),
    );

    // テーブル：部屋の中央に置かれた、ぶつかると通れない障害物
    const table = this.physics.add.staticGroup();
    table.add(this.add.rectangle(x + width / 2, y + height / 2, 100, 60, 0x8b5a2b));

    // ミライの仮の姿：ピンク色の四角に物理ボディを追加し、壁・テーブルとの当たり判定を使えるようにする
    this.player = this.add.rectangle(
      x + width / 2,
      y + height - 80,
      32,
      32,
      0xff69b4,
    ) as MainScene["player"];
    this.physics.add.existing(this.player);

    // Colliderを登録すると、Phaserが毎フレーム自動で重なりを検出し、重なった場合にプレイヤーの位置を押し出して「ぶつかって止まる」挙動を実現してくれる。
    this.physics.add.collider(this.player, walls);
    this.physics.add.collider(this.player, table);

    this.cursors = this.input.keyboard!.createCursorKeys();

    this.wasd = {
      up: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };
  }

  // 毎フレーム（通常1秒60回）呼ばれ続ける。「今の状態」を毎回更新する処理。
  update(_time: number, _delta: number): void {
    let velocityX = 0;
    let velocityY = 0;

    if (this.cursors.left.isDown || this.wasd.left.isDown) {
      velocityX = -this.movementSpeedPxPerSec;
    } else if (this.cursors.right.isDown || this.wasd.right.isDown) {
      velocityX = this.movementSpeedPxPerSec;
    }
    if (this.cursors.up.isDown || this.wasd.up.isDown) {
      velocityY = -this.movementSpeedPxPerSec;
    } else if (this.cursors.down.isDown || this.wasd.down.isDown) {
      velocityY = this.movementSpeedPxPerSec;
    }

    this.player.body.setVelocity(velocityX, velocityY); // 速度を指定しつつ、座標の更新はPhaserの物理エンジンに任せる
  }
}
