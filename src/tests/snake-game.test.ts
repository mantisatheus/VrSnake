import { afterEach, describe, expect, it, vi } from "vitest";
import {
  advanceSnakeGame,
  createSnakeGameState,
  createSnakeGameLoop,
  type SnakeGameState,
} from "../snake-game.ts";
import { createBestScoreStore } from "../best-score-store.ts";

afterEach(() => {
  vi.useRealTimers();
});

describe("snake game scoring", () => {
  it("creates a run with a target on an unoccupied cell", () => {
    const state = createSnakeGameState(7, () => 0);

    expect(state.score).toBe(0);
    expect(state.bestScore).toBe(7);
    expect(state.status).toBe("playing");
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
      status: "playing",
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
      status: "playing",
    };

    expect(advanceSnakeGame(state, () => 0)).toMatchObject({
      score: 9,
      bestScore: 9,
    });
  });
});

describe("snake game loop", () => {
  it("updates direction immediately without moving before the next tick", () => {
    vi.useFakeTimers();
    const state: SnakeGameState = {
      snake: {
        segments: [{ x: 0, y: 20, z: 0 }],
        direction: "positiveX",
      },
      target: { x: 100, y: 100, z: 100 },
      score: 0,
      bestScore: 0,
      status: "playing",
    };
    const loop = createSnakeGameLoop(state);

    loop.start();
    loop.setDirection("positiveY");

    expect(loop.getState().snake.direction).toBe("positiveY");
    expect(loop.getState().snake.segments[0]).toEqual({ x: 0, y: 20, z: 0 });
    loop.setDirection("negativeZ");
    expect(loop.getState().snake.direction).toBe("negativeZ");
    vi.advanceTimersByTime(499);
    expect(loop.getState().snake.segments[0]).toEqual({ x: 0, y: 20, z: 0 });
    vi.advanceTimersByTime(1);
    expect(loop.getState().snake.segments[0]).toEqual({ x: 0, y: 20, z: -1 });
  });

  it("pauses and resumes the same run without duplicate movement loops", () => {
    vi.useFakeTimers();
    const state: SnakeGameState = {
      snake: {
        segments: [{ x: 0, y: 20, z: 0 }],
        direction: "positiveX",
      },
      target: { x: 100, y: 100, z: 100 },
      score: 4,
      bestScore: 8,
      status: "playing",
    };
    const loop = createSnakeGameLoop(state);

    loop.start();
    vi.advanceTimersByTime(500);
    loop.pause();
    const paused = loop.getState();

    vi.advanceTimersByTime(2_000);
    expect(loop.getState()).toEqual(paused);
    expect(loop.getState().status).toBe("paused");

    loop.resume();
    loop.resume();
    vi.advanceTimersByTime(499);
    expect(loop.getState().snake.segments[0]).toEqual({ x: 1, y: 20, z: 0 });
    vi.advanceTimersByTime(1);
    expect(loop.getState().snake.segments[0]).toEqual({ x: 2, y: 20, z: 0 });
  });

  it("restarts with a fresh snake and zero score while preserving the best score", () => {
    vi.useFakeTimers();
    const state: SnakeGameState = {
      snake: {
        segments: [{ x: 7, y: 20, z: -3 }],
        direction: "negativeZ",
      },
      target: { x: 100, y: 100, z: 100 },
      score: 9,
      bestScore: 12,
      status: "game-over",
    };
    const loop = createSnakeGameLoop(state);
    const fresh = createSnakeGameState(12, () => 0);

    loop.restart(fresh);

    expect(loop.getState()).toEqual(fresh);
    expect(loop.getState().score).toBe(0);
    expect(loop.getState().bestScore).toBe(12);
  });
});

describe("snake game over", () => {
  it("ends and freezes a run when the head hits an occupied body segment", () => {
    const state: SnakeGameState = {
      snake: {
        segments: [
          { x: 0, y: 0, z: 0 },
          { x: -1, y: 0, z: 0 },
          { x: -1, y: 1, z: 0 },
          { x: 0, y: 1, z: 0 },
          { x: 1, y: 1, z: 0 },
          { x: 1, y: 0, z: 0 },
          { x: 2, y: 0, z: 0 },
        ],
        direction: "positiveX",
      },
      target: { x: 100, y: 100, z: 100 },
      score: 3,
      bestScore: 5,
      status: "playing",
    };

    const ended = advanceSnakeGame(state);

    expect(ended.status).toBe("game-over");
    expect(ended.snake.segments[0]).toEqual({ x: 1, y: 0, z: 0 });
    expect(advanceSnakeGame(ended)).toEqual(ended);
  });

  it("allows the head to enter the tail cell when the tail vacates", () => {
    const state: SnakeGameState = {
      snake: {
        segments: [
          { x: 0, y: 0, z: 0 },
          { x: -1, y: 0, z: 0 },
          { x: -1, y: 1, z: 0 },
          { x: 0, y: 1, z: 0 },
          { x: 1, y: 1, z: 0 },
          { x: 1, y: 0, z: 0 },
        ],
        direction: "positiveX",
      },
      target: { x: 100, y: 100, z: 100 },
      score: 0,
      bestScore: 0,
      status: "playing",
    };

    const next = advanceSnakeGame(state);

    expect(next.status).toBe("playing");
    expect(next.snake.segments[0]).toEqual(state.snake.segments.at(-1));
    expect(next.snake.segments).toHaveLength(state.snake.segments.length);
  });

  it("ends the run when the snake moves below floor level", () => {
    const state: SnakeGameState = {
      snake: {
        segments: [{ x: 0, y: 0, z: 0 }],
        direction: "negativeY",
      },
      target: { x: 100, y: 100, z: 100 },
      score: 2,
      bestScore: 4,
      status: "playing",
    };

    const ended = advanceSnakeGame(state);

    expect(ended.status).toBe("game-over");
    expect(ended.snake.segments[0]).toEqual({ x: 0, y: -1, z: 0 });
    expect(advanceSnakeGame(ended)).toEqual(ended);
  });

  it("does not end a run for traveling far on the unbounded grid", () => {
    const state: SnakeGameState = {
      snake: {
        segments: [{ x: 1_000_000, y: 0, z: 1_000_000 }],
        direction: "positiveX",
      },
      target: { x: 0, y: 0, z: 0 },
      score: 0,
      bestScore: 0,
      status: "playing",
    };

    expect(advanceSnakeGame(state).status).toBe("playing");
  });

  it("stops future timer ticks after self-collision", () => {
    vi.useFakeTimers();
    const state: SnakeGameState = {
      snake: {
        segments: [
          { x: 0, y: 0, z: 0 },
          { x: -1, y: 0, z: 0 },
          { x: -1, y: 1, z: 0 },
          { x: 0, y: 1, z: 0 },
          { x: 1, y: 1, z: 0 },
          { x: 1, y: 0, z: 0 },
          { x: 2, y: 0, z: 0 },
        ],
        direction: "positiveX",
      },
      target: { x: 100, y: 100, z: 100 },
      score: 3,
      bestScore: 5,
      status: "playing",
    };
    const loop = createSnakeGameLoop(state);

    loop.start();
    vi.advanceTimersByTime(500);
    const ended = loop.getState();

    expect(ended.status).toBe("game-over");
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(1000);
    expect(loop.getState()).toEqual(ended);
  });

  it("stops future timer ticks after crossing below the floor", () => {
    vi.useFakeTimers();
    const state: SnakeGameState = {
      snake: {
        segments: [{ x: 0, y: 0, z: 0 }],
        direction: "negativeY",
      },
      target: { x: 100, y: 100, z: 100 },
      score: 0,
      bestScore: 0,
      status: "playing",
    };
    const loop = createSnakeGameLoop(state);

    loop.start();
    vi.advanceTimersByTime(500);
    const ended = loop.getState();

    expect(ended.status).toBe("game-over");
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(1000);
    expect(loop.getState()).toEqual(ended);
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
