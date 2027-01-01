import { BaseGameplayScene } from "./BaseGameplayScene";
import { getRoomLayout, preloadRoomAssets } from "./roomAssets";
import {
  SPACE_LAB,
} from "./roomLayouts";
import { getGamePhase } from "../phase/gamePhase";
import { continueChapter2Daytime } from "../events/chapter2Daytime";
import { continueFirstShadowInSpaceLab } from "../events/chapter3Loop";
import { getPresencePhase } from "../systems/chapter4Progress";
import { getRoomPresenceIfPresent, StaffCharacter } from "../phase/characterPresence";
import { getSharedRequiredCount } from "../systems/chapter3Progress";

const OUTSIDE_ROOM_COLOR = "#100f1e";

/**
 * 空間研究室：chapter1.mdの「空間研究室」に相当する部屋。ナオキの研究場所。
 * chapter1.mdでは実験中は施錠されているが、施錠ロジックは未実装（TODO）。今は普通に出入りできる。
 * 左の扉で北廊下、下の扉で東廊下へつながる。
 */
export class SpaceLabScene extends BaseGameplayScene {
  constructor() {
    super("SpaceLabScene");
  }

  // シーン開始前に1回呼ばれる。このシーンで使う画像と配置データを読み込む。
  preload(): void {
    this.load.image("hikari", "assets/placeholder/characters/hikari/hikari.png");
    this.loadMiraiTextures();
    preloadRoomAssets(this, "spaceLab");
    this.load.image("naoki", "assets/placeholder/characters/naoki/naoki.png");
  }

  protected buildRoom(): void {
    this.registerUiGameObject(
      this.add
        .text(
          16,
          16,
          "矢印キー/WASDで移動　Zで調べる　Enterでメニュー（空間研究室）",
          { fontSize: "16px", color: "#ffffff", backgroundColor: "#000000a0" },
        )
        .setScrollFactor(0),
    );

    const layout = getRoomLayout(this, "spaceLab");
    const { x: gx, y: gy } = SPACE_LAB;
    this.buildLayoutRoom(SPACE_LAB, "spaceLab", layout, OUTSIDE_ROOM_COLOR);
    this.addLinkedDoors("spaceLab");

    // NPC：ナオキ。居場所と会話データはphase/characterPresence.tsで管理している。
    // TODO: 実験中の入室制限は、制限する時期がシナリオで決まっていないため未実装。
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
      continueChapter2Daytime(this, "spaceLab");
      return;
    }
    continueFirstShadowInSpaceLab(this);
  }
}
