export function shadowOffset(index: number, total: number, x: number, widthPx: number): number {
  const direction = total === 1 ? (x < widthPx / 2 ? 1 : -1) : (index % 2 === 0 ? -1 : 1);
  const gapPx = 160 + Math.floor(index / 2) * 60;
  return direction * Math.min(gapPx, direction < 0 ? x - 16 : widthPx - 16 - x);
}
