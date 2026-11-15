// 会話の1行：誰が、何を話すか。speakerNameが空文字の場合は名前欄を表示しない想定（今回は未使用）。
export type DialogueLine = {
  speakerName: string;
  portraitKey: string;
  text: string;
};

/**
 * 1回の会話（複数行のDialogueLineの連なり）の進行状態を管理する小さなクラス。
 * 「今何行目か」を内部に持ち、advance()を呼ぶたびに次の行へ進む。
 * UI（会話ウィンドウの見た目）はこのクラスの外（RoomScene側）が担当し、
 * このクラスは純粋に「会話データと進行状態」だけを扱う。
 */
export class DialogueSession {
  private readonly lines: DialogueLine[];
  private currentIndex = 0;

  constructor(lines: DialogueLine[]) {
    this.lines = lines;
  }

  // 今表示すべき行
  get currentLine(): DialogueLine {
    return this.lines[this.currentIndex];
  }

  // まだ後に続く行があるか（▼インジケーターの表示に使う）
  get hasNext(): boolean {
    return this.currentIndex < this.lines.length - 1;
  }

  // 次の行へ進む。最後の行にいる場合はfalseを返し、会話終了を知らせる。
  advance(): boolean {
    if (!this.hasNext) {
      return false;
    }
    this.currentIndex += 1;
    return true;
  }
}
