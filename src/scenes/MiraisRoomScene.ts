import { RoomScene } from "./RoomScene";
import { MIRAIS_ROOM, SPAWN_IN_SHARED_SPACE } from "./roomLayouts";

/**
 * ミライの個室：day1.mdの「ミライの個室」に相当する部屋。
 * 鏡、集合写真を置く。起床地点、かつ共有スペースへの入り口になる。
 */
export class MiraisRoomScene extends RoomScene {
  constructor() {
    super("MiraisRoomScene");
  }

  preload(): void {
    this.load.image("mirai", "assets/placeholder/mirai.png");
    this.load.image("wall", "assets/placeholder/wall.png");
    this.load.image("mirror", "assets/placeholder/mirror.png");
    this.load.image("photo", "assets/placeholder/photo.png");
    this.load.image("door", "assets/placeholder/door.png");
  }

  protected buildRoom(): void {
    this.add.text(
      16,
      16,
      "矢印キー/WASDで移動　Zで調べる　Xでセーブ（ミライの個室）",
      { fontSize: "16px", color: "#ffffff" },
    );

    const { x: gx, y: gy, widthInTiles, heightInTiles } = MIRAIS_ROOM;

    // 床：見た目だけの矩形（当たり判定なし）
    this.add.rectangle(
      this.gridToPx(gx) + (widthInTiles * 32) / 2 - 16,
      this.gridToPx(gy) + (heightInTiles * 32) / 2 - 16,
      widthInTiles * 32,
      heightInTiles * 32,
      0x2a2a40,
    );

    // 扉の位置（上の壁の中央）を先に決め、壁を置くときにそのマスだけ避ける
    const doorGridX = gx + Math.floor(widthInTiles / 2);
    const doorGridY = gy;

    // 壁：床の外周のマスに置く（扉のマスは壁にしない）
    for (let i = 0; i < widthInTiles; i++) {
      if (gx + i !== doorGridX) {
        this.addWallTile(gx + i, gy);
      }
      this.addWallTile(gx + i, gy + heightInTiles - 1);
    }
    for (let i = 0; i < heightInTiles; i++) {
      this.addWallTile(gx, gy + i);
      this.addWallTile(gx + widthInTiles - 1, gy + i);
    }

    // 調べられる物：鏡と集合写真（day1.mdのミライの個室から引用）
    this.addExaminable(gx + 2, gy + 2, "mirror", "鏡", "よし、今日もかわいい！");
    this.addExaminable(
      gx + widthInTiles - 3,
      gy + 2,
      "photo",
      "集合写真",
      "みんなで撮った写真だ！ ヒカリ、また変な顔してる。ふふっ",
    );

    // 扉：上の壁の中央から「共有スペース」へ向かう
    this.addDoor(
      doorGridX,
      doorGridY,
      "door",
      "SharedSpaceScene",
      SPAWN_IN_SHARED_SPACE.gridX,
      SPAWN_IN_SHARED_SPACE.gridY,
    );

    // プレイヤーの初期位置（他の部屋から来ていない場合に使う＝ゲーム開始地点）
    this.setPlayerStart(gx + Math.floor(widthInTiles / 2), gy + heightInTiles - 3);
    this.player = this.add.sprite(0, 0, "mirai");
    this.player.setDisplaySize(32, 32);
  }
}
