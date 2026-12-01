import {
  AmbientLight,
  BufferGeometry,
  BoxGeometry,
  Color,
  DataTexture,
  DirectionalLight,
  EdgesGeometry,
  Float32BufferAttribute,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  MeshToonMaterial,
  NearestFilter,
  PlaneGeometry,
  PerspectiveCamera,
  RGBAFormat,
  Scene,
  type ColorRepresentation,
} from "three";
import {
  createInitialSnakeState,
  GRID_CELL_SIZE_METERS,
  type GridPosition,
} from "./game-state.ts";

export interface SceneFoundation {
  scene: Scene;
  camera: PerspectiveCamera;
}

const snakeGradientMap = new DataTexture(
  new Uint8Array([
    48, 48, 48, 255,
    128, 128, 128, 255,
    255, 255, 255, 255,
  ]),
  3,
  1,
  RGBAFormat,
);
snakeGradientMap.magFilter = NearestFilter;
snakeGradientMap.minFilter = NearestFilter;
snakeGradientMap.generateMipmaps = false;
snakeGradientMap.needsUpdate = true;

const snakeCellFaces = [
  {
    direction: { x: 1, y: 0, z: 0 },
    normal: { x: 1, y: 0, z: 0 },
    corners: [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]],
  },
  {
    direction: { x: -1, y: 0, z: 0 },
    normal: { x: -1, y: 0, z: 0 },
    corners: [[-1, -1, 1], [-1, 1, 1], [-1, 1, -1], [-1, -1, -1]],
  },
  {
    direction: { x: 0, y: 1, z: 0 },
    normal: { x: 0, y: 1, z: 0 },
    corners: [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]],
  },
  {
    direction: { x: 0, y: -1, z: 0 },
    normal: { x: 0, y: -1, z: 0 },
    corners: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]],
  },
  {
    direction: { x: 0, y: 0, z: 1 },
    normal: { x: 0, y: 0, z: 1 },
    corners: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]],
  },
  {
    direction: { x: 0, y: 0, z: -1 },
    normal: { x: 0, y: 0, z: -1 },
    corners: [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]],
  },
] as const;

export function createCube(): Mesh<BoxGeometry, MeshStandardMaterial> {
  const geometry = new BoxGeometry(1, 1, 1);
  const material = new MeshStandardMaterial({
    color: 0x75a7ff,
    roughness: 0.35,
    metalness: 0.15,
  });
  const cube = new Mesh(geometry, material);
  cube.name = "VrSnake cube";
  cube.position.set(0, 0, 0);
  cube.scale.set(1, 1, 1);
  return cube;
}

export function createToonMaterial(color: ColorRepresentation): MeshToonMaterial {
  return new MeshToonMaterial({ color, gradientMap: snakeGradientMap });
}

export function createFloorPlane(): Mesh<PlaneGeometry, MeshStandardMaterial> {
  const floor = new Mesh(
    new PlaneGeometry(10, 10),
    new MeshStandardMaterial({
      color: 0x18202b,
      roughness: 0.95,
      metalness: 0,
    }),
  );
  floor.name = "VrSnake floor";
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  return floor;
}

export function createSnakeSegment(
  position: GridPosition,
): Mesh<BoxGeometry, MeshToonMaterial> {
  const size = GRID_CELL_SIZE_METERS;
  const geometry = new BoxGeometry(size, size, size);
  const segment = new Mesh(geometry, createToonMaterial(0x75a7ff));
  segment.name = "VrSnake segment";
  segment.position.set(
    position.x * size,
    (position.y + 0.5) * size,
    position.z * size,
  );
  return segment;
}

export function createSnakeOutline(
  segments: readonly GridPosition[],
): LineSegments<EdgesGeometry, LineBasicMaterial> {
  const outline = new LineSegments(
    createSnakeOutlineGeometry(segments),
    new LineBasicMaterial({ color: 0x000000 }),
  );
  outline.name = "VrSnake outline";
  return outline;
}

export function syncSnakeOutline(
  scene: Scene,
  segments: readonly GridPosition[],
): void {
  const outline = scene.getObjectByName("VrSnake outline");
  if (outline instanceof LineSegments) {
    outline.geometry.dispose();
    outline.geometry = createSnakeOutlineGeometry(segments);
    return;
  }
  scene.add(createSnakeOutline(segments));
}

export function createSceneFoundation(aspect = 1): SceneFoundation {
  const scene = new Scene();
  scene.name = "VrSnake scene";
  scene.background = new Color(0x808080);

  const camera = new PerspectiveCamera(52, aspect, 0.1, 100);
  camera.name = "VrSnake camera";
  camera.position.set(0, 2, 6);
  camera.lookAt(0, 0, 0);
  scene.add(camera);

  scene.add(new AmbientLight(0xffffff, 1.4));
  const initialSnake = createInitialSnakeState();
  scene.add(
    createFloorPlane(),
    ...initialSnake.segments.map(createSnakeSegment),
    createSnakeOutline(initialSnake.segments),
  );

  const keyLight = new DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(3, 6, 4);
  scene.add(keyLight);

  return { scene, camera };
}

function createSnakeOutlineGeometry(
  segments: readonly GridPosition[],
): EdgesGeometry {
  const occupiedCells = new Set(
    segments.map(({ x, y, z }) => `${x},${y},${z}`),
  );
  const vertices: number[] = [];
  const indices: number[] = [];
  const halfSize = GRID_CELL_SIZE_METERS / 2;
  const outlineOffset = GRID_CELL_SIZE_METERS * 0.01;

  for (const segment of segments) {
    const center = {
      x: segment.x * GRID_CELL_SIZE_METERS,
      y: (segment.y + 0.5) * GRID_CELL_SIZE_METERS,
      z: segment.z * GRID_CELL_SIZE_METERS,
    };

    for (const face of snakeCellFaces) {
      const neighborKey = `${segment.x + face.direction.x},${segment.y + face.direction.y},${segment.z + face.direction.z}`;
      if (occupiedCells.has(neighborKey)) {
        continue;
      }

      const firstVertex = vertices.length / 3;
      for (const [x, y, z] of face.corners) {
        vertices.push(
          center.x + x * halfSize + face.normal.x * outlineOffset,
          center.y + y * halfSize + face.normal.y * outlineOffset,
          center.z + z * halfSize + face.normal.z * outlineOffset,
        );
      }
      indices.push(
        firstVertex,
        firstVertex + 1,
        firstVertex + 2,
        firstVertex,
        firstVertex + 2,
        firstVertex + 3,
      );
    }
  }

  const surface = new BufferGeometry();
  surface.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  surface.setIndex(indices);
  const outlineGeometry = new EdgesGeometry(surface, 1);
  surface.dispose();
  return outlineGeometry;
}
