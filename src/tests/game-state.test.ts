import { describe, expect, it } from "vitest";
import {
  DIRECTION_OFFSETS,
  createInitialSnakeState,
} from "../game-state.ts";

describe("snake game state", () => {
  it("starts with one segment at the grid origin moving in world-right", () => {
    expect(createInitialSnakeState()).toEqual({
      segments: [{ x: 0, y: 0, z: 0 }],
      direction: "positiveX",
    });
  });

  it("defines one-cell offsets for all six axis directions", () => {
    expect(DIRECTION_OFFSETS).toEqual({
      positiveX: { x: 1, y: 0, z: 0 },
      negativeX: { x: -1, y: 0, z: 0 },
      positiveY: { x: 0, y: 1, z: 0 },
      negativeY: { x: 0, y: -1, z: 0 },
      positiveZ: { x: 0, y: 0, z: 1 },
      negativeZ: { x: 0, y: 0, z: -1 },
    });
  });
});
