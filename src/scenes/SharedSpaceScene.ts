import { BaseGameplayScene, Npc } from "./BaseGameplayScene";
import { getNpcVisitCount } from "../systems/npcVisits";
import { getGamePhase } from "../phase/gamePhase";
import { getRoomPresenceIfPresent } from "../phase/characterPresence";
import { runChapter1MorningMeeting } from "../events/chapter1MorningMeeting";
import { runChapter2EmergencyMeeting } from "../events/chapter2EmergencyMeeting";
import {
  SHARED_SPACE,
  SPAWN_IN_NORTH_CORRIDOR_FROM_SHARED_SPACE,
  SPAWN_IN_SOUTH_CORRIDOR_FROM_SHARED_SPACE,
} from "./roomLayouts";

// 誰の会話を最後まで読み終えたら、どの知識フラグが解放されるかの割り当て。
// タダユキ→博士の研究室の話（職員）、ナオキ→空間制御の話（実験）、サエ→昔の地球の話（この世界）。

/**
 * 共有スペース：chapter1.mdの「共有スペース」に相当する部屋。マップ全体の中心。
 * 研究員との朝の会話、テーブル、コーヒーメーカー、古い新聞を置く。
 * 上の扉で北廊下、下の扉で南廊下へつながる。
 */
export class SharedSpaceScene extends BaseGameplayScene {
  // テーブル（2x2マス）の左上のマス座標。buildRoom()で設定し、朝の会議イベント（events/chapter1MorningMeeting.ts）に渡す。
  private deskGridX = 0;
  private deskGridY = 0;

  constructor() {
    super("SharedSpaceScene");
  }

  preload(): void {
    this.load.image("mirai", "assets/placeholder/characters/mirai/mirai.png");
    this.load.image("wall", "assets/placeholder/backgrounds/wall.png");
    this.load.image("desk", "assets/placeholder/items/desk.png");
    this.load.image("coffeemaker", "assets/placeholder/items/coffeemaker.png");
    this.load.image("newspaper", "assets/placeholder/items/newspaper.png");
    this.load.image("door", "assets/placeholder/backgrounds/door.png");
    this.load.image("tadayuki", "assets/placeholder/characters/tadayuki/tadayuki.png");
    this.load.image("sae", "assets/placeholder/characters/sae/sae.png");
    this.load.image("yuji", "assets/placeholder/characters/yuji/yuji.png");
    this.load.image("naoki", "assets/placeholder/characters/naoki/naoki.png");
    this.load.image("hikari", "assets/placeholder/characters/hikari/hikari.png");
    this.load.image("sofa", "assets/tiles/midcentury/sofa.png");
    this.load.image("plant", "assets/tiles/midcentury/plant.png");
  }

  protected buildRoom(): void {
    this.registerUiGameObject(
      this.add
        .text(
          16,
          16,
          "矢印キー/WASDで移動　Zで調べる・話す　Enterでメニュー（共有スペース）",
          { fontSize: "16px", color: "#ffffff" },
        )
        .setScrollFactor(0),
    );

    const { x: gx, y: gy, widthInTiles, heightInTiles } = SHARED_SPACE;

    // 床：見た目だけの矩形（当たり判定なし）
    this.addFloor(SHARED_SPACE, 0x3a3a3a);

    const doorToNorthCorridorGridX = gx + Math.floor(widthInTiles / 2);
    const doorToNorthCorridorGridY = gy; // 上の壁
    const doorToSouthCorridorGridX = gx + Math.floor(widthInTiles / 2);
    const doorToSouthCorridorGridY = gy + heightInTiles - 1; // 下の壁

    // 壁：床の外周のマスに置く（扉のマスは壁にしない）
    for (let i = 0; i < widthInTiles; i++) {
      if (gx + i !== doorToNorthCorridorGridX) {
        this.addWallTile(gx + i, gy);
      }
      if (gx + i !== doorToSouthCorridorGridX) {
        this.addWallTile(gx + i, gy + heightInTiles - 1);
      }
    }
    for (let i = 0; i < heightInTiles; i++) {
      this.addWallTile(gx, gy + i);
      this.addWallTile(gx + widthInTiles - 1, gy + i);
    }

    // 四隅を小さく削り、矩形そのままの部屋にならないようにする（八角形に近い印象）
    this.carveCorner(SHARED_SPACE, "topLeft", 3);
    this.carveCorner(SHARED_SPACE, "topRight", 3);
    this.carveCorner(SHARED_SPACE, "bottomLeft", 3);
    this.carveCorner(SHARED_SPACE, "bottomRight", 3);

    // テーブル：部屋の中央あたりの2x2マスに置く
    this.deskGridX = gx + Math.floor(widthInTiles / 2);
    this.deskGridY = gy + Math.floor(heightInTiles / 2);
    const deskGridX = this.deskGridX;
    const deskGridY = this.deskGridY;
    this.addObstacleTile(deskGridX, deskGridY, "desk");
    this.addObstacleTile(deskGridX + 1, deskGridY, "desk");

    // 調べられる物：コーヒーメーカーと古い新聞（chapter1.mdの共有スペースから引用）
    // 四隅を削った分、少し中央寄りに置く
    this.addExaminable(
      gx + 4,
      gy + 3,
      "coffeemaker",
      "コーヒーメーカー",
      [
        "いい匂い〜。私も一杯もらおうかな",
        "やっぱり朝はこの匂いだよね",
      ],
    );
    this.addExaminable(
      gx + widthInTiles - 5,
      gy + 3,
      "newspaper",
      "古い新聞",
      [
        "『地上の天気予報』……天気を気にしてた時代があったんだなあ",
        "何度見ても、同じ記事が載ってる",
      ],
    );

    // 追加の調べられる物：休憩用のソファ・観葉植物（家具充実）
    this.addExaminable(
      gx + 4,
      gy + heightInTiles - 4,
      "sofa",
      "休憩用のソファ",
      [
        "みんなが交代で休憩に使ってるんだって",
        "座るとちょっとだけ眠くなる",
      ],
    );
    this.addExaminable(
      gx + widthInTiles - 5,
      gy + heightInTiles - 4,
      "plant",
      "観葉植物",
      [
        "地下でも元気に育ってる。誰が水をあげてるんだろう",
        "最近、少し伸びたような気がする",
      ],
      46,
    );

    // NPC：朝の全員集合（chapter1.mdシーン2「共有スペース」の初回会話・再会話から引用）。
    // 各フェーズで実際にここにいるか、いる場合の会話データ・記憶解放先は、
    // phase/characterPresence.tsのCHARACTER_PRESENCE_BY_PHASEで一元管理している
    // （chapter1_morningの間だけ配置され、会議イベント（chapter1MorningMeeting.ts）が終わると
    // 5人はそれぞれの研究場所へ散る）。
    const phase = getGamePhase(this);
    const sceneKey = this.scene.key;
    const tadayukiLocation = getRoomPresenceIfPresent(phase, "tadayuki", sceneKey);
    if (tadayukiLocation) {
      this.addNpc(gx + 2, deskGridY - 2, "tadayuki", "タダユキ", tadayukiLocation.lineSets, tadayukiLocation.unlocksMemory);
    }
    const saeLocation = getRoomPresenceIfPresent(phase, "sae", sceneKey);
    if (saeLocation) {
      this.addNpc(gx + widthInTiles - 3, deskGridY - 2, "sae", "サエ", saeLocation.lineSets, saeLocation.unlocksMemory);
    }
    const yujiLocation = getRoomPresenceIfPresent(phase, "yuji", sceneKey);
    if (yujiLocation) {
      this.addNpc(gx + 2, deskGridY + 2, "yuji", "ユウジ", yujiLocation.lineSets, yujiLocation.unlocksMemory);
    }
    const naokiLocation = getRoomPresenceIfPresent(phase, "naoki", sceneKey);
    if (naokiLocation) {
      this.addNpc(gx + widthInTiles - 3, deskGridY + 2, "naoki", "ナオキ", naokiLocation.lineSets, naokiLocation.unlocksMemory);
    }
    const hikariLocation = getRoomPresenceIfPresent(phase, "hikari", sceneKey);
    if (hikariLocation) {
      this.addNpc(deskGridX + 3, deskGridY, "hikari", "ヒカリ", hikariLocation.lineSets, hikariLocation.unlocksMemory);
    }

    // 扉：上の壁から「北廊下」へ
    this.addDoor(
      doorToNorthCorridorGridX,
      doorToNorthCorridorGridY,
      "door",
      "NorthCorridorScene",
      SPAWN_IN_NORTH_CORRIDOR_FROM_SHARED_SPACE.gridX,
      SPAWN_IN_NORTH_CORRIDOR_FROM_SHARED_SPACE.gridY,
    );

    // 扉：下の壁から「南廊下」へ
    this.addDoor(
      doorToSouthCorridorGridX,
      doorToSouthCorridorGridY,
      "door",
      "SouthCorridorScene",
      SPAWN_IN_SOUTH_CORRIDOR_FROM_SHARED_SPACE.gridX,
      SPAWN_IN_SOUTH_CORRIDOR_FROM_SHARED_SPACE.gridY,
    );

    // プレイヤーの初期位置（他の部屋から来ていない場合に使う）
    this.setPlayerStart(deskGridX, gy + heightInTiles - 3);
    this.player = this.createPlayerSprite("mirai");
  }

  // chapter2_morning（chapter1_corneredからの初回完全巻き戻し直後）に共有スペースへ入ってきた
  // 瞬間、chapter2.mdシーン2〜9の緊急会議を自動で始める（chapter2EmergencyMeeting.ts参照）。
  // 二重発火防止として、会議終了時にchapter2_morning_meeting_doneへ進める。
  protected onRoomReady(): void {
    if (getGamePhase(this) === "chapter2_morning") {
      runChapter2EmergencyMeeting(this, this.deskGridX, this.deskGridY);
    }
  }

  // NPCとの会話が終わるたびに呼ばれる。5人全員と1回以上会話済みなら朝の会議イベント（chapter1MorningMeeting）を始める。
  protected onNpcDialogueEnd(_npc: Npc): void {
    if (getGamePhase(this) !== "chapter1_morning") {
      return; // chapter1_morning以外（会議済み、または別のフェーズ）では何もしない
    }
    if (!this.haveAllFiveTalkedAtLeastOnce()) {
      return;
    }
    runChapter1MorningMeeting(this, this.deskGridX, this.deskGridY);
  }

  // タダユキ・サエ・ユウジ・ナオキ・ヒカリの5人全員が、1回以上会話済みかどうかを判定する。
  private haveAllFiveTalkedAtLeastOnce(): boolean {
    const names = ["タダユキ", "サエ", "ユウジ", "ナオキ", "ヒカリ"];
    return names.every((name) => getNpcVisitCount(this, `${this.scene.key}:${name}`) >= 1);
  }
}
