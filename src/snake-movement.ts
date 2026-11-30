import { DIRECTION_OFFSETS, type SnakeState } from "./game-state.ts";

export const MOVEMENT_INTERVAL_MS = 500;

export function advanceSnake(state: SnakeState): SnakeState {
  const head = state.segments[0];
  const offset = DIRECTION_OFFSETS[state.direction];

  return {
    segments: [
      {
        x: head.x + offset.x,
        y: head.y + offset.y,
        z: head.z + offset.z,
      },
    ],
    direction: state.direction,
  };
}

export interface MovementLoop {
  start(): void;
  stop(): void;
}

export function createMovementLoop(onTick: () => void): MovementLoop {
  let intervalId: ReturnType<typeof setInterval> | undefined;

  return {
    start() {
      if (intervalId !== undefined) {
        return;
      }

      intervalId = setInterval(onTick, MOVEMENT_INTERVAL_MS);
    },
    stop() {
      if (intervalId === undefined) {
        return;
      }

      clearInterval(intervalId);
      intervalId = undefined;
    },
  };
}
