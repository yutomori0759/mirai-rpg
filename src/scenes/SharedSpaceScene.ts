import { RoomScene } from "./RoomScene";
import {
  SHARED_SPACE,
  SPAWN_IN_NORTH_CORRIDOR_FROM_SHARED_SPACE,
  SPAWN_IN_SOUTH_CORRIDOR_FROM_SHARED_SPACE,
} from "./roomLayouts";

/**
 * 共有スペース：day1.mdの「共有スペース」に相当する部屋。マップ全体の中心。
 * 研究員との朝の会話、テーブル、コーヒーメーカー、古い新聞を置く。
 * 上の扉で北廊下、下の扉で南廊下へつながる。
 */
export class SharedSpaceScene extends RoomScene {
  constructor() {
    super("SharedSpaceScene");
  }

  preload(): void {
    this.load.image("mirai", "assets/placeholder/mirai.png");
    this.load.image("wall", "assets/placeholder/wall.png");
    this.load.image("desk", "assets/placeholder/desk.png");
    this.load.image("coffeemaker", "assets/placeholder/coffeemaker.png");
    this.load.image("newspaper", "assets/placeholder/newspaper.png");
    this.load.image("door", "assets/placeholder/door.png");
    this.load.image("tadayuki", "assets/placeholder/tadayuki.png");
    this.load.image("sae", "assets/placeholder/sae.png");
    this.load.image("yuji", "assets/placeholder/yuji.png");
    this.load.image("naoki", "assets/placeholder/naoki.png");
    this.load.image("hikari", "assets/placeholder/hikari.png");
  }

  protected buildRoom(): void {
    this.add.text(
      16,
      16,
      "矢印キー/WASDで移動　Zで調べる　Xでセーブ（共有スペース）",
      { fontSize: "16px", color: "#ffffff" },
    );

    const { x: gx, y: gy, widthInTiles, heightInTiles } = SHARED_SPACE;

    // 床：見た目だけの矩形（当たり判定なし）
    this.add.rectangle(
      this.gridToPx(gx) + (widthInTiles * 32) / 2 - 16,
      this.gridToPx(gy) + (heightInTiles * 32) / 2 - 16,
      widthInTiles * 32,
      heightInTiles * 32,
      0x3a3a3a,
    );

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

    // テーブル：部屋の中央あたりの2x2マスに置く
    const deskGridX = gx + Math.floor(widthInTiles / 2);
    const deskGridY = gy + Math.floor(heightInTiles / 2);
    this.addObstacleTile(deskGridX, deskGridY, "desk");
    this.addObstacleTile(deskGridX + 1, deskGridY, "desk");

    // 調べられる物：コーヒーメーカーと古い新聞（day1.mdの共有スペースから引用）
    this.addExaminable(
      gx + 2,
      gy + 2,
      "coffeemaker",
      "コーヒーメーカー",
      "いい匂い〜。私も一杯もらおうかな",
    );
    this.addExaminable(
      gx + widthInTiles - 3,
      gy + 2,
      "newspaper",
      "古い新聞",
      "『地上の天気予報』……天気を気にしてた時代があったんだなあ",
    );

    // NPC：朝の全員集合（day1.mdシーン2「共有スペース」の初回会話から引用）
    this.addNpc(
      gx + 2,
      deskGridY - 2,
      "tadayuki",
      "タダユキ",
      "おはよう、ミライ。今日も元気だね",
    );
    this.addNpc(
      gx + widthInTiles - 3,
      deskGridY - 2,
      "sae",
      "サエ",
      "おはよう、ミライ。今日も元気ね",
    );
    this.addNpc(
      gx + 2,
      deskGridY + 2,
      "yuji",
      "ユウジ",
      "おはようございます",
    );
    this.addNpc(
      gx + widthInTiles - 3,
      deskGridY + 2,
      "naoki",
      "ナオキ",
      "おっす！ ミライ、ちょっと聞いてくれよ",
    );
    this.addNpc(
      deskGridX + 3,
      deskGridY,
      "hikari",
      "ヒカリ",
      "おはよ、ミライ！",
    );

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
    this.player = this.add.sprite(0, 0, "mirai");
    this.player.setDisplaySize(32, 32);
  }
}
