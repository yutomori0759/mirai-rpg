import Phaser from "phaser";
import {
  Direction,
  findByInteraction,
  getInteractionsAroundTile,
  Interaction,
} from "../systems/interaction";
import { getDoors, MapId, MAPS } from "./mapLinks";
import { getRoomTextureKey, RoomLayout, RoomName } from "./roomAssets";
import {
  addDistortionWave,
  getDistortionWave,
  MOVE_INCREMENT,
  resetDistortionWave,
  SAVE_INCREMENT,
} from "../systems/distortionWave";
import { DialogueLine, DialogueSession, resolveLineSetIndex } from "../systems/dialogue";
import {
  corruptEligibleMemoriesOnRewind,
  getMemoriesInCategory,
  getMemoryUnlockToastText,
  isMemoryCorrupted,
  isMemoryNew,
  isMemoryUnlocked,
  markMemoryViewed,
  MEMORY_CATEGORY_LABELS,
  MemoryCategory,
  MemoryEntry,
  STAFF_MEMBER_LABELS,
  STAFF_MEMORIES,
  unlockMemory,
} from "../systems/memory";
import { getNpcVisitCount, incrementNpcVisitCount, resetAllNpcVisits } from "../systems/npcVisits";
import {
  getGamePhase,
  getMovementLockedGuideText,
  getObjectiveForPhase,
  isDistortionWaveCounterVisible,
  isMovementLocked,
  isTimeTravelMenuItemVisible,
  setGamePhase,
} from "../phase/gamePhase";
import {
  calculateEnemySpawnPosition,
  getTargetEnemyCount,
  shouldSpawnEnemyOnMove,
  updateEnemyPosition,
} from "../systems/enemies";
import {
  createInitialMenuState,
  createOpenedMenuState,
  getMenuCorruptedFlags,
  getMenuLabels,
  getMenuNewFlags,
  goBackInMenu,
  MenuStateData,
  moveMenuSelection,
  selectMenuItem,
} from "../systems/menuState";
import { hasSaveSnapshot, loadSnapshot, saveSnapshot } from "../systems/saveData";

// 1マスのサイズ（ピクセル）。ドット絵RPGで一般的なサイズ。
export const TILE_SIZE_PX = 32;

// キャラクター（プレイヤー・NPC）の表示サイズ。
// 当たり判定・移動は1マス(32x32)のままだが、見た目は人間らしい縦長の比率にするため
// 高さをタイルの1.5倍にする。横幅はタイル幅と合わせ、1マスの中に収まるようにする。
const CHARACTER_DISPLAY_WIDTH_PX = TILE_SIZE_PX;
const CHARACTER_DISPLAY_HEIGHT_PX = TILE_SIZE_PX * 1.5;

// カメラのズーム倍率。部屋を広げた分、1マスが画面に対して小さくなりすぎないよう拡大する。
const CAMERA_ZOOM = 1.5;

// UI・演出のdepth（90以上）を超えないように、ワールドのY座標を縮めてdepthにする。
const WORLD_DEPTH_PER_PX = 1 / 10000;
const NAME_TEXT_DEPTH = 1;
const HUD_BACKGROUND_COLOR = "#000000a0";

// 1マス移動が完了するまでの時間（ミリ秒）
const MOVE_DURATION_MS = 150;

// 敵（黒い影）の見た目の大きさ（1マスよりやや小さくして、プレイヤーと重なっても分かりやすくする）
const ENEMY_SIZE_PX = TILE_SIZE_PX * 0.8;

// 敵の表示色。背景が暗い部屋や、帳の暗転オーバーレイと重なっても見やすいよう赤系にしている。
const ENEMY_COLOR = 0xcc1a1a;

// 敵がプレイヤーに近づく速さ（ピクセル/秒）。プレイヤーの移動速度より遅くする
// （docs/enemies.mdの「単体ではミライより遅く」という確定仕様）。
const ENEMY_MOVE_SPEED_PX_PER_SEC = 40;

// ゲームオーバー画面で「ロード」したときに加算される歪曲波。セーブ（SAVE_INCREMENT）より
// かなり軽くする想定（ロードのたびに詰んでいくバランスを避けるため）。
// TODO: バランス調整が済んだら適切な値に変更する。
const LOAD_DISTORTION_WAVE_INCREMENT = 5;

// 調べられる物：マス座標と、調べたときに表示するセリフを持つ（調べる物は単発のメッセージのみ）
// messagesは「1回目に調べたときのセリフ、2回目に調べたときのセリフ、……」の配列。
// 配列の要素数より多く調べた場合は、配列の最後のセリフを繰り返す（新しい話がもう無いことを
// プレイヤーに伝える演出）。visitCountは、これまでに調べた回数（表示後にインクリメントする）。
type Examinable = {
  interactions: Interaction[];
  messages: string[];
  visitCount: number;
};

// NPC：調べられる物と似た構造だが、「人物に話しかける」という別の概念として型を分けている。
// lineSetsは「1回目に話しかけたときの会話（複数行）、2回目に話しかけたときの会話、……」の配列。
// 要素数より多く話しかけた場合は、配列の最後の会話を繰り返す（Examinableのmessagesと同じ考え方）。
// unlocksMemoryは、1回目の会話（lineSets[0]）を最後まで読み終えたときに解放される記憶（任意）。
//
// 調べる物（Examinable）とは違い、NPCの訪問回数（何回話しかけたか）はこのオブジェクトではなく
// systems/npcVisits.ts（registry）で管理する。部屋を出入りしても会話の続きを覚えていてほしい
// （研究員は同じ部屋にずっといるわけではなく、ミライが部屋を出て戻ってくることも多いため）。
// npcKeyはそのための一意な識別子（「シーン名:NPC名」）。
export type Npc = {
  sprite: Phaser.GameObjects.Sprite;
  nameText: Phaser.GameObjects.Text;
  gridX: number;
  gridY: number;
  name: string;
  npcKey: string;
  lineSets: DialogueLine[][];
  unlocksMemory?: { category: MemoryCategory; entryId: string };
};

// 扉：マス座標と、触れたときに遷移するシーンのキー・プレイヤーの出現位置を持つ
type Door = {
  gridX: number;
  gridY: number;
  targetSceneKey: string;
  spawnGridX: number;
  spawnGridY: number;
  facing?: Direction;
};

// トリガーゾーン：プレイヤーが指定した矩形範囲（マス座標）に足を踏み入れた瞬間に
// 1回だけコールバックを呼ぶ。扉と違い部屋移動は起こさず、同じ部屋の中で「ここまで進んだら
// イベントを起こす」という位置ベースの演出（chapter1.mdシーン4・8のような「十字廊下の奥まで
// 進んだら影が現れる」等）に使う。
// minGridX/maxGridX/minGridY/maxGridYは省略可能（undefinedの軸は無制限）。例えば
// 「X座標がこれ以上なら」だけを条件にしたい場合はminGridXだけを指定する。
// 1マスだけを対象にしたい場合は、minGridX=maxGridX, minGridY=maxGridYのように同じ値を渡す。
// hasFiredは一度発火したら二度と発火しないようにするためのガード
// （同じフェーズのままその範囲を何度通っても再発火しない）。
type TriggerZone = {
  minGridX?: number;
  maxGridX?: number;
  minGridY?: number;
  maxGridY?: number;
  onEnter: () => void;
  hasFired: boolean;
};

// 敵（docs/enemies.mdの「黒い影」の仮実装）。見た目はまだ黒い四角形のみ。
// マス単位ではなく自由なピクセル座標でゆっくりプレイヤーに向かって移動する
// （壁やタイルとの当たり判定は今回のスコープ外。壁をすり抜ける前提の仮実装）。
type Enemy = {
  shape: Phaser.GameObjects.Rectangle;
};

// 上下左右の4方向。向きの管理と移動先マスの計算に使う。

const DIRECTION_VECTORS: Record<Direction, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

// ミライの表示に使うテクスチャキー・パス。4方向とも「直立／右足前／左足前」の3枚組を持つ。
// 下向き直立だけは、会話ウィンドウの顔絵（showSingleMessage等）や他ファイルの
// portraitKeyでも使われている既存キー"mirai"を流用する（向き接頭辞を付けない）。
const MIRAI_TEXTURE_KEY = "mirai";

type MiraiDirectionTextureKeys = {
  idle: string;
  stepRight: string;
  stepLeft: string;
};

const MIRAI_TEXTURE_KEYS_BY_DIRECTION: Record<Direction, MiraiDirectionTextureKeys> = {
  down: { idle: MIRAI_TEXTURE_KEY, stepRight: "mirai_down_step_right", stepLeft: "mirai_down_step_left" },
  up: { idle: "mirai_up_idle", stepRight: "mirai_up_step_right", stepLeft: "mirai_up_step_left" },
  left: { idle: "mirai_left_idle", stepRight: "mirai_left_step_right", stepLeft: "mirai_left_step_left" },
  right: { idle: "mirai_right_idle", stepRight: "mirai_right_step_right", stepLeft: "mirai_right_step_left" },
};

const MIRAI_ASSET_PATHS_BY_DIRECTION: Record<Direction, MiraiDirectionTextureKeys> = {
  down: {
    idle: "assets/placeholder/characters/mirai/down/idle.png",
    stepRight: "assets/placeholder/characters/mirai/down/step_right.png",
    stepLeft: "assets/placeholder/characters/mirai/down/step_left.png",
  },
  up: {
    idle: "assets/placeholder/characters/mirai/up/idle.png",
    stepRight: "assets/placeholder/characters/mirai/up/step_right.png",
    stepLeft: "assets/placeholder/characters/mirai/up/step_left.png",
  },
  left: {
    idle: "assets/placeholder/characters/mirai/left/idle.png",
    stepRight: "assets/placeholder/characters/mirai/left/step_right.png",
    stepLeft: "assets/placeholder/characters/mirai/left/step_left.png",
  },
  right: {
    idle: "assets/placeholder/characters/mirai/right/idle.png",
    stepRight: "assets/placeholder/characters/mirai/right/step_right.png",
    stepLeft: "assets/placeholder/characters/mirai/right/step_left.png",
  },
};

const MIRAI_WALK_ANIM_KEYS_BY_DIRECTION: Record<Direction, string> = {
  down: "mirai_walk_down",
  up: "mirai_walk_up",
  left: "mirai_walk_left",
  right: "mirai_walk_right",
};

/**
 * 部屋（1つのマップ）を表すシーンの基底クラス。
 * グリッド移動、向き、調べる、扉での部屋間移動という「部屋共通の仕組み」をここにまとめ、
 * 各部屋（SharedSpaceScene, MiraisRoomSceneなど）はレイアウトの違いだけをbuildRoom()に書く。
 */
export abstract class BaseGameplayScene extends Phaser.Scene {
  protected player!: Phaser.GameObjects.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };

  // プレイヤーの現在位置（マス座標）。見た目のピクセル座標はこことは別にTweenで補間する。
  private playerGridX = 0;
  private playerGridY = 0;

  // プレイヤーが最後に向いた方向。調べる対象の判定に使う。
  private facingDirection: Direction = "down";

  // 現在マス移動中かどうか。trueの間は新しい移動入力を受け付けない。
  private isMoving = false;

  protected characterDisplay = {
    widthPx: CHARACTER_DISPLAY_WIDTH_PX,
    heightPx: CHARACTER_DISPLAY_HEIGHT_PX,
    footOffsetYPx: 0,
  };
  protected defersExamineWhileMoving = false;
  protected cameraBackgroundColor: string | null = null;
  protected hudBackgroundColor: string | null = null;
  private hasPendingExamine = false;
  // 障害物（壁・テーブルなど）があるマス座標の集合。"gridX,gridY"の文字列をキーにして高速に判定する。
  private blockedTiles = new Set<string>();

  // 調べられる物。配列で持ち、「プレイヤーの正面1マス」と一致するかで判定する。
  private examinables: Examinable[] = [];

  // NPC。配列で持ち、「プレイヤーの正面1マス」と一致するかで判定する（調べる物と同じ判定方式）。
  private npcs: Npc[] = [];

  // 同行キャラの見た目だけの表示（話しかけ・障害物化はしない）。名前をキーにして複数体管理する。
  // chapter1.mdシーン4〜9のように、ユウジ・ヒカリ等がイベントの間だけ画面に映っている、という
  // 簡易演出に使う（addCompanionSprite参照）。
  private companionSprites = new Map<string, Phaser.GameObjects.Sprite>();

  // 扉。配列で持ち、「プレイヤーが今いるマス」と一致するかで判定する。
  private doors: Door[] = [];

  // トリガーゾーン。配列で持ち、「プレイヤーが今いるマス」と一致し、まだ発火していなければ呼ぶ。
  private triggerZones: TriggerZone[] = [];

  // 敵（黒い影）。今回は常に0体か1体のみ（蓄積量に応じて複数出現する仕様は未実装）。
  // 部屋を移動するとシーンが作り直されるため、自然に全部消える（＝「逃げ切り」の仮実装）。
  private enemies: Enemy[] = [];

  // 敵が1体以上いる間はtrue。「影に追われているモード」として、NPCに話しかけられなくする
  // （調べる物は許可する。逃げ場所を探して調べる、という自然な行動は妨げない）。
  private get isBeingChased(): boolean {
    return this.enemies.length > 0;
  }

  // 直前のフレームでisBeingChasedだったかどうか。update()で「falseに変わった瞬間」を検知し、
  // exitChasingMode()（NPC再表示・画面を明るく戻す）を呼ぶために使う。
  private wasBeingChased = false;

  // ゲームオーバー画面（影に接触したあとの「ロード」選択画面）が開いているかどうか
  private isGameOver = false;
  private gameOverContainer!: Phaser.GameObjects.Container;
  private gameOverMessageText!: Phaser.GameObjects.Text;
  private gameOverOptionTexts: Phaser.GameObjects.Text[] = [];
  private selectedGameOverIndex = 0;

  // 記憶が新しく解放されたときに画面上部に短く表示する通知（トースト）
  private memoryToastContainer!: Phaser.GameObjects.Container;
  private memoryToastText!: Phaser.GameObjects.Text;
  private memoryToastHideTimer?: Phaser.Time.TimerEvent;

  // 影に追われている間（帳の中）、画面を薄暗くする半透明オーバーレイ。
  // 影が秩序維持者として「対象以外の生命体を干渉外に置く」演出の一部（docs/enemies.md参照）。
  private chaseOverlay!: Phaser.GameObjects.Rectangle;

  // イベントシーンへの切り替わりを示す、一瞬だけ画面を真っ白にするフラッシュ演出用のオーバーレイ。
  // 最初は透明（非表示）にしておき、playWhiteFlash()でフェードイン→フェードアウトさせる。
  private whiteFlashOverlay!: Phaser.GameObjects.Rectangle;

  // 白フラッシュ演出の最中、プレイヤーの移動・メニュー操作を一時的にロックするためのフラグ。
  // フラッシュが終わってイベント会話（activeDialogue）が始まれば、そちらが通常の入力ブロックを
  // 引き継ぐので、このフラグはフラッシュ再生中だけtrueにする。
  private isCutsceneLocked = false;

  // Zキーで調べる操作をするためのキー
  private interactKey!: Phaser.Input.Keyboard.Key;



  // 会話ウィンドウ（画面下部の帯）の各パーツ
  private dialogueWindow!: Phaser.GameObjects.Rectangle;
  private portraitSprite!: Phaser.GameObjects.Sprite;
  private speakerNameText!: Phaser.GameObjects.Text;
  private dialogueText!: Phaser.GameObjects.Text;
  private continueIndicatorText!: Phaser.GameObjects.Text;

  // 画面に固定表示するUI（会話ウィンドウ・メニュー・操作説明・歪曲波の数値など）を集めたもの。
  // メインカメラ（ズーム・追従あり）にはこれらを映さず、別に用意するUI専用カメラにだけ映す。
  // setScrollFactor(0)だけではズームの拡大まではキャンセルできないため、カメラを分ける方式にする。
  private uiGameObjects: Phaser.GameObjects.GameObject[] = [];
  private uiCamera!: Phaser.Cameras.Scene2D.Camera;

  // 部屋の中身（床・壁・家具・調べる物・NPC・プレイヤー）を集めたもの。
  // UI専用カメラには、これらを映さないようにする（ズームなしのワールドが
  // UI要素の背後に薄く重なって見えてしまうのを防ぐため）。
  private worldGameObjects: Phaser.GameObjects.GameObject[] = [];

  // 今進行中の会話。会話していないときはnull。
  private activeDialogue: DialogueSession | null = null;

  // 今進行中の会話の相手となっているNPC（会話終了時に知識解放の判定に使う）。NPC以外の会話（調べる物など）ではnull。
  private activeDialogueNpc: Npc | null = null;

  // startEventDialogue()で始めた会話が最後まで終わったときに呼ぶコールバック。
  // 会話中でなければnull。NPCとの通常会話や単発メッセージでは使わない。
  private onEventDialogueEnd: (() => void) | null = null;

  // 歪曲波の蓄積量を表示するテキスト
  private distortionWaveText!: Phaser.GameObjects.Text;

  // デバッグ用：今のゲーム進行フェーズ（gamePhase.ts）を表示するテキスト
  private gamePhaseText!: Phaser.GameObjects.Text;

  // デバッグ用：今の操作モード（通常／会話中／メニュー中／影に追われている）を表示するテキスト
  private interactionModeText!: Phaser.GameObjects.Text;

  // 「今の目的」を画面左上に常時表示するテキスト。内容はgamePhaseに対して1つ決まる
  // （gamePhase.tsのOBJECTIVE_BY_PHASE参照）ため、部屋ごとに個別設定はしない。
  // updateGamePhaseText()が、フェーズ表示と合わせて自動的に更新する。
  private objectiveText!: Phaser.GameObjects.Text;

  // メニュー（画面右側のパネル）関連
  private menuKey!: Phaser.Input.Keyboard.Key; // Enterキーでメニューを開閉する
  private menuBackKey!: Phaser.Input.Keyboard.Key; // Xキー（Bボタン相当）でメニューを閉じる/サブメニューから戻る
  private menuBackKeyEsc!: Phaser.Input.Keyboard.Key; // Escキーでも同じ操作を受け付ける（PCの慣習に合わせた代替キー）
  private menuUpKey!: Phaser.Input.Keyboard.Key;
  private menuDownKey!: Phaser.Input.Keyboard.Key;
  private menuContainer!: Phaser.GameObjects.Container;
  private menuItemTexts: Phaser.GameObjects.Text[] = [];
  private isMenuOpen = false;
  // メニューの「今どの階層にいて、何を選んでいるか」の状態。Phaserに依存しない
  // menuState.tsの純粋なロジックで管理し、ここではその最新の値を保持するだけにする。
  private menuState: MenuStateData = createInitialMenuState();

  // シーン開始時に1回だけ呼ばれる。サブクラスのbuildRoom()で部屋のレイアウトを作り、
  // 残りの共通セットアップ（キー入力・UI）はここで行う。
  // scene.start()で同じシーンに戻ってきたとき、前回の状態が残らないよう可変な状態を全てリセットする。
  // startWithWhiteFlash: trueを渡すと、画面を真っ白な状態で開始する（イベントの途中で
  // 白いフラッシュの最中に別の部屋へ場面転換する演出用）。呼び出し側はonRoomReady()などで
  // fadeOutWhiteFlash()を呼び、白から通常の表示へフェードアウトさせる必要がある。
  create(data?: {
    spawnGridX?: number;
    spawnGridY?: number;
    startWithWhiteFlash?: boolean;
    facingDirection?: Direction;
  }): void {
    this.blockedTiles = new Set<string>();
    this.examinables = [];
    this.npcs = [];
    this.doors = [];
    this.triggerZones = [];
    this.companionSprites = new Map<string, Phaser.GameObjects.Sprite>();
    this.enemies = [];
    this.wasBeingChased = false;
    this.isCutsceneLocked = false;
    this.isMoving = false;
    this.hasPendingExamine = false;
    // 扉で部屋を移動してきた場合は、移動前に向いていた方向を引き継ぐ。それ以外
    // （部屋の初回表示・デバッグ起動等）はdownを向いた状態から始める。
    this.facingDirection = data?.facingDirection ?? "down";
    this.activeDialogue = null;
    this.activeDialogueNpc = null;
    this.onEventDialogueEnd = null;
    this.isMenuOpen = false;
    this.menuState = createInitialMenuState();
    this.isGameOver = false;
    this.selectedGameOverIndex = 0;
    this.memoryToastHideTimer?.remove();
    this.memoryToastHideTimer = undefined;
    // buildRoom()内（各部屋の操作説明テキストなど）からもUI登録を呼べるよう、先にリセットする
    this.uiGameObjects = [];
    this.worldGameObjects = [];

    // 「今の目的」の表示。空文字で初期化し、この後のupdateGamePhaseText()呼び出しで
    // 今のフェーズに応じた内容に更新する。
    this.objectiveText = this.add
      .text(16, 104, "", {
        fontSize: "16px",
        color: "#ffffaa",
        wordWrap: { width: 600, useAdvancedWrap: true },
      })
      .setScrollFactor(0);
    this.registerUiGameObject(this.objectiveText);

    this.buildRoom();
    const roomHudObjects = [...this.uiGameObjects];
    this.registerMiraiWalkAnimation();

    const { spawnGridX, spawnGridY } = data ?? {};
    if (spawnGridX !== undefined && spawnGridY !== undefined &&
        !this.blockedTiles.has(this.tileKey(spawnGridX, spawnGridY)) &&
        !this.doors.some(({ gridX, gridY }) => gridX === spawnGridX && gridY === spawnGridY)) {
      this.playerGridX = spawnGridX;
      this.playerGridY = spawnGridY;
    }
    this.player.setPosition(
      this.gridToPx(this.playerGridX),
      this.characterFootPx(this.playerGridY),
    );
    this.updatePlayerDepth();

    // カメラをプレイヤーにズームインして追従させる。部屋が画面(800x600)より広くなったため、
    // ズームなしだと部屋全体は見えるが1マスが小さく見えすぎる。
    this.cameras.main.setZoom(CAMERA_ZOOM);
    this.cameras.main.startFollow(this.player, true);
    if (this.cameraBackgroundColor !== null) {
      this.cameras.main.setBackgroundColor(this.cameraBackgroundColor);
    }

    // UI専用カメラ：ズーム・追従をかけない、画面に固定のカメラ。
    // setScrollFactor(0)はスクロール（追従）の影響は打ち消せるが、ズームの拡大は打ち消せない。
    // そのため「UIはメインカメラには映さず、ズームなしのこのカメラにだけ映す」という
    // 2カメラ構成にする。シーンの再開（create()の再実行）で2つ目のカメラが重複して
    // 追加されないよう、前回分があれば先に消してから作り直す。
    if (this.uiCamera) {
      this.cameras.remove(this.uiCamera);
    }
    this.uiCamera = this.cameras.add(0, 0, 800, 600);

    this.interactKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.Z,
    );
    this.menuKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.ENTER,
    );
    // メニューの「戻る」操作はX（Bボタン相当）とEsc（PC慣習）の両方で受け付ける。
    this.menuBackKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.X,
    );
    this.menuBackKeyEsc = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.ESC,
    );
    this.menuUpKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.UP,
    );
    this.menuDownKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.DOWN,
    );

    this.buildDialogueWindow();
    this.buildMenu();
    this.buildGameOverOverlay();
    this.buildChaseOverlay();
    this.buildWhiteFlashOverlay();
    if (data?.startWithWhiteFlash) {
      this.whiteFlashOverlay.setAlpha(1);
      this.isCutsceneLocked = true;
    }
    this.buildMemoryToast();

    this.distortionWaveText = this.add
      .text(16, 40, "", {
        fontSize: "16px",
        color: "#ff6666",
      })
      .setScrollFactor(0);
    this.registerUiGameObject(this.distortionWaveText);
    this.updateDistortionWaveText();

    // デバッグ用：今のゲーム進行フェーズを画面に表示する。gamePhase.tsの実装確認用。
    this.gamePhaseText = this.add
      .text(16, 60, "", {
        fontSize: "14px",
        color: "#66ff99",
      })
      .setScrollFactor(0);
    this.registerUiGameObject(this.gamePhaseText);

    // デバッグ用：今の操作モード（通常／会話中／メニュー中／影に追われている）を画面に表示する。
    this.interactionModeText = this.add
      .text(16, 80, "", {
        fontSize: "14px",
        color: "#ffaa66",
      })
      .setScrollFactor(0);
    this.registerUiGameObject(this.interactionModeText);
    this.updateInteractionModeText();

    // gamePhaseText・objectiveTextの両方を、今のフェーズに合わせた内容で初期表示する。
    this.updateGamePhaseText();

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = {
      up: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };

    // buildRoom()・UI構築が全て終わったあとで、UIをメインカメラから除外する
    // （各部屋のbuildRoom()内で操作説明テキストなども登録されるため、ここが最後になる）。
    if (this.hudBackgroundColor !== null) {
      for (const text of [
        this.objectiveText,
        this.distortionWaveText,
        this.gamePhaseText,
        this.interactionModeText,
      ]) {
        text.setBackgroundColor(this.hudBackgroundColor);
      }
    }

    if (new URLSearchParams(window.location.search).get("hideHud") === "1") {
      for (const hudObject of [
        ...roomHudObjects,
        this.distortionWaveText,
        this.gamePhaseText,
        this.interactionModeText,
      ]) {
        (hudObject as Phaser.GameObjects.Text).setVisible(false);
      }
    }

    this.applyUiCameraSeparation();

    // 部屋の構築・会話ウィンドウなどのUIが全て準備できたあとに呼ぶフック。
    // ゲーム開始直後の第一声（MiraisRoomScene）のように、会話ウィンドウを使う
    // 「部屋に入った瞬間の特別な演出」をサブクラスに実装させるために用意している。
    this.onRoomReady();
  }

  // 各部屋のレイアウト（床・壁・障害物・調べ対象・扉・プレイヤーの初期位置）を作る。サブクラスで実装する。
  protected abstract buildRoom(): void;

  // buildRoom()・UIの準備が全て終わったあとに1回呼ばれるフック。既定では何もしない。
  // 必要な部屋だけオーバーライドする（例：MiraisRoomSceneのゲーム開始時の第一声）。
  protected onRoomReady(): void {
    // 既定では何もしない
  }

  // 画面に固定表示したいUIのGameObjectを登録する。あとでメインカメラから一括で除外するために使う。
  // 各部屋のbuildRoom()内（操作説明テキストなど）からも呼べるようprotectedにしている。
  protected registerUiGameObject<T extends Phaser.GameObjects.GameObject>(
    gameObject: T,
  ): T {
    this.uiGameObjects.push(gameObject);
    return gameObject;
  }

  // 部屋の中身（床・壁・家具など）のGameObjectを登録する。あとでUI専用カメラから一括で除外するために使う。
  private registerWorldGameObject<T extends Phaser.GameObjects.GameObject>(
    gameObject: T,
  ): T {
    this.worldGameObjects.push(gameObject);
    return gameObject;
  }

  // 今まで登録したUIのGameObjectを、メインカメラ（ズーム・追従あり）には映さないようにする。
  // UI専用カメラ（ズームなし）には通常どおり映るので、画面上は常に同じ位置・同じ大きさで見える。
  // 逆に、部屋の中身（worldGameObjects）はUI専用カメラには映さない。これにより
  // 「メインカメラ＝ズームした部屋の中身」「UI専用カメラ＝固定表示のUI」が重なって見える。
  // buildRoom()が終わって両方が全部作られたあと、create()の最後で1回呼ぶ。
  private applyUiCameraSeparation(): void {
    this.cameras.main.ignore(this.uiGameObjects);
    this.uiCamera.ignore(this.worldGameObjects);
  }

  /**
   * 画面下部に、ADV/RPGでよく見る「吹き出し＋顔絵」形式の会話ウィンドウを作る。
   * 最初は非表示（visible = false）にしておき、調べる・話しかけるタイミングで表示する。
   */
  private buildDialogueWindow(): void {
    const windowY = 470;
    const windowHeight = 120;

    this.dialogueWindow = this.registerUiGameObject(
      this.add
        .rectangle(400, windowY + windowHeight / 2, 780, windowHeight, 0x000000, 0.85)
        .setStrokeStyle(2, 0xffffff)
        .setScrollFactor(0),
    );

    // 顔絵：ウィンドウ左側の正方形の枠
    this.portraitSprite = this.registerUiGameObject(
      this.add.sprite(
        400 - 780 / 2 + 50,
        windowY + windowHeight / 2,
        "mirai", // 初期値として仮に設定。表示時に差し替える。
      ),
    );
    this.portraitSprite.setDisplaySize(96, 96);
    this.portraitSprite.setScrollFactor(0);

    // 名前欄：顔絵の右上
    this.speakerNameText = this.registerUiGameObject(
      this.add
        .text(400 - 780 / 2 + 110, windowY + 10, "", {
          fontSize: "14px",
          color: "#ffff99",
        })
        .setScrollFactor(0),
    );

    // セリフ本文：名前欄の下
    this.dialogueText = this.registerUiGameObject(
      this.add
        .text(400 - 780 / 2 + 110, windowY + 34, "", {
          fontSize: "16px",
          color: "#ffffff",
          wordWrap: { width: 780 - 110 - 100, useAdvancedWrap: true },
        })
        .setScrollFactor(0),
    );

    // 続きがあることを示すインジケーター：ウィンドウ右下
    this.continueIndicatorText = this.registerUiGameObject(
      this.add
        .text(400 + 780 / 2 - 30, windowY + windowHeight - 26, "▼", {
          fontSize: "16px",
          color: "#ffffff",
        })
        .setScrollFactor(0),
    );

    this.hideDialogueWindow();
  }

  // 会話ウィンドウを表示する
  private showDialogueWindow(): void {
    this.dialogueWindow.setVisible(true);
    this.portraitSprite.setVisible(true);
    this.speakerNameText.setVisible(true);
    this.dialogueText.setVisible(true);
    this.continueIndicatorText.setVisible(true);
  }

  // 会話ウィンドウを隠す
  private hideDialogueWindow(): void {
    this.dialogueWindow.setVisible(false);
    this.portraitSprite.setVisible(false);
    this.speakerNameText.setVisible(false);
    this.dialogueText.setVisible(false);
    this.continueIndicatorText.setVisible(false);
  }

  /**
   * 画面右側に開く、docs/mechanics.mdの「メニューの『???』」に相当するメニューを作る。
   * 最初は非表示にしておき、Enterキーで開閉する。
   */
  private buildMenu(): void {
    const panelWidth = 260;
    const panelX = 800 - panelWidth;

    this.menuContainer = this.registerUiGameObject(this.add.container(panelX, 0));
    this.menuContainer.setDepth(100); // 会話ウィンドウより手前に表示する
    this.menuContainer.setScrollFactor(0); // カメラのズーム・追従に関わらず画面右側に固定表示する

    const background = this.add
      .rectangle(0, 0, panelWidth, 600, 0x000000, 1)
      .setOrigin(0, 0)
      .setStrokeStyle(2, 0xffffff);
    this.menuContainer.add(background);

    this.menuContainer.setVisible(false);
  }

  /**
   * 影に追われている間、画面全体を薄暗くする半透明の矩形を作る。
   * ワールド座標ではなく画面に固定し、メインカメラ・UI専用カメラの両方に映す
   * （NPCの手前、会話ウィンドウ・メニューより奥に表示したいので、個別にdepthを指定する）。
   * 最初は非表示にしておき、enterChasingMode()/exitChasingMode()で切り替える。
   */
  private buildChaseOverlay(): void {
    // registerUiGameObject()は使わない。メインカメラ（ズームした部屋の中身）にも
    // UI専用カメラ（固定表示のUI）にも、両方に重ねて表示したいため。
    this.chaseOverlay = this.add.rectangle(0, 0, 800, 600, 0x000000, 0.55).setOrigin(0, 0);
    this.chaseOverlay.setDepth(90); // NPC・プレイヤーより手前、会話ウィンドウ・メニューより奥
    this.chaseOverlay.setScrollFactor(0);
    this.chaseOverlay.setVisible(false);
  }

  /**
   * イベントシーンへの切り替わりを示す、一瞬だけ画面を真っ白にするフラッシュ用の矩形を作る。
   * chaseOverlayと同じ理由で、メインカメラ・UI専用カメラの両方に重ねて表示する。
   * 最初は透明度0（見えない状態）にしておき、playWhiteFlash()でアルファ値をアニメーションさせる。
   */
  private buildWhiteFlashOverlay(): void {
    // メインカメラはズーム・スクロールしているため、setScrollFactor(0)だけでは
    // 画面全体を覆う位置に固定できない（ズーム倍率の影響を受けてずれる）。
    // registerUiGameObject()でUI専用カメラ側だけに表示させることで、確実に画面全体を覆う。
    // RectangleのfillAlpha（塗りの濃さ）とGameObjectのalpha（全体の不透明度）は別物。
    // fillAlphaは最初から1（塗りは真っ白）にしておき、playWhiteFlash()ではGameObjectの
    // alphaだけをアニメーションさせることで、見た目の透明度を制御する。
    this.whiteFlashOverlay = this.registerUiGameObject(
      this.add.rectangle(0, 0, 800, 600, 0xffffff, 1).setOrigin(0, 0),
    );
    this.whiteFlashOverlay.setDepth(95); // chaseOverlayより手前、会話ウィンドウ・メニューより奥
    this.whiteFlashOverlay.setScrollFactor(0);
    this.whiteFlashOverlay.setAlpha(0);
  }

  // 画面を一瞬真っ白にするフラッシュ演出。完全に白い状態の間にonPeakを呼ぶ（ここでイベント用のシーン切り替えを行う想定）。
  public playWhiteFlash(onPeak?: () => void): void {
    this.isCutsceneLocked = true;
    this.tweens.add({
      targets: this.whiteFlashOverlay,
      alpha: { from: 0, to: 1 },
      duration: 220,
      onComplete: () => {
        // 完全に白い状態を1秒ほど保持する間に、カメラ・NPCの配置替えなどをonPeakで行う。
        onPeak?.();
        this.time.delayedCall(1000, () => {
          this.fadeOutWhiteFlash();
        });
      },
    });
  }

  // 既に画面が真っ白な状態から、通常の表示へフェードアウトする。
  // 別の部屋へのシーン遷移を挟んだ演出（scene.start()にstartWithWhiteFlash: trueを渡した場合）で、
  // 遷移後のシーンのonRoomReady()などから呼ぶ想定。
  public fadeOutWhiteFlash(onComplete?: () => void): void {
    if (this.whiteFlashOverlay.alpha === 0) {
      onComplete?.();
      return;
    }
    this.isCutsceneLocked = true;
    this.tweens.add({
      targets: this.whiteFlashOverlay,
      alpha: { from: 1, to: 0 },
      duration: 320,
      onComplete: () => {
        this.isCutsceneLocked = false;
        onComplete?.();
      },
    });
  }

  /**
   * 記憶が新しく解放されたときに画面上部へ短く表示する通知（トースト）を作る。
   * 最初は非表示にしておき、showMemoryUnlockToast()で表示する。
   */
  private buildMemoryToast(): void {
    this.memoryToastContainer = this.registerUiGameObject(this.add.container(400, 70));
    this.memoryToastContainer.setDepth(150); // メニューより手前、ゲームオーバーより奥
    this.memoryToastContainer.setScrollFactor(0);

    const background = this.add
      .rectangle(0, 0, 360, 60, 0x000000, 0.85)
      .setOrigin(0.5)
      .setStrokeStyle(2, 0xffcc66);
    this.memoryToastContainer.add(background);
    this.cameras.main.ignore(background);

    this.memoryToastText = this.add
      .text(0, 0, "", {
        fontSize: "14px",
        color: "#ffffff",
        align: "center",
        wordWrap: { width: 330, useAdvancedWrap: true },
      })
      .setOrigin(0.5);
    this.memoryToastContainer.add(this.memoryToastText);
    this.cameras.main.ignore(this.memoryToastText);

    this.memoryToastContainer.setVisible(false);
  }

  // 記憶が新しく解放されたときに呼ぶ。トーストを一定時間だけ表示する。
  // 短時間に複数解放された場合は、最後の1件の文言で表示し直す（単純な実装）。
  public showMemoryUnlockToast(text: string): void {
    this.memoryToastText.setText(text);
    this.memoryToastContainer.setVisible(true);
    this.memoryToastHideTimer?.remove();
    this.memoryToastHideTimer = this.time.delayedCall(2500, () => {
      this.memoryToastContainer.setVisible(false);
    });
  }

  /**
   * 影に接触したときに表示する、画面全体を覆うゲームオーバーのオーバーレイを作る。
   * 最初は非表示にしておき、triggerGameOver()で表示する。
   */
  private buildGameOverOverlay(): void {
    this.gameOverContainer = this.registerUiGameObject(this.add.container(0, 0));
    this.gameOverContainer.setDepth(200); // メニューより更に手前に表示する
    this.gameOverContainer.setScrollFactor(0);

    const background = this.add.rectangle(0, 0, 800, 600, 0x000000, 0.85).setOrigin(0, 0);
    this.gameOverContainer.add(background);

    this.gameOverMessageText = this.add
      .text(400, 220, "ゲームオーバー", {
        fontSize: "22px",
        color: "#ffffff",
        align: "center",
      })
      .setOrigin(0.5);
    this.gameOverContainer.add(this.gameOverMessageText);

    this.gameOverContainer.setVisible(false);
  }

  // 敵がプレイヤーに接触したときに呼ぶ。ゲームオーバーのオーバーレイを表示し、
  // 以降の移動・調べる・会話・メニュー操作を止める（update()の先頭でisGameOverを見て止める）。
  private triggerGameOver(): void {
    if (this.isGameOver) {
      return; // 既にゲームオーバー処理中なら何もしない（多重発火防止）
    }
    this.isGameOver = true;
    this.selectedGameOverIndex = 0;
    this.gameOverContainer.setVisible(true);
    this.renderGameOverOptions();
  }

  // ゲームオーバー画面の選択肢（ロード／セーブが無ければメッセージのみ）を描画し直す。
  private renderGameOverOptions(): void {
    this.gameOverOptionTexts.forEach((text) => text.destroy());
    this.gameOverOptionTexts = [];

    const labels = hasSaveSnapshot(this)
      ? ["ロード"]
      : ["セーブデータがない……ゲームをやり直す"];
    const startY = 320;
    const lineHeight = 36;

    labels.forEach((label, index) => {
      const isSelected = index === this.selectedGameOverIndex;
      const text = this.add
        .text(400, startY + index * lineHeight, label, {
          fontSize: "18px",
          color: isSelected ? "#ffff66" : "#ffffff",
        })
        .setOrigin(0.5);
      this.gameOverOptionTexts.push(text);
      this.gameOverContainer.add(text);
      this.cameras.main.ignore(text); // menuContainerの項目と同じ理由で、動的生成分は個別にignore()する
    });
  }

  // ゲームオーバー画面での入力処理。update()から、isGameOverの間だけ呼ばれる。
  // 今は選択肢が1つだけ（ロード、またはセーブが無ければやり直しのみ）なので上下キーは使わないが、
  // 将来選択肢が増えることを見据えてmenuと同じ構造にしている。
  private handleGameOverInput(): void {
    if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      this.confirmGameOverSelection();
    }
  }

  // ゲームオーバー画面で選択を決定したときの処理。
  // セーブがあればロードし、無ければゲーム開始時点（chapter1_morningの最初の部屋）へ戻す。
  private confirmGameOverSelection(): void {
    // ロード時の歪曲波の増加量。セーブよりかなり軽くする（docs/mechanics.mdの「ゲームオーバー自体に
    // 特別なペナルティはない」という設計意図を踏まえつつ、ロードという干渉自体のコストは残す）。
    // TODO: バランス調整が済んだら適切な値に変更する。
    const loaded = loadSnapshot(this, LOAD_DISTORTION_WAVE_INCREMENT);

    this.isGameOver = false;
    this.gameOverContainer.setVisible(false);

    if (loaded) {
      this.scene.start(loaded.sceneKey, {
        spawnGridX: loaded.spawnGridX,
        spawnGridY: loaded.spawnGridY,
      });
    } else {
      // セーブが一度も無い場合は、ゲーム開始時点の部屋へ戻す
      // （this.updateDistortionWaveText()を呼べないほど状態が無いため、歪曲波はリセットする）
      resetDistortionWave(this);
      this.scene.start("MiraisRoomScene");
    }
  }

  // 今メニューで選んでいる記憶（memoryDetail画面で表示する1件）を取得する。
  // selectedMemoryDetailIdが無い、または対応する記憶が見つからない場合はnullを返す。
  private getSelectedMemoryEntry(): MemoryEntry | null {
    const { selectedMemoryDetailId, selectedStaffMember, selectedMemoryCategory } = this.menuState;
    if (!selectedMemoryDetailId) {
      return null;
    }
    if (selectedStaffMember) {
      const entries = STAFF_MEMORIES[selectedStaffMember];
      return entries.find((entry) => entry.id === selectedMemoryDetailId) ?? null;
    }
    if (selectedMemoryCategory && selectedMemoryCategory !== "staff") {
      const entries = getMemoriesInCategory(selectedMemoryCategory);
      return entries.find((entry) => entry.id === selectedMemoryDetailId) ?? null;
    }
    return null;
  }

  // 今選んでいる記憶のカテゴリ（isMemoryCorrupted等の呼び出しに使う）。
  // staff人物を選んでいればstaff、それ以外はselectedMemoryCategoryをそのまま返す。
  private getSelectedMemoryCategory(): MemoryCategory | null {
    if (this.menuState.selectedStaffMember) {
      return "staff";
    }
    return this.menuState.selectedMemoryCategory ?? null;
  }

  // 今メニューのどの階層にいるかを示す文字列（例："記憶 > 職員 > ヒカリ"）を組み立てる。
  // mainの時だけ空文字を返す（見出しを出す必要がないため）。
  private getMenuBreadcrumb(): string {
    const { menuView, selectedMemoryCategory, selectedStaffMember } = this.menuState;
    if (menuView === "main") {
      return "";
    }
    if (menuView === "timeTravel") {
      return "タイムマシン起動";
    }
    const parts = ["記憶を確認"];
    if (selectedMemoryCategory) {
      parts.push(MEMORY_CATEGORY_LABELS[selectedMemoryCategory]);
    }
    if (selectedStaffMember) {
      parts.push(STAFF_MEMBER_LABELS[selectedStaffMember]);
    }
    if (menuView === "memoryDetail") {
      const entry = this.getSelectedMemoryEntry();
      if (entry) {
        parts.push(entry.title);
      }
    }
    return parts.join(" > ");
  }

  // isMemoryUnlocked/isMemoryNew/isMemoryCorruptedをmenuState.ts側に注入するための小さなラッパー。
  // menuState.tsはPhaser.Sceneに依存しないよう作っているため、thisを束縛したこの関数を渡す。
  private isMemoryUnlockedForMenu = (category: MemoryCategory, entryId: string): boolean =>
    isMemoryUnlocked(this, category, entryId);
  private isMemoryNewForMenu = (category: MemoryCategory, entryId: string): boolean =>
    isMemoryNew(this, category, entryId);
  private isMemoryCorruptedForMenu = (category: MemoryCategory, entryId: string): boolean =>
    isMemoryCorrupted(this, category, entryId);

  // メニューを開く。現在の表示内容（メイン or 記憶サブメニュー）を描画し直す。
  private openMenu(): void {
    this.isMenuOpen = true;
    this.menuState = createOpenedMenuState();
    this.menuContainer.setVisible(true);
    this.renderMenu();
  }

  // メニューを閉じる
  private closeMenu(): void {
    this.isMenuOpen = false;
    this.menuContainer.setVisible(false);
  }

  // 今の menuState に応じて、メニューの項目テキストを作り直す。
  // 項目数が画面によって変わるため、毎回全部作り直す単純な実装にしている。
  // memoryDetail画面では、項目リストの代わりに記憶1件の本文を表示する。
  private renderMenu(): void {
    // 前回描画した項目テキストを一旦消す
    this.menuItemTexts.forEach((text) => text.destroy());
    this.menuItemTexts = [];

    // 今どの階層にいるかを示すパンくずを、記憶関連の画面では常に先頭に表示する。
    const breadcrumb = this.getMenuBreadcrumb();
    if (breadcrumb) {
      const breadcrumbText = this.add.text(20, 12, breadcrumb, {
        fontSize: "12px",
        color: "#99ccff",
        wordWrap: { width: 220, useAdvancedWrap: true },
      });
      this.menuItemTexts.push(breadcrumbText);
      this.menuContainer.add(breadcrumbText);
      this.cameras.main.ignore(breadcrumbText);
    }

    if (this.menuState.menuView === "memoryDetail") {
      const entry = this.getSelectedMemoryEntry();
      const category = this.getSelectedMemoryCategory();
      const isCorrupted = entry && category ? isMemoryCorrupted(this, category, entry.id) : false;

      const titleText = this.add.text(20, 44, entry?.title ?? "", {
        fontSize: "16px",
        color: isCorrupted ? "#ff5555" : "#ffff66",
      });
      this.menuItemTexts.push(titleText);
      this.menuContainer.add(titleText);
      this.cameras.main.ignore(titleText);

      // 破損している記憶は、本文の先頭に「ミライのメモリが破損している」という接頭辞を赤文字で付ける。
      // 接頭辞と本文は色を分けたいので、別のTextオブジェクトとして並べる。
      let bodyStartY = 80;
      if (isCorrupted) {
        const corruptionNoticeText = this.add.text(20, bodyStartY, "ミライのメモリが破損している", {
          fontSize: "14px",
          color: "#ff5555",
          wordWrap: { width: 220, useAdvancedWrap: true },
        });
        this.menuItemTexts.push(corruptionNoticeText);
        this.menuContainer.add(corruptionNoticeText);
        this.cameras.main.ignore(corruptionNoticeText);
        bodyStartY += 36;
      }

      const bodyText = this.add.text(20, bodyStartY, entry?.content ?? "", {
        fontSize: "14px",
        color: "#ffffff",
        wordWrap: { width: 220, useAdvancedWrap: true },
      });
      this.menuItemTexts.push(bodyText);
      this.menuContainer.add(bodyText);
      this.cameras.main.ignore(bodyText);

      const backText = this.add.text(20, 540, "← 戻る", {
        fontSize: "16px",
        color: "#ffff66",
      });
      this.menuItemTexts.push(backText);
      this.menuContainer.add(backText);
      this.cameras.main.ignore(backText);
      this.renderMenuControlsGuide();
      return;
    }

    const labels = getMenuLabels(
      this.menuState,
      this.isMemoryUnlockedForMenu,
      isTimeTravelMenuItemVisible(getGamePhase(this)),
    );
    const newFlags = getMenuNewFlags(this.menuState, this.isMemoryNewForMenu);
    const corruptedFlags = getMenuCorruptedFlags(this.menuState, this.isMemoryCorruptedForMenu);
    const startY = breadcrumb ? 64 : 40;
    const lineHeight = 36;

    labels.forEach((label, index) => {
      const isSelected = index === this.menuState.selectedMenuIndex;
      const isNew = newFlags[index] ?? false;
      const isCorrupted = corruptedFlags[index] ?? false;
      // 未読の記憶（new）はオレンジ色、破損した記憶は赤色で強調する。選択中かどうかより優先する。
      const color = isNew ? "#ffaa33" : isCorrupted ? "#ff5555" : isSelected ? "#ffff66" : "#ffffff";
      const displayLabel = isNew ? `${label}  NEW` : label;
      const text = this.add.text(20, startY + index * lineHeight, displayLabel, {
        fontSize: "16px",
        color,
      });
      this.menuItemTexts.push(text);
      this.menuContainer.add(text);
      // コンテナに対するignore()は子要素には伝わらないため、新しく作るたびに個別に指定する
      this.cameras.main.ignore(text);
    });

    this.renderMenuControlsGuide();
  }

  // メニューパネルの最下部に、今使える操作（Escキーでの「戻る」等）の案内を表示する。
  // どのmenuViewでも共通の内容なので、renderMenu()の最後に1回だけ呼ぶ。
  private renderMenuControlsGuide(): void {
    const guideText = this.add.text(20, 570, "↑↓:選択　Z:決定　X/Esc:戻る", {
      fontSize: "12px",
      color: "#aaaaaa",
    });
    this.menuItemTexts.push(guideText);
    this.menuContainer.add(guideText);
    this.cameras.main.ignore(guideText);
  }

  // 今の画面から1階層戻る。Xキー・Escキーと「← 戻る」項目の選択、どちらからも呼ぶ。
  private goBackInMenuAndRender(): void {
    const nextState = goBackInMenu(this.menuState);
    if (!nextState) {
      this.closeMenu();
      return;
    }
    this.menuState = nextState;
    this.renderMenu();
  }

  // メニュー表示中の入力を処理する。update()から、メニューが開いている間だけ呼ばれる。
  private handleMenuInput(): void {
    if (
      Phaser.Input.Keyboard.JustDown(this.menuBackKey) ||
      Phaser.Input.Keyboard.JustDown(this.menuBackKeyEsc)
    ) {
      this.goBackInMenuAndRender();
      return;
    }

    const labelCount = getMenuLabels(
      this.menuState,
      this.isMemoryUnlockedForMenu,
      isTimeTravelMenuItemVisible(getGamePhase(this)),
    ).length;
    if (Phaser.Input.Keyboard.JustDown(this.menuUpKey)) {
      this.menuState = moveMenuSelection(this.menuState, "up", labelCount);
      this.renderMenu();
    }
    if (Phaser.Input.Keyboard.JustDown(this.menuDownKey)) {
      this.menuState = moveMenuSelection(this.menuState, "down", labelCount);
      this.renderMenu();
    }

    if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      this.selectCurrentMenuItem();
    }
  }

  // メニューで選択中の項目を決定（Zキー）したときの処理。
  // 状態遷移そのものはmenuState.tsのselectMenuItem()に委ね、ここでは副作用
  // （セーブの実行、巻き戻しの実行、記憶を閲覧済みにする等）だけを行う。
  private selectCurrentMenuItem(): void {
    const result = selectMenuItem(
      this.menuState,
      this.isMemoryUnlockedForMenu,
      isTimeTravelMenuItemVisible(getGamePhase(this)),
    );

    switch (result.type) {
      case "none":
        return;
      case "closeMenuAndSave":
        this.closeMenu();
        this.save();
        return;
      case "closeMenuAndRewindTime":
        this.closeMenu();
        this.rewindTime();
        return;
      case "stateChanged":
        this.menuState = result.state;
        this.renderMenu();
        return;
      case "openedMemoryDetail":
        this.menuState = result.state;
        markMemoryViewed(this, result.category, result.entryId); // 開いたらnew表示を消す
        this.renderMenu();
        return;
    }
  }

  /**
   * 「時間を戻す」の仮実装。docs/mechanics.mdの完全巻き戻しに相当する。
   * 世界側の状態（歪曲波の蓄積、研究員たちの記憶＝NPCの会話の進み具合）はリセットするが、
   * プレイヤー側の記憶（知識フラグ）は周回を越えて保持される設計のため、ここではリセットしない。
   * ゲーム全体の進行フェーズ（gamePhase）は、openingの先（chapter1_morning系）に限っては
   * 一緒にリセットする。chapter1_morning_meeting_doneのようなchapter1_morning内の細かい進行状況は、
   * NPCの会話進行と同じ「世界側の状態」のため、巻き戻しで一緒に戻してよい
   * （openingそのものへは戻さない。巻き戻しはchapter1_morningの中で起きる出来事のため）。
   * 今回は最小実装として、ミライの個室の最初の状態にシーンを再起動する。
   * 画面を一瞬真っ白にする演出（playWhiteFlash）を挟み、完全に白い状態の間にシーンを
   * 切り替える。遷移先（MiraisRoomScene）はstartWithWhiteFlash: trueで開始し、
   * onRoomReady()側でfadeOutWhiteFlash()を呼んで通常表示へ戻す。
   *
   * 例外：chapter1_cornered（chapter1.mdシーン9、チャプター1初めての完全巻き戻し）からの巻き戻しだけは、
   * chapter1_morningへ戻らずchapter2_morningへ進める。チャプター2の緊急会議（chapter2.md）に続くのは
   * この1回限りのため、それ以外のフェーズからの巻き戻しは従来通りchapter1_morningへ戻す
   * （chapter2_morning以降で再び巻き戻した場合、チャプター2の会議を毎回繰り返さないようにする）。
   */
  private rewindTime(): void {
    this.playWhiteFlash(() => {
      resetDistortionWave(this);
      resetAllNpcVisits(this);
      corruptEligibleMemoriesOnRewind(this);
      const phaseBeforeRewind = getGamePhase(this);
      if (phaseBeforeRewind === "chapter1_cornered") {
        setGamePhase(this, "chapter2_morning");
      } else if (phaseBeforeRewind !== "opening") {
        setGamePhase(this, "chapter1_morning");
      }
      this.scene.start("MiraisRoomScene", { startWithWhiteFlash: true });
    });
  }

  // 会話ウィンドウの内容を、DialogueSessionの「今の行」に合わせて更新する
  private renderCurrentDialogueLine(): void {
    if (!this.activeDialogue) {
      return;
    }
    const line = this.activeDialogue.currentLine;
    this.portraitSprite.setTexture(line.portraitKey);
    this.speakerNameText.setText(line.speakerName);
    this.dialogueText.setText(line.text);
    this.continueIndicatorText.setVisible(this.activeDialogue.hasNext);
  }

  // マス座標をピクセル座標に変換する（マスの中心に表示物が来るよう、半マス分ずらす）
  protected gridToPx(gridCoord: number): number {
    return gridCoord * TILE_SIZE_PX + TILE_SIZE_PX / 2;
  }

  // マスのY座標を「そのマスの下端」のピクセル座標に変換する。
  // 縦長のキャラクター（原点を足元(0.5, 1)にしたSprite）をマスの中に立たせる際に使う。
  protected gridToFootPx(gridY: number): number {
    return this.gridToPx(gridY) + TILE_SIZE_PX / 2;
  }

  private characterFootPx(gridY: number): number {
    return this.gridToFootPx(gridY) + this.characterDisplay.footOffsetYPx;
  }

  // 足元が家具の基準Yと同じ場合は、プレイヤーを手前に描く。
  private updatePlayerDepth(): void {
    this.updateCharacterDepth(this.player);
  }

  private updateCharacterDepth(sprite: Phaser.GameObjects.Sprite): void {
    sprite.setDepth((sprite.y + 0.5) * WORLD_DEPTH_PER_PX);
  }

  private nameTextYPx(gridY: number): number {
    return this.characterFootPx(gridY) - this.characterDisplay.heightPx + 8;
  }

  protected buildLayoutRoom(
    room: { x: number; y: number; widthInTiles: number; heightInTiles: number },
    roomName: RoomName,
    layout: RoomLayout,
    backgroundColor: string,
  ): Phaser.GameObjects.Image {
    const originXPx = room.x * TILE_SIZE_PX;
    const originYPx = room.y * TILE_SIZE_PX;

    const background = this.addRoomImage(originXPx, originYPx - (layout.padTopPx ?? 0), getRoomTextureKey(this, roomName, layout.image));
    for (const { image, depthY } of layout.foregrounds) {
      this.addRoomImage(originXPx, originYPx, getRoomTextureKey(this, roomName, image), originYPx + depthY);
    }

    layout.collision.forEach((row, y) => {
      row.forEach((isBlocked, x) => {
        if (isBlocked) {
          this.blockTile(room.x + x, room.y + y);
        }
      });
    });

    for (const { interactions, messages } of layout.targets) {
      this.addExamineTarget(
        interactions.map(({ stand: [x, y], facing }) => ({ gridX: room.x + x, gridY: room.y + y, facing })),
        messages,
      );
    }

    this.characterDisplay = layout.playerDisplay;
    this.defersExamineWhileMoving = true;
    this.cameraBackgroundColor = backgroundColor;
    this.hudBackgroundColor = HUD_BACKGROUND_COLOR;
    return background;
  }

  // マス座標を障害物集合のキー文字列に変換する
  private tileKey(gridX: number, gridY: number): string {
    return `${gridX},${gridY}`;
  }

  // 名前からNPCを探す。会議シーンなどで、特定のNPCの見た目の位置を動かすために使う。
  public findNpcByName(name: string): Npc | undefined {
    return this.npcs.find((npc) => npc.name === name);
  }

  // NPCの見た目（スプライト・名前テキスト）だけを、指定したマス座標の位置に瞬間移動する。npc.gridX/gridY（話しかけ判定に使う元の位置）は変更しない。
  public moveNpcSpriteTo(npc: Npc, gridX: number, gridY: number): void {
    npc.sprite.setPosition(this.gridToPx(gridX), this.characterFootPx(gridY));
    this.updateCharacterDepth(npc.sprite);
    npc.nameText.setPosition(this.gridToPx(gridX), this.nameTextYPx(gridY));
  }

  // NPCの見た目を、本来のgrid座標（npc.gridX/gridY）の位置に戻す。
  public resetNpcSpriteToHomePosition(npc: Npc): void {
    this.moveNpcSpriteTo(npc, npc.gridX, npc.gridY);
  }

  // プレイヤーの見た目だけを、指定したマス座標の位置に瞬間移動する。playerGridX/playerGridY（移動判定に使う元の位置）は変更しない。
  public movePlayerSpriteTo(gridX: number, gridY: number): void {
    this.player.setPosition(this.gridToPx(gridX), this.characterFootPx(gridY));
    this.updatePlayerDepth();
  }

  // プレイヤーの見た目を、本来のgrid座標（playerGridX/playerGridY）の位置に戻す。
  public resetPlayerSpriteToHomePosition(): void {
    this.movePlayerSpriteTo(this.playerGridX, this.playerGridY);
  }

  // カメラの追従をプレイヤーから外し、指定したマス座標を画面中央に固定する。
  public focusCameraOnGrid(gridX: number, gridY: number): void {
    this.cameras.main.stopFollow();
    this.cameras.main.centerOn(this.gridToPx(gridX), this.gridToPx(gridY));
  }

  // focusCameraOnGrid()で外したカメラの追従を、プレイヤーに戻す。
  public resumeCameraFollowingPlayer(): void {
    this.cameras.main.startFollow(this.player, true);
  }

  // メインカメラのズーム倍率を変更する。chapter1.mdシーン4の初遭遇イベントのように、
  // 通常のCAMERA_ZOOMだと影の位置が画面外に見切れてしまう演出で、一時的に広角にするために使う。
  // durationMsを指定すると、その時間でなめらかにズームを変化させる（0または省略時は即時変更）。
  public setCameraZoom(zoom: number, durationMs = 0): void {
    if (durationMs <= 0) {
      this.cameras.main.setZoom(zoom);
      return;
    }
    this.tweens.add({
      targets: this.cameras.main,
      zoom,
      duration: durationMs,
    });
  }

  // setCameraZoom()で変更したズームを、通常時の倍率（CAMERA_ZOOM）に戻す。
  public resetCameraZoom(durationMs = 0): void {
    this.setCameraZoom(CAMERA_ZOOM, durationMs);
  }

  // プレイヤーの初期マス座標を設定する（buildRoom()内から呼ぶ）
  protected setPlayerStart(gridX: number, gridY: number): void {
    this.playerGridX = gridX;
    this.playerGridY = gridY;
  }

  /**
   * プレイヤー（ミライ）のスプライトを作る。NPCと同じく、見た目は縦長にして
   * 原点を足元に合わせる。座標は後でcreate()側のsetPosition()で確定するため、
   * ここでは仮の(0, 0)に置く。
   */
  protected createPlayerSprite(): Phaser.GameObjects.Sprite {
    const sprite = this.add.sprite(0, 0, MIRAI_TEXTURE_KEYS_BY_DIRECTION[this.facingDirection].idle);
    sprite.setOrigin(0.5, 1);
    sprite.setDisplaySize(this.characterDisplay.widthPx, this.characterDisplay.heightPx);
    this.registerWorldGameObject(sprite);
    return sprite;
  }

  // ミライの表示に使う4方向×3枚（直立／右足前／左足前）を読み込む。各部屋のpreload()から呼ぶ。
  protected loadMiraiTextures(): void {
    for (const direction of Object.keys(MIRAI_TEXTURE_KEYS_BY_DIRECTION) as Direction[]) {
      const keys = MIRAI_TEXTURE_KEYS_BY_DIRECTION[direction];
      const paths = MIRAI_ASSET_PATHS_BY_DIRECTION[direction];
      this.load.image(keys.idle, paths.idle);
      this.load.image(keys.stepRight, paths.stepRight);
      this.load.image(keys.stepLeft, paths.stepLeft);
    }
  }

  // 4方向それぞれの歩行アニメーション（直立→右足前→直立→左足前のループ）を登録する。
  // アニメーションはシーン間で共有される（Phaserのanimsはゲーム全体で1つ）ため、
  // 既に登録済みなら作り直さない。create()から毎回呼ばれる想定。
  protected registerMiraiWalkAnimation(): void {
    for (const direction of Object.keys(MIRAI_WALK_ANIM_KEYS_BY_DIRECTION) as Direction[]) {
      const animKey = MIRAI_WALK_ANIM_KEYS_BY_DIRECTION[direction];
      if (this.anims.exists(animKey)) {
        continue;
      }
      const keys = MIRAI_TEXTURE_KEYS_BY_DIRECTION[direction];
      this.anims.create({
        key: animKey,
        frames: [
          { key: keys.idle },
          { key: keys.stepRight },
          { key: keys.idle },
          { key: keys.stepLeft },
        ],
        frameRate: 6,
        repeat: -1,
      });
    }
  }

  // 移動方向に応じて、プレイヤーの歩行アニメーションを再生する。第2引数trueにより、
  // 既に同じアニメーションを再生中なら最初から再生し直さない（複数マスに渡って
  // 歩き続けている間、1マスごとに歩行が途切れて見えるのを防ぐ）。
  private updatePlayerWalkAnimation(direction: Direction): void {
    this.player.play(MIRAI_WALK_ANIM_KEYS_BY_DIRECTION[direction], true);
  }

  // 歩行アニメーションを止め、向いている方向の直立テクスチャに戻す。立ち止まった時・
  // 移動が障害物で止まった時に呼ぶ。
  private stopPlayerWalkAnimation(): void {
    this.player.anims.stop();
    this.player.setTexture(MIRAI_TEXTURE_KEYS_BY_DIRECTION[this.facingDirection].idle);
  }

  // 同行キャラ（ユウジ・ヒカリ等）の見た目だけを、指定したマス座標に表示する。
  // 話しかけ・障害物化はしない、イベント演出専用の簡易表示（Npcと違いlineSets等は持たない）。
  // 同じnameで既に表示中なら、新しいスプライトを作らず位置だけ更新する
  // （moveCompanionSpriteToと同じ処理に委譲）。
  public showCompanionSprite(
    name: string,
    textureKey: string,
    gridX: number,
    gridY: number,
  ): void {
    const existing = this.companionSprites.get(name);
    if (existing) {
      existing.setPosition(this.gridToPx(gridX), this.characterFootPx(gridY));
      this.updateCharacterDepth(existing);
      return;
    }
    const sprite = this.add.sprite(
      this.gridToPx(gridX),
      this.characterFootPx(gridY),
      textureKey,
    );
    sprite.setOrigin(0.5, 1);
    sprite.setDisplaySize(this.characterDisplay.widthPx, this.characterDisplay.heightPx);
    this.updateCharacterDepth(sprite);
    this.registerWorldGameObject(sprite);
    // applyUiCameraSeparation()はcreate()の最後に1回しか呼ばれないため、ゲームプレイ中に
    // 動的に生成するこの同行スプライトは、registerWorldGameObject()だけではUI専用カメラにも
    // 映ってしまう（ズームなし・固定位置のため、画面右下に小さく張り付いて見える）。
    // spawnEnemyAtPixelPosition()と同じ理由で、生成した直後に個別でignore()を呼ぶ。
    this.uiCamera.ignore(sprite);
    this.companionSprites.set(name, sprite);
  }

  // showCompanionSpriteで表示した同行キャラの位置を更新する。表示されていない名前を渡した場合は何もしない。
  public moveCompanionSpriteTo(name: string, gridX: number, gridY: number): void {
    const sprite = this.companionSprites.get(name);
    if (!sprite) {
      return;
    }
    sprite.setPosition(this.gridToPx(gridX), this.characterFootPx(gridY));
    this.updateCharacterDepth(sprite);
  }

  // 同行キャラの表示を終了する（イベント終了時、部屋を移動する前などに呼ぶ）。
  // 実際には部屋移動（scene.start）で全てのGameObjectが作り直されるため、
  // 多くの場合明示的に呼ぶ必要はないが、同じ部屋の中で退場させたい場合に使う。
  public hideCompanionSprite(name: string): void {
    const sprite = this.companionSprites.get(name);
    if (!sprite) {
      return;
    }
    sprite.destroy();
    this.companionSprites.delete(name);
  }

  // 部屋の床（見た目だけの矩形、当たり判定なし）を1枚置くヘルパー。
  // 各部屋のサイズ・原点から中心座標を計算し、room全体を覆う1枚の矩形を作る。
  protected addFloor(
    room: { x: number; y: number; widthInTiles: number; heightInTiles: number },
    color: number,
  ): void {
    const { x: gx, y: gy, widthInTiles, heightInTiles } = room;
    const floor = this.add.rectangle(
      this.gridToPx(gx) + (widthInTiles * TILE_SIZE_PX) / 2 - TILE_SIZE_PX / 2,
      this.gridToPx(gy) + (heightInTiles * TILE_SIZE_PX) / 2 - TILE_SIZE_PX / 2,
      widthInTiles * TILE_SIZE_PX,
      heightInTiles * TILE_SIZE_PX,
      color,
    );
    this.registerWorldGameObject(floor);
  }

  protected blockTile(gridX: number, gridY: number): void {
    this.blockedTiles.add(this.tileKey(gridX, gridY));
  }

  protected addRoomImage(x: number, y: number, textureKey: string, depthY?: number): Phaser.GameObjects.Image {
    const image = this.add.image(x, y, textureKey).setOrigin(0, 0);
    if (depthY !== undefined) {
      image.setDepth(depthY * WORLD_DEPTH_PER_PX);
    }
    return this.registerWorldGameObject(image);
  }

  protected addExamineTarget(interactions: Interaction[], messages: string[]): void {
    this.examinables.push({ interactions, messages, visitCount: 0 });
  }

  // 壁を1マス分置き、見た目の表示とblockedTilesへの登録を行う
  protected addWallTile(gridX: number, gridY: number): void {
    const wall = this.add.sprite(
      this.gridToPx(gridX),
      this.gridToPx(gridY),
      "wall",
    );
    wall.setDisplaySize(TILE_SIZE_PX, TILE_SIZE_PX);
    this.registerWorldGameObject(wall);
    this.blockedTiles.add(this.tileKey(gridX, gridY));
  }

  /**
   * 矩形の部屋の角を正方形に削り、壁で埋める。L字・コの字型の部屋を作るためのヘルパー。
   * 部屋は常にタイルの矩形（データ構造上は長方形）だが、角を壁にすることで
   * 歩けるスペースの輪郭だけを矩形以外の形に見せられる。
   *
   * corner：削る角（部屋の外周の4隅のうちどこか）。
   * sizeInTiles：削る正方形の一辺の長さ（マス数）。部屋の幅・高さの半分未満にすること
   * （半分以上にすると歩けるスペースが潰れてしまう）。
   */
  protected carveCorner(
    room: { x: number; y: number; widthInTiles: number; heightInTiles: number },
    corner: "topLeft" | "topRight" | "bottomLeft" | "bottomRight",
    sizeInTiles: number,
  ): void {
    const { x: gx, y: gy, widthInTiles, heightInTiles } = room;

    const startX = corner === "topLeft" || corner === "bottomLeft"
      ? gx
      : gx + widthInTiles - sizeInTiles;
    const startY = corner === "topLeft" || corner === "topRight"
      ? gy
      : gy + heightInTiles - sizeInTiles;

    for (let y = startY; y < startY + sizeInTiles; y++) {
      for (let x = startX; x < startX + sizeInTiles; x++) {
        this.addWallTile(x, y);
      }
    }
  }

  // 壁以外の障害物（テーブルなど）を1マス分置くヘルパー
  protected addObstacleTile(
    gridX: number,
    gridY: number,
    textureKey: string,
  ): void {
    const obstacle = this.add.sprite(
      this.gridToPx(gridX),
      this.gridToPx(gridY),
      textureKey,
    );
    obstacle.setDisplaySize(TILE_SIZE_PX, TILE_SIZE_PX);
    this.registerWorldGameObject(obstacle);
    this.blockedTiles.add(this.tileKey(gridX, gridY));
  }

  // 調べられる物を1マスに配置するヘルパー。障害物として登録しないので、重ならない位置に置くか別途調整する。
  // displayHeightPxを指定すると、1マス(32px)より高い家具を、横幅はマスに収めたまま縦に伸ばして表示できる
  // （本棚・ロッカーなど縦長の素材をそのままの比率に近い見た目にするため）。足元をマスの下端に合わせる。
  //
  // messagesは1文（string）でも、訪問回数ごとに変わる複数文（string[]）でも渡せる。
  // 配列の場合、1回目はmessages[0]、2回目はmessages[1]……と進み、配列の末尾まで来たら
  // 以降は最後の文を繰り返す（「もう新しい話は無い」とプレイヤーに伝える演出）。
  protected addExaminable(
    gridX: number,
    gridY: number,
    textureKey: string,
    label: string,
    messages: string | string[],
    displayHeightPx: number = TILE_SIZE_PX,
  ): void {
    const sprite = this.add.sprite(
      this.gridToPx(gridX),
      this.gridToFootPx(gridY),
      textureKey,
    );
    sprite.setOrigin(0.5, 1);
    sprite.setDisplaySize(TILE_SIZE_PX, displayHeightPx);
    this.registerWorldGameObject(sprite);
    const labelText = this.add
      .text(
        this.gridToPx(gridX),
        this.gridToFootPx(gridY) - displayHeightPx - 10,
        label,
        {
          fontSize: "12px",
          color: "#ffffff",
        },
      )
      .setOrigin(0.5);
    this.registerWorldGameObject(labelText);
    this.addExamineTarget(
      getInteractionsAroundTile(gridX, gridY),
      Array.isArray(messages) ? messages : [messages],
    );
    this.blockedTiles.add(this.tileKey(gridX, gridY));
  }

  // NPCを1マスに配置するヘルパー。調べ対象と同じく、通れない障害物として登録する。
  // 見た目は縦長（CHARACTER_DISPLAY_HEIGHT_PX）にし、原点を足元に合わせてマスの下端に立たせる。
  // unlocksMemoryを指定すると、1回目の会話を最後まで読み終えたときにメニューの「記憶」の該当項目が解放される。
  //
  // linesは1回分の会話（DialogueLine[]）でも、話しかける回数ごとに変わる複数回分の会話
  // （DialogueLine[][]）でも渡せる。考え方はaddExaminable()のmessagesと同じ：配列の末尾まで
  // 来たら、以降は最後の会話セットを繰り返す。
  protected addNpc(
    gridX: number,
    gridY: number,
    textureKey: string,
    name: string,
    lines: DialogueLine[] | DialogueLine[][],
    unlocksMemory?: { category: MemoryCategory; entryId: string },
  ): void {
    const sprite = this.add.sprite(
      this.gridToPx(gridX),
      this.characterFootPx(gridY),
      textureKey,
    );
    sprite.setOrigin(0.5, 1);
    sprite.setDisplaySize(this.characterDisplay.widthPx, this.characterDisplay.heightPx);
    this.updateCharacterDepth(sprite);
    this.registerWorldGameObject(sprite);
    const nameText = this.add
      .text(this.gridToPx(gridX), this.nameTextYPx(gridY), name, {
        fontSize: "12px",
        color: "#ffff99",
      })
      .setOrigin(0.5)
      .setDepth(NAME_TEXT_DEPTH);
    this.registerWorldGameObject(nameText);
    const lineSets: DialogueLine[][] =
      lines.length > 0 && Array.isArray(lines[0])
        ? (lines as DialogueLine[][])
        : [lines as DialogueLine[]];
    // 同じ部屋に同名のNPCが複数いることは想定していないため、「シーン名:NPC名」で一意にする
    const npcKey = `${this.scene.key}:${name}`;
    this.npcs.push({ sprite, nameText, gridX, gridY, name, npcKey, lineSets, unlocksMemory });
    this.blockedTiles.add(this.tileKey(gridX, gridY));
  }

  // 扉を1マスに配置するヘルパー。障害物にはせず、プレイヤーが乗ったらシーン遷移する。
  protected addDoor(
    gridX: number,
    gridY: number,
    textureKey: string | null,
    targetSceneKey: string,
    spawnGridX: number,
    spawnGridY: number,
    facing?: Direction,
  ): void {
    if (textureKey !== null) {
      const sprite = this.add.sprite(
        this.gridToPx(gridX),
        this.gridToPx(gridY),
        textureKey,
      );
      sprite.setDisplaySize(TILE_SIZE_PX, TILE_SIZE_PX);
      this.registerWorldGameObject(sprite);
    }
    this.doors.push({ gridX, gridY, targetSceneKey, spawnGridX, spawnGridY, facing });
  }

  protected addLinkedDoors(mapId: MapId): void {
    for (const { gridX, gridY, targetSceneKey, spawnGridX, spawnGridY, facing } of getDoors(mapId)) {
      this.addDoor(gridX, gridY, null, targetSceneKey, spawnGridX, spawnGridY, facing);
    }
  }

  // 扉の絵がまだない部屋で、扉の位置を空けて外周の壁を置き、扉の仮画像を重ねる。
  protected addPlaceholderWallsAndDoors(mapId: MapId): void {
    const { x: gx, y: gy, widthInTiles, heightInTiles } = MAPS[mapId].room;
    const doors = getDoors(mapId);
    for (let y = gy; y < gy + heightInTiles; y++) {
      for (let x = gx; x < gx + widthInTiles; x++) {
        const isEdge = x === gx || x === gx + widthInTiles - 1 || y === gy || y === gy + heightInTiles - 1;
        if (isEdge && !doors.some((door) => door.gridX === x && door.gridY === y)) {
          this.addWallTile(x, y);
        }
      }
    }
    for (const { gridX, gridY, targetSceneKey, spawnGridX, spawnGridY, facing } of doors) {
      this.addDoor(gridX, gridY, "door", targetSceneKey, spawnGridX, spawnGridY, facing);
    }
  }

  // 今押されている方向キーのうち、最初に見つかった1つを返す（グリッド移動では同時押し＝斜め移動を許可しない）
  private getPressedDirection(): Direction | null {
    if (this.cursors.left.isDown || this.wasd.left.isDown) return "left";
    if (this.cursors.right.isDown || this.wasd.right.isDown) return "right";
    if (this.cursors.up.isDown || this.wasd.up.isDown) return "up";
    if (this.cursors.down.isDown || this.wasd.down.isDown) return "down";
    return null;
  }

  // 毎フレーム（通常1秒60回）呼ばれ続ける。「今の状態」を毎回更新する処理。
  update(_time: number, delta: number): void {
    // 敵は、NPCとの通常会話で操作がブロックされている間は止めずに近づいてくる
    // （緊張感を保つため）。一方、次の2つの場合は完全に停止する：
    // 1. イベント会話（startEventDialogueで始めた、activeDialogueNpcがnullの自動会話）の
    //    最中。台本上まだ接触していないはずの場面（例：影に迫られて「来ないで」と言っている
    //    最中）で、長い会話の間に不意打ちでゲームオーバーになってしまうのを防ぐため。
    // 2. メニューが開いている間。プレイヤーが記憶の確認等でメニューに集中している間も
    //    影が近づき続けるのは不公平なため、メニューを開いている間は時間が完全に止まる扱いにする。
    const isNarratedDialoguePlaying = this.activeDialogue !== null && this.activeDialogueNpc === null;
    if (!isNarratedDialoguePlaying && !this.isMenuOpen) {
      this.updateEnemies(delta);
    }
    // 敵が1体もいなくなったフレームで、帳（NPC非表示・画面暗転）を解除する。
    // enterChasingMode()は敵の出現時（tryMove内）に個別に呼ぶが、終了は「0体になった」ことで検知する
    // 方式にしておくことで、将来「逃げ切ったら敵が消える」機能が実装されても自動的に連動する。
    if (this.wasBeingChased && !this.isBeingChased) {
      this.exitChasingMode();
    }
    this.wasBeingChased = this.isBeingChased;
    this.updateInteractionModeText();

    // ゲームオーバー画面が出ている間は、ロード選択の入力だけを受け付け、他は全て無視する。
    if (this.isGameOver) {
      this.handleGameOverInput();
      return;
    }

    // 白フラッシュ演出の最中は、移動・メニューなどの入力を一切受け付けない。
    if (this.isCutsceneLocked) {
      return;
    }

    // メニューが開いている間は、移動・調べる・会話を全て止め、メニュー専用の入力だけを処理する。
    if (this.isMenuOpen) {
      // Enterキーはメニューの開閉を1つのキーでトグルする。開いている間にもう一度押すと閉じる。
      if (Phaser.Input.Keyboard.JustDown(this.menuKey)) {
        this.closeMenu();
        return;
      }
      this.handleMenuInput();
      return;
    }

    // 会話中（調べる物・NPCのセリフ表示中）は、移動とセーブを止め、
    // 「次の行へ進める」操作だけを受け付ける。会話を読んでいる間にキャラが動いてしまうのを防ぐ。
    if (this.activeDialogue) {
      if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
        this.advanceDialogue();
      }
      return;
    }

    if (Phaser.Input.Keyboard.JustDown(this.menuKey)) {
      this.openMenu();
      return;
    }

    // 移動ロック中（セーブ必須待ち、または退路がなくメニュー操作だけ許可したい場面）は、
    // メニューを開く以外の操作（移動・調べる）を受け付けない。
    if (isMovementLocked(getGamePhase(this))) {
      return;
    }

    if (!this.isMoving) {
      const direction = this.getPressedDirection();
      if (direction) {
        this.facingDirection = direction;
        this.tryMove(direction);
      }
    }

    if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      if (this.isMoving && this.defersExamineWhileMoving) {
        this.hasPendingExamine = true;
      } else {
        this.examine();
      }
    }
  }

  // 進行中の会話を1行進める。もう後が無ければ会話を終了する。
  private advanceDialogue(): void {
    if (!this.activeDialogue) {
      return;
    }
    const hasMore = this.activeDialogue.advance();
    if (hasMore) {
      this.renderCurrentDialogueLine();
    } else {
      // 会話が最後まで進んだタイミングで、そのNPCに紐づく記憶を解放する
      if (this.activeDialogueNpc?.unlocksMemory) {
        const { category, entryId } = this.activeDialogueNpc.unlocksMemory;
        const wasAlreadyUnlocked = isMemoryUnlocked(this, category, entryId);
        unlockMemory(this, category, entryId);
        if (!wasAlreadyUnlocked) {
          this.showMemoryUnlockToast(getMemoryUnlockToastText(category, entryId));
        }
      }
      // NPCとの通常会話（調べる物・イベント会話ではない）が終わったタイミングで、
      // サブクラス（各部屋）がイベント発生などの判定をできるようにするフック。
      const finishedNpc = this.activeDialogueNpc;
      // startEventDialogue()で始めた会話なら、終了コールバックを呼ぶ
      // （フェーズを進めるタイミングなど、呼び出し元が後処理をしたい場合に使う）
      const onEnd = this.onEventDialogueEnd;
      this.activeDialogue = null;
      this.activeDialogueNpc = null;
      this.onEventDialogueEnd = null;
      this.hideDialogueWindow();
      onEnd?.();
      if (finishedNpc) {
        this.onNpcDialogueEnd(finishedNpc);
      }
    }
  }

  // NPCとの通常会話（話しかけて始まる会話）が最後まで終わったときに呼ばれるフック。
  // 各部屋（RoomSceneのサブクラス）でオーバーライドして、イベント発生の判定などに使う。
  // 例：SharedSpaceSceneで「5人全員と1回ずつ会話した」ら朝の会議イベントを始める。
  protected onNpcDialogueEnd(_npc: Npc): void {
    // デフォルトでは何もしない
  }

  // 歪曲波の蓄積量の表示を、registryに保存されている現在値で更新する。
  // 歪曲波カウンターが非表示のフェーズ（gamePhase.ts参照）では、テキスト自体を空にする。
  private updateDistortionWaveText(): void {
    const phase = getGamePhase(this);
    this.distortionWaveText.setText(
      isDistortionWaveCounterVisible(phase) ? `歪曲波: ${getDistortionWave(this)}` : "",
    );
  }

  // デバッグ用のフェーズ表示と、画面左上の「今の目的」表示を、registryに保存されている
  // 現在のフェーズに合わせて更新する。フェーズを進めるタイミング（MiraisRoomSceneの第一声の
  // 終了時、各種イベントの完了時など）で呼ぶ。目的はフェーズに対して1つ決まるため
  // （gamePhase.tsのOBJECTIVE_BY_PHASE参照）、部屋ごとに個別設定する必要はない。
  // セーブ必須待ちのフェーズでは、目的の代わりに操作ガイド（MANDATORY_SAVE_GUIDE_TEXT）を表示する。
  public updateGamePhaseText(): void {
    const phase = getGamePhase(this);
    this.gamePhaseText.setText(`phase: ${phase}`);
    this.updateDistortionWaveText();
    if (isMovementLocked(phase)) {
      this.objectiveText.setText(getMovementLockedGuideText(phase));
      return;
    }
    const objective = getObjectiveForPhase(phase);
    this.objectiveText.setText(objective ? `目的：${objective}` : "");
  }

  // デバッグ用の操作モード表示を、今の状態から計算して更新する。毎フレーム呼んでも軽い処理のみ。
  private updateInteractionModeText(): void {
    let mode: string;
    if (this.isGameOver) {
      mode = "gameOver";
    } else if (this.isCutsceneLocked) {
      mode = "cutscene";
    } else if (this.isMenuOpen) {
      mode = "menu";
    } else if (this.activeDialogue) {
      mode = "dialogue";
    } else if (this.isBeingChased) {
      mode = "chased";
    } else {
      mode = "free";
    }
    this.interactionModeText.setText(`mode: ${mode}`);
  }

  // セーブ。mechanics.mdの「セーブ／ロードは不可逆な負荷」という設計案の数値を仮に動かす。
  // 歪曲波を増やしたあとの状態をスナップショットとして保存する（セーブという行為自体が
  // 干渉として歪曲波を増やすため、増えた後の値を保存するのが正しい＝docs/mechanics.md 1章）。
  private save(): void {
    addDistortionWave(this, SAVE_INCREMENT);
    this.updateDistortionWaveText();
    saveSnapshot(this, this.playerGridX, this.playerGridY);
    // 「（セーブした）」のメッセージを閉じた後にonSaveCompleted()を呼ぶ。セーブ待ちイベントの
    // 続きの会話が、このメッセージに割り込んで上書きしてしまわないようにするため。
    this.showSingleMessage("ミライ", "mirai", "（セーブした）", () => {
      this.onSaveCompleted();
    });
  }

  // セーブが完了するたびに呼ばれるフック。各部屋（BaseGameplaySceneのサブクラス）で
  // オーバーライドして、「セーブを実行するまで会話が進まない」イベントの続きを始める
  // などに使う。例：TimeLabSceneでchapter1.mdシーン3のセーブ待ちイベントを進める。
  protected onSaveCompleted(): void {
    // デフォルトでは何もしない
  }

  // セーブ必須イベント（isMovementLocked対象のフェーズ）の続きの会話が終わり、
  // 次のフェーズへ進めた直後に呼ぶ。save()で保存したスナップショットのgamePhaseは
  // 「セーブを実行した時点（まだセーブ待ちのフェーズ）」のままなので、そのままでは
  // 「セーブ必須イベントを乗り越えた直後にゲームオーバー→ロードすると、また同じ
  // セーブ待ちに戻ってセーブを繰り返し求められる」という不自然な体験になる。
  // 歪曲波を追加で増やさず（二重課金を避ける）、現在の状態（進んだ後のgamePhase含む）で
  // 静かにスナップショットを上書きすることで、以後のロードは「イベントを乗り越えた直後」
  // に戻るようにする。
  public refreshSaveSnapshotAfterMandatoryEvent(): void {
    if (!hasSaveSnapshot(this)) {
      return; // そもそもセーブが無ければ何もしない
    }
    saveSnapshot(this, this.playerGridX, this.playerGridY);
  }

  // 会話ウィンドウを使って、1行だけのメッセージを表示する（調べる物・セーブなど、会話にならない反応に使う）。
  // onDialogueEndを渡すと、このメッセージが閉じられた（プレイヤーがZキーで進めた）ときに呼ばれる。
  private showSingleMessage(
    speakerName: string,
    portraitKey: string,
    text: string,
    onDialogueEnd?: () => void,
  ): void {
    this.startEventDialogue([{ speakerName, portraitKey, text }], onDialogueEnd);
  }

  // 会話ウィンドウを使って、複数行の会話を開始する（NPCとの会話ではなく、ゲーム開始時の第一声のような
  // 「部屋に入った瞬間に自動で始まる演出」用）。update()の通常の会話進行（activeDialogueを見て
  // 次の行へ進める処理）にそのまま乗る。onDialogueEndを渡すと、会話が最後まで終わったときに呼ばれる。
  public startEventDialogue(
    lines: DialogueLine[],
    onDialogueEnd?: () => void,
  ): void {
    this.activeDialogue = new DialogueSession(lines);
    this.activeDialogueNpc = null;
    this.onEventDialogueEnd = onDialogueEnd ?? null;
    this.showDialogueWindow();
    this.renderCurrentDialogueLine();
  }

  /**
   * 影が「帳」を展開し、ミライ以外の生命体を一時的に干渉の外へ置く演出（docs/enemies.md参照）。
   * 同室のNPCを画面上から一時的に隠し、画面全体を薄暗くする。最初の敵が出現したときに呼ぶ。
   */
  private enterChasingMode(): void {
    this.npcs.forEach((npc) => {
      npc.sprite.setVisible(false);
      npc.nameText.setVisible(false);
    });
    this.chaseOverlay.setVisible(true);
  }

  // 帳が解除され、NPC・画面の明るさを元に戻す。敵が1体もいなくなったときに呼ぶ。
  // 「影」カテゴリの最初の記憶（shadow-1）は、ここでは解放しない。初遭遇イベントでは
  // 逃げ切った直後に何度も部屋を移動するため、ここで解放すると「ユウジに報告する前に
  // 影の記憶が見える」という台本と食い違う体験になる。実際の解放は、初遭遇後ユウジへの
  // 報告会話を終えたタイミングで行う（chapter1YujiReport.ts参照）。
  private exitChasingMode(): void {
    this.npcs.forEach((npc) => {
      npc.sprite.setVisible(true);
      npc.nameText.setVisible(true);
    });
    this.chaseOverlay.setVisible(false);
  }

  // 「影」カテゴリの指定した記憶が未解放なら解放し、トーストを表示する。初めて解放する記憶のみ
  // 通知する（既に解放済みの場合は何もしない）。chapter1YujiReport.ts等、ストーリー進行の節目で
  // 影の記憶を解放するイベント側から呼ぶ想定。
  public unlockShadowMemoryIfNeeded(entryId: string): void {
    if (!isMemoryUnlocked(this, "shadow", entryId)) {
      unlockMemory(this, "shadow", entryId);
      this.showMemoryUnlockToast(getMemoryUnlockToastText("shadow", entryId));
    }
  }

  // 敵（黒い影）を1体追加で出現させる。プレイヤーから少し離れたランダムな位置に置き、
  // update()側で毎フレーム少しずつプレイヤーに近づけていく。歪曲波の蓄積量に応じて複数回呼ばれ、
  // 同時に複数体出現することがある（getTargetEnemyCount参照）。
  private spawnEnemy(): void {
    const angle = Math.random() * Math.PI * 2;
    const spawnDistancePx = TILE_SIZE_PX * 4;
    const spawnPosition = calculateEnemySpawnPosition(
      { x: this.player.x, y: this.player.y },
      angle,
      spawnDistancePx,
    );
    this.spawnEnemyAtPixelPosition(spawnPosition.x, spawnPosition.y);
  }

  // 敵（黒い影）を1体、指定したピクセル座標に出現させる。spawnEnemy()・
  // spawnScriptedEnemyAtGrid()の両方から呼ばれる共通処理。
  private spawnEnemyAtPixelPosition(x: number, y: number): void {
    const shape = this.add.rectangle(x, y, ENEMY_SIZE_PX, ENEMY_SIZE_PX, ENEMY_COLOR);
    shape.setDepth(NAME_TEXT_DEPTH);
    this.registerWorldGameObject(shape);
    // applyUiCameraSeparation()はcreate()の最後に1回しか呼ばれないため、
    // ゲームプレイ中に動的に生成するこの敵は、UI専用カメラにも映ってしまう
    // （ズームなし・固定位置のため、画面上は「カメラに張り付いた別の影」に見える）。
    // 生成した直後に個別でignore()を呼び、メインカメラ側にだけ映すようにする。
    this.uiCamera.ignore(shape);
    this.enemies.push({ shape });
  }

  // ストーリー上決まった位置・タイミングで敵（黒い影）を1体出現させる（chapter1.mdシーン4・8のような
  // スクリプトイベント用）。歪曲波の蓄積量によらず常に出現させられる点が、歪曲波に応じた自然出現
  // （tryMove内のshouldSpawnEnemyOnMove）と異なる。帳（NPC非表示・画面暗転）の演出も合わせて行う。
  public spawnScriptedEnemyAtGrid(gridX: number, gridY: number): void {
    const isFirstEnemyThisChase = this.enemies.length === 0;
    this.spawnEnemyAtPixelPosition(this.gridToPx(gridX), this.gridToPx(gridY));
    if (isFirstEnemyThisChase) {
      this.enterChasingMode();
    }
  }

  // スクリプトイベントで出現させた敵（黒い影）を全て取り除く。chapter1.mdシーン4のように
  // 「逃げ切ったら敵が自然に消える」のではなく、ストーリーの都合で明示的に退場させたい場合に使う。
  public despawnAllEnemies(): void {
    this.enemies.forEach((enemy) => enemy.shape.destroy());
    this.enemies = [];
  }

  // 敵をプレイヤーに向けて毎フレーム少しずつ近づける。壁やタイルとの当たり判定はまだ無い仮実装。
  // 敵がプレイヤーに十分近づいたら「接触した」とみなし、ゲームオーバーにする。
  private updateEnemies(deltaMs: number): void {
    // ゲームオーバー画面が出ている間は、敵をこれ以上動かさない（止まった絵のままにする）
    if (this.isGameOver) {
      return;
    }

    const moveDistancePx = (ENEMY_MOVE_SPEED_PX_PER_SEC * deltaMs) / 1000;
    const contactDistancePx = (TILE_SIZE_PX + ENEMY_SIZE_PX) / 2;
    const player = { x: this.player.x, y: this.player.y };

    this.enemies.forEach((enemy) => {
      const result = updateEnemyPosition(
        { x: enemy.shape.x, y: enemy.shape.y },
        player,
        moveDistancePx,
        contactDistancePx,
      );
      if (result.touchedPlayer) {
        this.triggerGameOver();
        return;
      }
      enemy.shape.setPosition(result.position.x, result.position.y);
    });
  }

  // 指定方向への1マス移動を試みる。障害物があれば移動せず、向きだけ変える。扉のマスに乗ったら部屋を切り替える。
  private tryMove(direction: Direction): void {
    const { dx, dy } = DIRECTION_VECTORS[direction];
    const targetGridX = this.playerGridX + dx;
    const targetGridY = this.playerGridY + dy;

    if (this.blockedTiles.has(this.tileKey(targetGridX, targetGridY))) {
      this.stopPlayerWalkAnimation(); // 向きだけ変わって移動しない場合は、立ち止まった見た目に戻す
      return; // 障害物があるので移動しない（向きの変更はすでに済んでいる）
    }

    this.isMoving = true;
    this.updatePlayerWalkAnimation(direction);
    this.playerGridX = targetGridX;
    this.playerGridY = targetGridY;

    addDistortionWave(this, MOVE_INCREMENT);
    this.updateDistortionWaveText();

    // 歪曲波が閾値を超えている間、移動するたびに一定確率で敵（黒い影）の出現イベントが起きる。
    // 起きたときは、歪曲波の蓄積量に応じた目標数（getTargetEnemyCount）に足りない分を
    // 一括で出現させる。複数体増えるときにタイミングがばらけず、同時に出現する。
    const shortfall = getTargetEnemyCount(this) - this.enemies.length;
    if (shortfall > 0 && shouldSpawnEnemyOnMove(this)) {
      const isFirstEnemyThisChase = this.enemies.length === 0;
      for (let i = 0; i < shortfall; i++) {
        this.spawnEnemy();
      }
      if (isFirstEnemyThisChase) {
        this.enterChasingMode();
      }
    }

    this.tweens.add({
      targets: this.player,
      x: this.gridToPx(targetGridX),
      y: this.characterFootPx(targetGridY),
      duration: MOVE_DURATION_MS,
      onUpdate: () => this.updatePlayerDepth(),
      onComplete: () => {
        this.isMoving = false;
        // 移動キーが押されたままなら、次のupdate()ですぐにtryMove()が呼ばれ歩行が続く。
        // 離されていれば、ここで立ち止まった見た目に戻す。
        if (!this.getPressedDirection()) {
          this.stopPlayerWalkAnimation();
        }
        this.updatePlayerDepth();
        const hasEnteredDoor = this.checkDoor(targetGridX, targetGridY);
        const shouldExamine = this.hasPendingExamine;
        this.hasPendingExamine = false;
        if (shouldExamine && !hasEnteredDoor && !this.activeDialogue && !this.isGameOver) {
          this.stopPlayerWalkAnimation();
          this.examine();
        }
      },
    });
  }

  // 移動先が扉のマスなら、Phaser.Scene.start()で別の部屋のシーンへ遷移する。
  // 第2引数のオブジェクトは遷移先シーンのcreate()に渡され、出現位置として使われる。
  private checkDoor(gridX: number, gridY: number): boolean {
    const door = this.doors.find(
      (d) => d.gridX === gridX && d.gridY === gridY,
    );
    if (door) {
      this.scene.start(door.targetSceneKey, {
        spawnGridX: door.spawnGridX,
        spawnGridY: door.spawnGridY,
        facingDirection: door.facing ?? this.facingDirection,
      });
      return true;
    }
    this.checkTriggerZone(gridX, gridY);
    return false;
  }

  // 移動先がトリガーゾーンの範囲内で、まだ発火していなければonEnterを呼ぶ（addTriggerZone参照）。
  private checkTriggerZone(gridX: number, gridY: number): void {
    const zone = this.triggerZones.find((z) => {
      if (z.hasFired) {
        return false;
      }
      if (z.minGridX !== undefined && gridX < z.minGridX) return false;
      if (z.maxGridX !== undefined && gridX > z.maxGridX) return false;
      if (z.minGridY !== undefined && gridY < z.minGridY) return false;
      if (z.maxGridY !== undefined && gridY > z.maxGridY) return false;
      return true;
    });
    if (zone) {
      zone.hasFired = true;
      zone.onEnter();
    }
  }

  // トリガーゾーンを矩形範囲に登録するヘルパー。プレイヤーがその範囲内のどこかのマスに
  // 足を踏み入れた瞬間、1回だけonEnterを呼ぶ（chapter1.mdシーン4・8のような「十字廊下の奥まで
  // 進んだら影が現れる」といった、位置をきっかけにしたイベント発火に使う）。
  // 扉と違い障害物化・部屋移動はしない。
  //
  // range.minGridX/maxGridX/minGridY/maxGridYはそれぞれ省略可能（省略した軸は無制限）。
  // 例：{ minGridX: centerX + 2 } なら「X座標がcenterX+2以上のどこでも」発火する
  // （1マスだけに限定したい場合は、range.minGridXとrange.maxGridXに同じ値を渡す）。
  protected addTriggerZone(
    range: { minGridX?: number; maxGridX?: number; minGridY?: number; maxGridY?: number },
    onEnter: () => void,
  ): void {
    this.triggerZones.push({ ...range, onEnter, hasFired: false });
  }

  // プレイヤーが向いている方向の正面1マスを調べる。NPCがいれば話しかけ、いなければ物を調べる。
  private examine(): void {
    // 影に追われている間は、NPCとの会話も物を調べる余裕もない（逃げるのに専念させる）
    if (this.isBeingChased) {
      return;
    }

    const { dx, dy } = DIRECTION_VECTORS[this.facingDirection];
    const targetGridX = this.playerGridX + dx;
    const targetGridY = this.playerGridY + dy;

    const npc = this.npcs.find(
      (n) => n.gridX === targetGridX && n.gridY === targetGridY,
    );
    if (npc) {
      // NPCの訪問回数はregistry（部屋を出入りしても消えない）で管理する。
      // 配列の末尾まで来たら、以降はずっと最後の会話セットを繰り返す
      const visitCount = getNpcVisitCount(this, npc.npcKey);
      const setIndex = resolveLineSetIndex(visitCount, npc.lineSets.length);
      this.activeDialogue = new DialogueSession(npc.lineSets[setIndex]);
      this.activeDialogueNpc = npc;
      incrementNpcVisitCount(this, npc.npcKey);
      this.showDialogueWindow();
      this.renderCurrentDialogueLine();
      return;
    }

    const target = findByInteraction(this.examinables, {
      gridX: this.playerGridX,
      gridY: this.playerGridY,
      facing: this.facingDirection,
    });
    if (target) {
      // 配列の末尾まで来たら、以降はずっと最後の文を繰り返す
      const messageIndex = resolveLineSetIndex(target.visitCount, target.messages.length);
      this.showSingleMessage("ミライ", "mirai", target.messages[messageIndex]);
      target.visitCount += 1;
    }
  }
}
