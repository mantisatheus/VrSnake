export interface GridPosition {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export const GRID_CELL_SIZE_METERS = 0.05;
export const INITIAL_SNAKE_FLOOR_CLEARANCE_METERS = 1;

export const DIRECTION_OFFSETS = {
  positiveX: { x: 1, y: 0, z: 0 },
  negativeX: { x: -1, y: 0, z: 0 },
  positiveY: { x: 0, y: 1, z: 0 },
  negativeY: { x: 0, y: -1, z: 0 },
  positiveZ: { x: 0, y: 0, z: 1 },
  negativeZ: { x: 0, y: 0, z: -1 },
} as const satisfies Record<string, GridPosition>;

export type SnakeDirection = keyof typeof DIRECTION_OFFSETS;

export interface SnakeState {
  readonly segments: readonly GridPosition[];
  readonly direction: SnakeDirection;
}

export function createInitialSnakeState(): SnakeState {
  const initialGridY =
    INITIAL_SNAKE_FLOOR_CLEARANCE_METERS / GRID_CELL_SIZE_METERS;
  return {
    segments: [{ x: 0, y: initialGridY, z: 0 }],
    direction: "positiveX",
  };
}
