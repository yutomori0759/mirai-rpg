import { BaseGameplayScene } from "./BaseGameplayScene";
import {
  SPAWN_IN_SOUTH_CORRIDOR_FROM_TIME_LAB,
  TIME_LAB,
} from "./roomLayouts";
import { DialogueLine } from "../systems/dialogue";
import { getGamePhase } from "../systems/gamePhase";
import {
  continueDay01TimeLabStateCaptureAfterSave,
  runDay01TimeLabStateCapture,
} from "../events/day01TimeLabStateCapture";

// day1.mdシーン3のイベントを見終えた後、ヒカリに再度話しかけたときの会話（任意）。
const HIKARI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "歪曲波、本当に出てるんだね！" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "うん！ まだ理由は分からないけどね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "ユウジさん、呼んでくるね！" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "お願い！" },
  ],
];

/**
 * 時間研究室：day1.mdの「時間研究室」に相当する部屋。ヒカリの研究場所。
 * 左の扉で南廊下へつながる。
 */
export class TimeLabScene extends BaseGameplayScene {
  constructor() {
    super("TimeLabScene");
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

    // 調べられる物：計測器・実験チェック表・ヒカリの机（day1.mdの時間研究室から引用）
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

    // NPC：ヒカリ（day1.mdシーン3「日課の状態キャプチャ」の相手役）。計測器の近くに立たせる。
    this.addNpc(
      gx + widthInTiles - 4,
      gy + 2,
      "hikari",
      "ヒカリ",
      HIKARI_LINE_SETS,
    );

    this.setPlayerStart(
      gx + Math.floor(widthInTiles / 2),
      gy + Math.floor(heightInTiles / 2),
    );
    this.player = this.createPlayerSprite("mirai");
  }

  // 会議イベントから白フラッシュの最中に遷移してきた場合（day01_morning_meeting_done
  // まで進んでいて、まだtimelab_doneでない場合）、day1.mdシーン3のイベントを自動で始める。
  // それ以外（通常の扉からの出入り）では何もしない。
  protected onRoomReady(): void {
    if (getGamePhase(this) !== "day01_morning_meeting_done") {
      return;
    }
    runDay01TimeLabStateCapture(this);
  }

  // day1.mdシーン3「日課の状態キャプチャ」の途中、ヒカリに頼まれてセーブを待っている状態
  // （day01_timelab_waiting_for_save）でセーブが実行されたら、続きの会話を始める。
  protected onSaveCompleted(): void {
    if (getGamePhase(this) !== "day01_timelab_waiting_for_save") {
      return;
    }
    continueDay01TimeLabStateCaptureAfterSave(this);
  }
}
