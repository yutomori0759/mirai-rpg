import Phaser from "phaser";
import { getGamePhase } from "../systems/gamePhase";

// オープニングナレーションの固定テキスト（docs/concept.mdの世界観を短くまとめたもの）。
// 1画面に1行ずつ表示し、Zキーで次へ進む。
const NARRATION_LINES: string[] = [
  "西暦24xx年。",
  "巨大隕石による災害で、地表は荒廃した。",
  "人々は、地下の居住区で暮らしている。",
  "ここは、そんな地下研究所のひとつ。",
  "少女型アンドロイド「ミライ」は、",
  "研究員たちと共に、ここで暮らしている。",
];

/**
 * ゲーム開始時のオープニングシーン。固定テキストのナレーションを表示し、
 * Zキーで1行ずつ進める。最後まで読むとミライの個室へ遷移する。
 *
 * gamePhaseが既に"opening"を過ぎている場合（一度でも自由行動が始まっている場合）は、
 * ナレーションを飛ばして直接ミライの個室へ遷移する。「時間を戻す」操作では
 * フェーズが戻らないため、巻き戻し後にこのシーンを経由してもナレーションは流れない。
 */
export class OpeningScene extends Phaser.Scene {
  private lineIndex = 0;
  private narrationText!: Phaser.GameObjects.Text;
  private continueKey!: Phaser.Input.Keyboard.Key;

  constructor() {
    super("OpeningScene");
  }

  create(): void {
    if (getGamePhase(this) !== "opening") {
      this.scene.start("MiraisRoomScene");
      return;
    }

    this.lineIndex = 0;
    this.cameras.main.setBackgroundColor("#000000");

    this.narrationText = this.add
      .text(400, 300, "", {
        fontSize: "20px",
        color: "#ffffff",
        align: "center",
        wordWrap: { width: 600 },
      })
      .setOrigin(0.5);

    this.add
      .text(400, 560, "Zキーで進む", {
        fontSize: "14px",
        color: "#888888",
      })
      .setOrigin(0.5);

    this.continueKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.Z);

    this.renderCurrentLine();
  }

  private renderCurrentLine(): void {
    this.narrationText.setText(NARRATION_LINES[this.lineIndex]);
  }

  update(): void {
    if (!Phaser.Input.Keyboard.JustDown(this.continueKey)) {
      return;
    }

    this.lineIndex += 1;
    if (this.lineIndex < NARRATION_LINES.length) {
      this.renderCurrentLine();
      return;
    }

    // ナレーションを最後まで読んだ。フェーズを進めるのはミライの第一声を言い終えたあと
    // （MiraisRoomScene側）なので、ここではまだ"opening"のままシーンだけ遷移する。
    this.scene.start("MiraisRoomScene");
  }
}
