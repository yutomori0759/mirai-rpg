import { BaseGameplayScene, Npc } from "./BaseGameplayScene";
import { SHARED_SPACE } from "./roomLayouts";
import { getNpcVisitCount } from "../systems/npcVisits";
import { getGamePhase } from "../phase/gamePhase";
import { getPresencePhase } from "../systems/chapter4Progress";
import { getRoomPresenceIfPresent, StaffCharacter } from "../phase/characterPresence";
import { runChapter1MorningMeeting } from "../events/chapter1MorningMeeting";
import { runChapter2EmergencyMeeting } from "../events/chapter2EmergencyMeeting";
import { continueChapter2Daytime } from "../events/chapter2Daytime";
import { runChapter2EveningMeeting } from "../events/chapter2EveningMeeting";
import { CHAPTER3_TUTORIAL_PENDING_KEY, runChapter2MorningReport } from "../events/chapter2MorningReport";
import { notifications } from "../systems/ui/notifications";
import { runChapter3LoopMeeting } from "../events/chapter3Loop";
import { runChapter4LoopMeeting, runChapter4OpeningMeeting } from "../events/chapter4";
import { CHAPTER3_TUTORIAL_LINES } from "../events/chapter3Dialogues";
import { getSharedRequiredCount } from "../systems/chapter3Progress";
import { getRoomLayout, preloadRoomAssets, RoomLayout } from "./roomAssets";

const OUTSIDE_ROOM_COLOR = "#100f1e";

type SharedSpaceLayout = RoomLayout & {
  cast: { key: StaffCharacter; label: string; pos: [number, number] }[];
  meeting: { table: [number, number] };
};

// 誰の会話を最後まで読み終えたら、どの知識フラグが解放されるかの割り当て。
// タダユキ→博士の研究室の話（職員）、ナオキ→空間制御の話（実験）、サエ→昔の地球の話（この世界）。

/**
 * 共有スペース：chapter1.mdの「共有スペース」に相当する部屋。マップ全体の中心。
 * 研究員との朝の会話、テーブル、コーヒーメーカー、古い新聞を置く。
 * 上の扉で北廊下、下の扉で南廊下、右の扉で東廊下へつながる。
 */
export class SharedSpaceScene extends BaseGameplayScene {
  // テーブル（5×2マス）の上辺中央のマス座標。buildRoom()で設定し、朝の会議イベント（events/chapter1MorningMeeting.ts）に渡す。
  private deskGridX = 0;
  private deskGridY = 0;

  constructor() {
    super("SharedSpaceScene");
  }

  preload(): void {
    this.loadMiraiTextures();
    preloadRoomAssets(this, "shared");
    this.load.image("tadayuki", "assets/placeholder/characters/tadayuki/tadayuki.png");
    this.load.image("sae", "assets/placeholder/characters/sae/sae.png");
    this.load.image("yuji", "assets/placeholder/characters/yuji/yuji.png");
    this.load.image("naoki", "assets/placeholder/characters/naoki/naoki.png");
    this.load.image("hikari", "assets/placeholder/characters/hikari/hikari.png");
  }

  protected buildRoom(): void {
    this.registerUiGameObject(
      this.add
        .text(
          16,
          16,
          "矢印キー/WASDで移動　Zで調べる・話す　Enterでメニュー（共有スペース）",
          { fontSize: "16px", color: "#ffffff", backgroundColor: "#000000a0" },
        )
        .setScrollFactor(0),
    );

    const layout = getRoomLayout<SharedSpaceLayout>(this, "shared");
    const { x: gx, y: gy } = SHARED_SPACE;
    this.buildLayoutRoom(SHARED_SPACE, "shared", layout, OUTSIDE_ROOM_COLOR);

    const [tableX, tableY] = layout.meeting.table;
    this.deskGridX = gx + tableX;
    this.deskGridY = gy + tableY;

    // NPC：朝の全員集合（chapter1.mdシーン2「共有スペース」の初回会話・再会話から引用）。
    // 各フェーズで実際にここにいるか、いる場合の会話データ・記憶解放先は、
    // phase/characterPresence.tsのCHARACTER_PRESENCE_BY_PHASEで一元管理している
    // （chapter1_morningの間だけ配置され、会議イベント（chapter1MorningMeeting.ts）が終わると
    // 5人はそれぞれの研究場所へ散る）。
    for (const { key, label, pos: [x, y] } of layout.cast) {
      const location = getRoomPresenceIfPresent(getPresencePhase(this), key, this.scene.key, getSharedRequiredCount(this));
      if (location) {
        this.addNpc(gx + x, gy + y, key, label, location.lineSets, location.unlocksMemory);
      }
    }

    this.addLinkedDoors("shared");

    // プレイヤーの初期位置（他の部屋から来ていない場合に使う）
    const [spawnX, spawnY] = layout.spawn;
    this.setPlayerStart(gx + spawnX, gy + spawnY);
    this.player = this.createPlayerSprite();
  }

  // chapter2_morning（chapter1_corneredからの初回完全巻き戻し直後）に共有スペースへ入ってきた
  // 瞬間、chapter2.mdシーン2〜9の緊急会議を自動で始める（chapter2EmergencyMeeting.ts参照）。
  // 二重発火防止として、会議終了時にchapter2_morning_meeting_doneへ進める。
  // chapter2.mdシーン10〜13のうち、共有スペースが舞台になる場面もここで始める。
  protected onRoomReady(): void {
    const phase = getGamePhase(this);
    if (phase === "chapter2_morning") {
      runChapter2EmergencyMeeting(this, this.deskGridX, this.deskGridY);
      return;
    }
    if (phase === "chapter2_morning_meeting_done") {
      continueChapter2Daytime(this, "shared");
      return;
    }
    if (phase === "chapter2_evening_meeting") {
      runChapter2EveningMeeting(this, this.deskGridX, this.deskGridY);
      return;
    }
    if (phase === "chapter2_next_morning") {
      runChapter2MorningReport(this, this.deskGridX, this.deskGridY);
      return;
    }
    if (phase === "chapter3_loop_return") {
      runChapter3LoopMeeting(this, this.deskGridX, this.deskGridY);
      return;
    }
    if (phase === "chapter4_loop_return") {
      runChapter4LoopMeeting(this, this.deskGridX, this.deskGridY);
      return;
    }
    // 通常は、チャプター3の会議から部屋を移らずに続く。この部屋がこのフェーズで始まるのは、?debugPhase=chapter4_meetingで起動したときだけ。
    if (phase === "chapter4_meeting") {
      runChapter4OpeningMeeting(this, this.deskGridX, this.deskGridY);
      return;
    }
    const showsTutorial = this.registry.get(CHAPTER3_TUTORIAL_PENDING_KEY) === true;
    const queue = notifications(this);
    if (showsTutorial) {
      this.registry.remove(CHAPTER3_TUTORIAL_PENDING_KEY);
      queue.hold(true);
    }
    this.fadeOutWhiteFlash(() => {
      if (showsTutorial) {
        this.startEventDialogue(CHAPTER3_TUTORIAL_LINES, () => queue.hold(false));
      }
    });
  }

  // NPCとの会話が終わるたびに呼ばれる。5人全員と1回以上会話済みなら朝の会議イベント（chapter1MorningMeeting）を始める。
  protected onNpcDialogueEnd(_npc: Npc): void {
    if (getGamePhase(this) !== "chapter1_morning") {
      return; // chapter1_morning以外（会議済み、または別のフェーズ）では何もしない
    }
    if (!this.haveAllFiveTalkedAtLeastOnce()) {
      return;
    }
    runChapter1MorningMeeting(this, this.deskGridX, this.deskGridY);
  }

  // タダユキ・サエ・ユウジ・ナオキ・ヒカリの5人全員が、1回以上会話済みかどうかを判定する。
  private haveAllFiveTalkedAtLeastOnce(): boolean {
    const names = ["タダユキ", "サエ", "ユウジ", "ナオキ", "ヒカリ"];
    return names.every((name) => getNpcVisitCount(this, `${this.scene.key}:${name}`) >= 1);
  }
}
