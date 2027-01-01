import { DialogueLine } from "../systems/dialogue";
import {
  AFTER_DAY02_MEETING_NAOKI_LINE_SETS,
  AFTER_DAY02_MEETING_SAE_LINE_SETS,
  AFTER_DAY02_MEETING_TADAYUKI_LINE_SETS,
  AFTER_DAY02_MEETING_YUJI_LINE_SETS,
  AFTER_MEETING_HIKARI_LINE_SETS,
  BEFORE_CAPTURE_HIKARI_LINE_SETS,
  AFTER_DAY02_MEETING_HIKARI_LINE_SETS,
  AFTER_MEETING_NAOKI_LINE_SETS,
  AFTER_MEETING_SAE_LINE_SETS,
  AFTER_MEETING_TADAYUKI_LINE_SETS,
  AFTER_MEETING_YUJI_LINE_SETS,
  CHAPTER3_MORNING_HIKARI_LINE_SETS,
  CHAPTER3_SHARED_ONE_HIKARI_LINE_SETS,
  CHAPTER3_SHARED_ONE_NAOKI_LINE_SETS,
  CHAPTER3_SHARED_ONE_SAE_LINE_SETS,
  CHAPTER3_SHARED_ONE_TADAYUKI_LINE_SETS,
  CHAPTER3_SHARED_ONE_YUJI_LINE_SETS,
  CHAPTER3_SHARED_TWO_HIKARI_LINE_SETS,
  CHAPTER3_SHARED_TWO_NAOKI_LINE_SETS,
  CHAPTER3_SHARED_TWO_SAE_LINE_SETS,
  CHAPTER3_SHARED_TWO_TADAYUKI_LINE_SETS,
  CHAPTER3_SHARED_TWO_YUJI_LINE_SETS,
  CHAPTER4_NAOKI_LINE_SETS,
  CHAPTER4_SAE_LINE_SETS,
  CHAPTER4_TADAYUKI_LINE_SETS,
  CHAPTER4_YUJI_LINE_SETS,
  DAY02_MORNING_HIKARI_LINE_SETS,
  DAY02_MORNING_NAOKI_LINE_SETS,
  DAY02_MORNING_SAE_LINE_SETS,
  DAY02_MORNING_TADAYUKI_LINE_SETS,
  DAY02_MORNING_YUJI_LINE_SETS,
  MORNING_HIKARI_LINE_SETS,
  MORNING_NAOKI_LINE_SETS,
  MORNING_SAE_LINE_SETS,
  MORNING_TADAYUKI_LINE_SETS,
  MORNING_YUJI_LINE_SETS,
} from "./characterDialogues";
import { GamePhase } from "./gamePhase";

// chapter1.mdの5人の職員。記憶システムのStaffMember（博士・ミライ自身も含む7種）とは別に、
// 「研究所で動き回る職員」だけを指す型として定義する。
export type StaffCharacter = "tadayuki" | "sae" | "yuji" | "naoki" | "hikari";

export const ALL_STAFF_CHARACTERS: StaffCharacter[] = ["tadayuki", "sae", "yuji", "naoki", "hikari"];

// 各キャラが「今どこにいるか」を表す。
// room：具体的な部屋（シーンキー）に実在し、NPCとして配置されるべき状態。
//   そのシーンにプレイヤーが実際に入れるかどうか（施錠・通路封鎖等）は別の話で、
//   ここではストーリー上の「居場所」だけを表す。
//   lineSetsは、そのフェーズでこのキャラに話しかけたときの会話データ（話しかける回数ごとに
//   変わる場合は複数セット、末尾まで来たら以降は最後のセットを繰り返す）。NPC座標は部屋の寸法に
//   依存する計算式のため、ここでは持たずシーン側のbuildRoom()に残す。
// accompanyingMirai：ミライと行動を共にしている最中。どの部屋にも固定NPCとしては配置せず、
//   必要な部屋でBaseGameplayScene.showCompanionSprite()等を使って見た目だけ表示する。
export type CharacterPresence =
  | {
      type: "room";
      sceneKey: string;
      lineSets: DialogueLine[][];
      unlocksMemory?: string;
    }
  | { type: "accompanyingMirai" };

function inRoom(
  sceneKey: string,
  lineSets: DialogueLine[][],
  unlocksMemory?: string,
): CharacterPresence {
  return { type: "room", sceneKey, lineSets, unlocksMemory };
}

const ACCOMPANYING: CharacterPresence = { type: "accompanyingMirai" };

// チャプター4の会議（最初の会議、ループの朝の会議、体験版の終わり）は、5人とも共有スペースに集まっている。
const CHAPTER4_ALL_IN_SHARED_SPACE: Record<StaffCharacter, CharacterPresence> = {
  tadayuki: inRoom("SharedSpaceScene", CHAPTER4_TADAYUKI_LINE_SETS),
  sae: inRoom("SharedSpaceScene", CHAPTER4_SAE_LINE_SETS),
  yuji: inRoom("SharedSpaceScene", CHAPTER4_YUJI_LINE_SETS),
  naoki: inRoom("SharedSpaceScene", CHAPTER4_NAOKI_LINE_SETS),
  hikari: inRoom("SharedSpaceScene", CHAPTER3_MORNING_HIKARI_LINE_SETS),
};

// chapter1.mdのシナリオに基づく、各フェーズでの5人の居場所。
// Record<GamePhase, ...>にしているため、GamePhaseに新しい値を追加すると、
// このテーブルに居場所を書き忘れた場合はTypeScriptの型チェックでエラーになる
// （「追加を忘れる」というミスを構造的に防ぐ）。
//
// 各フェーズの居場所の根拠：
// - opening・chapter1_morning：chapter1.mdシーン1〜2。5人とも共有スペースに集まっている。
// - chapter1_morning_meeting_done以降：chapter1.mdシーン2「朝の締め」の後、各自の持ち場へ散る
//   （タダユキ・サエ→博士の旧研究室、ユウジ→開発室、ナオキ→空間研究室、ヒカリ→時間研究室）。
//   サエは会議以降ずっとタダユキと一緒に資料整理を手伝う設定のため、chapter1.mdのシーン4〜9には
//   実質登場しない。chapter1_corridor_encounter_doneは、ミライが北廊下で影に遭遇し
//   開発室へ逃げ込んだ直後で、ユウジ自身はまだ開発室にいる（ミライが報告する前）。
// - chapter1_yuji_checking_corridor：ユウジへの報告後、確認のため北廊下へ一緒に出ている最中。
//   ミライに同行中。ヒカリはまだ時間研究室で待つ。
// - chapter1_yuji_report_done〜：ユウジはミライに同行し、時間研究室へ向かう。
// - chapter1_investigation_in_progress〜chapter1_cornered：ユウジと共に時間研究室へ戻り、ヒカリとも
//   合流した以降は、ユウジ・ヒカリの両方がミライに同行する。
// - chapter2_morning：chapter2.mdシーン1〜9。chapter1_corneredからの初回完全巻き戻し直後、5人とも
//   通常の立ち位置（共有スペース）にいる。ミライが入ってきた瞬間に緊急会議が自動で始まる
//   （chapter2EmergencyMeeting.ts参照）ため、この間の話しかけ会話は実質発生しない想定。
// - chapter2_morning_meeting_done：chapter2.mdシーン9末尾の役割分担に基づく配置。ヒカリはミライに
//   同行し、タダユキ・サエは歪曲波と観測者の整理のため博士の旧研究室、ユウジは巻き戻し先の
//   日付指定方法の確認のため開発室、ナオキは影と空間制御の関連調査のため空間研究室に留まる。
//   この間はシーン10の自動進行で、ミライとヒカリが各部屋を見て回る（話しかける操作はない）。
// - chapter2_evening_meeting・chapter2_next_morning：シーン11の夜の会議とシーン13の朝の報告。
//   5人とも共有スペースに集まる。
// - chapter2_bedtime：シーン12。夜の会議の後、5人はそれぞれの持ち場に戻っている。
// - chapter3_morning：シーン13の後、各自の持ち場で1日を始める。計測パーツを取り付けたため、
//   ヒカリは同行をやめて時間研究室に戻る。
// - chapter4_morning：chapter4.md 2.1。タダユキ・サエは共有スペースで計測データの再解析、ユウジは開発室、
//   ナオキは空間研究室。ヒカリは裏付け探しのヒント役としてミライに同行する。
export const CHARACTER_PRESENCE_BY_PHASE: Record<GamePhase, Record<StaffCharacter, CharacterPresence>> = {
  opening: {
    tadayuki: inRoom("SharedSpaceScene", MORNING_TADAYUKI_LINE_SETS),
    sae: inRoom("SharedSpaceScene", MORNING_SAE_LINE_SETS),
    yuji: inRoom("SharedSpaceScene", MORNING_YUJI_LINE_SETS),
    naoki: inRoom("SharedSpaceScene", MORNING_NAOKI_LINE_SETS),
    hikari: inRoom("SharedSpaceScene", MORNING_HIKARI_LINE_SETS),
  },
  chapter1_morning: {
    tadayuki: inRoom("SharedSpaceScene", MORNING_TADAYUKI_LINE_SETS, "tadayuki-2"),
    sae: inRoom("SharedSpaceScene", MORNING_SAE_LINE_SETS, "sae-2"),
    yuji: inRoom("SharedSpaceScene", MORNING_YUJI_LINE_SETS, "yuji-2"),
    naoki: inRoom("SharedSpaceScene", MORNING_NAOKI_LINE_SETS, "naoki-2"),
    hikari: inRoom("SharedSpaceScene", MORNING_HIKARI_LINE_SETS, "hikari-2"),
  },
  chapter1_morning_meeting_done: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: inRoom("DevRoomScene", AFTER_MEETING_YUJI_LINE_SETS),
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: inRoom("TimeLabScene", BEFORE_CAPTURE_HIKARI_LINE_SETS),
  },
  chapter1_timelab_waiting_for_save: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: inRoom("DevRoomScene", AFTER_MEETING_YUJI_LINE_SETS),
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: inRoom("TimeLabScene", BEFORE_CAPTURE_HIKARI_LINE_SETS),
  },
  chapter1_timelab_done: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: inRoom("DevRoomScene", AFTER_MEETING_YUJI_LINE_SETS),
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: inRoom("TimeLabScene", AFTER_MEETING_HIKARI_LINE_SETS),
  },
  chapter1_corridor_encounter_done: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: inRoom("DevRoomScene", AFTER_MEETING_YUJI_LINE_SETS),
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: inRoom("TimeLabScene", AFTER_MEETING_HIKARI_LINE_SETS),
  },
  chapter1_yuji_checking_corridor: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: ACCOMPANYING,
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: inRoom("TimeLabScene", AFTER_MEETING_HIKARI_LINE_SETS),
  },
  chapter1_yuji_report_done: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: ACCOMPANYING,
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: inRoom("TimeLabScene", AFTER_MEETING_HIKARI_LINE_SETS),
  },
  chapter1_investigation_in_progress: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: ACCOMPANYING,
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: ACCOMPANYING,
  },
  chapter1_investigation_waiting_for_save: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: ACCOMPANYING,
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: ACCOMPANYING,
  },
  chapter1_investigation_done: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: ACCOMPANYING,
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: ACCOMPANYING,
  },
  chapter1_hikari_change_noticed: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: ACCOMPANYING,
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: ACCOMPANYING,
  },
  chapter1_cornered: {
    tadayuki: inRoom("OldLabScene", AFTER_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_MEETING_SAE_LINE_SETS),
    yuji: ACCOMPANYING,
    naoki: inRoom("SpaceLabScene", AFTER_MEETING_NAOKI_LINE_SETS),
    hikari: ACCOMPANYING,
  },
  chapter2_morning: {
    tadayuki: inRoom("SharedSpaceScene", DAY02_MORNING_TADAYUKI_LINE_SETS),
    sae: inRoom("SharedSpaceScene", DAY02_MORNING_SAE_LINE_SETS),
    yuji: inRoom("SharedSpaceScene", DAY02_MORNING_YUJI_LINE_SETS),
    naoki: inRoom("SharedSpaceScene", DAY02_MORNING_NAOKI_LINE_SETS),
    hikari: inRoom("SharedSpaceScene", DAY02_MORNING_HIKARI_LINE_SETS),
  },
  chapter2_morning_meeting_done: {
    tadayuki: inRoom("OldLabScene", AFTER_DAY02_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_DAY02_MEETING_SAE_LINE_SETS),
    yuji: inRoom("DevRoomScene", AFTER_DAY02_MEETING_YUJI_LINE_SETS),
    naoki: inRoom("SpaceLabScene", AFTER_DAY02_MEETING_NAOKI_LINE_SETS),
    hikari: ACCOMPANYING,
  },
  chapter2_evening_meeting: {
    tadayuki: inRoom("SharedSpaceScene", AFTER_DAY02_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("SharedSpaceScene", AFTER_DAY02_MEETING_SAE_LINE_SETS),
    yuji: inRoom("SharedSpaceScene", AFTER_DAY02_MEETING_YUJI_LINE_SETS),
    naoki: inRoom("SharedSpaceScene", AFTER_DAY02_MEETING_NAOKI_LINE_SETS),
    hikari: inRoom("SharedSpaceScene", AFTER_DAY02_MEETING_HIKARI_LINE_SETS),
  },
  chapter2_bedtime: {
    tadayuki: inRoom("OldLabScene", AFTER_DAY02_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_DAY02_MEETING_SAE_LINE_SETS),
    yuji: inRoom("DevRoomScene", AFTER_DAY02_MEETING_YUJI_LINE_SETS),
    naoki: inRoom("SpaceLabScene", AFTER_DAY02_MEETING_NAOKI_LINE_SETS),
    hikari: inRoom("TimeLabScene", AFTER_DAY02_MEETING_HIKARI_LINE_SETS),
  },
  chapter2_next_morning: {
    tadayuki: inRoom("SharedSpaceScene", AFTER_DAY02_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("SharedSpaceScene", AFTER_DAY02_MEETING_SAE_LINE_SETS),
    yuji: inRoom("SharedSpaceScene", AFTER_DAY02_MEETING_YUJI_LINE_SETS),
    naoki: inRoom("SharedSpaceScene", AFTER_DAY02_MEETING_NAOKI_LINE_SETS),
    hikari: inRoom("SharedSpaceScene", AFTER_DAY02_MEETING_HIKARI_LINE_SETS),
  },
  chapter3_morning: {
    tadayuki: inRoom("OldLabScene", AFTER_DAY02_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("OldLabScene", AFTER_DAY02_MEETING_SAE_LINE_SETS),
    yuji: inRoom("DevRoomScene", AFTER_DAY02_MEETING_YUJI_LINE_SETS),
    naoki: inRoom("SpaceLabScene", AFTER_DAY02_MEETING_NAOKI_LINE_SETS),
    hikari: inRoom("TimeLabScene", CHAPTER3_MORNING_HIKARI_LINE_SETS),
  },
  chapter3_loop_return: {
    tadayuki: inRoom("SharedSpaceScene", AFTER_DAY02_MEETING_TADAYUKI_LINE_SETS),
    sae: inRoom("SharedSpaceScene", AFTER_DAY02_MEETING_SAE_LINE_SETS),
    yuji: inRoom("SharedSpaceScene", AFTER_DAY02_MEETING_YUJI_LINE_SETS),
    naoki: inRoom("SharedSpaceScene", AFTER_DAY02_MEETING_NAOKI_LINE_SETS),
    hikari: inRoom("SharedSpaceScene", CHAPTER3_MORNING_HIKARI_LINE_SETS),
  },
  chapter4_meeting: CHAPTER4_ALL_IN_SHARED_SPACE,
  chapter4_morning: {
    tadayuki: inRoom("SharedSpaceScene", CHAPTER4_TADAYUKI_LINE_SETS),
    sae: inRoom("SharedSpaceScene", CHAPTER4_SAE_LINE_SETS),
    yuji: inRoom("DevRoomScene", CHAPTER4_YUJI_LINE_SETS),
    naoki: inRoom("SpaceLabScene", CHAPTER4_NAOKI_LINE_SETS),
    hikari: ACCOMPANYING,
  },
  chapter4_corruption_check: CHAPTER4_ALL_IN_SHARED_SPACE,
  chapter4_loop_return: CHAPTER4_ALL_IN_SHARED_SPACE,
  chapter4_demo_end: CHAPTER4_ALL_IN_SHARED_SPACE,
};

// チャプター3の自由行動では、その朝の会議で共有した必須の記憶の数（1〜2）によって配置と会話を変える。
// 1つ：サエがヒカリの時間研究室へ移り、歪曲波の記録を一緒に見直す。
// 2つ：さらにナオキが共有スペースへ移り、影が出たときにすぐ動けるよう待機する。
// 3つとも共有した場合はチャプター4へ進むため、ここでは扱わない。
const CHAPTER3_PRESENCE_BY_SHARED_COUNT: Record<1 | 2, Record<StaffCharacter, CharacterPresence>> = {
  1: {
    tadayuki: inRoom("OldLabScene", CHAPTER3_SHARED_ONE_TADAYUKI_LINE_SETS),
    sae: inRoom("TimeLabScene", CHAPTER3_SHARED_ONE_SAE_LINE_SETS),
    yuji: inRoom("DevRoomScene", CHAPTER3_SHARED_ONE_YUJI_LINE_SETS),
    naoki: inRoom("SpaceLabScene", CHAPTER3_SHARED_ONE_NAOKI_LINE_SETS),
    hikari: inRoom("TimeLabScene", CHAPTER3_SHARED_ONE_HIKARI_LINE_SETS),
  },
  2: {
    tadayuki: inRoom("OldLabScene", CHAPTER3_SHARED_TWO_TADAYUKI_LINE_SETS),
    sae: inRoom("TimeLabScene", CHAPTER3_SHARED_TWO_SAE_LINE_SETS),
    yuji: inRoom("DevRoomScene", CHAPTER3_SHARED_TWO_YUJI_LINE_SETS),
    naoki: inRoom("SharedSpaceScene", CHAPTER3_SHARED_TWO_NAOKI_LINE_SETS),
    hikari: inRoom("TimeLabScene", CHAPTER3_SHARED_TWO_HIKARI_LINE_SETS),
  },
};

export function getCharacterPresence(
  phase: GamePhase,
  character: StaffCharacter,
  sharedRequiredCount = 0,
): CharacterPresence {
  if (phase === "chapter3_morning" && (sharedRequiredCount === 1 || sharedRequiredCount === 2)) {
    return CHAPTER3_PRESENCE_BY_SHARED_COUNT[sharedRequiredCount][character];
  }
  return CHARACTER_PRESENCE_BY_PHASE[phase][character];
}

// 指定したキャラが、今このフェーズで指定した部屋（シーンキー）に実在すべきかどうか。
// 各シーンのbuildRoom()が、この関数を使ってNPCを配置するかどうかを判定する
// （sceneKeyはthis.scene.keyを渡す想定）。
export function isCharacterInRoom(phase: GamePhase, character: StaffCharacter, sceneKey: string): boolean {
  const presence = getCharacterPresence(phase, character);
  return presence.type === "room" && presence.sceneKey === sceneKey;
}

// 指定したキャラが、今このフェーズで指定した部屋に実在するなら、その配置情報（会話データ等）を返す。
// 実在しないならnullを返す。各シーンのbuildRoom()は、この関数の戻り値を使ってNPCを配置する
// （sceneKeyはthis.scene.keyを渡す想定）。
export function getRoomPresenceIfPresent(
  phase: GamePhase,
  character: StaffCharacter,
  sceneKey: string,
  sharedRequiredCount = 0,
): Extract<CharacterPresence, { type: "room" }> | null {
  const presence = getCharacterPresence(phase, character, sharedRequiredCount);
  if (presence.type === "room" && presence.sceneKey === sceneKey) {
    return presence;
  }
  return null;
}

// 指定したキャラが、今このフェーズでミライに同行中かどうか。
export function isCharacterAccompanyingMirai(phase: GamePhase, character: StaffCharacter): boolean {
  return getCharacterPresence(phase, character).type === "accompanyingMirai";
}
// ミライの後ろを歩いて付いてくる同行者。プレイヤーが操作している間も、1マス後ろを追いかける。
export type Follower = { name: string; textureKey: string };
const FOLLOWERS_BY_PHASE: Partial<Record<GamePhase, Follower[]>> = {
  chapter1_yuji_report_done: [{ name: "ユウジ", textureKey: "yuji" }],
  chapter4_morning: [{ name: "ヒカリ", textureKey: "hikari" }],
};
export function getMiraiFollowers(phase: GamePhase): Follower[] {
  return FOLLOWERS_BY_PHASE[phase] ?? [];
}
