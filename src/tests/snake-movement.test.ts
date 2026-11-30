import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createInitialSnakeState,
  type GridPosition,
  type SnakeDirection,
} from "../game-state.ts";
import { advanceSnake, createMovementLoop } from "../snake-movement.ts";

const directionCases: [SnakeDirection, GridPosition][] = [
  ["positiveX", { x: 1, y: 20, z: 0 }],
  ["negativeX", { x: -1, y: 20, z: 0 }],
  ["positiveY", { x: 0, y: 21, z: 0 }],
  ["negativeY", { x: 0, y: 19, z: 0 }],
  ["positiveZ", { x: 0, y: 20, z: 1 }],
  ["negativeZ", { x: 0, y: 20, z: -1 }],
];

describe("snake movement", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each(directionCases)(
    "advances one grid cell in the %s direction",
    (direction, expectedPosition) => {
      const state = { ...createInitialSnakeState(), direction };

      expect(advanceSnake(state).segments[0]).toEqual(expectedPosition);
    },
  );

  it("does not mutate the previous state", () => {
    const initialState = createInitialSnakeState();
    advanceSnake(initialState);

    expect(initialState).toEqual({
      segments: [{ x: 0, y: 20, z: 0 }],
      direction: "positiveX",
    });
  });

  it("ticks every 500 ms, starts only once, and stops cleanly", () => {
    vi.useFakeTimers();
    const onTick = vi.fn();
    const movementLoop = createMovementLoop(onTick);

    movementLoop.start();
    movementLoop.start();

    vi.advanceTimersByTime(499);
    expect(onTick).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(onTick).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(500);
    expect(onTick).toHaveBeenCalledTimes(2);

    movementLoop.stop();
    vi.advanceTimersByTime(500);
    expect(onTick).toHaveBeenCalledTimes(2);
  });
});
