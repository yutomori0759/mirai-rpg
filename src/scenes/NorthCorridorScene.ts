import { CorridorScene } from "./CorridorScene";
import { getArrival } from "./mapLinks";
import { NORTH_CORRIDOR } from "./roomLayouts";
import { getGamePhase } from "../phase/gamePhase";
import { runChapter1CorridorFirstEncounter } from "../events/chapter1CorridorFirstEncounter";
import { continueChapter1YujiReportInCorridor } from "../events/chapter1YujiReport";
import { runChapter1Veil } from "../events/chapter1Veil";
import { continueChapter2Daytime } from "../events/chapter2Daytime";

/**
 * 北廊下：共有スペースの北側にある十字形の廊下。中央は7×7の広場。
 * 上＝博士の旧研究室、左＝開発室（サエ・ユウジ）、右＝空間研究室（ナオキ）、下＝共有スペース。
 * chapter1.mdシーン8「博士の旧研究室へ向かう廊下・分岐」の舞台に相当する。
 */
export class NorthCorridorScene extends CorridorScene {
  constructor() {
    super("north", "北廊下");
  }

  preload(): void {
    super.preload();
    // ユウジ・ヒカリの同行スプライト表示用（chapter1YujiReport.ts, chapter1Veil.ts参照）
    this.load.image("yuji", "assets/placeholder/characters/yuji/yuji.png");
    this.load.image("hikari", "assets/placeholder/characters/hikari/hikari.png");
  }

  protected buildRoom(): void {
    super.buildRoom();

    const centerX = NORTH_CORRIDOR.x + Math.floor(NORTH_CORRIDOR.widthInTiles / 2);
    const centerY = NORTH_CORRIDOR.y + Math.floor(NORTH_CORRIDOR.heightInTiles / 2);

    // トリガーゾーン：chapter1.mdシーン4「黒い影との初遭遇」。
    // chapter1_timelab_doneの間だけ、中央の広場を抜けて開発室側の腕（X座標がcenterX-4以下の
    // どのマスでも）に入った瞬間に発火する（部屋に入った瞬間ではなく、実際に開発室方面へ
    // 進んだタイミングにすることで、そのまま逃げると自然に開発室の扉へ向かえる導線にする）。
    // 1マスだけでなく腕全体を範囲にすることで、プレイヤーが腕の中でどのY座標を通っても
    // 確実に発火する（addTriggerZone参照）。
    const phase = getGamePhase(this);
    if (phase === "chapter1_timelab_done") {
      this.addTriggerZone({ maxGridX: centerX - 4 }, () => {
        runChapter1CorridorFirstEncounter(this, centerX, centerY);
      });
    }

    // トリガーゾーン：chapter1.mdシーン7「調査中に気づく違和感」〜シーン9「逃げ道のない場所」まで
    // 一連の自動演出（カットシーン）。chapter1_investigation_doneの間だけ、中央の広場
    // （7x7マス。回り込んで避けられないよう広場全体を対象にする）に入った瞬間に発火する。下端（共有スペース側）から入って
    // きたプレイヤーが、交差点の真ん中あたりに到達したタイミングで帳が発生する演出にするため、
    // 腕の奥（旧研究室側）まで進ませる必要はない。ユウジの部屋（左）からヒカリの部屋
    // （下の南廊下経由）へ向かう動線は、そもそもこのchapter1_investigation_doneのフェーズに
    // なるのは2回目のセーブ後の1回限りなので、「北廊下を経由しただけで難色を示す」矛盾は起きない。
    // 発火後は自動演出がプレイヤーを空間研究室前（右端の扉の手前）まで動かし、
    // そのままchapter1_corneredまで進める（runChapter1Veil参照）。
    if (phase === "chapter1_investigation_done") {
      this.addTriggerZone(
        {
          minGridX: centerX - 3,
          maxGridX: centerX + 3,
          minGridY: centerY - 3,
          maxGridY: centerY + 3,
        },
        () => {
          const { spawnGridX, spawnGridY } = getArrival("north", "spaceLab");
          runChapter1Veil(this, centerX, centerY, spawnGridX, spawnGridY);
        },
      );
    }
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
      return;
    }
    if (phase === "chapter2_morning_meeting_done") {
      continueChapter2Daytime(this, "north");
    }
  }
}
