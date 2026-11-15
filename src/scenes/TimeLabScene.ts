import { RoomScene } from "./RoomScene";
import {
  SPAWN_IN_SOUTH_CORRIDOR_FROM_TIME_LAB,
  TIME_LAB,
} from "./roomLayouts";

/**
 * 時間研究室：day1.mdの「時間研究室」に相当する部屋。ヒカリの研究場所。
 * 左の扉で南廊下へつながる。
 */
export class TimeLabScene extends RoomScene {
  constructor() {
    super("TimeLabScene");
  }

  preload(): void {
    this.load.image("mirai", "assets/placeholder/characters/mirai/mirai.png");
    this.load.image("wall", "assets/placeholder/backgrounds/wall.png");
    this.load.image("scanner", "assets/placeholder/items/scanner.png");
    this.load.image("checklist", "assets/placeholder/items/checklist.png");
    this.load.image("hikaris_desk", "assets/placeholder/items/hikaris_desk.png");
    this.load.image("door", "assets/placeholder/backgrounds/door.png");
    this.load.image("small_shelf", "assets/tiles/postapoc/small_shelf.png");
    this.load.image("plant", "assets/tiles/midcentury/plant.png");
  }

  protected buildRoom(): void {
    this.add.text(
      16,
      16,
      "矢印キー/WASDで移動　Zで調べる　Xでセーブ　Enterでメニュー（時間研究室）",
      { fontSize: "16px", color: "#ffffff" },
    );

    const { x: gx, y: gy, widthInTiles, heightInTiles } = TIME_LAB;

    this.add.rectangle(
      this.gridToPx(gx) + (widthInTiles * 32) / 2 - 16,
      this.gridToPx(gy) + (heightInTiles * 32) / 2 - 16,
      widthInTiles * 32,
      heightInTiles * 32,
      0x253a40,
    );

    const doorToSouthCorridorGridX = gx; // 左の壁
    const doorToSouthCorridorGridY = gy + Math.floor(heightInTiles / 2);

    for (let i = 0; i < widthInTiles; i++) {
      this.addWallTile(gx + i, gy);
      this.addWallTile(gx + i, gy + heightInTiles - 1);
    }
    for (let i = 0; i < heightInTiles; i++) {
      if (gy + i !== doorToSouthCorridorGridY) {
        this.addWallTile(gx, gy + i);
      }
      this.addWallTile(gx + widthInTiles - 1, gy + i);
    }

    // 調べられる物：計測器・実験チェック表・ヒカリの机（day1.mdの時間研究室から引用）
    this.addExaminable(
      gx + widthInTiles - 3,
      gy + 2,
      "scanner",
      "計測器",
      "いつも数字が動かないのに、今日は動いてる……！",
    );
    this.addExaminable(
      gx + 2,
      gy + 2,
      "checklist",
      "実験チェック表",
      "同じ項目がずらーっと並んでる。毎日やってるもんね",
    );
    this.addExaminable(
      gx + widthInTiles - 3,
      gy + heightInTiles - 3,
      "hikaris_desk",
      "ヒカリの机",
      "書類の隣にお菓子がある……ヒカリらしいなあ",
    );

    // 追加の調べられる物：資料用の小さな棚・観葉植物（家具充実）
    this.addExaminable(
      gx + 2,
      gy + heightInTiles - 3,
      "small_shelf",
      "資料棚",
      "小さなファイルがぎっしり並んでる",
    );
    this.addExaminable(
      gx + Math.floor(widthInTiles / 2),
      gy + heightInTiles - 3,
      "plant",
      "観葉植物",
      "ヒカリが置いたのかな。研究室には珍しい",
      46,
    );

    // 扉：左の壁から「南廊下」へ
    this.addDoor(
      doorToSouthCorridorGridX,
      doorToSouthCorridorGridY,
      "door",
      "SouthCorridorScene",
      SPAWN_IN_SOUTH_CORRIDOR_FROM_TIME_LAB.gridX,
      SPAWN_IN_SOUTH_CORRIDOR_FROM_TIME_LAB.gridY,
    );

    this.setPlayerStart(
      gx + Math.floor(widthInTiles / 2),
      gy + Math.floor(heightInTiles / 2),
    );
    this.player = this.createPlayerSprite("mirai");
  }
}
