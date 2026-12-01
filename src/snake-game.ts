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

export type SnakeGameStatus = "playing" | "paused" | "game-over";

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
  pause(): void;
  resume(): void;
  restart(initialState: SnakeGameState): void;
  setDirection(direction: SnakeState["direction"]): void;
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
  if (state.status !== "playing") {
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
  let movement: MovementLoop;

  movement = createMovementLoop(() => {
    if (state.status === "game-over") {
      movement.stop();
      return;
    }

    state = advanceSnakeGame(state, random);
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
    pause() {
      if (state.status !== "playing") {
        return;
      }
      movement.stop();
      state = { ...state, status: "paused" };
      onStateChange?.(state);
    },
    resume() {
      if (state.status !== "paused") {
        return;
      }
      state = { ...state, status: "playing" };
      onStateChange?.(state);
      movement.start();
    },
    restart(initialState) {
      movement.stop();
      state = initialState;
      onStateChange?.(state);
    },
    setDirection(direction) {
      if (state.status === "playing") {
        if (state.snake.direction !== direction) {
          state = {
            ...state,
            snake: { ...state.snake, direction },
          };
          onStateChange?.(state);
        }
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
