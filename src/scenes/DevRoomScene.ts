import { BaseGameplayScene } from "./BaseGameplayScene";
import {
  DEV_ROOM,
  SPAWN_IN_NORTH_CORRIDOR_FROM_DEV_ROOM,
} from "./roomLayouts";
import { getGamePhase, isYujiAccompanyingMirai } from "../systems/gamePhase";
import { YUJI_LINE_SETS, SAE_LINE_SETS } from "../phaseDialogues/002_day01AfterMorningMeeting";
import {
  continueDay01YujiReportBackInDevRoom,
  runDay01YujiReport,
} from "../events/day01YujiReport";

/**
 * 開発室：day1.mdの「開発室」に相当する部屋。サエとユウジの作業場所。
 * 左の扉で北廊下へつながる。
 */
export class DevRoomScene extends BaseGameplayScene {
  constructor() {
    super("DevRoomScene");
  }

  preload(): void {
    this.load.image("mirai", "assets/placeholder/characters/mirai/mirai.png");
    this.load.image("wall", "assets/placeholder/backgrounds/wall.png");
    this.load.image("tool", "assets/placeholder/items/tool.png");
    this.load.image("prototype", "assets/placeholder/items/prototype.png");
    this.load.image("memo", "assets/placeholder/items/memo.png");
    this.load.image("door", "assets/placeholder/backgrounds/door.png");
    this.load.image("workbench_tools", "assets/tiles/postapoc/workbench_tools.png");
    this.load.image("toolboxes", "assets/tiles/postapoc/toolboxes.png");
    this.load.image("locker", "assets/tiles/postapoc/locker.png");
    this.load.image("yuji", "assets/placeholder/characters/yuji/yuji.png");
    this.load.image("sae", "assets/placeholder/characters/sae/sae.png");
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

    const { x: gx, y: gy, widthInTiles, heightInTiles } = DEV_ROOM;

    this.addFloor(DEV_ROOM, 0x3a3330);

    const doorToNorthCorridorGridX = gx; // 左の壁
    const doorToNorthCorridorGridY = gy + Math.floor(heightInTiles / 2);

    for (let i = 0; i < widthInTiles; i++) {
      this.addWallTile(gx + i, gy);
      this.addWallTile(gx + i, gy + heightInTiles - 1);
    }
    for (let i = 0; i < heightInTiles; i++) {
      if (gy + i !== doorToNorthCorridorGridY) {
        this.addWallTile(gx, gy + i);
      }
      this.addWallTile(gx + widthInTiles - 1, gy + i);
    }

    // 右上の角を削り、矩形そのままの部屋にならないようにする（L字型）
    this.carveCorner(DEV_ROOM, "topRight", 4);

    // 調べられる物：工具箱・試作品・サエの作業メモ（day1.mdの開発室から引用）
    this.addExaminable(
      gx + widthInTiles - 3,
      gy + heightInTiles - 3,
      "tool",
      "工具箱",
      [
        "工具がぴしっと並んでる。ユウジさんらしい",
        "どれも使い込まれてる感じがする",
      ],
    );
    // 右上を削ったため、試作品は少し中央寄りに置く
    this.addExaminable(
      gx + widthInTiles - 5,
      gy + 3,
      "prototype",
      "試作品",
      [
        "これ、何に使うんだろ？",
        "……やっぱり分からない",
      ],
    );
    this.addExaminable(
      gx + 2,
      gy + heightInTiles - 3,
      "memo",
      "サエの作業メモ",
      [
        "『使いやすさも性能のうち』……サエさんの字だ",
        "字がきれいで、読みやすいメモ",
      ],
    );

    // 追加の調べられる物：作業台・予備の工具箱・金属ロッカー（家具充実）
    this.addExaminable(
      gx + 4,
      gy + 2,
      "workbench_tools",
      "作業台",
      [
        "いろんな工具が広げたまま置いてある。ユウジさんが使ったあとかな",
        "まだ片付けてないみたい",
      ],
    );
    this.addExaminable(
      gx + Math.floor(widthInTiles / 2),
      gy + heightInTiles - 3,
      "toolboxes",
      "予備の工具箱",
      [
        "いくつも並んでる。全部中身が違うのかな",
        "重そうだから、持ち上げるのはやめておこう",
      ],
    );
    this.addExaminable(
      gx + Math.floor(widthInTiles / 2),
      gy + 2,
      "locker",
      "金属ロッカー",
      [
        "鍵がかかってる。中身は分からない",
        "やっぱり開かない",
      ],
      48,
    );

    // NPC：サエ（day1.mdシーン2「朝の締め」の後、開発室で作業している）。
    // day01_morningの間（まだ共有スペースにいる）はここには配置しない。
    if (getGamePhase(this) !== "day01_morning") {
      this.addNpc(gx + Math.floor(widthInTiles / 2) + 1, gy + heightInTiles - 2, "sae", "サエ", SAE_LINE_SETS);
    }

    // NPC：ユウジ。サエと同じく開発室で作業しているが、day1.mdシーン5以降はミライと
    // 行動を共にしているため、同行中（isYujiAccompanyingMirai）は配置しない
    // （同時に開発室とイベント画面の両方にユウジが映ってしまう矛盾を防ぐ）。
    const phase = getGamePhase(this);
    if (phase !== "day01_morning" && !isYujiAccompanyingMirai(phase)) {
      this.addNpc(gx + Math.floor(widthInTiles / 2) - 1, gy + heightInTiles - 2, "yuji", "ユウジ", YUJI_LINE_SETS);
    }

    // 扉：左の壁から「北廊下」へ
    this.addDoor(
      doorToNorthCorridorGridX,
      doorToNorthCorridorGridY,
      "door",
      "NorthCorridorScene",
      SPAWN_IN_NORTH_CORRIDOR_FROM_DEV_ROOM.gridX,
      SPAWN_IN_NORTH_CORRIDOR_FROM_DEV_ROOM.gridY,
    );

    this.setPlayerStart(
      gx + Math.floor(widthInTiles / 2),
      gy + Math.floor(heightInTiles / 2),
    );
    this.player = this.createPlayerSprite("mirai");
  }

  // day1.mdシーン5「ユウジへの報告」を、北廊下で影に追われて逃げ込んだ直後に自動で始める。
  // 北廊下での確認（day01_yuji_checking_corridor）を終えて戻ってきた場合は、
  // 白フラッシュの最中から続きの会話を再生する。
  protected onRoomReady(): void {
    const phase = getGamePhase(this);
    if (phase === "day01_corridor_encounter_done") {
      runDay01YujiReport(this);
      return;
    }
    if (phase === "day01_yuji_checking_corridor") {
      continueDay01YujiReportBackInDevRoom(this);
    }
  }
}
