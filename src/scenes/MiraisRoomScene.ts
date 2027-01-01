import { BaseGameplayScene } from "./BaseGameplayScene";
import { PROGRESS_KEYS } from "../systems/progressKeys";
import { MIRAIS_ROOM } from "./roomLayouts";
import { getRoomLayout, preloadRoomAssets } from "./roomAssets";
import { DialogueLine } from "../systems/dialogue";
import { getGamePhase, isAutoplayPhase, setGamePhase } from "../phase/gamePhase";
import { continueChapter2Daytime } from "../events/chapter2Daytime";
import { runChapter2Bedtime } from "../events/chapter2EveningMeeting";
import { runChapter2WakeUp } from "../events/chapter2MorningReport";
import { runChapter3WakeUp } from "../events/chapter3Loop";
import { runChapter4WakeUp } from "../events/chapter4";

const OUTSIDE_ROOM_COLOR = "#100f1e";

// chapter1.mdシーン1「起床 — 今日も頑張るぞー！」の第一声。
// オープニングナレーションの直後、ゲームで最初に自由行動が始まる前に1回だけ再生する。
const FIRST_MORNING_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "んん〜……！" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "よーし！ 今日も頑張るぞー！" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "みんな、もう集まってるかな？" },
];

// chapter2.mdシーン1「起床 — 前の記憶を抱えたまま」の第一声。chapter1_corneredからの初回完全巻き戻し
// 直後、ミライの個室で目覚めた瞬間に1回だけ再生する（前の周回の惨劇をミライ自身が覚えている）。
const DAY02_MORNING_LINES: DialogueLine[] = [
  { speakerName: "ミライ", portraitKey: "mirai", text: "……え？" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……ここ、私の部屋……？ さっきまで、影に囲まれてて……" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……戻ったんだ。今日の朝に" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "ヒカリとユウジさん、無事かな……。みんなに伝えなきゃ……！" },
];

// DAY02_MORNING_LINESを再生済みかどうかを覚えておくregistryキー。chapter2_morningのまま
// この部屋に戻ってきても再生しないようにするため（gamePhase自体はここでは進めないため、
// フェーズの値だけでは「再生済みかどうか」を判断できない）。
const DAY02_MORNING_LINES_PLAYED_KEY = PROGRESS_KEYS.chapter2MorningLinesPlayed;

/**
 * ミライの個室：chapter1.mdの「ミライの個室」に相当する部屋。
 * 背景は1枚絵で、当たり判定・調べる位置・家具の前後関係はlayout.jsonで指定する。下の扉で南廊下へつながる。
 */
export class MiraisRoomScene extends BaseGameplayScene {
  constructor() {
    super("MiraisRoomScene");
  }

  preload(): void {
    this.loadMiraiTextures();
    preloadRoomAssets(this, "mirai");
  }

  protected buildRoom(): void {
    this.registerUiGameObject(
      this.add
        .text(
          16,
          16,
          "矢印キー/WASDで移動　Zで調べる　Enterでメニュー（ミライの個室）",
          { fontSize: "16px", color: "#ffffff", backgroundColor: "#000000a0" },
        )
        .setScrollFactor(0),
    );

    const layout = getRoomLayout(this, "mirai");
    const { x: gx, y: gy } = MIRAIS_ROOM;
    this.buildLayoutRoom(MIRAIS_ROOM, "mirai", layout, OUTSIDE_ROOM_COLOR);

    this.addLinkedDoors("mirai");

    // プレイヤーの初期位置（他の部屋から来ていない場合に使う＝ゲーム開始地点）
    const [spawnX, spawnY] = layout.spawn;
    this.setPlayerStart(gx + spawnX, gy + spawnY);
    this.player = this.createPlayerSprite();
  }

  // ゲーム開始直後（フェーズが"opening"のまま）だけ、ミライの第一声を再生してから
  // "chapter1_morning"に進める。一度進めたあとは、この部屋に何度戻ってきても再生しない。
  // 「時間を戻す」操作では通常フェーズが戻らないため、巻き戻し後もここは素通りする
  // （例外：chapter1_corneredからの初回巻き戻しはchapter2_morningに進む。下記参照）。
  //
  // chapter2_morning（chapter1_corneredからの初回完全巻き戻し直後）に限っては、チャプター2の起床セリフ
  // （chapter2.mdシーン1）を再生する。こちらもフェーズ自体はこの部屋に戻ってきても進めない
  // （SharedSpaceScene.onRoomReadyがchapter2_morningの間だけ緊急会議を始める。
  // chapter2EmergencyMeeting.ts参照）ため、会話の再生だけ1回に抑えるフラグをregistryで持つ。
  // 「時間を戻す」操作（BaseGameplayScene.rewindTime）は画面を真っ白にする演出を挟んで
  // このシーンへ遷移する（startWithWhiteFlash: true）。これが起きるのはフェーズが
  // "opening"以外（＝一度でも自由行動が始まった後）の場合に限るため、opening以外の
  // フェーズでonRoomReadyが呼ばれたときだけfadeOutWhiteFlash()で通常表示へ戻す。
  protected onRoomReady(): void {
    const phase = getGamePhase(this);
    if (phase === "opening") {
      this.startEventDialogue(FIRST_MORNING_LINES, () => {
        setGamePhase(this, "chapter1_morning");
        this.updateGamePhaseText();
      });
      return;
    }
    if (phase === "chapter2_bedtime") {
      runChapter2Bedtime(this);
      return;
    }
    if (phase === "chapter2_next_morning") {
      runChapter2WakeUp(this);
      return;
    }
    if (phase === "chapter4_loop_return") {
      runChapter4WakeUp(this);
      return;
    }
    if (phase === "chapter4_corruption_check") {
      this.fadeOutWhiteFlash();
      return;
    }
    if (phase === "chapter3_loop_return") {
      runChapter3WakeUp(this, this.registry.get(PROGRESS_KEYS.isFirstReturn) !== false, this.registry.get(PROGRESS_KEYS.isFirstReturnFromCollapse) === true);
      return;
    }
    if (isAutoplayPhase(phase)) {
      continueChapter2Daytime(this, "mirai");
      return;
    }
    this.fadeOutWhiteFlash(() => {
      if (phase === "chapter2_morning" && !this.registry.get(DAY02_MORNING_LINES_PLAYED_KEY)) {
        this.registry.set(DAY02_MORNING_LINES_PLAYED_KEY, true);
        this.startEventDialogue(DAY02_MORNING_LINES, () => {
          // ここではフェーズを進めない。chapter2_morningのまま共有スペースへ移動し、
          // SharedSpaceScene側で緊急会議を自動的に始める（chapter2EmergencyMeeting.ts参照）。
        });
      }
    });
  }
}
