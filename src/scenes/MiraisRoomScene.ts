import { BaseGameplayScene } from "./BaseGameplayScene";
import {
  MIRAIS_ROOM,
  SPAWN_IN_SOUTH_CORRIDOR_FROM_MIRAIS_ROOM,
} from "./roomLayouts";
import { DialogueLine } from "../systems/dialogue";
import { getGamePhase, setGamePhase } from "../phase/gamePhase";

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
  { speakerName: "ミライ", portraitKey: "mirai", text: "……あ" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……今朝に戻ったんだ" },
  { speakerName: "ミライ", portraitKey: "mirai", text: "……みんな、大丈夫だったよね……？" },
];

// DAY02_MORNING_LINESを再生済みかどうかを覚えておくregistryキー。chapter2_morningのまま
// この部屋に戻ってきても再生しないようにするため（gamePhase自体はここでは進めないため、
// フェーズの値だけでは「再生済みかどうか」を判断できない）。
const DAY02_MORNING_LINES_PLAYED_KEY = "miraisRoom:chapter2MorningLinesPlayed";

/**
 * ミライの個室：chapter1.mdの「ミライの個室」に相当する部屋。
 * 鏡、集合写真を置く。起床地点。右の扉で南廊下へつながる。
 */
export class MiraisRoomScene extends BaseGameplayScene {
  constructor() {
    super("MiraisRoomScene");
  }

  preload(): void {
    this.loadMiraiTextures();
    this.load.image("wall", "assets/placeholder/backgrounds/wall.png");
    this.load.image("mirror", "assets/placeholder/items/mirror.png");
    this.load.image("photo", "assets/placeholder/items/photo.png");
    this.load.image("charger", "assets/placeholder/items/charger.png");
    this.load.image("trinket", "assets/placeholder/items/trinket.png");
    this.load.image("door", "assets/placeholder/backgrounds/door.png");
    this.load.image("lamp_mcm", "assets/tiles/midcentury/lamp.png");
    this.load.image("frames", "assets/tiles/midcentury/frames.png");
    this.load.image("book_stand", "assets/placeholder/items/book_stand.png");
  }

  protected buildRoom(): void {
    this.registerUiGameObject(
      this.add
        .text(
          16,
          16,
          "矢印キー/WASDで移動　Zで調べる　Enterでメニュー（ミライの個室）",
          { fontSize: "16px", color: "#ffffff" },
        )
        .setScrollFactor(0),
    );

    const { x: gx, y: gy, widthInTiles, heightInTiles } = MIRAIS_ROOM;

    // 床：見た目だけの矩形（当たり判定なし）
    this.addFloor(MIRAIS_ROOM, 0x2a2a40);

    const doorToSouthCorridorGridX = gx + widthInTiles - 1; // 右の壁
    const doorToSouthCorridorGridY = gy + Math.floor(heightInTiles / 2);

    // 壁：床の外周のマスに置く（扉のマスは壁にしない）
    for (let i = 0; i < widthInTiles; i++) {
      this.addWallTile(gx + i, gy);
      this.addWallTile(gx + i, gy + heightInTiles - 1);
    }
    for (let i = 0; i < heightInTiles; i++) {
      this.addWallTile(gx, gy + i);
      if (gy + i !== doorToSouthCorridorGridY) {
        this.addWallTile(gx + widthInTiles - 1, gy + i);
      }
    }

    // 左上の角を削り、矩形そのままの部屋にならないようにする（L字型）
    this.carveCorner(MIRAIS_ROOM, "topLeft", 4);

    // 調べられる物：鏡・集合写真・充電設備・机の上の小物（chapter1.mdのミライの個室から引用）
    // 左上を削ったため、鏡は少し中央寄りに置く
    // chapter1.mdの「もう一度調べる」セリフをそのまま2回目に割り当てている
    this.addExaminable(gx + 4, gy + 3, "mirror", "鏡", [
      "よし、今日もかわいい！",
      "……うん。何回見てもかわいい！",
    ]);
    this.addExaminable(
      gx + 2,
      gy + heightInTiles - 3,
      "photo",
      "集合写真",
      [
        "みんなで撮った写真だ！ ヒカリ、また変な顔してる。ふふっ",
        "……この日、すごく楽しかったな",
      ],
    );
    this.addExaminable(
      gx + widthInTiles - 3,
      gy + 2,
      "charger",
      "充電設備",
      [
        "今日も満タン！ これで一日元気に動けるね",
        "充電中はちょっとだけ眠くなる",
      ],
    );
    this.addExaminable(
      gx + widthInTiles - 3,
      gy + heightInTiles - 3,
      "trinket",
      "机の上の小物",
      [
        "これ、ヒカリにもらったんだ。かわいいでしょ",
        "大事にしてるんだ、これ",
      ],
    );

    // 追加の調べられる物：スタンドランプ・飾られた写真（家具充実）
    this.addExaminable(
      gx + Math.floor(widthInTiles / 2),
      gy + 2,
      "lamp_mcm",
      "スタンドランプ",
      "この部屋、思ったより明るいかも",
      44,
    );
    this.addExaminable(
      gx + Math.floor(widthInTiles / 2),
      gy + heightInTiles - 3,
      "frames",
      "飾られた写真",
      "小さい写真が2枚、並べて置かれてる",
    );

    // 本棚を配置してみる
    this.addExaminable(
      gx + Math.floor(widthInTiles / 2),
      gy + 4,
      "book_stand",
      "本棚",
      "本だぜ",
    );

    // 扉：右の壁から「南廊下」へ
    this.addDoor(
      doorToSouthCorridorGridX,
      doorToSouthCorridorGridY,
      "door",
      "SouthCorridorScene",
      SPAWN_IN_SOUTH_CORRIDOR_FROM_MIRAIS_ROOM.gridX,
      SPAWN_IN_SOUTH_CORRIDOR_FROM_MIRAIS_ROOM.gridY,
    );

    // プレイヤーの初期位置（他の部屋から来ていない場合に使う＝ゲーム開始地点）
    this.setPlayerStart(gx + Math.floor(widthInTiles / 2), gy + Math.floor(heightInTiles / 2));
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
