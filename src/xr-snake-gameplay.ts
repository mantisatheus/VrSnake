import { Vector3, type Scene } from "three";
import { attachControllerDirectionSelect, createPendingDirection } from "./controller-direction.ts";
import { createInitialSnakeState, GRID_CELL_SIZE_METERS, type SnakeDirection, type SnakeState } from "./game-state.ts";
import { advanceSnake, createMovementLoop } from "./snake-movement.ts";

export interface XRSnakeGameplay {
  start(session: XRSession): void;
  stop(): void;
  selectDirection(direction: SnakeDirection): void;
  getState(): SnakeState;
}

export function createXRSnakeGameplay(
  scene: Scene,
  getControllerForward?: (inputSource: XRInputSource) => Vector3,
): XRSnakeGameplay {
  let state = createInitialSnakeState();
  let disposeSelect: (() => void) | undefined;
  const pending = createPendingDirection();
  const movement = createMovementLoop(() => {
    const selected = pending.consume();
    state = selected
      ? advanceSnake({ ...state, direction: selected })
      : advanceSnake(state);
    syncSegmentPosition(scene, state);
  });

  return {
    start(session) {
      if (disposeSelect) {
        disposeSelect();
      }
      if (getControllerForward) {
        disposeSelect = attachControllerDirectionSelect(
          session,
          getControllerForward,
          pending.select,
        );
      }
      movement.start();
    },
    stop() {
      movement.stop();
      if (disposeSelect) {
        disposeSelect();
        disposeSelect = undefined;
      }
    },
    selectDirection(direction) {
      pending.select(direction);
    },
    getState() {
      return state;
    },
  };
}

function syncSegmentPosition(scene: Scene, state: SnakeState): void {
  const segment = scene.getObjectByName("VrSnake segment");
  if (!segment) {
    return;
  }
  const position = state.segments[0];
  segment.position.set(
    position.x * GRID_CELL_SIZE_METERS,
    (position.y + 0.5) * GRID_CELL_SIZE_METERS,
    position.z * GRID_CELL_SIZE_METERS,
  );
}
