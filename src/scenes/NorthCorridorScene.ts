import { BaseGameplayScene } from "./BaseGameplayScene";
import {
  NORTH_CORRIDOR,
  SPAWN_IN_DEV_ROOM,
  SPAWN_IN_NORTH_CORRIDOR_FROM_SHARED_SPACE,
  SPAWN_IN_OLD_LAB,
  SPAWN_IN_SHARED_SPACE_FROM_NORTH_CORRIDOR,
  SPAWN_IN_SPACE_LAB,
} from "./roomLayouts";
import { getGamePhase } from "../phase/gamePhase";
import { runChapter1CorridorFirstEncounter } from "../events/chapter1CorridorFirstEncounter";
import { continueChapter1YujiReportInCorridor } from "../events/chapter1YujiReport";
import { runChapter1Veil } from "../events/chapter1Veil";

// 十字の通路の幅（マス数）。中央の交差点を通らないと反対側へ行けない構造にする。
const ARM_WIDTH = 3;

/**
 * 北廊下：共有スペースの北側にある十字形の廊下。
 * 上＝博士の旧研究室、左＝空間研究室（ナオキ）、右＝開発室（サエ・ユウジ）、下＝共有スペース。
 * 四隅は壁になっており、中央の交差点を通らないと反対側の腕へは行けない。
 * chapter1.mdシーン8「博士の旧研究室へ向かう廊下・分岐」の舞台に相当する。
 */
export class NorthCorridorScene extends BaseGameplayScene {
  constructor() {
    super("NorthCorridorScene");
  }

  preload(): void {
    this.load.image("mirai", "assets/placeholder/characters/mirai/mirai.png");
    this.load.image("wall", "assets/placeholder/backgrounds/wall.png");
    this.load.image("lamp", "assets/placeholder/items/lamp.png");
    this.load.image("notice", "assets/placeholder/items/notice.png");
    this.load.image("door", "assets/placeholder/backgrounds/door.png");
    // ユウジ・ヒカリの同行スプライト表示用（chapter1YujiReport.ts, chapter1Veil.ts参照）
    this.load.image("yuji", "assets/placeholder/characters/yuji/yuji.png");
    this.load.image("hikari", "assets/placeholder/characters/hikari/hikari.png");
  }

  protected buildRoom(): void {
    this.registerUiGameObject(
      this.add
        .text(
          16,
          16,
          "矢印キー/WASDで移動　Zで調べる　Enterでメニュー（北廊下）",
          { fontSize: "16px", color: "#ffffff" },
        )
        .setScrollFactor(0),
    );

    const { x: gx, y: gy, widthInTiles, heightInTiles } = NORTH_CORRIDOR;

    this.addFloor(NORTH_CORRIDOR, 0x202020);

    // 十字の中心（交差点）の座標
    const centerX = gx + Math.floor(widthInTiles / 2);
    const centerY = gy + Math.floor(heightInTiles / 2);

    // 各腕の先端（部屋の最外周）に扉を置く
    const doorToOldLabGridX = centerX;
    const doorToOldLabGridY = gy; // 上端
    const doorToSpaceLabGridX = gx; // 左端
    const doorToSpaceLabGridY = centerY;
    const doorToDevRoomGridX = gx + widthInTiles - 1; // 右端
    const doorToDevRoomGridY = centerY;
    const doorToSharedSpaceGridX = centerX;
    const doorToSharedSpaceGridY = gy + heightInTiles - 1; // 下端

    this.buildCrossCorridor(NORTH_CORRIDOR, ARM_WIDTH);

    // 十字の4方向の先端を壁で閉じ、扉のマスだけ開けて「田」の字にする
    this.sealCorridorEnds(NORTH_CORRIDOR, [
      { gridX: doorToOldLabGridX, gridY: doorToOldLabGridY },
      { gridX: doorToSpaceLabGridX, gridY: doorToSpaceLabGridY },
      { gridX: doorToDevRoomGridX, gridY: doorToDevRoomGridY },
      { gridX: doorToSharedSpaceGridX, gridY: doorToSharedSpaceGridY },
    ]);

    // 調べられる物：非常灯（博士の旧研究室側の腕）、空間研究室の扉の掲示（chapter1.mdの廊下から引用）
    this.addExaminable(
      centerX,
      gy + 1,
      "lamp",
      "非常灯",
      [
        "ちゃんと点いてる。……ちょっと安心",
        "今日もちゃんと点いてる",
      ],
    );
    this.addExaminable(
      gx + 1,
      centerY,
      "notice",
      "空間研究室の扉の掲示",
      [
        "『本日：空間研究室・実験中につき立入禁止』……ナオキ、今日も実験中なんだ",
        "掲示の内容は変わってないみたい",
      ],
    );

    // トリガーゾーン：chapter1.mdシーン4「黒い影との初遭遇」。
    // chapter1_timelab_doneの間だけ、交差点を抜けて開発室側の腕（X座標がcenterX+2以上の
    // どのマスでも）に入った瞬間に発火する（部屋に入った瞬間ではなく、実際に開発室方面へ
    // 進んだタイミングにすることで、そのまま逃げると自然に開発室の扉へ向かえる導線にする）。
    // 1マスだけでなく腕全体を範囲にすることで、プレイヤーが腕の中でどのY座標を通っても
    // 確実に発火する（addTriggerZone参照）。
    const phase = getGamePhase(this);
    if (phase === "chapter1_timelab_done") {
      this.addTriggerZone({ minGridX: centerX + 2 }, () => {
        runChapter1CorridorFirstEncounter(this, centerX, centerY);
      });
    }

    // トリガーゾーン：chapter1.mdシーン7「調査中に気づく違和感」〜シーン9「逃げ道のない場所」まで
    // 一連の自動演出（カットシーン）。chapter1_investigation_doneの間だけ、十字の交差点
    // （ARM_WIDTH分の3x3マス）に入った瞬間に発火する。下端（共有スペース側）から入って
    // きたプレイヤーが、交差点の真ん中あたりに到達したタイミングで帳が発生する演出にするため、
    // 腕の奥（旧研究室側）まで進ませる必要はない。ユウジの部屋（右）からヒカリの部屋
    // （下の南廊下経由）へ向かう動線は、そもそもこのchapter1_investigation_doneのフェーズに
    // なるのは2回目のセーブ後の1回限りなので、「北廊下を経由しただけで難色を示す」矛盾は起きない。
    // 発火後は自動演出がプレイヤーを空間研究室前（左端の扉の手前）まで動かし、
    // そのままchapter1_corneredまで進める（runChapter1Veil参照）。
    if (phase === "chapter1_investigation_done") {
      this.addTriggerZone(
        {
          minGridX: centerX - 1,
          maxGridX: centerX + 1,
          minGridY: centerY - 1,
          maxGridY: centerY + 1,
        },
        () => {
          runChapter1Veil(this, centerX, centerY, doorToSpaceLabGridX + 1, doorToSpaceLabGridY);
        },
      );
    }

    // 扉：上端から「博士の旧研究室」へ
    this.addDoor(
      doorToOldLabGridX,
      doorToOldLabGridY,
      "door",
      "OldLabScene",
      SPAWN_IN_OLD_LAB.gridX,
      SPAWN_IN_OLD_LAB.gridY,
    );

    // 扉：左端から「空間研究室」へ
    this.addDoor(
      doorToSpaceLabGridX,
      doorToSpaceLabGridY,
      "door",
      "SpaceLabScene",
      SPAWN_IN_SPACE_LAB.gridX,
      SPAWN_IN_SPACE_LAB.gridY,
    );

    // 扉：右端から「開発室」へ
    this.addDoor(
      doorToDevRoomGridX,
      doorToDevRoomGridY,
      "door",
      "DevRoomScene",
      SPAWN_IN_DEV_ROOM.gridX,
      SPAWN_IN_DEV_ROOM.gridY,
    );

    // 扉：下端から「共有スペース」へ
    this.addDoor(
      doorToSharedSpaceGridX,
      doorToSharedSpaceGridY,
      "door",
      "SharedSpaceScene",
      SPAWN_IN_SHARED_SPACE_FROM_NORTH_CORRIDOR.gridX,
      SPAWN_IN_SHARED_SPACE_FROM_NORTH_CORRIDOR.gridY,
    );

    this.setPlayerStart(
      SPAWN_IN_NORTH_CORRIDOR_FROM_SHARED_SPACE.gridX,
      SPAWN_IN_NORTH_CORRIDOR_FROM_SHARED_SPACE.gridY,
    );
    this.player = this.createPlayerSprite("mirai");
  }

  // chapter1.mdシーン5の途中（ユウジと一緒に北廊下へ確認に戻ってくる）イベントを、
  // 北廊下に入った直後のフェーズに応じて自動で始める。
  // シーン4・7〜9は、部屋に入った瞬間ではなく特定の腕に進んだ瞬間に発火する
  // トリガーゾーン方式に変更した（buildRoom参照）。シーン7〜9はVeil発生後、
  // 自動演出の中でchapter1_corneredまで一本道で進むため、onRoomReadyでの処理は不要になった。
  protected onRoomReady(): void {
    const phase = getGamePhase(this);
    if (phase === "chapter1_yuji_checking_corridor") {
      // シーン5の途中：ユウジと一緒に「確認しましょう」と北廊下へ戻ってきた直後。
      // もう影がいないことをその場で見せ、終わったら開発室へ戻る。
      continueChapter1YujiReportInCorridor(this);
    }
  }
}
