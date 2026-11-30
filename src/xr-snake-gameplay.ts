import {
  CylinderGeometry,
  Mesh,
  MeshBasicMaterial,
  Vector3,
  type Object3D,
  type Scene,
} from "three";
import {
  attachControllerDirectionSelect,
  createPendingDirection,
  getControllerForward,
  quantizeControllerForward,
} from "./controller-direction.ts";
import {
  DIRECTION_OFFSETS,
  createInitialSnakeState,
  GRID_CELL_SIZE_METERS,
  type SnakeDirection,
  type SnakeState,
} from "./game-state.ts";
import { advanceSnake, createMovementLoop } from "./snake-movement.ts";

export const DIRECTION_PREVIEW_LENGTH_METERS = 1;
const CONTROLLER_AIM_CHANGE_THRESHOLD = 0.02;

export interface XRSnakeGameplay {
  start(session: XRSession): void;
  stop(): void;
  update(): void;
  selectDirection(direction: SnakeDirection): void;
  getState(): SnakeState;
}

export function createXRSnakeGameplay(
  scene: Scene,
  controllers: readonly Object3D[],
): XRSnakeGameplay {
  let state = createInitialSnakeState();
  let disposeSelect: (() => void) | undefined;
  const pending = createPendingDirection();
  const previewRay = new Mesh(
    new CylinderGeometry(
      0.004,
      0.004,
      DIRECTION_PREVIEW_LENGTH_METERS,
      8,
    ),
    new MeshBasicMaterial({ color: 0x31e8ff, transparent: true, opacity: 0.9 }),
  );
  previewRay.name = "VrSnake direction preview ray";
  previewRay.visible = false;
  scene.add(previewRay);

  let previewDirection = state.direction;
  let activeControllerIndex = 0;
  let previousForwards: Vector3[] | undefined;

  const syncPreviewRay = () => {
    const head = state.segments[0];
    const offset = DIRECTION_OFFSETS[previewDirection];
    const direction = new Vector3(offset.x, offset.y, offset.z);
    const headPosition = new Vector3(
      head.x * GRID_CELL_SIZE_METERS,
      (head.y + 0.5) * GRID_CELL_SIZE_METERS,
      head.z * GRID_CELL_SIZE_METERS,
    );
    previewRay.position
      .copy(headPosition)
      .addScaledVector(direction, DIRECTION_PREVIEW_LENGTH_METERS / 2);
    previewRay.quaternion.setFromUnitVectors(
      new Vector3(0, 1, 0),
      direction,
    );
  };

  const movement = createMovementLoop(() => {
    const selected = pending.consume();
    state = selected
      ? advanceSnake({ ...state, direction: selected })
      : advanceSnake(state);
    syncSegmentPosition(scene, state);
    syncPreviewRay();
  });

  return {
    start(_session) {
      if (disposeSelect) {
        disposeSelect();
      }
      const removeListeners = controllers.map((controller, index) =>
        attachControllerDirectionSelect(controller, (direction) => {
          activeControllerIndex = index;
          previewDirection = direction;
          pending.select(direction);
          syncPreviewRay();
        }),
      );
      disposeSelect = () => removeListeners.forEach((remove) => remove());
      previewRay.visible = true;
      previousForwards = undefined;
      syncPreviewRay();
      movement.start();
    },
    stop() {
      movement.stop();
      previewRay.visible = false;
      if (disposeSelect) {
        disposeSelect();
        disposeSelect = undefined;
      }
    },
    update() {
      if (!previewRay.visible || controllers.length === 0) {
        return;
      }

      const forwards = controllers.map((controller) =>
        getControllerForward(controller),
      );
      if (previousForwards) {
        let largestChange = CONTROLLER_AIM_CHANGE_THRESHOLD;
        for (let index = 0; index < forwards.length; index += 1) {
          const change = previousForwards[index].angleTo(forwards[index]);
          if (change > largestChange) {
            largestChange = change;
            activeControllerIndex = index;
          }
        }
      }
      previousForwards = forwards.map((forward) => forward.clone());
      const activeForward = forwards[activeControllerIndex];
      if (activeForward) {
        previewDirection = quantizeControllerForward(activeForward);
        syncPreviewRay();
      }
    },
    selectDirection(direction) {
      pending.select(direction);
      previewDirection = direction;
      syncPreviewRay();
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
