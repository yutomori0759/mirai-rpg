import { BaseGameplayScene, Npc } from "./BaseGameplayScene";
import { DialogueLine } from "../systems/dialogue";
import { getNpcVisitCount } from "../systems/npcVisits";
import { getGamePhase } from "../systems/gamePhase";
import { runDay01MorningMeeting } from "../events/day01MorningMeeting";
import {
  SHARED_SPACE,
  SPAWN_IN_NORTH_CORRIDOR_FROM_SHARED_SPACE,
  SPAWN_IN_SOUTH_CORRIDOR_FROM_SHARED_SPACE,
} from "./roomLayouts";

// 誰の会話を最後まで読み終えたら、どの知識フラグが解放されるかの割り当て。
// タダユキ→博士の研究室の話（職員）、ナオキ→空間制御の話（実験）、サエ→昔の地球の話（この世界）。

// day1.mdシーン2「共有スペース」の初回会話・再会話をそのまま再現する。
// ミライの発言も含めて1つの会話として進める。
// _LINE_SETSは2次元配列：[0]が初回会話、[1]が2回目以降（再会話）の会話。
// 2回目以降に話しかけたときは、配列の末尾（＝再会話）がそのまま繰り返される。

const TADAYUKI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "タダユキさん、おはよう！" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "おはよう、ミライ。今日も元気だね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "何読んでるの？" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "博士が残した昔の新聞だよ" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "博士って、本当に何でも取っておくよね" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "そうだね。片付けは、あまり得意ではなかったから" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "あはは！ タダユキさんは整理整頓得意なのにね" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "……博士の研究室を見れば、まだまだだと思うよ" },
  ],
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "博士の研究室、今日も入るの？" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "ええ。まだ読み解けていない記録が山ほどあるからね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "博士、難しいことばっかり書くんだね" },
    { speakerName: "タダユキ", portraitKey: "tadayuki", text: "書いていれば、まだいい方かな" },
  ],
];

const SAE_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "サエさん、おはよー！" },
    { speakerName: "サエ", portraitKey: "sae", text: "おはよう、ミライ。今日も元気ね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "今日もいい天気かな？" },
    { speakerName: "サエ", portraitKey: "sae", text: "ふふ。地下にいると、天気は分からないわね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "そっかあ。私、本物の青空って見たことないんだよね" },
    { speakerName: "サエ", portraitKey: "sae", text: "……いつか見られるといいわね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "うん！ 私がちゃんと時間を戻せるようになったら、みんなで昔の地球に行こうよ！" },
    { speakerName: "サエ", portraitKey: "sae", text: "昔の地球に？" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "そう！ 青空の下でピクニックするの！" },
    { speakerName: "サエ", portraitKey: "sae", text: "……それは素敵ね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "サエさんも来てね！" },
    { speakerName: "サエ", portraitKey: "sae", text: "もちろんよ" },
  ],
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ピクニックって何持っていくの？" },
    { speakerName: "サエ", portraitKey: "sae", text: "そうねえ。お弁当と、温かい飲み物かしら" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "私はお菓子！" },
    { speakerName: "サエ", portraitKey: "sae", text: "ふふ。それも忘れずにね" },
  ],
];

const YUJI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ユウジさん、おはよう！" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "おはようございます" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "何読んでるの？" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "昨日の試作品の測定記録です" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "何か壊れちゃった？" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "いいえ。正常に動いています" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "じゃあ、もう完成じゃない？" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "同じ動作を百回繰り返したところ、一回だけ応答が〇・〇二秒遅れました" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "……それ、分かるの？" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "測れば分かります" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "そうじゃなくて！ 気になるの？" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "はい。原因が分からないので" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "……ユウジさんって、そういうところあるよね" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "どういうところでしょうか" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "そういうところ！" },
  ],
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ユウジさんって、いつ休んでるの？" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "適切な周期で休息を取っています" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "そうじゃなくて、遊んだりとか！" },
    { speakerName: "ユウジ", portraitKey: "yuji", text: "機器の調整は好きですよ" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "それ仕事じゃない？" },
  ],
];

const NAOKI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ナオキ、おはよ！" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "おっす！ ミライ、ちょっと聞いてくれよ" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "なになに？" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "昨日アップグレードした身体拡張、マジですごいんだって！" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "またその話？" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "ミライ、昨日もずっと聞かされたんだよ" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "ずっとじゃないって！ せいぜい20分！" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "長いよ！" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "あ、そうだ。今日、俺の研究室は実験中だから入らないでね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "えー、また？" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "空間制御って危ないんだって。安全第一！" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "はーい" },
  ],
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "その新しい拡張、何ができるの？" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "反応速度が上がる！" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "……前もそう言ってなかった？" },
    { speakerName: "ナオキ", portraitKey: "naoki", text: "今回は上がり方が違うの！" },
  ],
];

const HIKARI_LINE_SETS: DialogueLine[][] = [
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ヒカリ、おはよう！" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "おはよ、ミライ！" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "今日も一緒に研究？" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "もちろん。いつものテスト、よろしくね！" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "今日こそ何か起きたりして！" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "あはは。そうだったら嬉しいけどね" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "私、頑張るよ！" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "知ってる！ じゃ、あとで研究室でね" },
  ],
  [
    { speakerName: "ミライ", portraitKey: "mirai", text: "ねえ、今日のテストが終わったら何する？" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "データ整理かなあ。……あ、あと休憩のおやつ決めたい" },
    { speakerName: "ミライ", portraitKey: "mirai", text: "そっちが大事そう！" },
    { speakerName: "ヒカリ", portraitKey: "hikari", text: "大事だよ？" },
  ],
];

/**
 * 共有スペース：day1.mdの「共有スペース」に相当する部屋。マップ全体の中心。
 * 研究員との朝の会話、テーブル、コーヒーメーカー、古い新聞を置く。
 * 上の扉で北廊下、下の扉で南廊下へつながる。
 */
export class SharedSpaceScene extends BaseGameplayScene {
  // テーブル（2x2マス）の左上のマス座標。buildRoom()で設定し、朝の会議イベント（events/day01MorningMeeting.ts）に渡す。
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
          "矢印キー/WASDで移動　Zで調べる・話す　Xでセーブ　Enterでメニュー（共有スペース）",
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

    // 調べられる物：コーヒーメーカーと古い新聞（day1.mdの共有スペースから引用）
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

    // NPC：朝の全員集合（day1.mdシーン2「共有スペース」の初回会話・再会話から引用）
    // 1回目の会話を最後まで読むと、対応する記憶（メニューの「記憶」）が解放される。
    // 各人物の1番目（年齢・立場の概要）はゲーム開始時点で既に解放済み（initiallyUnlocked）のため、
    // ここでは2番目（day1.mdシーン2相当の人物像）の記憶を解放先にしている。
    // TODO: 記憶データ（systems/memory.ts）は仮実装のため、どの会話がどの記憶を解放するかは暫定の対応。
    this.addNpc(gx + 2, deskGridY - 2, "tadayuki", "タダユキ", TADAYUKI_LINE_SETS, {
      category: "staff",
      entryId: "tadayuki-2",
    });
    this.addNpc(gx + widthInTiles - 3, deskGridY - 2, "sae", "サエ", SAE_LINE_SETS, {
      category: "staff",
      entryId: "sae-2",
    });
    this.addNpc(gx + 2, deskGridY + 2, "yuji", "ユウジ", YUJI_LINE_SETS, {
      category: "staff",
      entryId: "yuji-2",
    });
    this.addNpc(gx + widthInTiles - 3, deskGridY + 2, "naoki", "ナオキ", NAOKI_LINE_SETS, {
      category: "staff",
      entryId: "naoki-2",
    });
    this.addNpc(deskGridX + 3, deskGridY, "hikari", "ヒカリ", HIKARI_LINE_SETS, {
      category: "staff",
      entryId: "hikari-2",
    });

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

  // NPCとの会話が終わるたびに呼ばれる。5人全員と1回以上会話済みなら朝の会議イベント（day01MorningMeeting）を始める。
  protected onNpcDialogueEnd(_npc: Npc): void {
    if (getGamePhase(this) !== "day01_morning") {
      return; // day01_morning以外（会議済み、または別のフェーズ）では何もしない
    }
    if (!this.haveAllFiveTalkedAtLeastOnce()) {
      return;
    }
    runDay01MorningMeeting(this, this.deskGridX, this.deskGridY);
  }

  // タダユキ・サエ・ユウジ・ナオキ・ヒカリの5人全員が、1回以上会話済みかどうかを判定する。
  private haveAllFiveTalkedAtLeastOnce(): boolean {
    const names = ["タダユキ", "サエ", "ユウジ", "ナオキ", "ヒカリ"];
    return names.every((name) => getNpcVisitCount(this, `${this.scene.key}:${name}`) >= 1);
  }
}
