import {
  BoxGeometry,
  EdgesGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  type Scene,
} from "three";
import { GRID_CELL_SIZE_METERS, type GridPosition } from "./game-state.ts";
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

  return {
    sync(state) {
      syncTargetPosition(target.position, state.target);
    },
    dispose() {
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
