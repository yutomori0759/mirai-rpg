import { BaseGameplayScene } from "./BaseGameplayScene";
import {
  OLD_LAB,
  SPAWN_IN_NORTH_CORRIDOR_FROM_OLD_LAB,
} from "./roomLayouts";
import { getGamePhase } from "../phase/gamePhase";
import { getRoomPresenceIfPresent } from "../phase/characterPresence";

/**
 * 博士の旧研究室：chapter1.mdの「博士の旧研究室／タダユキの作業場所」に相当する部屋。
 * 北廊下から1本道でつながる最奥の部屋。下の扉のみ。
 */
export class OldLabScene extends BaseGameplayScene {
  constructor() {
    super("OldLabScene");
  }

  preload(): void {
    this.load.image("mirai", "assets/placeholder/characters/mirai/mirai.png");
    this.load.image("wall", "assets/placeholder/backgrounds/wall.png");
    this.load.image("document", "assets/placeholder/items/document.png");
    this.load.image("door", "assets/placeholder/backgrounds/door.png");
    this.load.image("bookshelf", "assets/tiles/midcentury/bookshelf.png");
    this.load.image("sofa", "assets/tiles/midcentury/sofa.png");
    this.load.image("chest_orange", "assets/tiles/midcentury/chest_orange.png");
    this.load.image("tadayuki", "assets/placeholder/characters/tadayuki/tadayuki.png");
    this.load.image("sae", "assets/placeholder/characters/sae/sae.png");
  }

  protected buildRoom(): void {
    this.registerUiGameObject(
      this.add
        .text(
          16,
          16,
          "矢印キー/WASDで移動　Zで調べる　Enterでメニュー（博士の旧研究室）",
          { fontSize: "16px", color: "#ffffff" },
        )
        .setScrollFactor(0),
    );

    const { x: gx, y: gy, widthInTiles, heightInTiles } = OLD_LAB;

    this.addFloor(OLD_LAB, 0x2a2515);

    const doorToNorthCorridorGridX = gx + Math.floor(widthInTiles / 2);
    const doorToNorthCorridorGridY = gy + heightInTiles - 1; // 下の壁

    for (let i = 0; i < widthInTiles; i++) {
      this.addWallTile(gx + i, gy);
      if (gx + i !== doorToNorthCorridorGridX) {
        this.addWallTile(gx + i, gy + heightInTiles - 1);
      }
    }
    for (let i = 0; i < heightInTiles; i++) {
      this.addWallTile(gx, gy + i);
      this.addWallTile(gx + widthInTiles - 1, gy + i);
    }

    // 右上の角を削り、矩形そのままの部屋にならないようにする（L字型）
    this.carveCorner(OLD_LAB, "topRight", 4);

    // 調べられる物：博士の散らかった研究資料（docs/story.md, docs/world.mdの博士の研究室の記述から）
    this.addExaminable(
      gx + Math.floor(widthInTiles / 2),
      gy + 2,
      "document",
      "博士の資料",
      [
        "まだ読み解けていない記録が山ほどあるんだって……",
        "字が独特で、タダユキさんじゃないと読めないかも",
      ],
    );

    // 追加の調べられる物：古い本棚・使い込まれたソファ・鍵のかかった棚（家具充実）
    this.addExaminable(
      gx + 2,
      gy + heightInTiles - 3,
      "bookshelf",
      "古い本棚",
      [
        "博士の蔵書がぎっしり。ところどころ順番がばらばら",
        "同じ本が何冊も並んでるところがある",
      ],
      52,
    );
    this.addExaminable(
      gx + widthInTiles - 3,
      gy + heightInTiles - 3,
      "sofa",
      "使い込まれたソファ",
      [
        "博士がよく座っていたのかな。少しへこんでる",
        "座ると、ふかふかで気持ちいい",
      ],
    );
    // 右上を削ったため、鍵のかかった棚は少し中央寄りに置く
    this.addExaminable(
      gx + widthInTiles - 5,
      gy + 3,
      "chest_orange",
      "鍵のかかった棚",
      [
        "引き出しが固くて開かない……",
        "やっぱり開かない。鍵が必要みたい",
      ],
    );

    // NPC：タダユキ・サエ（chapter1.mdシーン2「朝の締め」の後、博士の旧研究室で資料整理をしている）。
    // サエは朝の会議以降ずっとタダユキの手伝いに回る設定のため、開発室ではなくここに配置する。
    // 各フェーズで実際にここにいるか、いる場合の会話データは、phase/characterPresence.tsの
    // CHARACTER_PRESENCE_BY_PHASEで一元管理している。
    const phase = getGamePhase(this);
    const tadayukiLocation = getRoomPresenceIfPresent(phase, "tadayuki", this.scene.key);
    if (tadayukiLocation) {
      this.addNpc(
        gx + Math.floor(widthInTiles / 2) - 1,
        gy + heightInTiles - 3,
        "tadayuki",
        "タダユキ",
        tadayukiLocation.lineSets,
      );
    }
    const saeLocation = getRoomPresenceIfPresent(phase, "sae", this.scene.key);
    if (saeLocation) {
      this.addNpc(
        gx + Math.floor(widthInTiles / 2) + 1,
        gy + heightInTiles - 3,
        "sae",
        "サエ",
        saeLocation.lineSets,
      );
    }

    // 扉：下の壁から「北廊下」へ戻る
    this.addDoor(
      doorToNorthCorridorGridX,
      doorToNorthCorridorGridY,
      "door",
      "NorthCorridorScene",
      SPAWN_IN_NORTH_CORRIDOR_FROM_OLD_LAB.gridX,
      SPAWN_IN_NORTH_CORRIDOR_FROM_OLD_LAB.gridY,
    );

    this.setPlayerStart(
      gx + Math.floor(widthInTiles / 2),
      gy + Math.floor(heightInTiles / 2),
    );
    this.player = this.createPlayerSprite("mirai");
  }
}
