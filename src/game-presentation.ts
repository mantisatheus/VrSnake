import {
  BoxGeometry,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  PerspectiveCamera,
  Quaternion,
  Raycaster,
  Vector3,
  type Object3D,
  type Scene,
} from "three";
import { GRID_CELL_SIZE_METERS, type GridPosition } from "./game-state.ts";
import {
  CUBE_TEXT_EXPLOSION_DURATION_MS,
  CubeText,
} from "./cube-text.ts";
import { getControllerForward } from "./controller-direction.ts";
import { createToonMaterial } from "./scene.ts";
import type { SnakeGameState } from "./snake-game.ts";
import { MenuButton } from "./menu-button.ts";

export interface GamePresentation {
  sync(state: SnakeGameState): void;
  setVisible(visible: boolean): void;
  updateHover(controllers: readonly Object3D[]): void;
  selectRetry(controller: Object3D): boolean;
  selectQuit(controller: Object3D): boolean;
  dispose(): void;
}

export function createGamePresentation(
  scene: Scene,
): GamePresentation {
  const targetSize = 0.04;
  const target = new Mesh(
    new BoxGeometry(targetSize, targetSize, targetSize),
    createToonMaterial(0xff0000),
  );
  target.name = "VrSnake target";
  const outlineBaseGeometry = new BoxGeometry(
    targetSize * 1.02,
    targetSize * 1.02,
    targetSize * 1.02,
  );
  const targetOutline = new LineSegments(
    new EdgesGeometry(outlineBaseGeometry),
    new LineBasicMaterial({ color: 0x000000 }),
  );
  outlineBaseGeometry.dispose();
  targetOutline.name = "VrSnake target outline";
  target.add(targetOutline);
  scene.add(target);

  let previousScore: number | undefined;
  let scoreText: CubeText | undefined;
  let scoreTextTimeout: ReturnType<typeof setTimeout> | undefined;
  let gameOverPanel: Group | undefined;
  let retryButton: MenuButton | undefined;
  let quitButton: MenuButton | undefined;
  let retrySelected = false;
  let quitSelected = false;
  let retryExplosionTimeout: ReturnType<typeof setTimeout> | undefined;
  const gameOverRaycaster = new Raycaster();
  gameOverRaycaster.far = 4;

  const disposeScoreText = () => {
    if (!scoreText) {
      return;
    }
    scoreText.dispose();
    scoreText = undefined;
  };

  const explodeScoreText = () => {
    if (scoreText) {
      scoreText.remove();
    }
  };

  const showScoreText = (score: number) => {
    const camera = scene.children.find(
      (child): child is PerspectiveCamera =>
        child instanceof PerspectiveCamera,
    );
    if (!camera) {
      return;
    }

    if (scoreTextTimeout) {
      clearTimeout(scoreTextTimeout);
    }
    disposeScoreText();
    scoreText = new CubeText(String(score), scene, {
      cubeSize: 0.03,
      spacing: 0.008,
      color: 0xffffff,
      position: { x: 0, y: 0, z: 0 },
    });
    camera.add(scoreText);
    scoreText.position.set(0, 0, -1);
    scoreTextTimeout = setTimeout(() => {
      scoreTextTimeout = undefined;
      explodeScoreText();
    }, 1000);
  };

  const disposeGameOverPanel = () => {
    if (!gameOverPanel) {
      return;
    }
    if (retryExplosionTimeout !== undefined) {
      clearTimeout(retryExplosionTimeout);
      retryExplosionTimeout = undefined;
    }
    for (const child of [...gameOverPanel.children]) {
      if (child instanceof MenuButton) {
        child.dispose();
      } else if (child instanceof CubeText) {
        child.dispose();
      } else if (child instanceof Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach((material) => material.dispose());
        } else {
          child.material.dispose();
        }
      }
    }
    scene.remove(gameOverPanel);
    gameOverPanel = undefined;
    retryButton = undefined;
    quitButton = undefined;
    retrySelected = false;
    quitSelected = false;
  };

  const showGameOverPanel = (state: SnakeGameState) => {
    const camera = scene.children.find(
      (child): child is PerspectiveCamera =>
        child instanceof PerspectiveCamera,
    );
    if (!camera) {
      return;
    }

    camera.updateWorldMatrix(true, false);
    const cameraPosition = camera.getWorldPosition(new Vector3());
    const cameraRotation = camera.getWorldQuaternion(new Quaternion());
    const cameraForward = new Vector3(0, 0, -1).applyQuaternion(cameraRotation);
    gameOverPanel = new Group();
    gameOverPanel.name = "VrSnake game over panel";
    gameOverPanel.position.copy(
      cameraPosition.addScaledVector(cameraForward, 1.8),
    );
    gameOverPanel.quaternion.copy(cameraRotation);
    scene.add(gameOverPanel);

    const addText = (text: string, name: string, y: number, color: number) => {
      const label = new CubeText(text, scene, {
        cubeSize: 0.018,
        spacing: 0.003,
        color,
      });
      label.name = name;
      label.position.y = y;
      gameOverPanel?.add(label);
    };

    addText("GAME OVER", "VrSnake game over title", 0.38, 0xff0000);
    addText(
      `SCORE: ${state.score}`,
      "VrSnake game over score",
      0.12,
      0xffa500,
    );
    addText(
      `BEST: ${state.bestScore}`,
      "VrSnake game over best",
      -0.1,
      0xffa500,
    );
    retryButton = new MenuButton("RETRY", scene, {
      labelName: "VrSnake game over retry",
      hitAreaName: "VrSnake game over retry hit area",
      width: 0.7,
      height: 0.2,
      depth: 0.1,
      cubeSize: 0.018,
      spacing: 0.003,
      color: 0xffa500,
      position: { x: 0, y: -0.42, z: 0 },
    });
    gameOverPanel.add(retryButton);
    quitButton = new MenuButton("QUIT", scene, {
      labelName: "VrSnake game over quit",
      hitAreaName: "VrSnake game over quit hit area",
      width: 0.7,
      height: 0.2,
      depth: 0.1,
      cubeSize: 0.018,
      spacing: 0.003,
      color: 0xffa500,
      position: { x: 0, y: -0.68, z: 0 },
    });
    gameOverPanel.add(quitButton);
  };

  return {
    sync(state) {
      syncTargetPosition(target.position, state.target);
      if (previousScore === undefined) {
        previousScore = state.score;
      } else if (state.score > previousScore && state.status !== "game-over") {
        showScoreText(state.score);
      }
      previousScore = state.score;

      if (state.status === "game-over" && !gameOverPanel) {
        showGameOverPanel(state);
      } else if (state.status !== "game-over" && !retrySelected) {
        disposeGameOverPanel();
      }
    },
    setVisible(visible) {
      target.visible = visible;
      if (scoreText) {
        scoreText.visible = visible;
      }
      if (gameOverPanel) {
        gameOverPanel.visible = visible;
      }
    },
    updateHover(controllers) {
      const buttons = [retryButton, quitButton].filter(
        (button): button is MenuButton => button !== undefined,
      );
      if (buttons.length > 0) {
        MenuButton.updateHover(buttons, controllers);
      }
    },
    selectRetry(controller) {
      if (
        !retryButton ||
        !gameOverPanel ||
        retrySelected ||
        quitSelected
      ) {
        return false;
      }
      controller.updateWorldMatrix(true, false);
      gameOverRaycaster.set(
        controller.getWorldPosition(new Vector3()),
        getControllerForward(controller),
      );
      gameOverPanel.updateWorldMatrix(true, true);
      if (!retryButton.isHitBy(gameOverRaycaster)) {
        return false;
      }

      retrySelected = true;
      for (const child of gameOverPanel.children) {
        if (child instanceof MenuButton) {
          child.explode();
        } else if (child instanceof CubeText) {
          child.explode();
        }
      }
      retryExplosionTimeout = setTimeout(() => {
        retryExplosionTimeout = undefined;
        disposeGameOverPanel();
      }, CUBE_TEXT_EXPLOSION_DURATION_MS);
      return true;
    },
    selectQuit(controller) {
      if (!quitButton || !gameOverPanel || retrySelected || quitSelected) {
        return false;
      }
      controller.updateWorldMatrix(true, false);
      gameOverRaycaster.set(
        controller.getWorldPosition(new Vector3()),
        getControllerForward(controller),
      );
      gameOverPanel.updateWorldMatrix(true, true);
      if (!quitButton.isHitBy(gameOverRaycaster)) {
        return false;
      }

      quitSelected = true;
      return true;
    },
    dispose() {
      if (scoreTextTimeout) {
        clearTimeout(scoreTextTimeout);
      }
      disposeScoreText();
      disposeGameOverPanel();
      scene.remove(target);
      target.geometry.dispose();
      target.material.dispose();
      targetOutline.geometry.dispose();
      targetOutline.material.dispose();
    },
  };
}

function syncTargetPosition(
  target: { set(x: number, y: number, z: number): void },
  position: GridPosition,
): void {
  target.set(
    position.x * GRID_CELL_SIZE_METERS,
    (position.y + 0.5) * GRID_CELL_SIZE_METERS,
    position.z * GRID_CELL_SIZE_METERS,
  );
}
