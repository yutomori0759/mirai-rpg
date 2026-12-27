export type Direction = "up" | "down" | "left" | "right";

export type Interaction = { gridX: number; gridY: number; facing: Direction };

export function getInteractionsAroundTile(gridX: number, gridY: number): Interaction[] {
  return [
    { gridX, gridY: gridY + 1, facing: "up" },
    { gridX, gridY: gridY - 1, facing: "down" },
    { gridX: gridX + 1, gridY, facing: "left" },
    { gridX: gridX - 1, gridY, facing: "right" },
  ];
}

export function findByInteraction<T extends { interactions: Interaction[] }>(
  targets: T[],
  current: Interaction,
): T | undefined {
  return targets.find((target) =>
    target.interactions.some(
      (interaction) =>
        interaction.gridX === current.gridX &&
        interaction.gridY === current.gridY &&
        interaction.facing === current.facing,
    ),
  );
}
