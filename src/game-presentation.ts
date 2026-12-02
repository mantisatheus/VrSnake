import {
  BoxGeometry,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  PerspectiveCamera,
  Vector3,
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
  let scoreTextExplosion: ReturnType<typeof setInterval> | undefined;
  let scoreTextExplodeElapsed = 0;

  const disposeScoreText = () => {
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

  const explodeScoreText = () => {
    if (!scoreText) {
      return;
    }

    const velocities = [...scoreText.children]
      .filter((child): child is Mesh => child instanceof Mesh)
      .map((cube) => {
        const radial = new Vector3(cube.position.x, cube.position.y, 0);
        if (radial.lengthSq() === 0) {
          radial.set(
            Math.random() - 0.5,
            Math.random() - 0.5,
            0,
          );
        }
        radial.normalize();
        radial.z = 0.35;
        radial.normalize();
        return radial.multiplyScalar(Math.random() * 0.5);
      });

    const cubes = [...scoreText.children].filter(
      (child): child is Mesh => child instanceof Mesh,
    );
    scoreTextExplodeElapsed = 0;
    scoreTextExplosion = setInterval(() => {
      scoreTextExplodeElapsed += 16;
      for (const [index, cube] of cubes.entries()) {
        cube.position.addScaledVector(velocities[index], 0.016);
      }
      if (scoreTextExplodeElapsed >= 500) {
        if (scoreTextExplosion) {
          clearInterval(scoreTextExplosion);
          scoreTextExplosion = undefined;
        }
        disposeScoreText();
      }
    }, 16);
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
    if (scoreTextExplosion) {
      clearInterval(scoreTextExplosion);
      scoreTextExplosion = undefined;
    }
    disposeScoreText();
    scoreText = createCubeText(String(score), scene, {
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
      if (scoreTextExplosion) {
        clearInterval(scoreTextExplosion);
        scoreTextExplosion = undefined;
      }
      disposeScoreText();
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
