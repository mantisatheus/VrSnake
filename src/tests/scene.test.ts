import {
  BoxGeometry,
  Color,
  DataTexture,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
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
  createSnakeOutline,
  createSnakeSegment,
} from "../scene.ts";
import { CubeText } from "../cube-text.ts";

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
  it("creates text from a set of cubes and adds it to the scene", () => {
    const scene = new Scene();
    const text = new CubeText("A", scene, {
      cubeSize: 0.08,
      spacing: 0.02,
      color: 0xff0000,
      position: { x: 1, y: 2, z: -3 },
    });

    expect(text).toBeInstanceOf(CubeText);
    expect(text).toBeInstanceOf(Group);
    expect(text.name).toBe("VrSnake cube text");
    expect(text.position.toArray()).toEqual([1, 2, -3]);
    expect(scene.getObjectByName("VrSnake cube text")).toBe(text);
    expect(text.children.length).toBeGreaterThan(0);
    for (const cube of text.children) {
      expect(cube).toBeInstanceOf(Mesh);
      if (!(cube instanceof Mesh)) {
        throw new Error("Cube text contains a non-mesh child.");
      }
      expect(cube.geometry).toBeInstanceOf(BoxGeometry);
      expect(cube.geometry.parameters).toMatchObject({
        width: 0.08,
        height: 0.08,
        depth: 0.08,
      });
      expect(cube.material).toBeInstanceOf(MeshToonMaterial);
      expect((cube.material as MeshToonMaterial).color.getHex()).toBe(0xff0000);
    }
  });

  it("renders periods used in version labels", () => {
    const text = new CubeText(".", new Scene());

    expect(text.children.length).toBeGreaterThan(0);
  });

  it("adds the requested letter spacing between characters", () => {
    const options = {
      cubeSize: 0.08,
      spacing: 0.01,
    };
    const compactText = new CubeText("AB", new Scene(), options);
    const spacedText = new CubeText("AB", new Scene(), {
      ...options,
      letterSpacing: 0.08,
    });
    const getWidth = (text: CubeText) => {
      const pixels = text.children.filter(
        (child): child is Mesh => child instanceof Mesh,
      );
      const xPositions = pixels.map((pixel) => pixel.position.x);
      return Math.max(...xPositions) - Math.min(...xPositions);
    };

    expect(getWidth(spacedText)).toBeGreaterThan(getWidth(compactText));
  });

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

  it("uses stepped toon shading and black contours for snake segments", () => {
    const segment = createSnakeSegment({ x: 0, y: 0, z: 0 });
    const gradientMap = segment.material.gradientMap;
    const outline = createSnakeOutline([{ x: 0, y: 0, z: 0 }]);

    expect(segment.material).toBeInstanceOf(MeshToonMaterial);
    expect(gradientMap).toBeInstanceOf(DataTexture);
    if (!(gradientMap instanceof DataTexture) || !gradientMap.image.data) {
      throw new Error("Snake segment toon gradient is missing.");
    }
    expect(gradientMap.magFilter).toBe(NearestFilter);
    expect(Array.from(gradientMap.image.data)).toEqual([
      48, 48, 48, 255, 128, 128, 128, 255, 255, 255, 255, 255,
    ]);
    expect(outline).toBeInstanceOf(LineSegments);
    expect(outline.material).toBeInstanceOf(LineBasicMaterial);
    expect(outline.material.color.getHex()).toBe(0x000000);
  });

  it("omits the shared contour between adjacent snake segments", () => {
    const outline = createSnakeOutline([
      { x: 0, y: 0, z: 0 },
      { x: 1, y: 0, z: 0 },
    ]);
    const positions = outline.geometry.getAttribute("position");
    const seamX = GRID_CELL_SIZE_METERS / 2;
    let hasSharedSeam = false;
    for (let index = 0; index < positions.count; index += 2) {
      hasSharedSeam ||=
        Math.abs(positions.getX(index) - seamX) < 0.0001 &&
        Math.abs(positions.getX(index + 1) - seamX) < 0.0001;
    }

    expect(hasSharedSeam).toBe(false);
  });
});
