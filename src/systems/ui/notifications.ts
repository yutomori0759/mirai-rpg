import type Phaser from "phaser";
import { getCurrentObjective } from "../objective";

export const noticeTypes = {
  memory: ["book", "記憶を解放"],
  save: ["save", "セーブ完了"],
  objective: ["lab", "目的を更新"],
  rewind: ["rewind", "完全巻き戻し"],
  system: ["gem", "端末を更新"],
} as const;
export type NoticeKind = keyof typeof noticeTypes;
type Notice = { kind: NoticeKind; message: string };
export const durationMs = 2500;

export class Notifications {
  private pending: Notice[] = [];
  private startedAtMs: number | undefined;
  private objective?: string;
  private held = false;
  // trueの間は通知を出さずに溜めておく（チュートリアルなど、読んでほしい会話と重ならないようにする）。
  hold(held: boolean) {
    this.held = held;
  }
  enqueue(kind: NoticeKind, message: string) {
    this.pending.push({ kind, message });
  }

  updateObjective(next: string, isMilestone = false) {
    if (next === this.objective) return;
    this.pending = this.pending.filter((item, i) => item.kind !== "objective" || (i === 0 && this.startedAtMs !== undefined));
    if (this.objective !== undefined && next && isMilestone) this.enqueue("objective", next);
    this.objective = next;
  }

  current(nowMs: number) {
    if (this.held) {
      this.startedAtMs = undefined;
      return null;
    }
    if (this.startedAtMs !== undefined && nowMs - this.startedAtMs >= durationMs) {
      this.pending.shift();
      this.startedAtMs = undefined;
    }
    if (!this.pending.length) return null;
    this.startedAtMs ??= nowMs;
    return { ...this.pending[0], item: this.pending[0], ageMs: nowMs - this.startedAtMs };
  }
}

const queues = new WeakMap<object, Notifications>();

export function notifications(scene: Phaser.Scene, reset = false) {
  const registry = scene.registry;
  let queue = queues.get(registry);
  if (!queue || reset) {
    queue = new Notifications();
    queue.updateObjective(getCurrentObjective(scene).text);
    queues.set(registry, queue);
  }
  return queue;
}
