import { RoomScene } from "./RoomScene";
import { SHARED_SPACE, SPAWN_IN_MIRAIS_ROOM } from "./roomLayouts";

/**
 * 共有スペース：day1.mdの「共有スペース」に相当する部屋。
 * 研究員との朝の会話、テーブル、コーヒーメーカー、古い新聞を置く。
 */
export class SharedSpaceScene extends RoomScene {
  constructor() {
    super("SharedSpaceScene");
  }

  preload(): void {
    this.load.image("mirai", "assets/placeholder/mirai.png");
    this.load.image("wall", "assets/placeholder/wall.png");
    this.load.image("desk", "assets/placeholder/desk.png");
    this.load.image("coffeemaker", "assets/placeholder/coffeemaker.png");
    this.load.image("newspaper", "assets/placeholder/newspaper.png");
    this.load.image("door", "assets/placeholder/door.png");
  }

  protected buildRoom(): void {
    this.add.text(
      16,
      16,
      "矢印キー/WASDで移動　Zで調べる　Xでセーブ（共有スペース）",
      { fontSize: "16px", color: "#ffffff" },
    );

    const { x: gx, y: gy, widthInTiles, heightInTiles } = SHARED_SPACE;

    // 床：見た目だけの矩形（当たり判定なし）
    this.add.rectangle(
      this.gridToPx(gx) + (widthInTiles * 32) / 2 - 16,
      this.gridToPx(gy) + (heightInTiles * 32) / 2 - 16,
      widthInTiles * 32,
      heightInTiles * 32,
      0x3a3a3a,
    );

    // 扉の位置（下の壁の中央）を先に決め、壁を置くときにそのマスだけ避ける
    const doorGridX = gx + Math.floor(widthInTiles / 2);
    const doorGridY = gy + heightInTiles - 1;

    // 壁：床の外周のマスに置く（扉のマスは壁にしない）
    for (let i = 0; i < widthInTiles; i++) {
      this.addWallTile(gx + i, gy);
      if (gx + i !== doorGridX) {
        this.addWallTile(gx + i, gy + heightInTiles - 1);
      }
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

    // 扉：下の壁の中央から「ミライの個室」へ戻る
    this.addDoor(
      doorGridX,
      doorGridY,
      "door",
      "MiraisRoomScene",
      SPAWN_IN_MIRAIS_ROOM.gridX,
      SPAWN_IN_MIRAIS_ROOM.gridY,
    );

    // プレイヤーの初期位置（他の部屋から来ていない場合に使う）
    this.setPlayerStart(deskGridX, gy + heightInTiles - 3);
    this.player = this.add.sprite(0, 0, "mirai");
    this.player.setDisplaySize(32, 32);
  }
}
