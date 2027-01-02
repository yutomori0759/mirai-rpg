import Phaser from "phaser";
import { getTimeOfDay } from "../phase/timeOfDay";
import { Direction } from "../systems/interaction";

export type RoomName = "devRoom" | "mirai" | "shared" | "north" | "hall" | "east" | "west" | "timeLab" | "spaceLab" | "oldLab";

export type RoomLayout = {
  image: string;
  afterCaptureImage?: string;
  cast?: { key: string; label: string; pos: [number, number] }[];
  padTopPx?: number;
  timesOfDay?: string[];
  spawn: [number, number];
  collision: number[][];
  targets: {
    key: string;
    interactions: { stand: [number, number]; facing: Direction }[];
    messages: string[];
  }[];
  playerDisplay: { widthPx: number; heightPx: number; footOffsetYPx: number };
  foregrounds: { image: string; depthY: number }[];
};

function getLayoutKey(roomName: RoomName): string {
  return `room:${roomName}:layout`;
}

export function preloadRoomAssets(scene: Phaser.Scene, roomName: RoomName): void {
  const assetDir = `assets/rooms/${roomName}`;
  const layoutKey = getLayoutKey(roomName);
  scene.load.json(layoutKey, `${assetDir}/layout.json`);
  scene.load.once(`filecomplete-json-${layoutKey}`, () => {
    const layout = getRoomLayout(scene, roomName);
    const fileNames = [layout.image, ...layout.foregrounds.map(({ image }) => image)];
    if (layout.afterCaptureImage) {
      fileNames.push(layout.afterCaptureImage);
    }
    for (const timeOfDay of layout.timesOfDay ?? ["morning", "evening"]) {
      for (const fileName of fileNames) {
        scene.load.image(`room:${roomName}:${timeOfDay}:${fileName}`, `${assetDir}/${timeOfDay}/${fileName}`);
      }
    }
  });
}

export function getRoomLayout<T extends RoomLayout = RoomLayout>(scene: Phaser.Scene, roomName: RoomName): T {
  return scene.cache.json.get(getLayoutKey(roomName)) as T;
}

export function getRoomTextureKey(scene: Phaser.Scene, roomName: RoomName, fileName: string): string {
  const { timesOfDay } = getRoomLayout(scene, roomName);
  const timeOfDay = getTimeOfDay(scene);
  const availableTimeOfDay = timesOfDay && !timesOfDay.includes(timeOfDay) ? "morning" : timeOfDay;
  return `room:${roomName}:${availableTimeOfDay}:${fileName}`;
}
