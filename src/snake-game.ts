import {
  createInitialSnakeState,
  DIRECTION_OFFSETS,
  type GridPosition,
  type SnakeState,
} from "./game-state.ts";
import {
  advanceSnake,
  createMovementLoop,
  type MovementLoop,
} from "./snake-movement.ts";
import { chooseTargetPosition } from "./target-placement.ts";

export type SnakeGameStatus = "playing" | "game-over";

export interface SnakeGameState {
  readonly snake: SnakeState;
  readonly target: GridPosition;
  readonly score: number;
  readonly bestScore: number;
  readonly status: SnakeGameStatus;
}

export interface SnakeGameLoop {
  start(): void;
  stop(): void;
  queueDirection(direction: SnakeState["direction"]): void;
  getState(): SnakeGameState;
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
    status: "playing",
  };
}

export function advanceSnakeGame(
  state: SnakeGameState,
  random: () => number = Math.random,
): SnakeGameState {
  if (state.status === "game-over") {
    return state;
  }

  const head = state.snake.segments[0];
  const direction = DIRECTION_OFFSETS[state.snake.direction];
  const nextHead = {
    x: head.x + direction.x,
    y: head.y + direction.y,
    z: head.z + direction.z,
  };
  const collected = samePosition(nextHead, state.target);
  const snake = advanceSnake(state.snake, collected);
  const selfCollision = snake.segments
    .slice(1)
    .some((segment) => samePosition(nextHead, segment));
  const belowFloor = nextHead.y < 0;
  const score = state.score + Number(collected);

  return {
    snake,
    target: collected
      ? chooseTargetPosition(snake.segments, random)
      : state.target,
    score,
    bestScore: Math.max(state.bestScore, score),
    status: selfCollision || belowFloor ? "game-over" : "playing",
  };
}

export function createSnakeGameLoop(
  initialState: SnakeGameState,
  random: () => number = Math.random,
  onStateChange?: (state: SnakeGameState) => void,
): SnakeGameLoop {
  let state = initialState;
  let pendingDirection: SnakeState["direction"] | undefined;
  let movement: MovementLoop;

  movement = createMovementLoop(() => {
    if (state.status === "game-over") {
      movement.stop();
      return;
    }

    const tickState = pendingDirection
      ? {
          ...state,
          snake: { ...state.snake, direction: pendingDirection },
        }
      : state;
    pendingDirection = undefined;
    state = advanceSnakeGame(tickState, random);
    onStateChange?.(state);
    if (state.status === "game-over") {
      movement.stop();
    }
  });

  return {
    start() {
      if (state.status === "playing") {
        movement.start();
      }
    },
    stop() {
      movement.stop();
    },
    queueDirection(direction) {
      if (state.status === "playing") {
        pendingDirection = direction;
      }
    },
    getState() {
      return state;
    },
  };
}

function samePosition(a: GridPosition, b: GridPosition): boolean {
  return a.x === b.x && a.y === b.y && a.z === b.z;
}
