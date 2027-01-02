export const captureWeights = [
  [1, 50],   // 回収
  [2, 15],   // 増殖
  [4, 7],    // 端末崩壊
  [5, 5],    // 応答なし
  [7, 1],    // 観測禁止
  [14, 4],   // 文字化け
  [16, 5],   // タイムアウト
  [17, 6],   // 再接続
  [18, 0.5], // 途切れた声
  [19, 2.5], // 接続先の不一致
  [20, 4],   // 操作信号の消失
] as const;

export function chooseEffect(roll: number) {
  let remaining = roll * 100;
  for (const [id, weight] of captureWeights) {
    if (remaining < weight) return id;
    remaining -= weight;
  }
  return 1;
}
