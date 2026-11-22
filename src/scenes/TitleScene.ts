import Phaser from "phaser";

// ゲームタイトル名。画面表示の他、ブラウザのタブタイトル等で再利用する想定。
export const GAME_TITLE = "INTERFACE_0";

// タイトル見出し用のフォント。硬い印象のSF調ディスプレイフォント（index.htmlでGoogle Fonts
// から読み込んでいる）。Phaserはフォントの事前読み込みをしないため、createNewGame
// Text()を呼ぶ前にFont Loading API（document.fonts.load）で読み込み完了を待つ
// （読み込み前に描画すると、フォールバックフォントのまま表示され続けてしまう）。
const TITLE_FONT_FAMILY = "Orbitron";

/**
 * タイトル画面。ゲーム起動時に最初に表示する画面（DebugStartSceneの通常起動から来る）。
 * 現時点では「ニューゲーム」の1項目だけを選べる。選択するとOpeningScene（オープニング
 * ナレーション）へ遷移する。
 */
export class TitleScene extends Phaser.Scene {
  private menuItemText!: Phaser.GameObjects.Text;
  private confirmKey!: Phaser.Input.Keyboard.Key;

  constructor() {
    super("TitleScene");
  }

  create(): void {
    this.cameras.main.setBackgroundColor("#000000");

    this.confirmKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.Z);

    // フォントが既に読み込み済み（2回目以降の訪問等）ならすぐに描画し、未読み込みなら
    // 読み込み完了を待ってから描画する。どちらの場合もフォールバックフォントでの
    // 一瞬の表示を避けるため、タイトル文字列自体はフォント確定後にのみ作る。
    document.fonts.load(`900 48px "${TITLE_FONT_FAMILY}"`).then(() => {
      this.renderTitleText();
    });
  }

  private renderTitleText(): void {
    this.add
      .text(400, 220, GAME_TITLE, {
        fontFamily: TITLE_FONT_FAMILY,
        fontSize: "48px",
        color: "#ffffff",
        fontStyle: "900",
      })
      .setOrigin(0.5);

    this.menuItemText = this.add
      .text(400, 380, "ニューゲーム", {
        fontSize: "22px",
        color: "#ffff99",
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    this.menuItemText.on("pointerdown", () => {
      this.startNewGame();
    });

    this.add
      .text(400, 560, "Zキー、またはクリックで選択", {
        fontSize: "14px",
        color: "#888888",
      })
      .setOrigin(0.5);
  }

  update(): void {
    if (Phaser.Input.Keyboard.JustDown(this.confirmKey)) {
      this.startNewGame();
    }
  }

  private startNewGame(): void {
    this.scene.start("OpeningScene");
  }
}
