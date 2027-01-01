import type Phaser from "phaser";
import type { DialogueLine } from "./dialogue";
import { PROGRESS_KEYS } from "./progressKeys";
// 段階つきのヒント。目的までの道のりを、進み具合で決まる手順（ステップ）に分け、
// 今いる手順のヒントを出す。同じ手順の間に何度も聞くと、1段ずつ答えに近づく。
// 例：ソファの走り書きを読むまでは「ソファを見て」、読んだ後は「その途中の床を見て」。
export type HintStep = {
  id: string;
  // この手順を終えたか。終えた手順は飛ばし、最初のまだ終えていない手順のヒントを出す。
  isDone: (scene: Phaser.Scene) => boolean;
  // 聞くたびに1段進む。最後の段の後は、最後の段を繰り返す。
  hints: readonly (readonly DialogueLine[])[];
};

export function findCurrentHintStep(scene: Phaser.Scene, steps: readonly HintStep[]): HintStep | null {
  return steps.find((step) => !step.isDone(scene)) ?? null;
}

// 今の手順のヒントを返し、その手順の段を1つ進める。すべての手順を終えていればnullを返す。
// 何段目まで聞いたかは、ミライの経験として周をまたいで残す。
export function takeHint(scene: Phaser.Scene, steps: readonly HintStep[]): DialogueLine[] | null {
  const step = findCurrentHintStep(scene, steps);
  if (!step) return null;
  const heard: Record<string, number> = scene.registry.get(PROGRESS_KEYS.hintStagesHeard) ?? {};
  const stage = Math.min(heard[step.id] ?? 0, step.hints.length - 1);
  scene.registry.set(PROGRESS_KEYS.hintStagesHeard, { ...heard, [step.id]: stage + 1 });
  return [...step.hints[stage]];
}
