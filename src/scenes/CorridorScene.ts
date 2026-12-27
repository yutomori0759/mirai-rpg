import { BaseGameplayScene } from "./BaseGameplayScene";
import { MapId, MAPS } from "./mapLinks";
import { getRoomLayout, preloadRoomAssets, RoomName } from "./roomAssets";

const OUTSIDE_CORRIDOR_COLOR = "#100f1e";

export abstract class CorridorScene extends BaseGameplayScene {
  private readonly mapId: MapId & RoomName;
  private readonly title: string;

  constructor(mapId: MapId & RoomName, title: string) {
    super(MAPS[mapId].sceneKey);
    this.mapId = mapId;
    this.title = title;
  }

  // シーン開始前に1回呼ばれる。このシーンで使う画像と配置データを読み込む。
  preload(): void {
    this.loadMiraiTextures();
    preloadRoomAssets(this, this.mapId);
  }

  protected buildRoom(): void {
    this.registerUiGameObject(
      this.add
        .text(16, 16, `矢印キー/WASDで移動　Zで調べる　Enterでメニュー（${this.title}）`, {
          fontSize: "16px",
          color: "#ffffff",
          backgroundColor: "#000000a0",
        })
        .setScrollFactor(0),
    );

    const { room } = MAPS[this.mapId];
    const layout = getRoomLayout(this, this.mapId);
    this.buildLayoutRoom(room, this.mapId, layout, OUTSIDE_CORRIDOR_COLOR);
    this.addLinkedDoors(this.mapId);

    const [spawnX, spawnY] = layout.spawn;
    this.setPlayerStart(room.x + spawnX, room.y + spawnY);
    this.player = this.createPlayerSprite();
  }
}
