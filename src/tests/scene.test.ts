import {
  BackSide,
  BoxGeometry,
  Color,
  DataTexture,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  MeshToonMaterial,
  NearestFilter,
  PlaneGeometry,
  PerspectiveCamera,
  Scene,
} from "three";
import { describe, expect, it } from "vitest";
import { GRID_CELL_SIZE_METERS } from "../game-state.ts";
import {
  createCube,
  createFloorPlane,
  createSceneFoundation,
  createSnakeSegment,
} from "../scene.ts";

describe("createSceneFoundation", () => {
  it("uses a gray scene background", () => {
    const foundation = createSceneFoundation();

    expect(foundation.scene.background).toBeInstanceOf(Color);
    expect((foundation.scene.background as Color).getHex()).toBe(0x808080);
  });

  it("creates a scene, perspective camera, and environment light", () => {
    const foundation = createSceneFoundation();

    expect(foundation.scene).toBeInstanceOf(Scene);
    expect(foundation.camera).toBeInstanceOf(PerspectiveCamera);
    expect(foundation.camera.parent).toBe(foundation.scene);
    expect(foundation.camera.position.z).toBeGreaterThan(0);
    expect(foundation.scene.children.length).toBeGreaterThan(0);
  });

  it("uses the requested viewport aspect ratio", () => {
    const foundation = createSceneFoundation(16 / 9);

    expect(foundation.camera.aspect).toBe(16 / 9);
  });

  it("creates one stable cube centered in front of the initial camera", () => {
    const cube = createCube();

    expect(cube).toBeInstanceOf(Mesh);
    expect(cube.geometry).toBeInstanceOf(BoxGeometry);
    expect(cube.material).toBeInstanceOf(MeshStandardMaterial);
    expect(cube.scale.toArray()).toEqual([1, 1, 1]);
    expect(cube.position.toArray()).toEqual([0, 0, 0]);
  });

  it("adds a floor plane and one snake segment to the scene", () => {
    const { scene } = createSceneFoundation();

    expect(scene.getObjectByName("VrSnake floor")).toBeInstanceOf(Mesh);
    const segment = scene.getObjectByName("VrSnake segment");
    if (!(segment instanceof Mesh)) {
      throw new Error("Initial snake segment is missing from the scene.");
    }
    expect(segment.position.y - GRID_CELL_SIZE_METERS / 2).toBeCloseTo(1);
  });
});

describe("snake scene objects", () => {
  it("creates a horizontal floor plane at world floor level", () => {
    const floor = createFloorPlane();

    expect(floor.geometry).toBeInstanceOf(PlaneGeometry);
    expect(floor.position.y).toBe(0);
    expect(floor.rotation.x).toBe(-Math.PI / 2);
  });

  it("creates a 5 cm cube aligned to its grid cell above the floor", () => {
    const segment = createSnakeSegment({ x: 2, y: 0, z: -1 });

    expect(segment.geometry.parameters).toMatchObject({
      width: 0.05,
      height: 0.05,
      depth: 0.05,
    });
    expect(segment.position.toArray()).toEqual([0.1, 0.025, -0.05]);
  });

  it("uses stepped toon shading and a black back-face outline for snake segments", () => {
    const segment = createSnakeSegment({ x: 0, y: 0, z: 0 });
    const gradientMap = segment.material.gradientMap;
    const outline = segment.getObjectByName("VrSnake segment outline");

    expect(segment.material).toBeInstanceOf(MeshToonMaterial);
    expect(gradientMap).toBeInstanceOf(DataTexture);
    if (!(gradientMap instanceof DataTexture) || !gradientMap.image.data) {
      throw new Error("Snake segment toon gradient is missing.");
    }
    expect(gradientMap.magFilter).toBe(NearestFilter);
    expect(Array.from(gradientMap.image.data)).toEqual([
      48, 48, 48, 255, 128, 128, 128, 255, 255, 255, 255, 255,
    ]);
    if (
      !(outline instanceof Mesh) ||
      !(outline.material instanceof MeshBasicMaterial)
    ) {
      throw new Error("Snake segment outline is missing.");
    }
    expect(outline.material.color.getHex()).toBe(0x000000);
    expect(outline.material.side).toBe(BackSide);
    expect(outline.scale.x).toBeGreaterThan(1);
  });
});
