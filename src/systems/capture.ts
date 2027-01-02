const outcomes = [
  [1, 58], [2, 18], [4, 8], [5, 6], [7, 1], [10, 2], [14, 4], [15, 3],
] as const;

export function chooseEffect(roll: number) {
  let remaining = roll * 100;
  for (const [id, weight] of outcomes) {
    if (remaining < weight) return id;
    remaining -= weight;
  }
  return 1;
}

export function createHistory() {
  let count = 0;
  let previousMs: number | undefined;
  return (nowMs: number) => {
    const elapsed = previousMs === undefined ? null : Math.floor((nowMs - previousMs) / 1000);
    previousMs = nowMs;
    return { detections: ++count, elapsed };
  };
}
