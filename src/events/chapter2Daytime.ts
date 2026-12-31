import type { BaseGameplayScene } from "../scenes/BaseGameplayScene";
import { getArrival, MAPS, type MapId } from "../scenes/mapLinks";
import { face, type Tile } from "../systems/eventWalk";
import type { Direction } from "../systems/interaction";
import { DialogueLine } from "../systems/dialogue";
import { addDistortionWave } from "../systems/distortionWave";
import { WAVE_INCREMENT_PER_DAYTIME_STOP } from "../systems/gameBalance";
import { setGamePhase } from "../phase/gamePhase";
import { setTimeOfDay } from "../phase/timeOfDay";
import { PROGRESS_KEYS } from "../systems/progressKeys";

// chapter2.mdシーン10「日中の自動進行」。緊急会議の後、ヒカリと一緒に持ち場を順に見て回る。
// 部屋と部屋の間には、廊下をミライとヒカリが歩く短い場面を挟み、白フラッシュで次の部屋へ移る。
// 部屋の中では歩かず、立ち位置に立った状態で会話を流す。
// プレイヤーは移動・メニュー操作ができない（gamePhase.tsのisAutoplayPhase参照）。
// 自動で歩いても歪曲波は増えず、部屋を回るごとにごくわずか増えるだけにする
// （「移動そのもの」ではなく、プレイヤーの操作が原因だと後で気づく手がかり）。
// 各部屋の立ち位置は部屋内の0始まりの座標。enterFromは、その部屋に入るときに通る廊下。
type DaytimeStop = {
  mapId: MapId;
  enterFrom: MapId;
  mirai: [number, number];
  miraiFacing: Direction;
  hikari: [number, number];
  lines: DialogueLine[];
};

const DAYTIME_STOPS: DaytimeStop[] = [
  {
    mapId: "oldLab",
    enterFrom: "north",
    mirai: [8, 7],
    miraiFacing: "left",
    hikari: [9, 7],
    lines: [
      { speakerName: "タダユキ", portraitKey: "tadayuki", text: "やあ、ミライ。ヒカリさんも。歪曲波の記録を、昔の分から順に見直しているところだよ" },
      { speakerName: "サエ", portraitKey: "sae", text: "今のところ、変わったことはなし。何かあったら、すぐ呼んでね" },
      { speakerName: "ヒカリ", portraitKey: "hikari", text: "ミライ、ちょっと測るね。……うん。会議で測ったときから、ほとんど変わってない" },
      { speakerName: "ミライ", portraitKey: "mirai", text: "よかった……" },
    ],
  },
  {
    mapId: "devRoom",
    enterFrom: "north",
    mirai: [7, 5],
    miraiFacing: "left",
    hikari: [8, 5],
    lines: [
      { speakerName: "ユウジ", portraitKey: "yuji", text: "日付指定の仕組みは、まだ手がかりの段階です。ですが、調べる範囲は絞れてきました" },
      { speakerName: "ヒカリ", portraitKey: "hikari", text: "ユウジさん、計測器の小さい部品、ひとついただいてもいいですか？ ミライ用のパーツに使いたくて" },
      { speakerName: "ユウジ", portraitKey: "yuji", text: "どうぞ。合うものがなければ言ってください。削り出します" },
      { speakerName: "ミライ", portraitKey: "mirai", text: "ありがとう、ユウジさん" },
    ],
  },
  {
    mapId: "spaceLab",
    enterFrom: "north",
    mirai: [8, 9],
    miraiFacing: "right",
    hikari: [9, 9],
    lines: [
      { speakerName: "ナオキ", portraitKey: "naoki", text: "実験は止めてるよ。今日は、測るだけ" },
      { speakerName: "ナオキ", portraitKey: "naoki", text: "影と空間制御の関係、今のところは何も出てこないな……。ミライ、怖かっただろ。原因は、絶対に俺が見つけるからな" },
      { speakerName: "ヒカリ", portraitKey: "hikari", text: "……うん、やっぱりほとんど増えてない" },
      { speakerName: "ヒカリ", portraitKey: "hikari", text: "今日は、何も起きないといいね" },
      { speakerName: "ミライ", portraitKey: "mirai", text: "……うん" },

    ],
  },
];

// 操作がなくても観測は続くため、歪曲波はごくわずかに増える（chapter2.mdシーン10の作者注）。

// 廊下を歩いている途中かどうかと、次に入る部屋。廊下のシーンはこれを見て、歩く場面を再生する。
const TRANSIT_KEY = PROGRESS_KEYS.chapter2DaytimeTransit;
type Transit = { from: MapId; nextStopIndex: number };

function goToStop(scene: BaseGameplayScene, index: number): void {
  const { mapId, mirai: [x, y], miraiFacing } = DAYTIME_STOPS[index];
  const { sceneKey, room } = MAPS[mapId];
  scene.registry.remove(TRANSIT_KEY);
  scene.scene.start(sceneKey, {
    startWithWhiteFlash: true,
    spawnGridX: room.x + x,
    spawnGridY: room.y + y,
    facingDirection: miraiFacing,
  });
}

// 今いる部屋を出て、次の部屋の手前まで廊下を歩く場面へ移る。
function goThroughCorridor(scene: BaseGameplayScene, from: MapId, nextStopIndex: number): void {
  const corridor = DAYTIME_STOPS[nextStopIndex].enterFrom;
  const transit: Transit = { from, nextStopIndex };
  scene.registry.set(TRANSIT_KEY, transit);
  scene.scene.start(MAPS[corridor].sceneKey, { startWithWhiteFlash: true, ...getArrival(corridor, from) });
}

// 緊急会議の終わり（白フラッシュで画面が真っ白な間）に呼び、最初の部屋へ向かう。
export function startChapter2Daytime(scene: BaseGameplayScene): void {
  setGamePhase(scene, "chapter2_morning_meeting_done");
  goThroughCorridor(scene, "shared", 0);
}

const distance = (a: Tile, b: Tile) => Math.abs(a.gridX - b.gridX) + Math.abs(a.gridY - b.gridY);
const STEP_BY_DIRECTION: Record<Direction, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

// 廊下を、次の部屋の扉の手前まで歩く。
function walkThroughCorridor(scene: BaseGameplayScene, corridor: MapId, transit: Transit): void {
  const next = DAYTIME_STOPS[transit.nextStopIndex];
  // 扉の1マス手前で、扉の方を向いて止まる。扉に近い方が先頭になり、もう1人はその1マス後ろに付く。
  const { spawnGridX, spawnGridY, facingDirection } = getArrival(corridor, next.mapId);
  const [dx, dy] = STEP_BY_DIRECTION[facingDirection];
  const front = { gridX: spawnGridX, gridY: spawnGridY };
  const behind = { gridX: spawnGridX + dx, gridY: spawnGridY + dy };
  const towardDoor = face(behind, front);
  const hikari = scene.enterWithCompanion("ヒカリ", "hikari");
  const isHikariLeading = distance(hikari, front) < distance(scene.getPlayerGrid(), front);
  const [miraiGoal, hikariGoal] = isHikariLeading ? [behind, front] : [front, behind];
  const miraiMove = { goal: miraiGoal, facing: towardDoor };
  const hikariMove = { npc: hikari, goal: hikariGoal, facing: towardDoor };
  scene.fadeOutWhiteFlash(() => {
    scene.walkEvent(isHikariLeading ? [hikariMove, miraiMove] : [miraiMove, hikariMove],
      () => scene.playWhiteFlash(() => goToStop(scene, transit.nextStopIndex)));
  });
}

// 各部屋・廊下のonRoomReady()から呼ぶ。この場所が自動進行の順路にない場合は、最初の部屋からやり直す。
export function continueChapter2Daytime(scene: BaseGameplayScene, mapId: MapId): void {
  const transit = scene.registry.get(TRANSIT_KEY) as Transit | undefined;
  if (transit && DAYTIME_STOPS[transit.nextStopIndex]?.enterFrom === mapId) {
    walkThroughCorridor(scene, mapId, transit);
    return;
  }
  const index = DAYTIME_STOPS.findIndex((stop) => stop.mapId === mapId);
  if (index < 0) {
    scene.playWhiteFlash(() => goToStop(scene, 0));
    return;
  }
  const { room } = MAPS[mapId];
  const stop = DAYTIME_STOPS[index];
  const [hikariX, hikariY] = stop.hikari;
  scene.showCompanionSprite("ヒカリ", "hikari", room.x + hikariX, room.y + hikariY);
  scene.fadeOutWhiteFlash(() => {
    scene.startEventDialogue(stop.lines, () => {
      addDistortionWave(scene, WAVE_INCREMENT_PER_DAYTIME_STOP);
      if (index + 1 < DAYTIME_STOPS.length) {
        scene.playWhiteFlash(() => goThroughCorridor(scene, mapId, index + 1));
        return;
      }
      scene.playBlackout(() => {
        setGamePhase(scene, "chapter2_evening_meeting");
        setTimeOfDay(scene, "evening");
        scene.scene.start("SharedSpaceScene", { startWithBlackout: true });
      });
    });
  });
}
