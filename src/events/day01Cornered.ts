import { NorthCorridorScene } from "../scenes/NorthCorridorScene";
import { setGamePhase } from "../systems/gamePhase";
import { CORNERED_LINES } from "../phaseDialogues/003_day01Investigation";

// day1.mdシーン9「逃げ道のない場所 — 時間を戻す」。複数の影に追われながら、ナオキの
// 空間研究室前（施錠扉のつもりで配置した自己遷移の扉）に逃げ込んだ直後に自動で再生する。
// 退路がないことを見せるナレーションのあと、day01_corneredへ進める。
// 「時間を戻す」の実行自体は、既存のメニュー「タイムマシン起動」
// （BaseGameplayScene.rewindTime、menuState.tsのtimeTravelビュー）がそのまま担う。
// day1.mdの「1周目は必ず時間制御を起動して終わる」という制約は、このフェーズでは移動しても
// 逃げ場がない（周囲を影に囲まれている）ことによって、実質的にメニューを開く以外の
// 進行手段を残さない形で表現する。
export function runDay01Cornered(scene: NorthCorridorScene): void {
  scene.startNarratedDialogue(CORNERED_LINES, () => {
    setGamePhase(scene, "day01_cornered");
    scene.updateGamePhaseText();
  });
}
