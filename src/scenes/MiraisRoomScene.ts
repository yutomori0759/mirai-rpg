import { BaseGameplayScene, TILE_SIZE_PX } from "./BaseGameplayScene";
import {
  MIRAIS_ROOM,
  SPAWN_IN_SOUTH_CORRIDOR_FROM_MIRAIS_ROOM,
} from "./roomLayouts";
import { DialogueLine } from "../systems/dialogue";
import { Direction } from "../systems/interaction";
import { getGamePhase, setGamePhase } from "../phase/gamePhase";
import { getTimeOfDay } from "../phase/timeOfDay";

const ROOM_ASSET_DIR = "assets/rooms/mirai";
const LAYOUT_KEY = "miraisRoom:layout";
const TEXTURE_KEY_PREFIX = "miraisRoom";
const CAMERA_ZOOM = 1.5;
const OUTSIDE_ROOM_COLOR = "#140f28";
const HUD_BACKGROUND_COLOR = "#000000a0";

type RoomLayout = {
  image: string;
  spawn: [number, number];
  door: [number, number];
  collision: number[][];
  targets: {
    interactions: { stand: [number, number]; facing: Direction }[];
    messages: string[];
  }[];
  playerDisplay: { widthPx: number; heightPx: number; footOffsetYPx: number };
  foregrounds: { image: string; depthY: number }[];
};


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
 * 背景は1枚絵で、当たり判定・調べる位置・家具の前後関係はlayout.jsonで指定する。下の扉で南廊下へつながる。
 */
export class MiraisRoomScene extends BaseGameplayScene {
  constructor() {
    super("MiraisRoomScene");
  }

  preload(): void {
    this.loadMiraiTextures();
    this.load.json(LAYOUT_KEY, `${ROOM_ASSET_DIR}/layout.json`);
    this.load.once(`filecomplete-json-${LAYOUT_KEY}`, () => {
      const layout = this.getLayout();
      const fileNames = [layout.image, ...layout.foregrounds.map(({ image }) => image)];
      for (const timeOfDay of ["morning", "evening"]) {
        for (const fileName of fileNames) {
          this.load.image(
            `${TEXTURE_KEY_PREFIX}:${timeOfDay}:${fileName}`,
            `${ROOM_ASSET_DIR}/${timeOfDay}/${fileName}`,
          );
        }
      }
    });
  }

  protected buildRoom(): void {
    this.registerUiGameObject(
      this.add
        .text(
          16,
          16,
          "矢印キー/WASDで移動　Zで調べる　Enterでメニュー（ミライの個室）",
          { fontSize: "16px", color: "#ffffff", backgroundColor: HUD_BACKGROUND_COLOR },
        )
        .setScrollFactor(0),
    );

    const layout = this.getLayout();
    const { x: gx, y: gy } = MIRAIS_ROOM;
    const originXPx = gx * TILE_SIZE_PX;
    const originYPx = gy * TILE_SIZE_PX;
    const textureKeyPrefix = `${TEXTURE_KEY_PREFIX}:${getTimeOfDay(this)}`;

    this.addRoomImage(originXPx, originYPx, `${textureKeyPrefix}:${layout.image}`);
    for (const { image, depthY } of layout.foregrounds) {
      this.addRoomImage(originXPx, originYPx, `${textureKeyPrefix}:${image}`, originYPx + depthY);
    }

    layout.collision.forEach((row, y) => {
      row.forEach((isBlocked, x) => {
        if (isBlocked) {
          this.blockTile(gx + x, gy + y);
        }
      });
    });

    for (const { interactions, messages } of layout.targets) {
      this.addExamineTarget(
        interactions.map(({ stand: [x, y], facing }) => ({ gridX: gx + x, gridY: gy + y, facing })),
        messages,
      );
    }

    const [doorX, doorY] = layout.door;
    this.addDoor(
      gx + doorX,
      gy + doorY,
      null,
      "SouthCorridorScene",
      SPAWN_IN_SOUTH_CORRIDOR_FROM_MIRAIS_ROOM.gridX,
      SPAWN_IN_SOUTH_CORRIDOR_FROM_MIRAIS_ROOM.gridY,
    );

    // プレイヤーの初期位置（他の部屋から来ていない場合に使う＝ゲーム開始地点）
    const [spawnX, spawnY] = layout.spawn;
    this.setPlayerStart(gx + spawnX, gy + spawnY);
    this.playerDisplay = layout.playerDisplay;
    this.defersExamineWhileMoving = true;
    this.fixedCamera = {
      zoom: CAMERA_ZOOM,
      centerXPx: originXPx + (MIRAIS_ROOM.widthInTiles * TILE_SIZE_PX) / 2,
      centerYPx: originYPx + (MIRAIS_ROOM.heightInTiles * TILE_SIZE_PX) / 2,
      backgroundColor: OUTSIDE_ROOM_COLOR,
    };
    this.hudBackgroundColor = HUD_BACKGROUND_COLOR;
    this.player = this.createPlayerSprite();
  }

  private getLayout(): RoomLayout {
    return this.cache.json.get(LAYOUT_KEY) as RoomLayout;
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
