import { BaseGameplayScene } from "./BaseGameplayScene";
import {
  NORTH_CORRIDOR,
  SPAWN_IN_DEV_ROOM,
  SPAWN_IN_NORTH_CORRIDOR_FROM_SHARED_SPACE,
  SPAWN_IN_OLD_LAB,
  SPAWN_IN_SHARED_SPACE_FROM_NORTH_CORRIDOR,
  SPAWN_IN_SPACE_LAB,
} from "./roomLayouts";

// 十字の通路の幅（マス数）。中央の交差点を通らないと反対側へ行けない構造にする。
const ARM_WIDTH = 3;

/**
 * 北廊下：共有スペースの北側にある十字形の廊下。
 * 上＝博士の旧研究室、左＝空間研究室（ナオキ）、右＝開発室（サエ・ユウジ）、下＝共有スペース。
 * 四隅は壁になっており、中央の交差点を通らないと反対側の腕へは行けない。
 * day1.mdシーン8「博士の旧研究室へ向かう廊下・分岐」の舞台に相当する。
 */
export class NorthCorridorScene extends BaseGameplayScene {
  constructor() {
    super("NorthCorridorScene");
  }

  preload(): void {
    this.load.image("mirai", "assets/placeholder/characters/mirai/mirai.png");
    this.load.image("wall", "assets/placeholder/backgrounds/wall.png");
    this.load.image("lamp", "assets/placeholder/items/lamp.png");
    this.load.image("notice", "assets/placeholder/items/notice.png");
    this.load.image("door", "assets/placeholder/backgrounds/door.png");
  }

  protected buildRoom(): void {
    this.registerUiGameObject(
      this.add
        .text(
          16,
          16,
          "矢印キー/WASDで移動　Zで調べる　Xでセーブ　Enterでメニュー（北廊下）",
          { fontSize: "16px", color: "#ffffff" },
        )
        .setScrollFactor(0),
    );

    const { x: gx, y: gy, widthInTiles, heightInTiles } = NORTH_CORRIDOR;

    this.addFloor(NORTH_CORRIDOR, 0x202020);

    // 十字の中心（交差点）の座標
    const centerX = gx + Math.floor(widthInTiles / 2);
    const centerY = gy + Math.floor(heightInTiles / 2);

    // 各腕の先端（部屋の最外周）に扉を置く
    const doorToOldLabGridX = centerX;
    const doorToOldLabGridY = gy; // 上端
    const doorToSpaceLabGridX = gx; // 左端
    const doorToSpaceLabGridY = centerY;
    const doorToDevRoomGridX = gx + widthInTiles - 1; // 右端
    const doorToDevRoomGridY = centerY;
    const doorToSharedSpaceGridX = centerX;
    const doorToSharedSpaceGridY = gy + heightInTiles - 1; // 下端

    this.buildCrossCorridor(NORTH_CORRIDOR, ARM_WIDTH);

    // 十字の4方向の先端を壁で閉じ、扉のマスだけ開けて「田」の字にする
    this.sealCorridorEnds(NORTH_CORRIDOR, [
      { gridX: doorToOldLabGridX, gridY: doorToOldLabGridY },
      { gridX: doorToSpaceLabGridX, gridY: doorToSpaceLabGridY },
      { gridX: doorToDevRoomGridX, gridY: doorToDevRoomGridY },
      { gridX: doorToSharedSpaceGridX, gridY: doorToSharedSpaceGridY },
    ]);

    // 調べられる物：非常灯（博士の旧研究室側の腕）、空間研究室の扉の掲示（day1.mdの廊下から引用）
    this.addExaminable(
      centerX,
      gy + 1,
      "lamp",
      "非常灯",
      [
        "ちゃんと点いてる。……ちょっと安心",
        "今日もちゃんと点いてる",
      ],
    );
    this.addExaminable(
      gx + 1,
      centerY,
      "notice",
      "空間研究室の扉の掲示",
      [
        "『本日：空間研究室・実験中につき立入禁止』……ナオキ、今日も実験中なんだ",
        "掲示の内容は変わってないみたい",
      ],
    );

    // 扉：上端から「博士の旧研究室」へ
    this.addDoor(
      doorToOldLabGridX,
      doorToOldLabGridY,
      "door",
      "OldLabScene",
      SPAWN_IN_OLD_LAB.gridX,
      SPAWN_IN_OLD_LAB.gridY,
    );

    // 扉：左端から「空間研究室」へ
    this.addDoor(
      doorToSpaceLabGridX,
      doorToSpaceLabGridY,
      "door",
      "SpaceLabScene",
      SPAWN_IN_SPACE_LAB.gridX,
      SPAWN_IN_SPACE_LAB.gridY,
    );

    // 扉：右端から「開発室」へ
    this.addDoor(
      doorToDevRoomGridX,
      doorToDevRoomGridY,
      "door",
      "DevRoomScene",
      SPAWN_IN_DEV_ROOM.gridX,
      SPAWN_IN_DEV_ROOM.gridY,
    );

    // 扉：下端から「共有スペース」へ
    this.addDoor(
      doorToSharedSpaceGridX,
      doorToSharedSpaceGridY,
      "door",
      "SharedSpaceScene",
      SPAWN_IN_SHARED_SPACE_FROM_NORTH_CORRIDOR.gridX,
      SPAWN_IN_SHARED_SPACE_FROM_NORTH_CORRIDOR.gridY,
    );

    this.setPlayerStart(
      SPAWN_IN_NORTH_CORRIDOR_FROM_SHARED_SPACE.gridX,
      SPAWN_IN_NORTH_CORRIDOR_FROM_SHARED_SPACE.gridY,
    );
    this.player = this.createPlayerSprite("mirai");
  }
}
