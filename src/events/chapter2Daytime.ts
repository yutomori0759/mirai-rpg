import type { BaseGameplayScene } from "../scenes/BaseGameplayScene";
import { MAPS, type MapId } from "../scenes/mapLinks";
import { DialogueLine } from "../systems/dialogue";
import { addDistortionWave } from "../systems/distortionWave";
import { setGamePhase } from "../phase/gamePhase";
import { setTimeOfDay } from "../phase/timeOfDay";

// chapter2.mdシーン10「日中の自動進行」。緊急会議の後、ヒカリと一緒に持ち場を順に見て回る。
// 1部屋ごとに短い会話を流し、白フラッシュで次の部屋へ移る。プレイヤーは移動・メニュー操作ができない
// （gamePhase.tsのisAutoplayPhase参照）。各部屋の立ち位置は部屋内の0始まりの座標。
type DaytimeStop = {
  mapId: MapId;
  mirai: [number, number];
  hikari: [number, number];
  lines: DialogueLine[];
};

const DAYTIME_STOPS: DaytimeStop[] = [
  {
    mapId: "oldLab",
    mirai: [8, 7],
    hikari: [9, 7],
    lines: [
      { speakerName: "", portraitKey: "", text: "タダユキとサエが、博士の資料を広げて記録を洗い直している" },
      { speakerName: "タダユキ", portraitKey: "tadayuki", text: "やあ、ミライ、ヒカリ。歪曲波の記録を、昔の分から順に見直しているところだよ" },
      { speakerName: "サエ", portraitKey: "sae", text: "今のところ、変わったことはなし。何かあったら、すぐ呼んでね" },
      { speakerName: "ヒカリ", portraitKey: "hikari", text: "ミライ、ちょっと測るね。……うん。会議で測ったときから、ほとんど変わってない" },
      { speakerName: "ミライ", portraitKey: "mirai", text: "よかった……" },
    ],
  },
  {
    mapId: "devRoom",
    mirai: [7, 5],
    hikari: [8, 5],
    lines: [
      { speakerName: "", portraitKey: "", text: "ユウジが、接続パーツの図面に何度も線を引き直している" },
      { speakerName: "ユウジ", portraitKey: "yuji", text: "日付指定の仕組みは、まだ手がかりの段階です。ですが、調べる範囲は絞れてきました" },
      { speakerName: "ヒカリ", portraitKey: "hikari", text: "ユウジさん、計測器の小さい部品、ひとつもらってもいい？ ミライ用のパーツに使いたくて" },
      { speakerName: "ユウジ", portraitKey: "yuji", text: "どうぞ。合うものがなければ言ってください。削り出します" },
      { speakerName: "ミライ", portraitKey: "mirai", text: "ありがとう、ユウジさん" },
    ],
  },
  {
    mapId: "spaceLab",
    mirai: [8, 9],
    hikari: [9, 9],
    lines: [
      { speakerName: "", portraitKey: "", text: "ナオキが、止めた装置の横で数値だけを記録している" },
      { speakerName: "ナオキ", portraitKey: "naoki", text: "実験は止めてるっすよ。今日は、測るだけ" },
      { speakerName: "ナオキ", portraitKey: "naoki", text: "影と空間制御の関係、今のところは何も出てこないな……俺のせいじゃないといいんだけど" },
      { speakerName: "ヒカリ", portraitKey: "hikari", text: "……うん、やっぱりほとんど増えてない" },
      { speakerName: "ヒカリ", portraitKey: "hikari", text: "今日は、何も起きないといいね" },
      { speakerName: "ミライ", portraitKey: "mirai", text: "……うん" },
      { speakerName: "", portraitKey: "", text: "特に何も起こらないまま、研究所に夕方の灯りがともる" },
    ],
  },
];

// 操作がなくても観測は続くため、歪曲波はごくわずかに増える（chapter2.mdシーン10の作者注）。
const DISTORTION_WAVE_INCREMENT_PER_STOP = 1;

function goToStop(scene: BaseGameplayScene, index: number): void {
  const { mapId, mirai: [x, y] } = DAYTIME_STOPS[index];
  const { sceneKey, room } = MAPS[mapId];
  scene.scene.start(sceneKey, {
    startWithWhiteFlash: true,
    spawnGridX: room.x + x,
    spawnGridY: room.y + y,
    facingDirection: "up",
  });
}

// 緊急会議の終わり（白フラッシュで画面が真っ白な間）に呼び、最初の部屋へ移る。
export function startChapter2Daytime(scene: BaseGameplayScene): void {
  setGamePhase(scene, "chapter2_morning_meeting_done");
  goToStop(scene, 0);
}

// 各部屋のonRoomReady()から呼ぶ。この部屋が自動進行の順路にない場合は、最初の部屋からやり直す。
export function continueChapter2Daytime(scene: BaseGameplayScene, mapId: MapId): void {
  const index = DAYTIME_STOPS.findIndex((stop) => stop.mapId === mapId);
  if (index < 0) {
    scene.playWhiteFlash(() => goToStop(scene, 0));
    return;
  }
  const { room } = MAPS[mapId];
  const [hikariX, hikariY] = DAYTIME_STOPS[index].hikari;
  scene.showCompanionSprite("ヒカリ", "hikari", room.x + hikariX, room.y + hikariY);
  scene.fadeOutWhiteFlash(() => {
    scene.startEventDialogue(DAYTIME_STOPS[index].lines, () => {
      addDistortionWave(scene, DISTORTION_WAVE_INCREMENT_PER_STOP);
      if (index + 1 < DAYTIME_STOPS.length) {
        scene.playWhiteFlash(() => goToStop(scene, index + 1));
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
