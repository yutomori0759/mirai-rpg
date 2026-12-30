import { DevRoomScene } from "../scenes/DevRoomScene";
import { NorthCorridorScene } from "../scenes/NorthCorridorScene";
import { getArrival } from "../scenes/mapLinks";
import { DEV_ROOM, NORTH_CORRIDOR } from "../scenes/roomLayouts";
import { setGamePhase } from "../phase/gamePhase";
import {
  YUJI_REPORT_LINES_AFTER_CHECK,
  YUJI_REPORT_LINES_IN_CORRIDOR,
  YUJI_REPORT_LINES_IN_DEV_ROOM,
} from "./chapter1InvestigationDialogues";
// ユウジの横（開発室の部屋内の0始まりの座標）。影から逃げ込んだミライが、ここまで駆け寄る。
const BESIDE_YUJI: [number, number] = [7, 5];
// 北廊下で確認するときの立ち位置（部屋内の0始まりの座標）。ユウジが先に出て、ミライはその斜め後ろに付く。
const YUJI_CHECKING_SPOT: [number, number] = [3, 9];
const MIRAI_CHECKING_SPOT: [number, number] = [2, 8];
// chapter1.mdシーン5「ユウジへの報告」。北廊下で黒い影に追われ、開発室へ逃げ込んだ直後に、
// ミライがユウジのところまで駆け寄ってから会話を始める。「確認しましょう」まで話したら、
// 2人で扉まで歩いて北廊下へ出る（continueChapter1YujiReportInCorridor参照）。
export function runChapter1YujiReport(scene: DevRoomScene): void {
  const besideYuji = { gridX: DEV_ROOM.x + BESIDE_YUJI[0], gridY: DEV_ROOM.y + BESIDE_YUJI[1] };
  scene.walkEvent([{ goal: besideYuji, facing: "left" }], () => {
    scene.placePlayerAt(besideYuji.gridX, besideYuji.gridY, "left");
    scene.startEventDialogue(YUJI_REPORT_LINES_IN_DEV_ROOM, () => walkOutWithYuji(scene));
  }, { isRunning: true });
}
function walkOutWithYuji(scene: DevRoomScene): void {
  const yuji = scene.findNpcByName("ユウジ");
  const { spawnGridX, spawnGridY } = getArrival("devRoom", "north");
  const nearDoor = { gridX: spawnGridX, gridY: spawnGridY };
  const behind = { gridX: spawnGridX - 1, gridY: spawnGridY };
  scene.walkEvent([
    { goal: nearDoor, facing: "right" },
    ...(yuji ? [{ npc: yuji, goal: behind, facing: "right" as const }] : []),
  ], () => {
    setGamePhase(scene, "chapter1_yuji_checking_corridor");
    scene.scene.start("NorthCorridorScene", getArrival("north", "devRoom"));
  });
}
// 北廊下へ出た直後に呼ぶ（NorthCorridorScene.onRoomReady参照）。ユウジが扉から出て先に様子を見る。
// 影がいないことを確かめたら、その場でヒカリに呼ばれていたことを思い出し、ユウジを連れて時間研究室へ向かう。
export function continueChapter1YujiReportInCorridor(scene: NorthCorridorScene): void {
  const { spawnGridX: doorX, spawnGridY: doorY } = getArrival("north", "devRoom");
  scene.showCompanionSprite("ユウジ", "walk-yuji", doorX - 1, doorY);
  const yuji = scene.enterWithCompanion("ユウジ", "yuji");
  const toGrid = ([x, y]: [number, number]) => ({ gridX: NORTH_CORRIDOR.x + x, gridY: NORTH_CORRIDOR.y + y });
  const miraiSpot = toGrid(MIRAI_CHECKING_SPOT);
  scene.walkEvent([
    { goal: miraiSpot, facing: "right" },
    { npc: yuji, goal: toGrid(YUJI_CHECKING_SPOT), facing: "right" },
  ], () => {
    scene.placePlayerAt(miraiSpot.gridX, miraiSpot.gridY, "right");
    scene.startEventDialogue(YUJI_REPORT_LINES_IN_CORRIDOR, () => {
      scene.faceStanding(yuji, "left");
      scene.faceStanding(null, "right");
      scene.startEventDialogue(YUJI_REPORT_LINES_AFTER_CHECK, () => finishYujiReport(scene));
    });
  });
}
function finishYujiReport(scene: NorthCorridorScene | DevRoomScene): void {
  setGamePhase(scene, "chapter1_yuji_report_done");
  scene.updateGamePhaseText();
  // 初めて影に遭遇し、ユウジへの報告を終えた直後に「影」カテゴリの最初の記憶を解放する。
  scene.unlockShadowMemoryIfNeeded("shadow-1");
}
// 旧バージョンのセーブ（開発室に戻ってから続きを話していた頃）を読み込んだときのためだけに残している。
export function continueChapter1YujiReportBackInDevRoom(scene: DevRoomScene): void {
  scene.fadeOutWhiteFlash(() => {
    scene.startEventDialogue(YUJI_REPORT_LINES_AFTER_CHECK, () => finishYujiReport(scene));
  });
}
