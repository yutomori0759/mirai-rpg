import Phaser from "phaser";
import {
  addDistortionWave,
  getDistortionWave,
  MOVE_INCREMENT,
  SAVE_INCREMENT,
} from "../systems/distortionWave";
import { DialogueLine, DialogueSession } from "../systems/dialogue";

// 1マスのサイズ（ピクセル）。ドット絵RPGで一般的なサイズ。
export const TILE_SIZE_PX = 32;

// キャラクター（プレイヤー・NPC）の表示サイズ。
// 当たり判定・移動は1マス(32x32)のままだが、見た目は人間らしい縦長の比率にするため
// 高さをタイルの1.5倍にする。横幅はタイル幅と合わせ、1マスの中に収まるようにする。
const CHARACTER_DISPLAY_WIDTH_PX = TILE_SIZE_PX;
const CHARACTER_DISPLAY_HEIGHT_PX = TILE_SIZE_PX * 1.5;

// 1マス移動が完了するまでの時間（ミリ秒）
const MOVE_DURATION_MS = 150;

// 調べられる物：マス座標と、調べたときに表示するセリフを持つ（調べる物は単発のメッセージのみ）
type Examinable = {
  sprite: Phaser.GameObjects.Sprite;
  gridX: number;
  gridY: number;
  message: string;
};

// NPC：調べられる物と似た構造だが、「人物に話しかける」という別の概念として型を分けている。
// 会話は複数行（DialogueLine[]）を持ち、話しかけるたびに1行ずつ進む。
type Npc = {
  sprite: Phaser.GameObjects.Sprite;
  gridX: number;
  gridY: number;
  name: string;
  lines: DialogueLine[];
};

// 扉：マス座標と、触れたときに遷移するシーンのキー・プレイヤーの出現位置を持つ
type Door = {
  gridX: number;
  gridY: number;
  targetSceneKey: string;
  spawnGridX: number;
  spawnGridY: number;
};

// 上下左右の4方向。向きの管理と移動先マスの計算に使う。
export type Direction = "up" | "down" | "left" | "right";

const DIRECTION_VECTORS: Record<Direction, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

/**
 * 部屋（1つのマップ）を表すシーンの基底クラス。
 * グリッド移動、向き、調べる、扉での部屋間移動という「部屋共通の仕組み」をここにまとめ、
 * 各部屋（SharedSpaceScene, MiraisRoomSceneなど）はレイアウトの違いだけをbuildRoom()に書く。
 */
export abstract class RoomScene extends Phaser.Scene {
  protected player!: Phaser.GameObjects.Sprite;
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

  // 障害物（壁・テーブルなど）があるマス座標の集合。"gridX,gridY"の文字列をキーにして高速に判定する。
  private blockedTiles = new Set<string>();

  // 調べられる物。配列で持ち、「プレイヤーの正面1マス」と一致するかで判定する。
  private examinables: Examinable[] = [];

  // NPC。配列で持ち、「プレイヤーの正面1マス」と一致するかで判定する（調べる物と同じ判定方式）。
  private npcs: Npc[] = [];

  // 扉。配列で持ち、「プレイヤーが今いるマス」と一致するかで判定する。
  private doors: Door[] = [];

  // Zキーで調べる操作をするためのキー
  private interactKey!: Phaser.Input.Keyboard.Key;

  // Xキーでセーブ（仮実装）をするためのキー（Sは移動のwasd.downと衝突するため避ける）
  private saveKey!: Phaser.Input.Keyboard.Key;

  // 会話ウィンドウ（画面下部の帯）の各パーツ
  private dialogueWindow!: Phaser.GameObjects.Rectangle;
  private portraitSprite!: Phaser.GameObjects.Sprite;
  private speakerNameText!: Phaser.GameObjects.Text;
  private dialogueText!: Phaser.GameObjects.Text;
  private continueIndicatorText!: Phaser.GameObjects.Text;

  // 今進行中の会話。会話していないときはnull。
  private activeDialogue: DialogueSession | null = null;

  // 歪曲波の蓄積量を表示するテキスト
  private distortionWaveText!: Phaser.GameObjects.Text;

  // シーン開始時に1回だけ呼ばれる。サブクラスのbuildRoom()で部屋のレイアウトを作り、
  // 残りの共通セットアップ（キー入力・UI）はここで行う。
  // scene.start()で同じシーンに戻ってきたとき、前回の状態が残らないよう可変な状態を全てリセットする。
  create(data?: { spawnGridX?: number; spawnGridY?: number }): void {
    this.blockedTiles = new Set<string>();
    this.examinables = [];
    this.npcs = [];
    this.doors = [];
    this.isMoving = false;
    this.facingDirection = "down";
    this.activeDialogue = null;

    this.buildRoom();

    // 他の部屋から扉で来た場合は、その扉で指定された出現位置を使う
    this.playerGridX = data?.spawnGridX ?? this.playerGridX;
    this.playerGridY = data?.spawnGridY ?? this.playerGridY;
    this.player.setPosition(
      this.gridToPx(this.playerGridX),
      this.gridToFootPx(this.playerGridY),
    );

    this.interactKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.Z,
    );
    this.saveKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.X,
    );

    this.buildDialogueWindow();

    this.distortionWaveText = this.add.text(16, 40, "", {
      fontSize: "16px",
      color: "#ff6666",
    });
    this.updateDistortionWaveText();

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = {
      up: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };
  }

  // 各部屋のレイアウト（床・壁・障害物・調べ対象・扉・プレイヤーの初期位置）を作る。サブクラスで実装する。
  protected abstract buildRoom(): void;

  /**
   * 画面下部に、ADV/RPGでよく見る「吹き出し＋顔絵」形式の会話ウィンドウを作る。
   * 最初は非表示（visible = false）にしておき、調べる・話しかけるタイミングで表示する。
   */
  private buildDialogueWindow(): void {
    const windowY = 470;
    const windowHeight = 120;

    this.dialogueWindow = this.add
      .rectangle(400, windowY + windowHeight / 2, 780, windowHeight, 0x000000, 0.85)
      .setStrokeStyle(2, 0xffffff);

    // 顔絵：ウィンドウ左側の正方形の枠
    this.portraitSprite = this.add.sprite(
      400 - 780 / 2 + 50,
      windowY + windowHeight / 2,
      "mirai", // 初期値として仮に設定。表示時に差し替える。
    );
    this.portraitSprite.setDisplaySize(96, 96);

    // 名前欄：顔絵の右上
    this.speakerNameText = this.add.text(
      400 - 780 / 2 + 110,
      windowY + 10,
      "",
      { fontSize: "14px", color: "#ffff99" },
    );

    // セリフ本文：名前欄の下
    this.dialogueText = this.add.text(
      400 - 780 / 2 + 110,
      windowY + 34,
      "",
      {
        fontSize: "16px",
        color: "#ffffff",
        wordWrap: { width: 780 - 110 - 100 },
      },
    );

    // 続きがあることを示すインジケーター：ウィンドウ右下
    this.continueIndicatorText = this.add.text(
      400 + 780 / 2 - 30,
      windowY + windowHeight - 26,
      "▼",
      { fontSize: "16px", color: "#ffffff" },
    );

    this.hideDialogueWindow();
  }

  // 会話ウィンドウを表示する
  private showDialogueWindow(): void {
    this.dialogueWindow.setVisible(true);
    this.portraitSprite.setVisible(true);
    this.speakerNameText.setVisible(true);
    this.dialogueText.setVisible(true);
    this.continueIndicatorText.setVisible(true);
  }

  // 会話ウィンドウを隠す
  private hideDialogueWindow(): void {
    this.dialogueWindow.setVisible(false);
    this.portraitSprite.setVisible(false);
    this.speakerNameText.setVisible(false);
    this.dialogueText.setVisible(false);
    this.continueIndicatorText.setVisible(false);
  }

  // 会話ウィンドウの内容を、DialogueSessionの「今の行」に合わせて更新する
  private renderCurrentDialogueLine(): void {
    if (!this.activeDialogue) {
      return;
    }
    const line = this.activeDialogue.currentLine;
    this.portraitSprite.setTexture(line.portraitKey);
    this.speakerNameText.setText(line.speakerName);
    this.dialogueText.setText(line.text);
    this.continueIndicatorText.setVisible(this.activeDialogue.hasNext);
  }

  // マス座標をピクセル座標に変換する（マスの中心に表示物が来るよう、半マス分ずらす）
  protected gridToPx(gridCoord: number): number {
    return gridCoord * TILE_SIZE_PX + TILE_SIZE_PX / 2;
  }

  // マスのY座標を「そのマスの下端」のピクセル座標に変換する。
  // 縦長のキャラクター（原点を足元(0.5, 1)にしたSprite）をマスの中に立たせる際に使う。
  private gridToFootPx(gridY: number): number {
    return this.gridToPx(gridY) + TILE_SIZE_PX / 2;
  }

  // マス座標を障害物集合のキー文字列に変換する
  private tileKey(gridX: number, gridY: number): string {
    return `${gridX},${gridY}`;
  }

  // プレイヤーの初期マス座標を設定する（buildRoom()内から呼ぶ）
  protected setPlayerStart(gridX: number, gridY: number): void {
    this.playerGridX = gridX;
    this.playerGridY = gridY;
  }

  /**
   * プレイヤー（ミライ）のスプライトを作る。NPCと同じく、見た目は縦長にして
   * 原点を足元に合わせる。座標は後でcreate()側のsetPosition()で確定するため、
   * ここでは仮の(0, 0)に置く。
   */
  protected createPlayerSprite(textureKey: string): Phaser.GameObjects.Sprite {
    const sprite = this.add.sprite(0, 0, textureKey);
    sprite.setOrigin(0.5, 1);
    sprite.setDisplaySize(CHARACTER_DISPLAY_WIDTH_PX, CHARACTER_DISPLAY_HEIGHT_PX);
    return sprite;
  }

  // 壁を1マス分置き、見た目の表示とblockedTilesへの登録を行う
  protected addWallTile(gridX: number, gridY: number): void {
    const wall = this.add.sprite(
      this.gridToPx(gridX),
      this.gridToPx(gridY),
      "wall",
    );
    wall.setDisplaySize(TILE_SIZE_PX, TILE_SIZE_PX);
    this.blockedTiles.add(this.tileKey(gridX, gridY));
  }

  /**
   * 十字形の廊下を作る。矩形の部屋領域のうち、中央を通る縦横の帯（通路）だけを床にし、
   * 四隅を含むそれ以外の部分はすべて壁にする。これにより、上下左右の出入り口が
   * 中央の交差点でしか繋がらない構造になり、1方向を塞ぐと本当に行き止まりになる。
   *
   * armWidthInTiles：通路の幅（マス数）。奇数にすると中央マスがちょうど交差点の中心になる。
   */
  protected buildCrossCorridor(
    room: { x: number; y: number; widthInTiles: number; heightInTiles: number },
    armWidthInTiles: number,
  ): void {
    const { x: gx, y: gy, widthInTiles, heightInTiles } = room;

    // 縦の通路（上下に伸びる帯）のx範囲
    const verticalArmStartX = gx + Math.floor((widthInTiles - armWidthInTiles) / 2);
    const verticalArmEndX = verticalArmStartX + armWidthInTiles - 1;

    // 横の通路（左右に伸びる帯）のy範囲
    const horizontalArmStartY = gy + Math.floor((heightInTiles - armWidthInTiles) / 2);
    const horizontalArmEndY = horizontalArmStartY + armWidthInTiles - 1;

    for (let y = gy; y < gy + heightInTiles; y++) {
      for (let x = gx; x < gx + widthInTiles; x++) {
        const inVerticalArm = x >= verticalArmStartX && x <= verticalArmEndX;
        const inHorizontalArm = y >= horizontalArmStartY && y <= horizontalArmEndY;
        // 縦の帯、横の帯、どちらにも属さないマス（四隅）だけを壁にする
        if (!inVerticalArm && !inHorizontalArm) {
          this.addWallTile(x, y);
        }
      }
    }
  }

  // 壁以外の障害物（テーブルなど）を1マス分置くヘルパー
  protected addObstacleTile(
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
  protected addExaminable(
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

  // NPCを1マスに配置するヘルパー。調べ対象と同じく、通れない障害物として登録する。
  // linesは会話の全行（DialogueLine[]）。話しかけるたびに1行ずつ進める。
  // 見た目は縦長（CHARACTER_DISPLAY_HEIGHT_PX）にし、原点を足元に合わせてマスの下端に立たせる。
  protected addNpc(
    gridX: number,
    gridY: number,
    textureKey: string,
    name: string,
    lines: DialogueLine[],
  ): void {
    const sprite = this.add.sprite(
      this.gridToPx(gridX),
      this.gridToFootPx(gridY),
      textureKey,
    );
    sprite.setOrigin(0.5, 1);
    sprite.setDisplaySize(CHARACTER_DISPLAY_WIDTH_PX, CHARACTER_DISPLAY_HEIGHT_PX);
    this.add
      .text(this.gridToPx(gridX), this.gridToPx(gridY) - 24, name, {
        fontSize: "12px",
        color: "#ffff99",
      })
      .setOrigin(0.5);
    this.npcs.push({ sprite, gridX, gridY, name, lines });
    this.blockedTiles.add(this.tileKey(gridX, gridY));
  }

  // 扉を1マスに配置するヘルパー。障害物にはせず、プレイヤーが乗ったらシーン遷移する。
  protected addDoor(
    gridX: number,
    gridY: number,
    textureKey: string,
    targetSceneKey: string,
    spawnGridX: number,
    spawnGridY: number,
  ): void {
    const sprite = this.add.sprite(
      this.gridToPx(gridX),
      this.gridToPx(gridY),
      textureKey,
    );
    sprite.setDisplaySize(TILE_SIZE_PX, TILE_SIZE_PX);
    this.doors.push({ gridX, gridY, targetSceneKey, spawnGridX, spawnGridY });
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
    if (!this.isMoving) {
      const direction = this.getPressedDirection();
      if (direction) {
        this.facingDirection = direction;
        this.tryMove(direction);
      }
    }

    if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      if (this.activeDialogue) {
        this.advanceDialogue();
      } else {
        this.examine();
      }
    }

    if (Phaser.Input.Keyboard.JustDown(this.saveKey)) {
      this.save();
    }
  }

  // 進行中の会話を1行進める。もう後が無ければ会話を終了する。
  private advanceDialogue(): void {
    if (!this.activeDialogue) {
      return;
    }
    const hasMore = this.activeDialogue.advance();
    if (hasMore) {
      this.renderCurrentDialogueLine();
    } else {
      this.activeDialogue = null;
      this.hideDialogueWindow();
    }
  }

  // 歪曲波の蓄積量の表示を、registryに保存されている現在値で更新する
  private updateDistortionWaveText(): void {
    this.distortionWaveText.setText(
      `歪曲波: ${getDistortionWave(this)}`,
    );
  }

  // セーブ（仮実装）。実際のセーブデータ保存はまだ行わず、歪曲波の蓄積のみ反映する。
  // mechanics.mdの「セーブ／ロードは不可逆な負荷」という設計案の数値だけを仮に動かす。
  private save(): void {
    addDistortionWave(this, SAVE_INCREMENT);
    this.updateDistortionWaveText();
    this.showSingleMessage("ミライ", "mirai", "（セーブした）");
  }

  // 会話ウィンドウを使って、1行だけのメッセージを表示する（調べる物・セーブなど、会話にならない反応に使う）
  private showSingleMessage(
    speakerName: string,
    portraitKey: string,
    text: string,
  ): void {
    this.activeDialogue = new DialogueSession([
      { speakerName, portraitKey, text },
    ]);
    this.showDialogueWindow();
    this.renderCurrentDialogueLine();
  }

  // 指定方向への1マス移動を試みる。障害物があれば移動せず、向きだけ変える。扉のマスに乗ったら部屋を切り替える。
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

    addDistortionWave(this, MOVE_INCREMENT);
    this.updateDistortionWaveText();

    this.tweens.add({
      targets: this.player,
      x: this.gridToPx(targetGridX),
      y: this.gridToFootPx(targetGridY),
      duration: MOVE_DURATION_MS,
      onComplete: () => {
        this.isMoving = false;
        this.checkDoor(targetGridX, targetGridY);
      },
    });
  }

  // 移動先が扉のマスなら、Phaser.Scene.start()で別の部屋のシーンへ遷移する。
  // 第2引数のオブジェクトは遷移先シーンのcreate()に渡され、出現位置として使われる。
  private checkDoor(gridX: number, gridY: number): void {
    const door = this.doors.find(
      (d) => d.gridX === gridX && d.gridY === gridY,
    );
    if (door) {
      this.scene.start(door.targetSceneKey, {
        spawnGridX: door.spawnGridX,
        spawnGridY: door.spawnGridY,
      });
    }
  }

  // プレイヤーが向いている方向の正面1マスを調べる。NPCがいれば話しかけ、いなければ物を調べる。
  private examine(): void {
    const { dx, dy } = DIRECTION_VECTORS[this.facingDirection];
    const targetGridX = this.playerGridX + dx;
    const targetGridY = this.playerGridY + dy;

    const npc = this.npcs.find(
      (n) => n.gridX === targetGridX && n.gridY === targetGridY,
    );
    if (npc) {
      this.activeDialogue = new DialogueSession(npc.lines);
      this.showDialogueWindow();
      this.renderCurrentDialogueLine();
      return;
    }

    const target = this.examinables.find(
      (examinable) =>
        examinable.gridX === targetGridX && examinable.gridY === targetGridY,
    );
    if (target) {
      this.showSingleMessage("ミライ", "mirai", target.message);
    }
  }
}
