import { RoomScene } from "./RoomScene";
import {
  DEV_ROOM,
  SPAWN_IN_NORTH_CORRIDOR_FROM_DEV_ROOM,
} from "./roomLayouts";

/**
 * 開発室：day1.mdの「開発室」に相当する部屋。サエとユウジの作業場所。
 * 左の扉で北廊下へつながる。
 */
export class DevRoomScene extends RoomScene {
  constructor() {
    super("DevRoomScene");
  }

  preload(): void {
    this.load.image("mirai", "assets/placeholder/characters/mirai/mirai.png");
    this.load.image("wall", "assets/placeholder/backgrounds/wall.png");
    this.load.image("tool", "assets/placeholder/items/tool.png");
    this.load.image("prototype", "assets/placeholder/items/prototype.png");
    this.load.image("memo", "assets/placeholder/items/memo.png");
    this.load.image("door", "assets/placeholder/backgrounds/door.png");
    this.load.image("workbench_tools", "assets/tiles/postapoc/workbench_tools.png");
    this.load.image("toolboxes", "assets/tiles/postapoc/toolboxes.png");
    this.load.image("locker", "assets/tiles/postapoc/locker.png");
  }

  protected buildRoom(): void {
    this.add.text(
      16,
      16,
      "矢印キー/WASDで移動　Zで調べる　Xでセーブ　Enterでメニュー（開発室）",
      { fontSize: "16px", color: "#ffffff" },
    );

    const { x: gx, y: gy, widthInTiles, heightInTiles } = DEV_ROOM;

    this.add.rectangle(
      this.gridToPx(gx) + (widthInTiles * 32) / 2 - 16,
      this.gridToPx(gy) + (heightInTiles * 32) / 2 - 16,
      widthInTiles * 32,
      heightInTiles * 32,
      0x3a3330,
    );

    const doorToNorthCorridorGridX = gx; // 左の壁
    const doorToNorthCorridorGridY = gy + Math.floor(heightInTiles / 2);

    for (let i = 0; i < widthInTiles; i++) {
      this.addWallTile(gx + i, gy);
      this.addWallTile(gx + i, gy + heightInTiles - 1);
    }
    for (let i = 0; i < heightInTiles; i++) {
      if (gy + i !== doorToNorthCorridorGridY) {
        this.addWallTile(gx, gy + i);
      }
      this.addWallTile(gx + widthInTiles - 1, gy + i);
    }

    // 調べられる物：工具箱・試作品・サエの作業メモ（day1.mdの開発室から引用）
    this.addExaminable(
      gx + widthInTiles - 3,
      gy + heightInTiles - 3,
      "tool",
      "工具箱",
      "工具がぴしっと並んでる。ユウジさんらしい",
    );
    this.addExaminable(
      gx + widthInTiles - 3,
      gy + 2,
      "prototype",
      "試作品",
      "これ、何に使うんだろ？",
    );
    this.addExaminable(
      gx + 2,
      gy + heightInTiles - 3,
      "memo",
      "サエの作業メモ",
      "『使いやすさも性能のうち』……サエさんの字だ",
    );

    // 追加の調べられる物：作業台・予備の工具箱・金属ロッカー（家具充実）
    this.addExaminable(
      gx + 4,
      gy + 2,
      "workbench_tools",
      "作業台",
      "いろんな工具が広げたまま置いてある。ユウジさんが使ったあとかな",
    );
    this.addExaminable(
      gx + Math.floor(widthInTiles / 2),
      gy + heightInTiles - 3,
      "toolboxes",
      "予備の工具箱",
      "いくつも並んでる。全部中身が違うのかな",
    );
    this.addExaminable(
      gx + Math.floor(widthInTiles / 2),
      gy + 2,
      "locker",
      "金属ロッカー",
      "鍵がかかってる。中身は分からない",
      48,
    );

    // 扉：左の壁から「北廊下」へ
    this.addDoor(
      doorToNorthCorridorGridX,
      doorToNorthCorridorGridY,
      "door",
      "NorthCorridorScene",
      SPAWN_IN_NORTH_CORRIDOR_FROM_DEV_ROOM.gridX,
      SPAWN_IN_NORTH_CORRIDOR_FROM_DEV_ROOM.gridY,
    );

    this.setPlayerStart(
      gx + Math.floor(widthInTiles / 2),
      gy + Math.floor(heightInTiles / 2),
    );
    this.player = this.createPlayerSprite("mirai");
  }
}
