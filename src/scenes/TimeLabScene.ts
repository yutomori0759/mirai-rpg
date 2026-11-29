import { BaseGameplayScene } from "./BaseGameplayScene";
import {
  SPAWN_IN_SOUTH_CORRIDOR_FROM_TIME_LAB,
  TIME_LAB,
} from "./roomLayouts";
import { getGamePhase } from "../phase/gamePhase";
import { getRoomPresenceIfPresent } from "../phase/characterPresence";
import {
  continueChapter1TimeLabStateCaptureAfterSave,
  runChapter1TimeLabStateCapture,
} from "../events/chapter1TimeLabStateCapture";
import {
  continueChapter1InvestigationAfterSave,
  runChapter1Investigation,
} from "../events/chapter1Investigation";

/**
 * 時間研究室：chapter1.mdの「時間研究室」に相当する部屋。ヒカリの研究場所。
 * 左の扉で南廊下へつながる。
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

  preload(): void {
    this.load.image("mirai", "assets/placeholder/characters/mirai/mirai.png");
    this.load.image("wall", "assets/placeholder/backgrounds/wall.png");
    this.load.image("scanner", "assets/placeholder/items/scanner.png");
    this.load.image("checklist", "assets/placeholder/items/checklist.png");
    this.load.image("hikaris_desk", "assets/placeholder/items/hikaris_desk.png");
    this.load.image("door", "assets/placeholder/backgrounds/door.png");
    this.load.image("small_shelf", "assets/tiles/postapoc/small_shelf.png");
    this.load.image("plant", "assets/tiles/midcentury/plant.png");
    this.load.image("hikari", "assets/placeholder/characters/hikari/hikari.png");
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
          { fontSize: "16px", color: "#ffffff" },
        )
        .setScrollFactor(0),
    );

    const { x: gx, y: gy, widthInTiles, heightInTiles } = TIME_LAB;

    this.addFloor(TIME_LAB, 0x253a40);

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

    // 右下の角を削り、矩形そのままの部屋にならないようにする（L字型）
    this.carveCorner(TIME_LAB, "bottomRight", 4);

    // 調べられる物：計測器・実験チェック表・ヒカリの机（chapter1.mdの時間研究室から引用）
    this.addExaminable(
      gx + widthInTiles - 3,
      gy + 2,
      "scanner",
      "計測器",
      [
        "いつも数字が動かないのに、今日は動いてる……！",
        "……うん、やっぱり動いてる。気のせいじゃなかった",
      ],
    );
    this.addExaminable(
      gx + 2,
      gy + 2,
      "checklist",
      "実験チェック表",
      [
        "同じ項目がずらーっと並んでる。毎日やってるもんね",
        "今日の分も、あとでちゃんと書いておかなきゃ",
      ],
    );
    // 右下を削ったため、ヒカリの机は少し中央寄りに置く
    this.addExaminable(
      gx + widthInTiles - 5,
      gy + heightInTiles - 3,
      "hikaris_desk",
      "ヒカリの机",
      [
        "書類の隣にお菓子がある……ヒカリらしいなあ",
        "このお菓子、ちょっともらいたくなる",
      ],
    );

    // 追加の調べられる物：資料用の小さな棚・観葉植物（家具充実）
    this.addExaminable(
      gx + 2,
      gy + heightInTiles - 3,
      "small_shelf",
      "資料棚",
      [
        "小さなファイルがぎっしり並んでる",
        "どれも似たような見た目で、ちょっと迷子になりそう",
      ],
    );
    this.addExaminable(
      gx + Math.floor(widthInTiles / 2),
      gy + heightInTiles - 3,
      "plant",
      "観葉植物",
      [
        "ヒカリが置いたのかな。研究室には珍しい",
        "葉っぱがつやつやしてる。元気そう",
      ],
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

    // NPC：ヒカリ（chapter1.mdシーン3「日課の状態キャプチャ」の相手役）。計測器の近くに立たせる。
    // 各フェーズで実際に時間研究室にいるか、いる場合の会話データは、phase/characterPresence.tsの
    // CHARACTER_PRESENCE_BY_PHASEで一元管理している（chapter1.mdシーン6でユウジと合流した後は
    // ミライと行動を共にするため、同行中は配置しない）。
    this.hikariGridX = gx + widthInTiles - 4;
    this.hikariGridY = gy + 2;
    const hikariLocation = getRoomPresenceIfPresent(getGamePhase(this), "hikari", this.scene.key);
    if (hikariLocation) {
      this.addNpc(
        this.hikariGridX,
        this.hikariGridY,
        "hikari",
        "ヒカリ",
        hikariLocation.lineSets,
      );
    }

    this.roomCenterGridX = gx + Math.floor(widthInTiles / 2);
    this.roomCenterGridY = gy + Math.floor(heightInTiles / 2);
    this.setPlayerStart(this.roomCenterGridX, this.roomCenterGridY);
    this.player = this.createPlayerSprite("mirai");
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
