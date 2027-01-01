import { BaseGameplayScene } from "./BaseGameplayScene";
import { getRoomLayout, preloadRoomAssets } from "./roomAssets";
import {
  OLD_LAB,
} from "./roomLayouts";
import { getGamePhase } from "../phase/gamePhase";
import { continueChapter2Daytime } from "../events/chapter2Daytime";
import { getSharedRequiredCount } from "../systems/chapter3Progress";
import { getPresencePhase } from "../systems/chapter4Progress";
import { getRoomPresenceIfPresent, StaffCharacter } from "../phase/characterPresence";

const OUTSIDE_ROOM_COLOR = "#100f1e";

/**
 * 博士の旧研究室：chapter1.mdの「博士の旧研究室／タダユキの作業場所」に相当する部屋。
 * 下の扉で北廊下へつながる。
 */
export class OldLabScene extends BaseGameplayScene {
  constructor() {
    super("OldLabScene");
  }

  // シーン開始前に1回呼ばれる。このシーンで使う画像と配置データを読み込む。
  preload(): void {
    this.load.image("hikari", "assets/placeholder/characters/hikari/hikari.png");
    this.loadMiraiTextures();
    preloadRoomAssets(this, "oldLab");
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
          { fontSize: "16px", color: "#ffffff", backgroundColor: "#000000a0" },
        )
        .setScrollFactor(0),
    );

    const layout = getRoomLayout(this, "oldLab");
    const { x: gx, y: gy } = OLD_LAB;
    this.buildLayoutRoom(OLD_LAB, "oldLab", layout, OUTSIDE_ROOM_COLOR);
    this.addLinkedDoors("oldLab");

    // NPC：タダユキ・サエ。居場所と会話データはphase/characterPresence.tsで管理している。
    for (const { key, label, pos: [x, y] } of layout.cast ?? []) {
      const location = getRoomPresenceIfPresent(getPresencePhase(this), key as StaffCharacter, this.scene.key, getSharedRequiredCount(this));
      if (location) {
        this.addNpc(gx + x, gy + y, key, label, location.lineSets);
      }
    }

    const [spawnX, spawnY] = layout.spawn;
    this.setPlayerStart(gx + spawnX, gy + spawnY);
    this.player = this.createPlayerSprite();
  }

  // chapter2.mdシーン10の自動進行中に、ヒカリと一緒にこの部屋を訪れた場面を再生する。
  protected onRoomReady(): void {
    if (getGamePhase(this) === "chapter2_morning_meeting_done") {
      continueChapter2Daytime(this, "oldLab");
    }
  }
}
