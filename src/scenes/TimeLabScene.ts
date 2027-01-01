import { BaseGameplayScene } from "./BaseGameplayScene";
import { getRoomLayout, getRoomTextureKey, preloadRoomAssets } from "./roomAssets";
import {
  TIME_LAB,
} from "./roomLayouts";
import { GamePhase, getGamePhase } from "../phase/gamePhase";
import { getPresencePhase } from "../systems/chapter4Progress";
import { getRoomPresenceIfPresent, StaffCharacter } from "../phase/characterPresence";
import { getSharedRequiredCount } from "../systems/chapter3Progress";
import {
  continueChapter1TimeLabStateCaptureAfterSave,
  runChapter1TimeLabStateCapture,
} from "../events/chapter1TimeLabStateCapture";
import {
  continueChapter1InvestigationAfterSave,
  runChapter1Investigation,
} from "../events/chapter1Investigation";

const OUTSIDE_ROOM_COLOR = "#100f1e";

// TODO: チャプター2以降の壁の色はシナリオで未定のため、記録前の色にしている。
const PHASES_AFTER_STATE_CAPTURE: ReadonlySet<GamePhase> = new Set<GamePhase>([
  "chapter1_timelab_done",
  "chapter1_corridor_encounter_done",
  "chapter1_yuji_checking_corridor",
  "chapter1_yuji_report_done",
  "chapter1_investigation_in_progress",
  "chapter1_investigation_waiting_for_save",
  "chapter1_investigation_done",
  "chapter1_hikari_change_noticed",
  "chapter1_cornered",
]);

/**
 * 時間研究室：chapter1.mdの「時間研究室」に相当する部屋。ヒカリの研究場所。
 * 下の扉で南廊下、上の扉で東廊下へつながる。
 */
export class TimeLabScene extends BaseGameplayScene {
  // ヒカリのNPC配置座標。buildRoom()で設定し、chapter1Investigation.tsがユウジの同行表示を
  // ヒカリの隣に置くために参照する。
  private hikariGridX = 0;
  private hikariGridY = 0;

  // 部屋の中央のマス座標。buildRoom()で設定し、chapter1Investigation.tsが
  // シーン6の会話開始時にプレイヤーの見た目をここへ移動させるために参照する。
  private roomCenterGridX = 0;
  private roomCenterGridY = 0;

  private background!: Phaser.GameObjects.Image;

  constructor() {
    super("TimeLabScene");
  }

  public getHikariGridX(): number {
    return this.hikariGridX;
  }

  public getHikariGridY(): number {
    return this.hikariGridY;
  }

  public getRoomCenterGridX(): number {
    return this.roomCenterGridX;
  }

  public getRoomCenterGridY(): number {
    return this.roomCenterGridY;
  }

  // 状態キャプチャを記録した後は、壁の色がわずかに違う背景にする。説明や効果音は入れない。
  public updateWallColor(): void {
    const layout = getRoomLayout(this, "timeLab");
    const isCaptured = PHASES_AFTER_STATE_CAPTURE.has(getGamePhase(this));
    const fileName = isCaptured && layout.afterCaptureImage ? layout.afterCaptureImage : layout.image;
    this.background.setTexture(getRoomTextureKey(this, "timeLab", fileName));
  }

  // シーン開始前に1回呼ばれる。このシーンで使う画像と配置データを読み込む。
  preload(): void {
    this.loadMiraiTextures();
    preloadRoomAssets(this, "timeLab");
    this.load.image("hikari", "assets/placeholder/characters/hikari/hikari.png");
    this.load.image("sae", "assets/placeholder/characters/sae/sae.png");
    // ユウジの同行スプライト表示用（chapter1Investigation.ts参照。シーン6でユウジと一緒に戻ってくる）
    this.load.image("yuji", "assets/placeholder/characters/yuji/yuji.png");
  }

  protected buildRoom(): void {
    this.registerUiGameObject(
      this.add
        .text(
          16,
          16,
          "矢印キー/WASDで移動　Zで調べる　Enterでメニュー（時間研究室）",
          { fontSize: "16px", color: "#ffffff", backgroundColor: "#000000a0" },
        )
        .setScrollFactor(0),
    );

    const layout = getRoomLayout(this, "timeLab");
    const { x: gx, y: gy } = TIME_LAB;
    this.background = this.buildLayoutRoom(TIME_LAB, "timeLab", layout, OUTSIDE_ROOM_COLOR);
    this.addLinkedDoors("timeLab");
    this.updateWallColor();

    // NPC：ヒカリ（チャプター3ではサエも来ることがある）。居場所と会話データはphase/characterPresence.tsで管理している。
    for (const { key, label, pos: [x, y] } of layout.cast ?? []) {
      if (key === "hikari") {
        this.hikariGridX = gx + x;
        this.hikariGridY = gy + y;
      }
      const location = getRoomPresenceIfPresent(getPresencePhase(this), key as StaffCharacter, this.scene.key, getSharedRequiredCount(this));
      if (location) {
        this.addNpc(gx + x, gy + y, key, label, location.lineSets);
      }
    }

    const [spawnX, spawnY] = layout.spawn;
    this.roomCenterGridX = gx + spawnX;
    this.roomCenterGridY = gy + spawnY;
    this.setPlayerStart(this.roomCenterGridX, this.roomCenterGridY);
    this.player = this.createPlayerSprite();
  }

  // 会議イベントから白フラッシュの最中に遷移してきた場合（chapter1_morning_meeting_done
  // まで進んでいて、まだtimelab_doneでない場合）、chapter1.mdシーン3のイベントを自動で始める。
  // ユウジと共に戻ってきた場合（chapter1_yuji_report_done）は、chapter1.mdシーン6の調査イベントを
  // 自動で始める。それ以外（通常の扉からの出入り）では何もしない。
  protected onRoomReady(): void {
    const phase = getGamePhase(this);
    if (phase === "chapter1_morning_meeting_done") {
      runChapter1TimeLabStateCapture(this);
      return;
    }
    if (phase === "chapter1_yuji_report_done") {
      runChapter1Investigation(this);
    }
  }

  // セーブが実行されたら、今セーブ待ちになっているイベントの続きを始める。
  // chapter1_timelab_waiting_for_save：日課の状態キャプチャ（シーン3、歪曲波の初観測）。
  // chapter1_investigation_waiting_for_save：歪曲波の調査（シーン6、2回目のセーブ）。
  protected onSaveCompleted(): void {
    const phase = getGamePhase(this);
    if (phase === "chapter1_timelab_waiting_for_save") {
      continueChapter1TimeLabStateCaptureAfterSave(this);
      return;
    }
    if (phase === "chapter1_investigation_waiting_for_save") {
      continueChapter1InvestigationAfterSave(this);
    }
  }
}
