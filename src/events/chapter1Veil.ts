import { NorthCorridorScene } from "../scenes/NorthCorridorScene";
import { setGamePhase } from "../phase/gamePhase";
import { runChapter1Cornered } from "./chapter1Cornered";
import {
  HIKARI_CHANGE_NOTICED_LINES,
  VEIL_AFTERMATH_LINES,
  VEIL_LINES,
} from "./chapter1InvestigationDialogues";

// chapter1.mdシーン7「調査中に気づく違和感」〜シーン9「逃げ道のない場所」まで一連の自動演出
// （カットシーン）。2回目のセーブ後、ヒカリ・ユウジと共に影のいた場所（北廊下）を
// 再確認しに戻ってきた、北側の腕に入った瞬間に自動で始まる（NorthCorridorScene.buildRoom
// のトリガーゾーン参照）。プレイヤー操作は一切受け付けず、すべて会話とスプライトの
// 自動移動で進行する（chapter1.mdの「逃げる・施錠・詰みを自動ムービーにする」という方針）。
//
// ユウジ・ヒカリの同行スプライトを表示した状態で会話を始め（HIKARI_CHANGE_NOTICED_LINES）、
// 帳が発生する短い静かな会話（VEIL_LINES）を挟んで、2人の同行スプライトを退場させ、
// 画面を暗くして複数の影を出現させる。VEIL_AFTERMATH_LINESで一人になった動揺を見せたら、
// そのままプレイヤーを空間研究室前まで自動で走らせ（逃げるシーン）、runChapter1Cornered()へ
// つなげる。途中で止まらない一本道の演出なので、途中のgamePhase（chapter1_hikari_change_noticed）
// は二重発火防止・デバッグ起動用のマーカーとしてのみ使う。
export function runChapter1Veil(
  scene: NorthCorridorScene,
  centerGridX: number,
  centerGridY: number,
  cornerGridX: number,
  cornerGridY: number,
): void {
  scene.showCompanionSprite("ユウジ", "yuji", centerGridX - 1, centerGridY - 1);
  scene.showCompanionSprite("ヒカリ", "hikari", centerGridX + 1, centerGridY - 1);

  scene.startEventDialogue(HIKARI_CHANGE_NOTICED_LINES, () => {
    scene.startEventDialogue(VEIL_LINES, () => {
      setGamePhase(scene, "chapter1_hikari_change_noticed");
      scene.updateGamePhaseText();

      // 帳の発生：ヒカリ・ユウジの同行表示を退場させ、同時に複数の影を出現させる。
      // 1体目の出現で自動的にenterChasingMode()が呼ばれ、画面が暗転する。
      // 影はミライの上・左・下に出現させ、右（空間研究室側）だけを開けておくことで、
      // 「右へ逃げる」が自然な選択になるようにする（cornerGridX/cornerGridYは
      // 空間研究室の扉の手前＝右方向の座標。movePlayerSpriteToの移動先と一致させている）。
      // 出現距離は広場の外側になるよう5マス分離す（近すぎるとイベント開始直後からプレイヤーに重なってしまうため。
      // イベント中は敵の移動・接触判定を止めているのでゲームオーバーにはならないが、
      // 「最初から影にぶつかっている」ように見えてしまうのを避ける）。
      const SPAWN_DISTANCE_TILES = 5;
      scene.hideCompanionSprite("ユウジ");
      scene.hideCompanionSprite("ヒカリ");
      scene.spawnScriptedEnemyAtGrid(centerGridX, centerGridY - SPAWN_DISTANCE_TILES); // 上
      scene.spawnScriptedEnemyAtGrid(centerGridX - SPAWN_DISTANCE_TILES, centerGridY); // 左
      scene.spawnScriptedEnemyAtGrid(centerGridX, centerGridY + SPAWN_DISTANCE_TILES); // 下

      scene.startEventDialogue(VEIL_AFTERMATH_LINES, () => {
        // 逃げるシーンの自動演出：プレイヤーを空間研究室前まで自動で走らせる。
        // TODO: 現在は瞬間的な移動のみ。影に追われている緊張感を出すため、将来的には
        // Tweenで数マス分の移動アニメーションを挟んでから詰む、という演出にしたい。
        scene.movePlayerSpriteTo(cornerGridX, cornerGridY);
        runChapter1Cornered(scene);
      });
    });
  });
}
