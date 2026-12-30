import { BaseGameplayScene } from "./BaseGameplayScene";
import { DEV_ROOM } from "./roomLayouts";
import { getRoomLayout, preloadRoomAssets } from "./roomAssets";
import { getGamePhase } from "../phase/gamePhase";
import { getRoomPresenceIfPresent, StaffCharacter } from "../phase/characterPresence";
import { getSharedRequiredCount } from "../systems/chapter3Progress";
import {
  continueChapter1YujiReportBackInDevRoom,
  runChapter1YujiReport,
} from "../events/chapter1YujiReport";
import { continueChapter2Daytime } from "../events/chapter2Daytime";

/**
 * 開発室：chapter1.mdの「開発室」に相当する部屋。ユウジの作業場所。
 * 右の扉で北廊下へつながる。
 */
export class DevRoomScene extends BaseGameplayScene {
  constructor() {
    super("DevRoomScene");
  }

  preload(): void {
    this.load.image("hikari", "assets/placeholder/characters/hikari/hikari.png");
    this.loadMiraiTextures();
    preloadRoomAssets(this, "devRoom");
    this.load.image("yuji", "assets/placeholder/characters/yuji/yuji.png");
  }

  protected buildRoom(): void {
    this.registerUiGameObject(
      this.add
        .text(
          16,
          16,
          "矢印キー/WASDで移動　Zで調べる　Enterでメニュー（開発室）",
          { fontSize: "16px", color: "#ffffff" },
        )
        .setScrollFactor(0),
    );

    const { x: gx, y: gy } = DEV_ROOM;
    const layout = getRoomLayout(this, "devRoom");
    this.buildLayoutRoom(DEV_ROOM, "devRoom", layout, "#100f1e");
    this.addLinkedDoors("devRoom");

    const phase = getGamePhase(this);
    for (const { key, label, pos: [x, y] } of layout.cast ?? []) {
      const location = getRoomPresenceIfPresent(phase, key as StaffCharacter, this.scene.key, getSharedRequiredCount(this));
      if (location) {
        this.addNpc(gx + x, gy + y, key, label, location.lineSets);
      }
    }

    const [spawnX, spawnY] = layout.spawn;
    this.setPlayerStart(gx + spawnX, gy + spawnY);
    this.player = this.createPlayerSprite();
  }

  private standBesideYuji(): void {
    const [x, y] = getRoomLayout(this, "devRoom").spawn;
    this.movePlayerSpriteTo(DEV_ROOM.x + x, DEV_ROOM.y + y);
  }

  // chapter1.mdシーン5「ユウジへの報告」を、北廊下で影に追われて逃げ込んだ直後に自動で始める。
  // 北廊下での確認（chapter1_yuji_checking_corridor）を終えて戻ってきた場合は、
  // 白フラッシュの最中から続きの会話を再生する。
  protected onRoomReady(): void {
    const phase = getGamePhase(this);
    if (phase === "chapter1_corridor_encounter_done") {
      this.standBesideYuji();
      runChapter1YujiReport(this);
      return;
    }
    if (phase === "chapter1_yuji_checking_corridor_done") {
      continueChapter1YujiReportBackInDevRoom(this);
      return;
    }
    if (phase === "chapter2_morning_meeting_done") {
      continueChapter2Daytime(this, "devRoom");
    }
  }
}
