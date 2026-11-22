import Phaser from "phaser";

// ゲーム全体の進行状況（フェーズ）を表す。
// "opening"：オープニングナレーションを見ている最中。まだ自由行動はできない。
// "day01_morning"：Day1の朝、自由行動が始まった状態。時間を戻しても、このフェーズのままになる
//   （time戻しはフェーズを進めるものではなく、day01_morningの中で何度でも起きる想定）。
// "day01_morning_meeting_done"：day1.mdシーン2「朝の締め」の会議イベントを見終えた状態。
//   共有スペースで5人全員と1回ずつ会話したタイミングで、day01_morningからここに進む。
// "day01_timelab_waiting_for_save"：day1.mdシーン3の途中、ヒカリに「状態キャプチャ、
//   お願いね」と言われた後、プレイヤーがメニューからセーブを実行するのを待っている状態。
//   セーブが完了すると、続きの会話（歪曲波の発見）が始まりday01_timelab_doneへ進む。
// "day01_timelab_done"：day1.mdシーン3「日課の状態キャプチャ」をヒカリの時間研究室で
//   見終えた状態。day01_timelab_waiting_for_saveからここに進む。
//   二重発火防止のガードとしても使う（このフェーズになった後は再びイベントを発生させない）。
// "day01_corridor_encounter_done"：day1.mdシーン4「黒い影との初遭遇」を北廊下で
//   見終えた状態。開発室に着いたタイミングでday01_timelab_doneからここに進む。
// "day01_yuji_checking_corridor"：day1.mdシーン5の途中、ユウジと一緒に「確認しましょう」と
//   北廊下へ戻って様子を見ている状態。開発室での報告会話の前半が終わったタイミングで進み、
//   北廊下に着いたら「……何もいません」から続く会話を自動再生し、開発室へ戻る
//   （day01YujiReport.ts参照）。
// "day01_yuji_report_done"：day1.mdシーン5「ユウジへの報告」を開発室で見終えた状態。
//   ユウジと共に時間研究室へ向かう途中（フリー移動中）。ヒカリはまだ時間研究室のNPCとして
//   存在し、ユウジは同行中（isYujiAccompanyingMirai）のため開発室には表示されない。
// "day01_investigation_in_progress"：day1.mdシーン6の会話が時間研究室で進行中の状態。
//   TimeLabScene.onRoomReadyがday01_yuji_report_doneを検知した直後にこのフェーズへ進めてから
//   runDay01Investigation()の会話を始める（day01Investigation.ts参照）。ユウジ・ヒカリの
//   両方がミライと行動を共にしている最中であることを表すため、day01_yuji_report_doneとは
//   別のフェーズに分けている。これにより、ヒカリもこの間はTimeLabSceneの固定NPCとしては
//   存在しない（同行スプライトのみ）扱いになり、「話しかけ可能なヒカリ」と「同行中のヒカリ」が
//   同時に画面に存在する矛盾を防ぐ。
// "day01_investigation_waiting_for_save"：day1.mdシーン6終盤、影のいた場所へ戻る前に
//   2回目のセーブを実行するのを待っている状態（day01_timelab_waiting_for_saveと同種のセーブ必須待ち）。
// "day01_investigation_done"：day1.mdシーン6「歪曲波の調査」を見終えた状態。
//   観測ログ・補助計測器・初号機資料の3つの探索は仮実装のスコープ外とし、会話のみで進める
//   （docs/scenario/day1.mdの「レビュー時に決めたい未確定事項1」参照、今回は最小実装）。
// "day01_hikari_change_noticed"：day1.mdシーン7「調査中に気づく違和感」を見終えた状態。
//   ヒカリの変化に気づき、タダユキへの連絡が繋がらず博士の旧研究室へ向かう決定をした直後。
// "day01_cornered"：day1.mdシーン8・9（帳の発生、空間研究室前で退路を失う）を見終え、
//   メニューの「タイムマシン起動」が選べる状態。選択するとday01_morningへ戻り、Day2へ進む
//   （BaseGameplayScene.rewindTime参照）。影に囲まれ退路がない状況を表現するため、
//   移動・調べる操作は受け付けず、メニューを開く操作のみ許可する
//   （MOVEMENT_LOCKED_PHASES参照）。
export type GamePhase =
  | "opening"
  | "day01_morning"
  | "day01_morning_meeting_done"
  | "day01_timelab_waiting_for_save"
  | "day01_timelab_done"
  | "day01_corridor_encounter_done"
  | "day01_yuji_checking_corridor"
  | "day01_yuji_report_done"
  | "day01_investigation_in_progress"
  | "day01_investigation_waiting_for_save"
  | "day01_investigation_done"
  | "day01_hikari_change_noticed"
  | "day01_cornered";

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
  day01_morning: "共有スペースに行って、みんなに挨拶しよう",
  day01_morning_meeting_done: "ヒカリの時間研究室に行こう",
  day01_timelab_waiting_for_save: "",
  day01_timelab_done: "開発室にいるユウジを呼んでこよう",
  day01_corridor_encounter_done: "ユウジに影のことを伝えよう",
  day01_yuji_checking_corridor: "",
  day01_yuji_report_done: "ヒカリの時間研究室に戻ろう",
  day01_investigation_in_progress: "",
  day01_investigation_waiting_for_save: "",
  day01_investigation_done: "影が現れた場所を調べよう",
  day01_hikari_change_noticed: "タダユキの様子を確認しに行こう",
  day01_cornered: "",
};

export function getObjectiveForPhase(phase: GamePhase): string {
  return OBJECTIVE_BY_PHASE[phase];
}

// 「移動・調べる操作を受け付けず、メニューを開く操作だけ許可する」フェーズの集合。
// 該当する間は、BaseGameplayScene.update()が移動等をブロックし、目的パネルの代わりに
// MOVEMENT_LOCKED_GUIDE_TEXT_BY_PHASEの案内文言を画面に表示する。
// 元々は「セーブ必須待ち」専用の仕組みだったが、day01_corneredのような「退路がなく、
// メニューを開く以外の行動を取らせたくない」場面にも転用している。
const MOVEMENT_LOCKED_PHASES: ReadonlySet<GamePhase> = new Set<GamePhase>([
  "day01_timelab_waiting_for_save",
  "day01_investigation_waiting_for_save",
  "day01_cornered",
]);

export function isMovementLocked(phase: GamePhase): boolean {
  return MOVEMENT_LOCKED_PHASES.has(phase);
}

// isMovementLocked()がtrueを返すフェーズでも、セーブ必須待ちかどうかで案内文言を変える。
// day01_corneredは「セーブ」ではなく「タイムマシン起動」を案内する。
const MOVEMENT_LOCKED_GUIDE_TEXT_BY_PHASE: Partial<Record<GamePhase, string>> = {
  day01_timelab_waiting_for_save: "Enterキーでメニューを開き、「セーブ」を選ぼう",
  day01_investigation_waiting_for_save: "Enterキーでメニューを開き、「セーブ」を選ぼう",
  day01_cornered: "Enterキーでメニューを開き、「タイムマシン起動」を選ぼう",
};

export function getMovementLockedGuideText(phase: GamePhase): string {
  return MOVEMENT_LOCKED_GUIDE_TEXT_BY_PHASE[phase] ?? "";
}

// 歪曲波カウンター（画面左上の数値表示）を表示してよいフェーズの集合。
// Day1は全フェーズを通して非表示（ミライ自身はまだ歪曲波を計測する手段を持っていないため）。
// Day2でミライに計測器が取り付けられて初めて表示が始まる想定。
// 「非表示にするフェーズ」ではなく「表示してよいフェーズ」をホワイトリストで持つことで、
// 新しいフェーズを追加したときに、意図せず表示されてしまうのを防ぐ（デフォルトで非表示側になる）。
// TODO: Day2でミライへの計測器取り付けイベントを実装したら、そのフェーズ以降をここに追加する。
const DISTORTION_WAVE_COUNTER_VISIBLE_PHASES: ReadonlySet<GamePhase> = new Set<GamePhase>([]);

export function isDistortionWaveCounterVisible(phase: GamePhase): boolean {
  return DISTORTION_WAVE_COUNTER_VISIBLE_PHASES.has(phase);
}

// 歪曲波の蓄積による敵の自然出現（歪曲波に応じた確率湧き）を許可してよいフェーズの集合。
// day1.mdシーン4〜9は「黒い影との初遭遇」からシーン9の「逃げ道のない場所」まで、
// 敵の出現は全てストーリー上決まった位置・タイミングのスクリプトイベント
// （BaseGameplayScene.spawnScriptedEnemyAtGrid）だけで起こす想定で、歪曲波の蓄積による
// 自然な確率湧きは一切起こしたくない。歪曲波カウンターの表示（isDistortionWaveCounterVisible）
// はシーン3終盤から始まるが、自然出現はシーン9を終えてday01_corneredに達するまで無効にする
// （day01_corneredを終えて次の周回のday01_morningに戻った後、Day2側で歪曲波が実際に
// 蓄積していく展開を想定している。TODO: Day2実装時にこの集合を見直す）。
const NATURAL_ENEMY_SPAWN_ENABLED_PHASES: ReadonlySet<GamePhase> = new Set<GamePhase>([
  "day01_cornered",
]);

export function isEnemySpawningEnabled(phase: GamePhase): boolean {
  return NATURAL_ENEMY_SPAWN_ENABLED_PHASES.has(phase);
}

// ユウジがミライと行動を共にしている（＝開発室の固定NPCとしては存在しない）フェーズの集合。
// day1.mdシーン5の終盤（開発室での報告を終えてヒカリに呼ばれ、一緒に時間研究室へ向かう）
// 以降、シーン9で帳に囚われるまでずっと同行している。day01_corridor_encounter_done・
// day01_yuji_checking_corridorは、ユウジ自身がまだ開発室にいる（ミライが報告しに来た／
// 確認に一緒に出た）段階なのでここには含めない。
// DevRoomScene.buildRoom()がこれを見て、該当する間はユウジのNPC配置をスキップする
// （同時に開発室とイベント中の画面の両方にユウジが映ってしまう矛盾を防ぐ）。
const YUJI_ACCOMPANYING_PHASES: ReadonlySet<GamePhase> = new Set<GamePhase>([
  "day01_yuji_report_done",
  "day01_investigation_in_progress",
  "day01_investigation_waiting_for_save",
  "day01_investigation_done",
  "day01_hikari_change_noticed",
  "day01_cornered",
]);

export function isYujiAccompanyingMirai(phase: GamePhase): boolean {
  return YUJI_ACCOMPANYING_PHASES.has(phase);
}

// ヒカリがミライと行動を共にしている（＝時間研究室の固定NPCとしては存在しない）フェーズの集合。
// day1.mdシーン6の会話が始まった（day01_investigation_in_progress）直後から、
// シーン9で帳に囚われるまでずっと同行している。day01_yuji_report_doneの間（ユウジと共に
// 時間研究室へ向かっている途中）は、ヒカリはまだ部屋で待っている側なのでここには含めない。
// TimeLabScene.buildRoom()がこれを見て、該当する間はヒカリのNPC配置をスキップする。
const HIKARI_ACCOMPANYING_PHASES: ReadonlySet<GamePhase> = new Set<GamePhase>([
  "day01_investigation_in_progress",
  "day01_investigation_waiting_for_save",
  "day01_investigation_done",
  "day01_hikari_change_noticed",
  "day01_cornered",
]);

export function isHikariAccompanyingMirai(phase: GamePhase): boolean {
  return HIKARI_ACCOMPANYING_PHASES.has(phase);
}
