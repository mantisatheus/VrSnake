import {
  BoxGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshToonMaterial,
  PerspectiveCamera,
  Scene,
  Vector3,
} from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SnakeGameState } from "../snake-game.ts";
import { CubeText } from "../cube-text.ts";
import { createGamePresentation } from "../game-presentation.ts";
import { MenuButton } from "../menu-button.ts";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("game presentation", () => {
  it("shows a scene-level game-over panel with colored text and a selectable retry", () => {
    const scene = new Scene();
    const camera = new PerspectiveCamera();
    scene.add(camera);
    const presentation = createGamePresentation(scene);
    const state: SnakeGameState = {
      snake: { segments: [{ x: 0, y: 0, z: 0 }], direction: "positiveX" },
      target: { x: 3, y: 2, z: -4 },
      score: 4,
      bestScore: 8,
      status: "playing",
    };

    presentation.sync(state);
    presentation.sync({ ...state, status: "game-over" });

    const panel = scene.getObjectByName("VrSnake game over panel");
    const title = scene.getObjectByName("VrSnake game over title");
    const score = scene.getObjectByName("VrSnake game over score");
    const best = scene.getObjectByName("VrSnake game over best");
    const retry = scene.getObjectByName("VrSnake game over retry");
    const retryHitArea = scene.getObjectByName(
      "VrSnake game over retry hit area",
    );
    expect(panel?.parent).toBe(scene);
    expect(camera.getObjectByName("VrSnake game over panel")).toBeUndefined();
    expect(title).toBeDefined();
    expect(score).toBeDefined();
    expect(best).toBeDefined();
    expect(retry).toBeDefined();
    expect(retryHitArea).toBeInstanceOf(Mesh);
    expect(retry?.parent).toBeInstanceOf(MenuButton);
    expect(panel?.position.z).toBeCloseTo(-1.8);
    if (
      !(title instanceof CubeText) ||
      !(score instanceof CubeText) ||
      !(best instanceof CubeText) ||
      !(retry instanceof CubeText) ||
      !(retryHitArea instanceof Mesh)
    ) {
      throw new Error("Game-over cube-text controls are missing.");
    }
    expect(title.text).toBe("GAME OVER");
    expect(score.text).toBe("SCORE: 4");
    expect(best.text).toBe("BEST: 8");
    expect(retry.text).toBe("RETRY");
    const titleCube = title.children[0];
    const scoreCube = score.children[0];
    if (
      !(titleCube instanceof Mesh) ||
      !(titleCube.material instanceof MeshToonMaterial) ||
      !(scoreCube instanceof Mesh) ||
      !(scoreCube.material instanceof MeshToonMaterial)
    ) {
      throw new Error("Game-over cube text is missing its toon material.");
    }
    expect(titleCube.material.color.getHex()).toBe(0xff0000);
    expect(scoreCube.material.color.getHex()).toBe(0xffa500);

    const controller = new Group();
    scene.add(controller);
    controller.position.set(0, 0, 0);
    const retryPosition = retryHitArea.getWorldPosition(new Vector3());
    controller.quaternion.setFromUnitVectors(
      new Vector3(0, 0, -1),
      retryPosition.clone().sub(controller.position).normalize(),
    );
    controller.updateMatrixWorld(true);

    expect(presentation.selectRetry(controller)).toBe(true);
    presentation.dispose();
  });

  it("shows the score for one second, then explodes its cubes outward", () => {
    vi.useFakeTimers();
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const scene = new Scene();
    const camera = new PerspectiveCamera();
    scene.add(camera);
    const presentation = createGamePresentation(scene);
    const state: SnakeGameState = {
      snake: { segments: [{ x: 0, y: 0, z: 0 }], direction: "positiveX" },
      target: { x: 3, y: 2, z: -4 },
      score: 0,
      bestScore: 0,
      status: "playing",
    };

    presentation.sync(state);
    presentation.sync({ ...state, score: 1 });

    const scoreText = camera.getObjectByName("VrSnake cube text");
    expect(scoreText).toBeInstanceOf(Group);
    expect(scoreText?.position.toArray()).toEqual([0, 0, -1]);

    vi.advanceTimersByTime(999);
    expect(camera.getObjectByName("VrSnake cube text")).toBe(scoreText);

    vi.advanceTimersByTime(1);
    expect(camera.getObjectByName("VrSnake cube text")).toBe(scoreText);
    const cube = scoreText?.children[0];
    const startingPosition = cube instanceof Mesh
      ? cube.position.clone()
      : undefined;

    vi.advanceTimersByTime(100);
    expect(startingPosition).toBeDefined();
    if (cube instanceof Mesh && startingPosition) {
      expect(cube.position.distanceTo(startingPosition)).toBeGreaterThan(0);
      expect(cube.position.z).toBeGreaterThan(startingPosition.z);
    }

    vi.advanceTimersByTime(420);
    expect(camera.getObjectByName("VrSnake cube text")).toBeUndefined();
  });

  it("synchronizes the target without creating a camera HUD", () => {
    const scene = new Scene();
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, "getContext");
    const presentation = createGamePresentation(scene);
    const state: SnakeGameState = {
      snake: { segments: [{ x: 0, y: 0, z: 0 }], direction: "positiveX" },
      target: { x: 3, y: 2, z: -4 },
      score: 4,
      bestScore: 8,
      status: "playing",
    };

    presentation.sync(state);

    const target = scene.getObjectByName("VrSnake target");
    expect(target).toBeInstanceOf(Mesh);
    if (!(target instanceof Mesh)) {
      throw new Error("Game target is missing.");
    }
    expect(target.geometry).toBeInstanceOf(BoxGeometry);
    if (!(target.geometry instanceof BoxGeometry)) {
      throw new Error("Game target must use box geometry.");
    }
    expect(target.geometry.parameters).toMatchObject({
      width: 0.04,
      height: 0.04,
      depth: 0.04,
    });
    expect(target.material).toBeInstanceOf(MeshToonMaterial);
    if (!(target.material instanceof MeshToonMaterial)) {
      throw new Error("Game target toon material is missing.");
    }
    expect(target.material.color.getHex()).toBe(0xff0000);
    const outline = target.getObjectByName("VrSnake target outline");
    expect(outline).toBeInstanceOf(LineSegments);
    if (!(outline instanceof LineSegments)) {
      throw new Error("Game target outline is missing.");
    }
    expect(outline.material).toBeInstanceOf(LineBasicMaterial);
    if (!(outline.material instanceof LineBasicMaterial)) {
      throw new Error("Game target outline material is missing.");
    }
    expect(outline.material.color.getHex()).toBe(0x000000);
    expect(target?.position.x).toBeCloseTo(0.15);
    expect(target?.position.y).toBeCloseTo(0.125);
    expect(target?.position.z).toBeCloseTo(-0.2);
    presentation.sync({
      ...state,
      target: { x: -1, y: 0, z: 2 },
      status: "game-over",
    });

    expect(target?.position.x).toBeCloseTo(-0.05);
    expect(target?.position.y).toBeCloseTo(0.025);
    expect(target?.position.z).toBeCloseTo(0.1);
    expect(scene.getObjectByName("VrSnake game HUD")).toBeUndefined();
    expect(getContext).not.toHaveBeenCalled();
  });
});
