import {
  createInitialSnakeState,
  DIRECTION_OFFSETS,
  type GridPosition,
  type SnakeState,
} from "./game-state.ts";
import { advanceSnake } from "./snake-movement.ts";
import { chooseTargetPosition } from "./target-placement.ts";

export interface SnakeGameState {
  readonly snake: SnakeState;
  readonly target: GridPosition;
  readonly score: number;
  readonly bestScore: number;
}

export function createSnakeGameState(
  bestScore = 0,
  random: () => number = Math.random,
): SnakeGameState {
  if (!Number.isSafeInteger(bestScore) || bestScore < 0) {
    throw new RangeError("Best score must be a non-negative integer.");
  }

  const snake = createInitialSnakeState();
  return {
    snake,
    target: chooseTargetPosition(snake.segments, random),
    score: 0,
    bestScore,
  };
}

export function advanceSnakeGame(
  state: SnakeGameState,
  random: () => number = Math.random,
): SnakeGameState {
  const head = state.snake.segments[0];
  const direction = DIRECTION_OFFSETS[state.snake.direction];
  const nextHead = {
    x: head.x + direction.x,
    y: head.y + direction.y,
    z: head.z + direction.z,
  };
  const collected = samePosition(nextHead, state.target);
  const snake = advanceSnake(state.snake, collected);
  const score = state.score + Number(collected);

  return {
    snake,
    target: collected
      ? chooseTargetPosition(snake.segments, random)
      : state.target,
    score,
    bestScore: Math.max(state.bestScore, score),
  };
}

function samePosition(a: GridPosition, b: GridPosition): boolean {
  return a.x === b.x && a.y === b.y && a.z === b.z;
}
