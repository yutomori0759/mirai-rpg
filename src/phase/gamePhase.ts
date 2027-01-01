import Phaser from "phaser";
import { TIME_MACHINE_WAVE_THRESHOLD } from "../systems/gameBalance";

// ゲーム全体の進行状況（フェーズ）を表す。
// "opening"：オープニングナレーションを見ている最中。まだ自由行動はできない。
// "chapter1_morning"：チャプター1の朝、自由行動が始まった状態。時間を戻しても、このフェーズのままになる
//   （time戻しはフェーズを進めるものではなく、chapter1_morningの中で何度でも起きる想定）。
// "chapter1_morning_meeting_done"：chapter1.mdシーン2「朝の締め」の会議イベントを見終えた状態。
//   共有スペースで5人全員と1回ずつ会話したタイミングで、chapter1_morningからここに進む。
// "chapter1_timelab_waiting_for_save"：chapter1.mdシーン3の途中、ヒカリに「状態キャプチャ、
//   お願いね」と言われた後、プレイヤーがメニューからセーブを実行するのを待っている状態。
//   セーブが完了すると、続きの会話（歪曲波の発見）が始まりchapter1_timelab_doneへ進む。
// "chapter1_timelab_done"：chapter1.mdシーン3「日課の状態キャプチャ」をヒカリの時間研究室で
//   見終えた状態。chapter1_timelab_waiting_for_saveからここに進む。
//   二重発火防止のガードとしても使う（このフェーズになった後は再びイベントを発生させない）。
// "chapter1_corridor_encounter_done"：chapter1.mdシーン4「黒い影との初遭遇」を北廊下で
//   見終えた状態。開発室に着いたタイミングでchapter1_timelab_doneからここに進む。
// "chapter1_yuji_checking_corridor"：chapter1.mdシーン5の途中、ユウジと一緒に「確認しましょう」と
//   北廊下へ戻って様子を見ている状態。開発室での報告会話の前半が終わったタイミングで進み、
//   北廊下に着いたら「……何もいません」から続く会話を自動再生し、開発室へ戻る
//   （chapter1YujiReport.ts参照）。この間、ユウジはミライに同行中（phase/characterPresence.ts参照）。
// "chapter1_yuji_report_done"：chapter1.mdシーン5「ユウジへの報告」を開発室で見終えた状態。
//   ユウジと共に時間研究室へ向かう途中（フリー移動中）。ヒカリはまだ時間研究室で待っており、
//   ユウジは同行中（phase/characterPresence.ts参照）のため開発室には表示されない。
// "chapter1_investigation_in_progress"：chapter1.mdシーン6の会話が時間研究室で進行中の状態。
//   TimeLabScene.onRoomReadyがchapter1_yuji_report_doneを検知した直後にこのフェーズへ進めてから
//   runChapter1Investigation()の会話を始める（chapter1Investigation.ts参照）。ユウジ・ヒカリの
//   両方がミライと行動を共にしている最中であることを表すため、chapter1_yuji_report_doneとは
//   別のフェーズに分けている。これにより、ヒカリもこの間はTimeLabSceneの固定NPCとしては
//   存在しない（同行スプライトのみ）扱いになり、「話しかけ可能なヒカリ」と「同行中のヒカリ」が
//   同時に画面に存在する矛盾を防ぐ。
// "chapter1_investigation_waiting_for_save"：chapter1.mdシーン6終盤、影のいた場所へ戻る前に
//   2回目のセーブを実行するのを待っている状態（chapter1_timelab_waiting_for_saveと同種のセーブ必須待ち）。
// "chapter1_investigation_done"：chapter1.mdシーン6「歪曲波の調査」を見終えた状態。
//   観測ログ・補助計測器・初号機資料の3つの探索は仮実装のスコープ外とし、会話のみで進める
//   （docs/scenario/chapter1.mdの「レビュー時に決めたい未確定事項1」参照、今回は最小実装）。
// "chapter1_hikari_change_noticed"：chapter1.mdシーン7「調査中に気づく違和感」を見終えた状態。
//   ヒカリの変化に気づき、タダユキへの連絡が繋がらず博士の旧研究室へ向かう決定をした直後。
// "chapter1_cornered"：chapter1.mdシーン8・9（帳の発生、空間研究室前で退路を失う）を見終え、
//   メニューの「タイムマシン起動」が選べる状態。選択するとchapter2_morningへ進む
//   （BaseGameplayScene.rewindTime参照。初回の完全巻き戻しのみの特別な遷移先で、
//   chapter2_morning以降で改めて巻き戻す場合はchapter1_morningへ戻る）。影に囲まれ退路がない
//   状況を表現するため、移動・調べる操作は受け付けず、メニューを開く操作のみ許可する
//   （MOVEMENT_LOCKED_PHASES参照）。
// "chapter2_morning"：chapter2.mdシーン1「起床」〜シーン9「会議の締め」が進行中の状態。
//   chapter1_corneredからの初回巻き戻し直後、ミライの個室で目覚めた瞬間にこのフェーズになり、
//   起床セリフ（MiraisRoomScene.onRoomReady）→共有スペースでの緊急会議（chapter2EmergencyMeeting.ts）
//   が自動で進む。
// "chapter2_morning_meeting_done"：chapter2.mdシーン9「会議の締め」を見終え、シーン10「日中の自動進行」が
//   進行中の状態。ヒカリと一緒に旧研究室・開発室・空間研究室を順に回る（chapter2Daytime.ts参照）。
// "chapter2_evening_meeting"：chapter2.mdシーン11「夜の会議」が共有スペースで進行中の状態。
// "chapter2_bedtime"：chapter2.mdシーン12「就寝」がミライの個室で進行中の状態。
// "chapter2_next_morning"：chapter2.mdシーン13「朝の報告と方針確認」が進行中の状態。ここから3月3日。
//   ヒカリが計測パーツをミライに取り付け、会議の終わりに歪曲波の表示が始まる。
// "chapter3_morning"：chapter2.mdシーン13を見終え、3月3日の自由行動（チャプター3）が始まった状態。
// "chapter3_loop_return"：チャプター3でタイムマシンを起動し、3月3日の朝に戻った直後。起床の独り言と
//   ループ知識共有会議が自動で進み、終わるとchapter3_morningに戻る（chapter3Loop.ts参照）。
// "chapter4_meeting"：chapter4.md 1章。チャプター3の必須の記憶を3つとも共有した直後の会議と、ぐうたら実験。
// "chapter4_morning"：chapter4.md 2章。観測者の裏付けを探す自由行動。ヒカリがミライに同行する。
// "chapter4_corruption_check"：chapter4.md 2.7。ぐうたら実験の後に初めて朝へ戻り、記憶が破損したところ。
//   メニューで破損した記憶を見るまで動けない。見ると、ループ知識共有会議（chapter4_loop_return）へ進む。
// "chapter4_loop_return"：チャプター4でタイムマシンを起動し、朝に戻った直後。起床とループ知識共有会議が自動で進む。
// "chapter4_demo_end"：chapter4.md 4.1。紫の選択肢の場面を終え、体験版の終わりを見ている。
export type GamePhase =
  | "opening"
  | "chapter1_morning"
  | "chapter1_morning_meeting_done"
  | "chapter1_timelab_waiting_for_save"
  | "chapter1_timelab_done"
  | "chapter1_corridor_encounter_done"
  | "chapter1_yuji_checking_corridor"
  | "chapter1_yuji_report_done"
  | "chapter1_investigation_in_progress"
  | "chapter1_investigation_waiting_for_save"
  | "chapter1_investigation_done"
  | "chapter1_hikari_change_noticed"
  | "chapter1_cornered"
  | "chapter2_morning"
  | "chapter2_morning_meeting_done"
  | "chapter2_evening_meeting"
  | "chapter2_bedtime"
  | "chapter2_next_morning"
  | "chapter3_morning"
  | "chapter3_loop_return"
  | "chapter4_meeting"
  | "chapter4_morning"
  | "chapter4_corruption_check"
  | "chapter4_loop_return"
  | "chapter4_demo_end";

// フェーズが、どのチャプターに入るか。オープニングはチャプター1に含める。
const CHAPTER_BY_PHASE: Record<GamePhase, number> = {
  opening: 1,
  chapter1_morning: 1,
  chapter1_morning_meeting_done: 1,
  chapter1_timelab_waiting_for_save: 1,
  chapter1_timelab_done: 1,
  chapter1_corridor_encounter_done: 1,
  chapter1_yuji_checking_corridor: 1,
  chapter1_yuji_report_done: 1,
  chapter1_investigation_in_progress: 1,
  chapter1_investigation_waiting_for_save: 1,
  chapter1_investigation_done: 1,
  chapter1_hikari_change_noticed: 1,
  chapter1_cornered: 1,
  chapter2_morning: 2,
  chapter2_morning_meeting_done: 2,
  chapter2_evening_meeting: 2,
  chapter2_bedtime: 2,
  chapter2_next_morning: 2,
  chapter3_morning: 3,
  chapter3_loop_return: 3,
  chapter4_meeting: 4,
  chapter4_morning: 4,
  chapter4_corruption_check: 4,
  chapter4_loop_return: 4,
  chapter4_demo_end: 4,
};
export function getChapter(phase: GamePhase): number {
  return CHAPTER_BY_PHASE[phase];
}
const REGISTRY_KEY = "gamePhase";

export function getGamePhase(scene: Phaser.Scene): GamePhase {
  return scene.registry.get(REGISTRY_KEY) ?? "opening";
}

export function setGamePhase(scene: Phaser.Scene, phase: GamePhase): void {
  scene.registry.set(REGISTRY_KEY, phase);
}

// 各フェーズに対応する「今の目的」の文言。部屋ごとに設定を書く代わりに、フェーズに対して
// 1つだけ目的を持たせることで、廊下などの中間の部屋でも目的が表示され続けるようにする
// （BaseGameplayScene.updateObjectiveText参照）。
// セーブ必須待ちのフェーズ（WAITING_FOR_SAVE_PHASES参照）は、目的パネルではなく専用の
// 操作ガイド（MANDATORY_SAVE_GUIDE_TEXT）で案内するため、ここでは空文字にしている。
const OBJECTIVE_BY_PHASE: Record<GamePhase, string> = {
  opening: "",
  chapter1_morning: "共有スペースに行って、みんなに挨拶しよう",
  chapter1_morning_meeting_done: "ヒカリの時間研究室に行こう",
  chapter1_timelab_waiting_for_save: "",
  chapter1_timelab_done: "開発室にいるユウジを呼んでこよう",
  chapter1_corridor_encounter_done: "ユウジに影のことを伝えよう",
  chapter1_yuji_checking_corridor: "",
  chapter1_yuji_report_done: "ヒカリの時間研究室に戻ろう",
  chapter1_investigation_in_progress: "",
  chapter1_investigation_waiting_for_save: "",
  chapter1_investigation_done: "影が現れた場所を調べよう",
  chapter1_hikari_change_noticed: "タダユキの様子を確認しに行こう",
  chapter1_cornered: "",
  chapter2_morning: "共有スペースに行こう",
  chapter2_morning_meeting_done: "",
  chapter2_evening_meeting: "",
  chapter2_bedtime: "",
  chapter2_next_morning: "",
  chapter3_morning: "歪曲波と影に気をつけながら、研究所で過ごそう",
  chapter3_loop_return: "",
  chapter4_meeting: "",
  chapter4_morning: "観測者がいるのか、裏付けを探そう",
  chapter4_corruption_check: "",
  chapter4_loop_return: "",
  chapter4_demo_end: "",
};

// 場面の中で済む指示（会話でミライが自分で言っている、自動の演出の最中など）のフェーズ。
// 目的欄は書き換えず、直前の目的のまま表示する。
const SCENE_ONLY_OBJECTIVE_PHASES: ReadonlySet<GamePhase> = new Set<GamePhase>([
  "chapter1_corridor_encounter_done",
  "chapter1_hikari_change_noticed",
]);
export function keepsPreviousObjective(phase: GamePhase): boolean {
  return SCENE_ONLY_OBJECTIVE_PHASES.has(phase);
}
export function getObjectiveForPhase(phase: GamePhase): string {
  return OBJECTIVE_BY_PHASE[phase];
}

// 「移動・調べる操作を受け付けず、メニューを開く操作だけ許可する」フェーズの集合。
// 該当する間は、BaseGameplayScene.update()が移動等をブロックし、目的パネルの代わりに
// MOVEMENT_LOCKED_GUIDE_TEXT_BY_PHASEの案内文言を画面に表示する。
// 元々は「セーブ必須待ち」専用の仕組みだったが、chapter1_corneredのような「退路がなく、
// メニューを開く以外の行動を取らせたくない」場面にも転用している。
const MOVEMENT_LOCKED_PHASES: ReadonlySet<GamePhase> = new Set<GamePhase>([
  "chapter1_timelab_waiting_for_save",
  "chapter1_investigation_waiting_for_save",
  "chapter1_cornered",
  "chapter4_corruption_check",
]);

export function isMovementLocked(phase: GamePhase): boolean {
  return MOVEMENT_LOCKED_PHASES.has(phase) || AUTOPLAY_PHASES.has(phase);
}

// 自動進行（プレイヤー操作なしで会話と場面転換が続く）区間のフェーズ。移動・調べる操作に加えて、
// メニューも開けない（途中でセーブすると、再開したときに演出の途中から始められないため）。
const AUTOPLAY_PHASES: ReadonlySet<GamePhase> = new Set<GamePhase>([
  "chapter2_morning_meeting_done",
  "chapter2_evening_meeting",
  "chapter2_bedtime",
  "chapter2_next_morning",
  "chapter3_loop_return",
  "chapter4_meeting",
  "chapter4_loop_return",
  "chapter4_demo_end",
]);
export function isAutoplayPhase(phase: GamePhase): boolean {
  return AUTOPLAY_PHASES.has(phase);
}

// 鍵がかかっていて入れない扉。チャプター1の間、空間研究室はナオキの実験のため立入禁止にしている
// （chapter1.mdシーン2のナオキの注意、シーン9の「……開かない！」と合わせる）。
export const LOCKED_DOOR_MESSAGE = "『本日：空間研究室・実験中につき立入禁止』……鍵がかかってる";

export function isDoorLocked(targetSceneKey: string, phase: GamePhase): boolean {
  return targetSceneKey === "SpaceLabScene" && getChapter(phase) === 1;
}

// 画面左上に表示する日付。チャプター1・2は同じ3月2日で、チャプター2の就寝後から3月3日になる。
const PHASES_ON_MARCH_3: ReadonlySet<GamePhase> = new Set<GamePhase>([
  "chapter2_next_morning",
]);
export function isOnMarch3(phase: GamePhase): boolean {
  return PHASES_ON_MARCH_3.has(phase) || getChapter(phase) >= 3;
}
export function getCalendarDateLabel(phase: GamePhase): string {
  return isOnMarch3(phase) ? "2445.03.03" : "2445.03.02";
}

// 周回番号の初期値（registryに記録がない場合に使う）。チャプター1が1周目、チャプター2以降が2周目。
export function getDefaultLoopNo(phase: GamePhase): number {
  return getChapter(phase) === 1 ? 1 : 2;
}

// isMovementLocked()がtrueを返すフェーズでも、セーブ必須待ちかどうかで案内文言を変える。
// chapter1_corneredは「セーブ」ではなく「タイムマシン起動」を案内する。
const MOVEMENT_LOCKED_GUIDE_TEXT_BY_PHASE: Partial<Record<GamePhase, string>> = {
  chapter1_timelab_waiting_for_save: "Enterキーでメニューを開き、「セーブ」を選ぼう",
  chapter1_investigation_waiting_for_save: "Enterキーでメニューを開き、「セーブ」を選ぼう",
  chapter1_cornered: "Enterキーでメニューを開き、「タイムマシン起動」を選ぼう",
  chapter4_corruption_check: "Enterキーでメニューを開き、「記憶を確認」から、赤くひび割れた記憶を見てみよう",
};

export function getMovementLockedGuideText(phase: GamePhase): string {
  return MOVEMENT_LOCKED_GUIDE_TEXT_BY_PHASE[phase] ?? "";
}

// 歪曲波カウンター（画面左上の数値表示）を表示してよいフェーズの集合。
// ミライ自身が歪曲波を計測する手段を持つまでは非表示。chapter2.mdシーン13でヒカリが計測パーツを
// 取り付け、その会議が終わった時点（chapter3_morning）から表示が始まる。
// 「非表示にするフェーズ」ではなく「表示してよいフェーズ」をホワイトリストで持つことで、
// 新しいフェーズを追加したときに、意図せず表示されてしまうのを防ぐ（デフォルトで非表示側になる）。
const DISTORTION_WAVE_COUNTER_VISIBLE_PHASES: ReadonlySet<GamePhase> = new Set<GamePhase>([
  "chapter3_morning",
  "chapter3_loop_return",
  "chapter4_meeting",
  "chapter4_morning",
  "chapter4_corruption_check",
  "chapter4_loop_return",
  "chapter4_demo_end",
]);
export function isDistortionWaveCounterVisible(phase: GamePhase): boolean {
  return DISTORTION_WAVE_COUNTER_VISIBLE_PHASES.has(phase);
}

// 歪曲波の蓄積による敵の自然出現（歪曲波に応じた確率湧き）を許可してよいフェーズの集合。
// chapter1.mdシーン4〜9は「黒い影との初遭遇」からシーン9の「逃げ道のない場所」まで、
// 敵の出現は全てストーリー上決まった位置・タイミングのスクリプトイベント
// （BaseGameplayScene.spawnScriptedEnemyAtGrid）だけで起こす想定で、歪曲波の蓄積による
// 自然な確率湧きは一切起こしたくない。歪曲波カウンターの表示（isDistortionWaveCounterVisible）
// はシーン3終盤から始まるが、自然出現はシーン9を終えてchapter1_corneredに達するまで無効にする。
// chapter2_morning（チャプター2の緊急会議）も、chapter2.mdの想定では歪曲波が影の出現閾値には届かないため、
// 自然出現はまだ有効にしない。チャプター3の自由行動（chapter3_morning）から有効にする。
const NATURAL_ENEMY_SPAWN_ENABLED_PHASES: ReadonlySet<GamePhase> = new Set<GamePhase>([
  "chapter1_cornered",
  "chapter3_morning",
  "chapter4_morning",
]);

export function isEnemySpawningEnabled(phase: GamePhase): boolean {
  return NATURAL_ENEMY_SPAWN_ENABLED_PHASES.has(phase);
}

// メニューの「タイムマシン起動」を表示してよいフェーズの集合。chapter1.mdシーン9「逃げ道のない場所」
// まで到達し、実際に時間を戻す選択を迫られる状態（chapter1_cornered）になるまでは、
// この項目自体をメニューに出さない（「非表示にするフェーズ」ではなく「表示してよいフェーズ」を
// ホワイトリストで持つことで、新しいフェーズを追加したときに意図せず表示されてしまうのを防ぐ）。
const TIME_TRAVEL_MENU_ITEM_VISIBLE_PHASES: ReadonlySet<GamePhase> = new Set<GamePhase>([
  "chapter1_cornered",
]);

// チャプター3では、歪曲波がタイムマシンの起動に必要な量（TIME_MACHINE_WAVE_THRESHOLD）に達したときだけ表示する。
export function isTimeTravelMenuItemVisible(phase: GamePhase, distortionWave: number): boolean {
  if (isFreeRoamPhase(phase)) {
    return distortionWave >= TIME_MACHINE_WAVE_THRESHOLD;
  }
  return TIME_TRAVEL_MENU_ITEM_VISIBLE_PHASES.has(phase);
}
// 各キャラの居場所（部屋に実在する／ミライに同行中）は、phase/characterPresence.tsの
// CHARACTER_PRESENCE_BY_PHASEで一元管理している。各シーンのbuildRoom()は
// isCharacterInRoom(phase, character, sceneKey)を使ってNPC配置を判定する。

// 歪曲波を表示しながら自由に歩き回る、ループの日中のフェーズ。放置時の歪曲波の増加は、この間だけ数える。
const FREE_ROAM_PHASES: ReadonlySet<GamePhase> = new Set<GamePhase>(["chapter3_morning", "chapter4_morning"]);
export function isFreeRoamPhase(phase: GamePhase): boolean {
  return FREE_ROAM_PHASES.has(phase);
}
