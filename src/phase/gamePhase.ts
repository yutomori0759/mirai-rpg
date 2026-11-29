import Phaser from "phaser";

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
// "chapter1_yuji_checking_corridor_done"：北廊下での確認を終えて開発室に戻ってきた直後、
//   残りの報告会話（ヒカリに呼ばれていたことを思い出す）を再生している状態。
//   この時点ではまだユウジは開発室にいる体なので、DevRoomSceneに実在させる
//   （chapter1_yuji_checking_corridorのまま同行扱いにすると、開発室でユウジの姿が消えてしまう
//   不具合が起きるため、専用のフェーズとして分けている）。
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
//   が自動で進む。歪曲波カウンターはこのフェーズ以降、画面に表示されるようになる
//   （isDistortionWaveCounterVisible参照）。
// "chapter2_morning_meeting_done"：chapter2.mdシーン9「会議の締め」を見終えた状態。
//   本来はここから日中の自動操作ムービー（chapter2.mdシーン10〜12）に続くが、今回は未実装のため
//   通常の自由行動（free）に戻す。TODO: 自動操作ムービーを実装したら、このフェーズの扱いを見直す。
export type GamePhase =
  | "opening"
  | "chapter1_morning"
  | "chapter1_morning_meeting_done"
  | "chapter1_timelab_waiting_for_save"
  | "chapter1_timelab_done"
  | "chapter1_corridor_encounter_done"
  | "chapter1_yuji_checking_corridor"
  | "chapter1_yuji_checking_corridor_done"
  | "chapter1_yuji_report_done"
  | "chapter1_investigation_in_progress"
  | "chapter1_investigation_waiting_for_save"
  | "chapter1_investigation_done"
  | "chapter1_hikari_change_noticed"
  | "chapter1_cornered"
  | "chapter2_morning"
  | "chapter2_morning_meeting_done";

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
  chapter1_yuji_checking_corridor_done: "",
  chapter1_yuji_report_done: "ヒカリの時間研究室に戻ろう",
  chapter1_investigation_in_progress: "",
  chapter1_investigation_waiting_for_save: "",
  chapter1_investigation_done: "影が現れた場所を調べよう",
  chapter1_hikari_change_noticed: "タダユキの様子を確認しに行こう",
  chapter1_cornered: "",
  chapter2_morning: "共有スペースに行こう",
  chapter2_morning_meeting_done: "",
};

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
]);

export function isMovementLocked(phase: GamePhase): boolean {
  return MOVEMENT_LOCKED_PHASES.has(phase);
}

// isMovementLocked()がtrueを返すフェーズでも、セーブ必須待ちかどうかで案内文言を変える。
// chapter1_corneredは「セーブ」ではなく「タイムマシン起動」を案内する。
const MOVEMENT_LOCKED_GUIDE_TEXT_BY_PHASE: Partial<Record<GamePhase, string>> = {
  chapter1_timelab_waiting_for_save: "Enterキーでメニューを開き、「セーブ」を選ぼう",
  chapter1_investigation_waiting_for_save: "Enterキーでメニューを開き、「セーブ」を選ぼう",
  chapter1_cornered: "Enterキーでメニューを開き、「タイムマシン起動」を選ぼう",
};

export function getMovementLockedGuideText(phase: GamePhase): string {
  return MOVEMENT_LOCKED_GUIDE_TEXT_BY_PHASE[phase] ?? "";
}

// 歪曲波カウンター（画面左上の数値表示）を表示してよいフェーズの集合。
// チャプター1は全フェーズを通して非表示（ミライ自身はまだ歪曲波を計測する手段を持っていないため）。
// chapter2_morning（chapter2.mdシーン5でヒカリが計測パーツをミライに取り付ける）以降、表示が始まる。
// 「非表示にするフェーズ」ではなく「表示してよいフェーズ」をホワイトリストで持つことで、
// 新しいフェーズを追加したときに、意図せず表示されてしまうのを防ぐ（デフォルトで非表示側になる）。
const DISTORTION_WAVE_COUNTER_VISIBLE_PHASES: ReadonlySet<GamePhase> = new Set<GamePhase>([
  "chapter2_morning",
  "chapter2_morning_meeting_done",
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
// 自然出現はまだ有効にしない（TODO: チャプター2の自動操作ムービー・Day3実装時にこの集合を見直す）。
const NATURAL_ENEMY_SPAWN_ENABLED_PHASES: ReadonlySet<GamePhase> = new Set<GamePhase>([
  "chapter1_cornered",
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

export function isTimeTravelMenuItemVisible(phase: GamePhase): boolean {
  return TIME_TRAVEL_MENU_ITEM_VISIBLE_PHASES.has(phase);
}

// 各キャラの居場所（部屋に実在する／ミライに同行中）は、phase/characterPresence.tsの
// CHARACTER_PRESENCE_BY_PHASEで一元管理している。各シーンのbuildRoom()は
// isCharacterInRoom(phase, character, sceneKey)を使ってNPC配置を判定する。
