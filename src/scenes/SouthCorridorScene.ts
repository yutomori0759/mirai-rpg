import { BaseGameplayScene } from "./BaseGameplayScene";
import {
  SOUTH_CORRIDOR,
  SPAWN_IN_MIRAIS_ROOM,
  SPAWN_IN_SHARED_SPACE_FROM_SOUTH_CORRIDOR,
  SPAWN_IN_SOUTH_CORRIDOR_FROM_SHARED_SPACE,
  SPAWN_IN_TIME_LAB,
} from "./roomLayouts";

// 十字の通路の幅（マス数）。中央の交差点を通らないと反対側へ行けない構造にする。
const ARM_WIDTH = 3;

/**
 * 南廊下：共有スペースの南側にある十字形の廊下。
 * 上＝共有スペース、左＝ミライの個室、右＝時間研究室（ヒカリ）、下＝空き（将来拡張用）。
 * 四隅は壁になっており、中央の交差点を通らないと反対側の腕へは行けない。
 */
export class SouthCorridorScene extends BaseGameplayScene {
  constructor() {
    super("SouthCorridorScene");
  }

  preload(): void {
    this.load.image("mirai", "assets/placeholder/characters/mirai/mirai.png");
    this.load.image("wall", "assets/placeholder/backgrounds/wall.png");
    this.load.image("door", "assets/placeholder/backgrounds/door.png");
  }

  protected buildRoom(): void {
    this.registerUiGameObject(
      this.add
        .text(
          16,
          16,
          "矢印キー/WASDで移動　Zで調べる　Xでセーブ　Enterでメニュー（南廊下）",
          { fontSize: "16px", color: "#ffffff" },
        )
        .setScrollFactor(0),
    );

    const { x: gx, y: gy, widthInTiles, heightInTiles } = SOUTH_CORRIDOR;

    this.addFloor(SOUTH_CORRIDOR, 0x202020);

    const centerX = gx + Math.floor(widthInTiles / 2);
    const centerY = gy + Math.floor(heightInTiles / 2);

    const doorToSharedSpaceGridX = centerX;
    const doorToSharedSpaceGridY = gy; // 上端
    const doorToMiraisRoomGridX = gx; // 左端
    const doorToMiraisRoomGridY = centerY;
    const doorToTimeLabGridX = gx + widthInTiles - 1; // 右端
    const doorToTimeLabGridY = centerY;
    // 下端は現時点では扉を置かない（将来拡張用）

    this.buildCrossCorridor(SOUTH_CORRIDOR, ARM_WIDTH);

    // 十字の4方向の先端を壁で閉じ、扉のマスだけ開けて「田」の字にする
    // （下端は現時点で扉を置いていないため、通路の先端として壁で閉じる）
    this.sealCorridorEnds(SOUTH_CORRIDOR, [
      { gridX: doorToSharedSpaceGridX, gridY: doorToSharedSpaceGridY },
      { gridX: doorToMiraisRoomGridX, gridY: doorToMiraisRoomGridY },
      { gridX: doorToTimeLabGridX, gridY: doorToTimeLabGridY },
    ]);

    // 扉：上端から「共有スペース」へ
    this.addDoor(
      doorToSharedSpaceGridX,
      doorToSharedSpaceGridY,
      "door",
      "SharedSpaceScene",
      SPAWN_IN_SHARED_SPACE_FROM_SOUTH_CORRIDOR.gridX,
      SPAWN_IN_SHARED_SPACE_FROM_SOUTH_CORRIDOR.gridY,
    );

    // 扉：左端から「ミライの個室」へ
    this.addDoor(
      doorToMiraisRoomGridX,
      doorToMiraisRoomGridY,
      "door",
      "MiraisRoomScene",
      SPAWN_IN_MIRAIS_ROOM.gridX,
      SPAWN_IN_MIRAIS_ROOM.gridY,
    );

    // 扉：右端から「時間研究室」へ
    this.addDoor(
      doorToTimeLabGridX,
      doorToTimeLabGridY,
      "door",
      "TimeLabScene",
      SPAWN_IN_TIME_LAB.gridX,
      SPAWN_IN_TIME_LAB.gridY,
    );

    this.setPlayerStart(
      SPAWN_IN_SOUTH_CORRIDOR_FROM_SHARED_SPACE.gridX,
      SPAWN_IN_SOUTH_CORRIDOR_FROM_SHARED_SPACE.gridY,
    );
    this.player = this.createPlayerSprite("mirai");
  }
}
