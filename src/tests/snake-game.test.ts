import { describe, expect, it } from "vitest";
import {
  advanceSnakeGame,
  createSnakeGameState,
  type SnakeGameState,
} from "../snake-game.ts";
import { createBestScoreStore } from "../best-score-store.ts";

describe("snake game scoring", () => {
  it("creates a run with a target on an unoccupied cell", () => {
    const state = createSnakeGameState(7, () => 0);

    expect(state.score).toBe(0);
    expect(state.bestScore).toBe(7);
    expect(state.snake.segments).not.toContainEqual(state.target);
  });

  it("grows, scores once, and replaces a collected target", () => {
    const state: SnakeGameState = {
      snake: {
        segments: [
          { x: 0, y: 0, z: 0 },
          { x: -1, y: 0, z: 0 },
        ],
        direction: "positiveX",
      },
      target: { x: 1, y: 0, z: 0 },
      score: 2,
      bestScore: 4,
    };

    const collected = advanceSnakeGame(state, () => 0);
    const nextTick = advanceSnakeGame(collected, () => 0);

    expect(collected.snake.segments).toEqual([
      { x: 1, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 },
      { x: -1, y: 0, z: 0 },
    ]);
    expect(collected.score).toBe(3);
    expect(collected.bestScore).toBe(4);
    expect(collected.target).not.toEqual(state.target);
    expect(collected.snake.segments).not.toContainEqual(collected.target);
    expect(nextTick.score).toBe(3);
  });

  it("updates the best score when a run exceeds the previous best", () => {
    const state: SnakeGameState = {
      snake: {
        segments: [{ x: 0, y: 0, z: 0 }],
        direction: "positiveX",
      },
      target: { x: 1, y: 0, z: 0 },
      score: 8,
      bestScore: 8,
    };

    expect(advanceSnakeGame(state, () => 0)).toMatchObject({
      score: 9,
      bestScore: 9,
    });
  });
});

describe("best score persistence", () => {
  it("loads and saves the best score through an injectable storage port", () => {
    const data = new Map<string, string>([["vrsnake.bestScore", "12"]]);
    const storage = {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => data.set(key, value),
    };
    const store = createBestScoreStore(storage);

    expect(store.load()).toBe(12);
    store.save(10);
    expect(store.load()).toBe(12);
    store.save(15);
    expect(store.load()).toBe(15);
  });
});
