import Phaser from "phaser";

// 調べられる物：Spriteの見た目に、調べたときに表示するセリフを持たせたもの
type Examinable = Phaser.Physics.Arcade.Sprite & { message: string };

// プレイヤーがこの距離以内にいれば「近づいている」とみなす（ピクセル）
const EXAMINE_RANGE_PX = 50;

export class MainScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };
  private readonly movementSpeedPxPerSec = 200;
  private readonly roomBounds = { x: 100, y: 100, width: 600, height: 400 };

  // 調べられる物。配列で持ち、update()側で毎フレーム距離を計算して近接判定する。
  private examinables: Examinable[] = [];

  // Zキーで調べる操作をするためのキー
  private interactKey!: Phaser.Input.Keyboard.Key;

  // セリフ・説明文を表示するテキスト（最初は空で非表示）
  private dialogueText!: Phaser.GameObjects.Text;

  // シーンをゲームに登録するための初期化。ここでは重い処理をしない。他のシーンから `this.scene.start("MainScene")` のように呼ぶ際に使う。
  constructor() {
    super("MainScene");
  }

  // シーン開始前に1回だけ呼ばれる。画像などのアセットをここで読み込む（Phaserが自動で完了を待ってからcreate()を呼ぶ）。
  preload(): void {
    this.load.image("mirai", "assets/placeholder/mirai.png");
    this.load.image("wall", "assets/placeholder/wall.png");
    this.load.image("desk", "assets/placeholder/desk.png");
    this.load.image("coffeemaker", "assets/placeholder/coffeemaker.png");
    this.load.image("newspaper", "assets/placeholder/newspaper.png");
  }

  // シーン開始時に1回だけ呼ばれる。表示物の配置や入力の登録など「準備」を行う。Reactのような仮想DOMの差分更新ではなく、ここで作ったオブジェクトをupdate()側で直接書き換えていく点がPhaserの特徴。
  create(): void {
    this.add.text(16, 16, "矢印キー または WASD で移動（共有スペース）", {
      fontSize: "16px",
      color: "#ffffff",
    });

    // 床：見た目だけの矩形（当たり判定なし）。床は単色背景でよいのでRectangleのまま使う。
    const { x, y, width, height } = this.roomBounds;
    this.add.rectangle(x + width / 2, y + height / 2, width, height, 0x3a3a3a);

    // 壁：床の外周に4本のSpriteを置き、静的な物理ボディ（動かない当たり判定）を持たせる。
    // 画像自体は4x4pxの仮素材なので、setDisplaySize()で見た目と判定サイズを拡大する。
    const wallThickness = 20;
    const walls = this.physics.add.staticGroup();
    walls
      .create(x + width / 2, y, "wall")
      .setDisplaySize(width, wallThickness)
      .refreshBody();
    walls
      .create(x + width / 2, y + height, "wall")
      .setDisplaySize(width, wallThickness)
      .refreshBody();
    walls
      .create(x, y + height / 2, "wall")
      .setDisplaySize(wallThickness, height)
      .refreshBody();
    walls
      .create(x + width, y + height / 2, "wall")
      .setDisplaySize(wallThickness, height)
      .refreshBody();

    // テーブル：部屋の中央に置かれた、ぶつかると通れない障害物
    const table = this.physics.add.staticGroup();
    table
      .create(x + width / 2, y + height / 2, "desk")
      .setDisplaySize(100, 60)
      .refreshBody();

    // ミライ：物理ボディ付きのSpriteとして最初から生成する（RectangleへのexistingBody後付けが不要になる）
    this.player = this.physics.add.sprite(
      x + width / 2,
      y + height - 80,
      "mirai",
    );
    this.player.setDisplaySize(32, 32);

    // Colliderを登録すると、Phaserが毎フレーム自動で重なりを検出し、重なった場合にプレイヤーの位置を押し出して「ぶつかって止まる」挙動を実現してくれる。
    this.physics.add.collider(this.player, walls);
    this.physics.add.collider(this.player, table);

    // 調べられる物：コーヒーメーカーと古い新聞（day1.mdの共有スペースから引用）
    this.addExaminable(
      x + 60,
      y + 60,
      "coffeemaker",
      "コーヒーメーカー",
      "いい匂い〜。私も一杯もらおうかな",
    );
    this.addExaminable(
      x + width - 60,
      y + 60,
      "newspaper",
      "古い新聞",
      "『地上の天気予報』……天気を気にしてた時代があったんだなあ",
    );

    // 調べるためのキー操作と、セリフを表示するテキスト
    this.interactKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.Z,
    );
    this.dialogueText = this.add.text(16, 560, "", {
      fontSize: "16px",
      color: "#ffffff",
      backgroundColor: "#000000",
      padding: { x: 8, y: 4 },
    });

    this.cursors = this.input.keyboard!.createCursorKeys();

    this.wasd = {
      up: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };
  }

  // 調べられる物を1つ作り、examinables配列に追加するヘルパー。
  private addExaminable(
    x: number,
    y: number,
    textureKey: string,
    label: string,
    message: string,
  ): void {
    const sprite = this.physics.add.sprite(x, y, textureKey) as Examinable;
    sprite.setDisplaySize(40, 40);
    sprite.message = message;
    this.add
      .text(x, y - 28, label, { fontSize: "12px", color: "#ffffff" })
      .setOrigin(0.5);
    this.examinables.push(sprite);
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

    this.player.setVelocity(velocityX, velocityY); // Spriteなら body を経由せず直接setVelocityできる

    // 調べられる物の中から、プレイヤーに最も近く、かつ判定範囲(EXAMINE_RANGE_PX)以内のものを探す。
    // Phaser.Math.Distance.Between()は2点間の直線距離を計算するユーティリティ。
    const nearbyExaminable = this.examinables.find(
      (examinable) =>
        Phaser.Math.Distance.Between(
          this.player.x,
          this.player.y,
          examinable.x,
          examinable.y,
        ) <= EXAMINE_RANGE_PX,
    );

    // Zキーが押された瞬間（押しっぱなしでは連続発火しない）に、近くの調べ対象のセリフを表示する
    if (Phaser.Input.Keyboard.JustDown(this.interactKey) && nearbyExaminable) {
      this.dialogueText.setText(nearbyExaminable.message);
    }
  }
}
