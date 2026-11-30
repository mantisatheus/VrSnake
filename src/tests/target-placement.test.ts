import { describe, expect, it } from "vitest";
import type { GridPosition } from "../game-state.ts";
import { chooseTargetPosition } from "../target-placement.ts";

function chebyshevDistance(a: GridPosition, b: GridPosition): number {
  return Math.max(
    Math.abs(a.x - b.x),
    Math.abs(a.y - b.y),
    Math.abs(a.z - b.z),
  );
}

describe("target placement", () => {
  it("never places a target below the floor", () => {
    const target = chooseTargetPosition([{ x: 0, y: 0, z: 0 }], () => 0);

    expect(target.y).toBeGreaterThanOrEqual(0);
  });

  it("can place a target at floor level when the snake is far below it", () => {
    const snake = [
      { x: 3, y: -10_000, z: -2 },
      { x: 3, y: 0, z: -2 },
      { x: 2, y: 0, z: -2 },
    ];
    const target = chooseTargetPosition(snake, () => 0);

    expect(target.y).toBe(0);
    expect(snake).not.toContainEqual(target);
  });

  it("chooses a reproducible unoccupied cell near the snake head", () => {
    const snake = [
      { x: 100_000, y: 50_000, z: 25_000 },
      { x: 99_999, y: 50_000, z: 25_000 },
    ];
    const random = () => 0.5;

    const first = chooseTargetPosition(snake, random);
    const second = chooseTargetPosition(snake, random);

    expect(first).toEqual(second);
    expect(snake).not.toContainEqual(first);
    expect(chebyshevDistance(first, snake[0])).toBe(1);
  });

  it("expands beyond occupied neighboring cells without imposing a board boundary", () => {
    const head = { x: 0, y: 0, z: 0 };
    const occupied: GridPosition[] = [head];
    for (let x = -1; x <= 1; x += 1) {
      for (let y = -1; y <= 1; y += 1) {
        for (let z = -1; z <= 1; z += 1) {
          if (x !== 0 || y !== 0 || z !== 0) {
            occupied.push({ x, y, z });
          }
        }
      }
    }

    const target = chooseTargetPosition(occupied, () => 0.5);

    expect(occupied).not.toContainEqual(target);
    expect(chebyshevDistance(target, head)).toBe(2);
  });
});
