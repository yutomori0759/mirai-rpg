import Phaser from "phaser";

// 1マスのサイズ（ピクセル）。ドット絵RPGで一般的なサイズ。
const TILE_SIZE_PX = 32;

// 1マス移動が完了するまでの時間（ミリ秒）
const MOVE_DURATION_MS = 150;

// 調べられる物：マス座標と、調べたときに表示するセリフを持つ
type Examinable = {
  sprite: Phaser.GameObjects.Sprite;
  gridX: number;
  gridY: number;
  message: string;
};

// 上下左右の4方向。向きの管理と移動先マスの計算に使う。
type Direction = "up" | "down" | "left" | "right";

const DIRECTION_VECTORS: Record<Direction, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

export class MainScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };

  // プレイヤーの現在位置（マス座標）。見た目のピクセル座標はこことは別にTweenで補間する。
  private playerGridX = 0;
  private playerGridY = 0;

  // プレイヤーが最後に向いた方向。調べる対象の判定に使う。
  private facingDirection: Direction = "down";

  // 現在マス移動中かどうか。trueの間は新しい移動入力を受け付けない。
  private isMoving = false;

  // 部屋の内側（歩ける範囲）をマス数で表す。例：幅19マス、高さ13マス。
  private readonly roomGrid = { x: 3, y: 3, widthInTiles: 19, heightInTiles: 13 };

  // 障害物（壁・テーブル）があるマス座標の集合。"gridX,gridY"の文字列をキーにして高速に判定する。
  private blockedTiles = new Set<string>();

  // 調べられる物。配列で持ち、「プレイヤーの正面1マス」と一致するかで判定する。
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

    // 床：見た目だけの矩形（当たり判定なし）
    const { x: gx, y: gy, widthInTiles, heightInTiles } = this.roomGrid;
    this.add.rectangle(
      this.gridToPx(gx) + (widthInTiles * TILE_SIZE_PX) / 2 - TILE_SIZE_PX / 2,
      this.gridToPx(gy) + (heightInTiles * TILE_SIZE_PX) / 2 - TILE_SIZE_PX / 2,
      widthInTiles * TILE_SIZE_PX,
      heightInTiles * TILE_SIZE_PX,
      0x3a3a3a,
    );

    // 壁：床の外周のマスに置き、blockedTilesに登録する
    for (let i = 0; i < widthInTiles; i++) {
      this.addWallTile(gx + i, gy);
      this.addWallTile(gx + i, gy + heightInTiles - 1);
    }
    for (let i = 0; i < heightInTiles; i++) {
      this.addWallTile(gx, gy + i);
      this.addWallTile(gx + widthInTiles - 1, gy + i);
    }

    // テーブル：部屋の中央あたりの2x2マスに置く
    const deskGridX = gx + Math.floor(widthInTiles / 2);
    const deskGridY = gy + Math.floor(heightInTiles / 2);
    this.addObstacleTile(deskGridX, deskGridY, "desk");
    this.addObstacleTile(deskGridX + 1, deskGridY, "desk");

    // ミライの初期位置（マス座標）
    this.playerGridX = gx + Math.floor(widthInTiles / 2);
    this.playerGridY = gy + heightInTiles - 3;
    this.player = this.add.sprite(
      this.gridToPx(this.playerGridX),
      this.gridToPx(this.playerGridY),
      "mirai",
    );
    this.player.setDisplaySize(TILE_SIZE_PX, TILE_SIZE_PX);

    // 調べられる物：コーヒーメーカーと古い新聞（day1.mdの共有スペースから引用）
    this.addExaminable(
      gx + 2,
      gy + 2,
      "coffeemaker",
      "コーヒーメーカー",
      "いい匂い〜。私も一杯もらおうかな",
    );
    this.addExaminable(
      gx + widthInTiles - 3,
      gy + 2,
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

  // マス座標をピクセル座標に変換する（マスの中心に表示物が来るよう、半マス分ずらす）
  private gridToPx(gridCoord: number): number {
    return gridCoord * TILE_SIZE_PX + TILE_SIZE_PX / 2;
  }

  // マス座標を障害物集合のキー文字列に変換する
  private tileKey(gridX: number, gridY: number): string {
    return `${gridX},${gridY}`;
  }

  // 壁を1マス分置き、見た目の表示とblockedTilesへの登録を行う
  private addWallTile(gridX: number, gridY: number): void {
    const wall = this.add.sprite(
      this.gridToPx(gridX),
      this.gridToPx(gridY),
      "wall",
    );
    wall.setDisplaySize(TILE_SIZE_PX, TILE_SIZE_PX);
    this.blockedTiles.add(this.tileKey(gridX, gridY));
  }

  // 壁以外の障害物（テーブルなど）を1マス分置くヘルパー
  private addObstacleTile(
    gridX: number,
    gridY: number,
    textureKey: string,
  ): void {
    const obstacle = this.add.sprite(
      this.gridToPx(gridX),
      this.gridToPx(gridY),
      textureKey,
    );
    obstacle.setDisplaySize(TILE_SIZE_PX, TILE_SIZE_PX);
    this.blockedTiles.add(this.tileKey(gridX, gridY));
  }

  // 調べられる物を1マスに配置するヘルパー。障害物として登録しないので、重ならない位置に置くか別途調整する。
  private addExaminable(
    gridX: number,
    gridY: number,
    textureKey: string,
    label: string,
    message: string,
  ): void {
    const sprite = this.add.sprite(
      this.gridToPx(gridX),
      this.gridToPx(gridY),
      textureKey,
    );
    sprite.setDisplaySize(TILE_SIZE_PX, TILE_SIZE_PX);
    this.add
      .text(this.gridToPx(gridX), this.gridToPx(gridY) - 24, label, {
        fontSize: "12px",
        color: "#ffffff",
      })
      .setOrigin(0.5);
    this.examinables.push({ sprite, gridX, gridY, message });
    this.blockedTiles.add(this.tileKey(gridX, gridY));
  }

  // 今押されている方向キーのうち、最初に見つかった1つを返す（グリッド移動では同時押し＝斜め移動を許可しない）
  private getPressedDirection(): Direction | null {
    if (this.cursors.left.isDown || this.wasd.left.isDown) return "left";
    if (this.cursors.right.isDown || this.wasd.right.isDown) return "right";
    if (this.cursors.up.isDown || this.wasd.up.isDown) return "up";
    if (this.cursors.down.isDown || this.wasd.down.isDown) return "down";
    return null;
  }

  // 毎フレーム（通常1秒60回）呼ばれ続ける。「今の状態」を毎回更新する処理。
  update(_time: number, _delta: number): void {
    // 移動中（Tweenが完了していない）は新しい移動を開始しない
    if (!this.isMoving) {
      const direction = this.getPressedDirection();
      if (direction) {
        this.facingDirection = direction;
        this.tryMove(direction);
      }
    }

    // Zキーが押された瞬間に、プレイヤーの正面1マスにある調べ対象のセリフを表示する
    if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      this.examine();
    }
  }

  // 指定方向への1マス移動を試みる。障害物があれば移動せず、向きだけ変える。
  private tryMove(direction: Direction): void {
    const { dx, dy } = DIRECTION_VECTORS[direction];
    const targetGridX = this.playerGridX + dx;
    const targetGridY = this.playerGridY + dy;

    if (this.blockedTiles.has(this.tileKey(targetGridX, targetGridY))) {
      return; // 障害物があるので移動しない（向きの変更はすでに済んでいる）
    }

    this.isMoving = true;
    this.playerGridX = targetGridX;
    this.playerGridY = targetGridY;

    // Tweenで見た目の座標を滑らかに移動させる。完了したらisMovingを戻し、次の入力を受け付ける。
    this.tweens.add({
      targets: this.player,
      x: this.gridToPx(targetGridX),
      y: this.gridToPx(targetGridY),
      duration: MOVE_DURATION_MS,
      onComplete: () => {
        this.isMoving = false;
      },
    });
  }

  // プレイヤーが向いている方向の正面1マスを調べる
  private examine(): void {
    const { dx, dy } = DIRECTION_VECTORS[this.facingDirection];
    const targetGridX = this.playerGridX + dx;
    const targetGridY = this.playerGridY + dy;

    const target = this.examinables.find(
      (examinable) =>
        examinable.gridX === targetGridX && examinable.gridY === targetGridY,
    );

    if (target) {
      this.dialogueText.setText(target.message);
    }
  }
}
