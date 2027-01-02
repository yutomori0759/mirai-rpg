import { BaseGameplayScene } from "./BaseGameplayScene";
import { getArrival, MAPS } from "./mapLinks";
import { TILE_SIZE_PX } from "./roomLayouts";
import { shadowOffset } from "../systems/sideRoute";

type Route = "surface" | "road" | "site";
type Entry = NonNullable<Parameters<BaseGameplayScene["create"]>[0]> & { storyWalk?: boolean };

export class SideRouteScene extends BaseGameplayScene {
  private storyWalk = false;

  constructor(private readonly route: Route) {
    super(MAPS[route].sceneKey);
  }

  // 入場前に横スクロール用の背景とキャラクターを読み込む。
  preload(): void {
    this.loadMiraiTextures();
    if (!this.textures.exists(this.route)) {
      this.load.image(this.route, `assets/rooms/${this.route}/morning/room.png`);
    }
  }

  // 通常の入場・ロードと、第8章からの自動歩行を区別する。
  create(data: Entry = {}): void {
    this.storyWalk = !!data.storyWalk && this.route !== "surface";
    super.create({ ...data, facingDirection: data.facingDirection ?? "right" });
  }

  protected buildRoom(): void {
    const { room } = MAPS[this.route];
    this.eventRoom = room;
    const widthPx = room.widthInTiles * TILE_SIZE_PX;
    const imageWidthPx = this.textures.get(this.route).getSourceImage().width * 2;
    for (let x = 0; x < widthPx; x += imageWidthPx) {
      this.addRoomImage(x, 0, this.route).setScale(2);
    }
    this.characterDisplay = { widthPx: 40, heightPx: 60, footOffsetYPx: this.route === "road" ? -14 : -20 };
    for (let x = 0; x < room.widthInTiles; x++) {
      this.blockTile(x, room.y - 1);
      this.blockTile(x, room.y + 1);
    }
    this.blockTile(-1, room.y);
    this.blockTile(room.widthInTiles, room.y);
    this.addLinkedDoors(this.route);
    this.setPlayerStart(this.route === "surface" ? 2 : 1, room.y);
    this.player = this.createPlayerSprite();
  }

  protected onRoomReady(): void {
    this.cameras.main.setZoom(1).setBounds(0, 0, Math.max(800, this.eventRoom.widthInTiles * TILE_SIZE_PX), 600);
    if (!this.storyWalk) return;
    const underground = this.route === "road";
    this.updatePlayerWalkAnimation("right");
    this.tweens.add({
      targets: this.player,
      x: this.gridToPx(underground ? this.eventRoom.widthInTiles - 1 : 16),
      duration: underground ? 90000 : 4200,
      onComplete: () => {
        if (underground) {
          this.scene.start(MAPS.site.sceneKey, { ...getArrival("site", "road"), storyWalk: true });
        } else {
          this.placePlayerAt(16, this.eventRoom.y, "right");
          this.stopPlayerWalkAnimation();
          this.storyWalk = false;
          this.events.emit("siteReached");
        }
      },
    });
  }

  // 自動歩行中は自由操作・セーブ・影の抽選を停止する。
  update(time: number, delta: number): void {
    if (!this.storyWalk) super.update(time, delta);
  }

  protected spawnEnemy(index: number, total: number): void {
    const offset = shadowOffset(index, total, this.player.x, this.eventRoom.widthInTiles * TILE_SIZE_PX);
    this.spawnEnemyAtPixelPosition(this.player.x + offset, this.player.y);
  }
}
