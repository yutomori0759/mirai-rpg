import { RoomScene } from "./RoomScene";
import {
  SPACE_LAB,
  SPAWN_IN_NORTH_CORRIDOR_FROM_SPACE_LAB,
} from "./roomLayouts";

/**
 * 空間研究室：day1.mdの「空間研究室」に相当する部屋。ナオキの研究場所。
 * day1.mdでは実験中は施錠されているが、施錠ロジックは未実装（TODO）。今は普通に出入りできる。
 * 北廊下から1本道でつながる袋小路。右の扉のみ。
 */
export class SpaceLabScene extends RoomScene {
  constructor() {
    super("SpaceLabScene");
  }

  preload(): void {
    this.load.image("mirai", "assets/placeholder/characters/mirai/mirai.png");
    this.load.image("wall", "assets/placeholder/backgrounds/wall.png");
    this.load.image("device", "assets/placeholder/items/device.png");
    this.load.image("door", "assets/placeholder/backgrounds/door.png");
  }

  protected buildRoom(): void {
    this.add.text(
      16,
      16,
      "矢印キー/WASDで移動　Zで調べる　Xでセーブ　Enterでメニュー（空間研究室）",
      { fontSize: "16px", color: "#ffffff" },
    );

    const { x: gx, y: gy, widthInTiles, heightInTiles } = SPACE_LAB;

    this.add.rectangle(
      this.gridToPx(gx) + (widthInTiles * 32) / 2 - 16,
      this.gridToPx(gy) + (heightInTiles * 32) / 2 - 16,
      widthInTiles * 32,
      heightInTiles * 32,
      0x2a1a30,
    );

    const doorToNorthCorridorGridX = gx + widthInTiles - 1; // 右の壁
    const doorToNorthCorridorGridY = gy + Math.floor(heightInTiles / 2);

    for (let i = 0; i < widthInTiles; i++) {
      this.addWallTile(gx + i, gy);
      this.addWallTile(gx + i, gy + heightInTiles - 1);
    }
    for (let i = 0; i < heightInTiles; i++) {
      this.addWallTile(gx, gy + i);
      if (gy + i !== doorToNorthCorridorGridY) {
        this.addWallTile(gx + widthInTiles - 1, gy + i);
      }
    }

    // 調べられる物：空間制御の実験装置（docs/world.mdの初号機・空間制御の記述から）
    this.addExaminable(
      gx + 2,
      gy + Math.floor(heightInTiles / 2),
      "device",
      "実験装置",
      "空間制御の実験、今日もやってるんだ",
    );

    // 扉：右の壁から「北廊下」へ戻る（TODO: 実験中は施錠して入れなくする）
    this.addDoor(
      doorToNorthCorridorGridX,
      doorToNorthCorridorGridY,
      "door",
      "NorthCorridorScene",
      SPAWN_IN_NORTH_CORRIDOR_FROM_SPACE_LAB.gridX,
      SPAWN_IN_NORTH_CORRIDOR_FROM_SPACE_LAB.gridY,
    );

    this.setPlayerStart(
      gx + Math.floor(widthInTiles / 2),
      gy + Math.floor(heightInTiles / 2),
    );
    this.player = this.createPlayerSprite("mirai");
  }
}
