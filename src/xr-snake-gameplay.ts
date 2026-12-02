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
  getControllerForward,
  quantizeControllerForward,
} from "./controller-direction.ts";
import {
  DIRECTION_OFFSETS,
  GRID_CELL_SIZE_METERS,
  type SnakeDirection,
  type SnakeState,
} from "./game-state.ts";
import {
  createBestScoreStore,
  type BestScoreStoragePort,
} from "./best-score-store.ts";
import { createGamePresentation } from "./game-presentation.ts";
import {
  createSnakeGameLoop,
  createSnakeGameState,
  type SnakeGameState,
} from "./snake-game.ts";
import { createSnakeSegment, syncSnakeOutline } from "./scene.ts";
import { createControllerRunControls } from "./controller-run-controls.ts";

export const DIRECTION_PREVIEW_LENGTH_METERS = 1;

export interface XRSnakeGameplay {
  start(session: XRSession): void;
  stop(): void;
  beginRun(): void;
  pause(): void;
  resume(): void;
  restart(): void;
  returnToMenu(): void;
  update(): void;
  selectDirection(direction: SnakeDirection): void;
  getState(): SnakeGameState;
}

export interface XRSnakeGameplayOptions {
  readonly random?: () => number;
  readonly bestScoreStorage?: BestScoreStoragePort;
  readonly onStateChange?: (state: SnakeGameState) => void;
  readonly onExit?: () => void;
  readonly waitForMenuStart?: boolean;
}

export function createXRSnakeGameplay(
  scene: Scene,
  controllers: readonly Object3D[],
  options: XRSnakeGameplayOptions = {},
): XRSnakeGameplay {
  const random = options.random ?? Math.random;
  const onStateChange = options.onStateChange;
  const waitForMenuStart = options.waitForMenuStart ?? false;
  let activeSession: XRSession | undefined;
  const storage = options.bestScoreStorage ?? window.localStorage;
  const bestScoreStore = createBestScoreStore(storage);
  let persistedBestScore = bestScoreStore.load();
  const initialState = createSnakeGameState(persistedBestScore, random);
  const presentation = createGamePresentation(scene);
  let disposeSelect: (() => void) | undefined;
  let previewDirection = initialState.snake.direction;
  let activeControllerIndex = 0;
  let previousForwards: Vector3[] | undefined;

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

  const syncPreviewRay = (snake: SnakeState) => {
    const head = snake.segments[0];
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

  const syncGameState = (state: SnakeGameState) => {
    syncSnakeSegments(scene, state.snake);
    presentation.sync(state);
    syncPreviewRay(state.snake);
    onStateChange?.(state);
    if (state.bestScore > persistedBestScore) {
      bestScoreStore.save(state.bestScore);
      persistedBestScore = state.bestScore;
    }
    if (state.status === "game-over") {
      previewRay.visible = false;
    }
  };

  const setGameplayVisible = (visible: boolean) => {
    presentation.setVisible(visible);
    for (const child of scene.children) {
      if (
        child.name === "VrSnake segment" ||
        child.name === "VrSnake outline"
      ) {
        child.visible = visible;
      }
    }
  };

  const gameLoop = createSnakeGameLoop(
    initialState,
    random,
    syncGameState,
  );
  const restartRun = () => {
    const freshState = createSnakeGameState(persistedBestScore, random);
    gameLoop.restart(freshState);
    syncGameState(freshState);
    setGameplayVisible(true);
    gameLoop.start();
    previewRay.visible = true;
  };
  const runControls = createControllerRunControls({
    onB: () => {
      if (gameLoop.getState().status === "paused") {
        gameLoop.resume();
        syncGameState(gameLoop.getState());
        previewRay.visible = true;
      } else if (gameLoop.getState().status === "playing") {
        gameLoop.pause();
        syncGameState(gameLoop.getState());
        previewRay.visible = false;
      }
    },
    onA: () => {
      gameLoop.stop();
      previewRay.visible = false;
      options.onExit?.();
    },
  });
  presentation.sync(initialState);
  syncSnakeSegments(scene, initialState.snake);
  setGameplayVisible(!waitForMenuStart);

  return {
    start(session) {
      activeSession = session;
      runControls.reset();
      if (disposeSelect) {
        disposeSelect();
      }
      const removeListeners = controllers.map((controller) =>
        attachControllerDirectionSelect(controller, (direction) => {
          const state = gameLoop.getState();
          if (state.status === "game-over") {
            if (presentation.selectRetry(controller)) {
              restartRun();
            } else if (presentation.selectQuit(controller)) {
              gameLoop.stop();
              previewRay.visible = false;
              options.onExit?.();
            }
            return;
          }
          if (state.status !== "playing") {
            return;
          }
          previewDirection = direction;
          gameLoop.setDirection(direction);
          syncPreviewRay(gameLoop.getState().snake);
        }),
      );
      disposeSelect = () => removeListeners.forEach((remove) => remove());
      previewRay.visible = gameLoop.getState().status === "playing";
      previousForwards = undefined;
      syncPreviewRay(gameLoop.getState().snake);
      if (waitForMenuStart) {
        gameLoop.stop();
        setGameplayVisible(false);
        previewRay.visible = false;
      } else {
        setGameplayVisible(true);
        gameLoop.start();
      }
    },
    beginRun() {
      restartRun();
    },
    stop() {
      activeSession = undefined;
      runControls.reset();
      gameLoop.stop();
      if (waitForMenuStart) {
        setGameplayVisible(false);
      }
      previewRay.visible = false;
      if (disposeSelect) {
        disposeSelect();
        disposeSelect = undefined;
      }
    },
    pause() {
      gameLoop.pause();
      previewRay.visible = false;
    },
    resume() {
      gameLoop.resume();
      previewRay.visible = gameLoop.getState().status === "playing";
      syncPreviewRay(gameLoop.getState().snake);
    },
    restart() {
      restartRun();
    },
    returnToMenu() {
      gameLoop.stop();
      setGameplayVisible(false);
      previewRay.visible = false;
    },
    update() {
      presentation.updateHover(controllers);
      if (activeSession) {
        const inputSources = activeSession.inputSources
          ? [...activeSession.inputSources]
          : [];
        runControls.update(inputSources);
      }
      if (
        !previewRay.visible ||
        controllers.length === 0 ||
        gameLoop.getState().status !== "playing"
      ) {
        return;
      }

      const forwards = controllers.map((controller) =>
        getControllerForward(controller),
      );
      if (previousForwards) {
        let largestChange = 0;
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
        syncPreviewRay(gameLoop.getState().snake);
      }
    },
    selectDirection(direction) {
      if (gameLoop.getState().status !== "playing") {
        return;
      }
      previewDirection = direction;
      gameLoop.setDirection(direction);
      syncPreviewRay(gameLoop.getState().snake);
    },
    getState() {
      return gameLoop.getState();
    },
  };
}

function syncSnakeSegments(scene: Scene, state: SnakeState): void {
  const meshes = scene.children.filter(
    (child): child is Mesh => child.name === "VrSnake segment",
  );
  for (const mesh of meshes.slice(state.segments.length)) {
    scene.remove(mesh);
    mesh.geometry.dispose();
    if (Array.isArray(mesh.material)) {
      mesh.material.forEach((material) => material.dispose());
    } else {
      mesh.material.dispose();
    }
  }
  for (const [index, position] of state.segments.entries()) {
    let mesh = meshes[index];
    if (!mesh) {
      mesh = createSnakeSegment(position);
      scene.add(mesh);
      meshes.push(mesh);
    }
    mesh.position.set(
      position.x * GRID_CELL_SIZE_METERS,
      (position.y + 0.5) * GRID_CELL_SIZE_METERS,
      position.z * GRID_CELL_SIZE_METERS,
    );
  }
  syncSnakeOutline(scene, state.segments);
}
