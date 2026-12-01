import {
  BoxGeometry,
  CanvasTexture,
  EdgesGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  type Camera,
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
  camera: Camera,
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

  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) {
    scene.remove(target);
    target.geometry.dispose();
    target.material.dispose();
    targetOutline.geometry.dispose();
    targetOutline.material.dispose();
    throw new Error("Unable to create the game HUD canvas context.");
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const hud = new Sprite(
    new SpriteMaterial({ map: texture, transparent: true, depthTest: false }),
  );
  hud.name = "VrSnake game HUD";
  hud.position.set(0, 0.55, -2);
  hud.scale.set(1.7, 0.425, 1);
  camera.add(hud);

  return {
    sync(state) {
      syncTargetPosition(target.position, state.target);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = "rgba(9, 11, 16, 0.8)";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.font = "bold 44px system-ui, sans-serif";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillStyle = "#f7f9fc";
      context.fillText(`SCORE ${state.score}`, 300, 82);
      context.fillText(`BEST ${state.bestScore}`, 724, 82);
      if (state.status === "game-over") {
        context.fillStyle = "#ff7676";
        context.fillText("GAME OVER", 512, 190);
      }
      texture.needsUpdate = true;
    },
    dispose() {
      scene.remove(target);
      camera.remove(hud);
      target.geometry.dispose();
      target.material.dispose();
      targetOutline.geometry.dispose();
      targetOutline.material.dispose();
      texture.dispose();
      hud.material.dispose();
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
