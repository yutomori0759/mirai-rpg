import { BaseGameplayScene } from "./BaseGameplayScene";
import {
  SPACE_LAB,
} from "./roomLayouts";
import { getGamePhase } from "../phase/gamePhase";
import { getRoomPresenceIfPresent } from "../phase/characterPresence";

/**
 * 空間研究室：chapter1.mdの「空間研究室」に相当する部屋。ナオキの研究場所。
 * chapter1.mdでは実験中は施錠されているが、施錠ロジックは未実装（TODO）。今は普通に出入りできる。
 * 左の扉で北廊下、下の扉で東廊下へつながる。
 */
export class SpaceLabScene extends BaseGameplayScene {
  constructor() {
    super("SpaceLabScene");
  }

  preload(): void {
    this.loadMiraiTextures();
    this.load.image("wall", "assets/placeholder/backgrounds/wall.png");
    this.load.image("device", "assets/placeholder/items/device.png");
    this.load.image("door", "assets/placeholder/backgrounds/door.png");
    this.load.image("cabinet_red", "assets/tiles/postapoc/cabinet_red.png");
    this.load.image("cabinet_gray", "assets/tiles/postapoc/cabinet_gray.png");
    this.load.image("panel_dark", "assets/tiles/postapoc/panel_dark.png");
    this.load.image("naoki", "assets/placeholder/characters/naoki/naoki.png");
  }

  protected buildRoom(): void {
    this.registerUiGameObject(
      this.add
        .text(
          16,
          16,
          "矢印キー/WASDで移動　Zで調べる　Enterでメニュー（空間研究室）",
          { fontSize: "16px", color: "#ffffff" },
        )
        .setScrollFactor(0),
    );

    const { x: gx, y: gy, widthInTiles, heightInTiles } = SPACE_LAB;

    this.addFloor(SPACE_LAB, 0x2a1a30);

    this.addPlaceholderWallsAndDoors("spaceLab");

    // 左上の角を削り、矩形そのままの部屋にならないようにする（L字型）
    this.carveCorner(SPACE_LAB, "topLeft", 4);

    // 調べられる物：空間制御の実験装置（docs/world.mdの初号機・空間制御の記述から）
    this.addExaminable(
      gx + widthInTiles - 3,
      gy + Math.floor(heightInTiles / 2),
      "device",
      "実験装置",
      [
        "空間制御の実験、今日もやってるんだ",
        "ナオキ、今日も頑張ってるんだなあ",
      ],
    );

    // 追加の調べられる物：資料戸棚・部品キャビネット・測定パネル（家具充実）
    this.addExaminable(
      gx + widthInTiles - 3,
      gy + 2,
      "cabinet_red",
      "資料戸棚",
      [
        "空間制御の実験記録がぎっしり詰まってる",
        "ナオキの字、意外ときれいなんだよね",
      ],
    );
    this.addExaminable(
      gx + widthInTiles - 3,
      gy + heightInTiles - 3,
      "cabinet_gray",
      "部品キャビネット",
      [
        "見慣れない部品がいくつも並んでる",
        "触ったら壊れそうだから、見るだけにしておこう",
      ],
    );
    this.addExaminable(
      gx + Math.floor(widthInTiles / 2),
      gy + 2,
      "panel_dark",
      "測定パネル",
      [
        "表示が真っ暗……今は使われていないみたい",
        "やっぱり何も映ってない",
      ],
    );

    // NPC：ナオキ（chapter1.mdシーン2「朝の締め」の後、自分の研究場所である空間研究室へ移動している）。
    // 各フェーズで実際にここにいるか、いる場合の会話データは、phase/characterPresence.tsの
    // CHARACTER_PRESENCE_BY_PHASEで一元管理している。
    const naokiLocation = getRoomPresenceIfPresent(getGamePhase(this), "naoki", this.scene.key);
    if (naokiLocation) {
      this.addNpc(
        gx + Math.floor(widthInTiles / 2),
        gy + heightInTiles - 3,
        "naoki",
        "ナオキ",
        naokiLocation.lineSets,
      );
    }


    this.setPlayerStart(
      gx + Math.floor(widthInTiles / 2),
      gy + Math.floor(heightInTiles / 2),
    );
    this.player = this.createPlayerSprite();
  }
}
