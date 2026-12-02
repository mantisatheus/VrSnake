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
    const quit = scene.getObjectByName("VrSnake game over quit");
    const retryHitArea = scene.getObjectByName(
      "VrSnake game over retry hit area",
    );
    const quitHitArea = scene.getObjectByName(
      "VrSnake game over quit hit area",
    );
    expect(panel?.parent).toBe(scene);
    expect(camera.getObjectByName("VrSnake game over panel")).toBeUndefined();
    expect(title).toBeDefined();
    expect(score).toBeDefined();
    expect(best).toBeDefined();
    expect(retry).toBeDefined();
    expect(quit).toBeDefined();
    expect(retryHitArea).toBeInstanceOf(Mesh);
    expect(quitHitArea).toBeInstanceOf(Mesh);
    expect(retry?.parent).toBeInstanceOf(MenuButton);
    expect(quit?.parent).toBeInstanceOf(MenuButton);
    expect(panel?.position.z).toBeCloseTo(-1.8);
    if (
      !(title instanceof CubeText) ||
      !(score instanceof CubeText) ||
      !(best instanceof CubeText) ||
      !(retry instanceof CubeText) ||
      !(quit instanceof CubeText) ||
      !(retryHitArea instanceof Mesh) ||
      !(quitHitArea instanceof Mesh)
    ) {
      throw new Error("Game-over cube-text controls are missing.");
    }
    expect(title.text).toBe("GAME OVER");
    expect(score.text).toBe("SCORE: 4");
    expect(best.text).toBe("BEST: 8");
    expect(retry.text).toBe("RETRY");
    expect(quit.text).toBe("QUIT");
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

  it("lightens the retry label while a controller ray hovers over it", () => {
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

    const retry = scene.getObjectByName("VrSnake game over retry");
    const hitArea = scene.getObjectByName("VrSnake game over retry hit area");
    const controller = new Group();
    scene.add(controller);
    if (
      !(retry instanceof CubeText) ||
      !(retry.parent instanceof MenuButton) ||
      !(hitArea instanceof Mesh)
    ) {
      throw new Error("Game-over retry button is missing.");
    }
    const pixel = retry.children[0];
    if (
      !(pixel instanceof Mesh) ||
      !(pixel.material instanceof MeshToonMaterial)
    ) {
      throw new Error("Retry label has no cube material.");
    }
    const baseColor = pixel.material.color.clone();
    const hitPosition = hitArea.getWorldPosition(new Vector3());
    controller.quaternion.setFromUnitVectors(
      new Vector3(0, 0, -1),
      hitPosition.clone().sub(controller.position).normalize(),
    );
    controller.updateMatrixWorld(true);

    presentation.updateHover([controller]);

    expect(pixel.material.color.r).toBeGreaterThanOrEqual(baseColor.r);
    expect(pixel.material.color.g).toBeGreaterThanOrEqual(baseColor.g);
    expect(pixel.material.color.b).toBeGreaterThanOrEqual(baseColor.b);
    expect(
      pixel.material.color.r + pixel.material.color.g + pixel.material.color.b,
    ).toBeGreaterThan(baseColor.r + baseColor.g + baseColor.b);

    controller.quaternion.setFromUnitVectors(
      new Vector3(0, 0, -1),
      new Vector3(1, 0, 0),
    );
    controller.updateMatrixWorld(true);
    presentation.updateHover([controller]);

    expect(pixel.material.color.getHex()).toBe(baseColor.getHex());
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
