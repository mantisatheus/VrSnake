import {
  BoxGeometry,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  PerspectiveCamera,
  type Scene,
} from "three";
import { GRID_CELL_SIZE_METERS, type GridPosition } from "./game-state.ts";
import { createCubeText } from "./cube-text.ts";
import { createToonMaterial } from "./scene.ts";
import type { SnakeGameState } from "./snake-game.ts";

export interface GamePresentation {
  sync(state: SnakeGameState): void;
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
  let scoreText: Group | undefined;
  let scoreTextTimeout: ReturnType<typeof setTimeout> | undefined;

  const removeScoreText = () => {
    if (!scoreText) {
      return;
    }
    scoreText.removeFromParent();
    for (const child of [...scoreText.children]) {
      if (child instanceof Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach((material) => material.dispose());
        } else {
          child.material.dispose();
        }
      }
    }
    scoreText = undefined;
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
    removeScoreText();
    scoreText = createCubeText(String(score), scene, {
      cubeSize: 0.03,
      spacing: 0.008,
      color: 0xffffff,
      position: { x: 0, y: 0, z: 0 },
    });
    camera.add(scoreText);
    scoreText.position.set(0, 0, -1);
    scoreTextTimeout = setTimeout(() => {
      removeScoreText();
      scoreTextTimeout = undefined;
    }, 1000);
  };

  return {
    sync(state) {
      syncTargetPosition(target.position, state.target);
      if (previousScore === undefined) {
        previousScore = state.score;
      } else if (state.score > previousScore) {
        showScoreText(state.score);
      }
      previousScore = state.score;
    },
    dispose() {
      if (scoreTextTimeout) {
        clearTimeout(scoreTextTimeout);
      }
      removeScoreText();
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
