import {
  AmbientLight,
  BufferGeometry,
  BoxGeometry,
  Color,
  DataTexture,
  DirectionalLight,
  EdgesGeometry,
  Float32BufferAttribute,
  Group,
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

export interface CubeTextOptions {
  readonly cubeSize?: number;
  readonly spacing?: number;
  readonly color?: ColorRepresentation;
  readonly position?: { readonly x: number; readonly y: number; readonly z: number };
}

const cubeTextFont: Readonly<Record<string, readonly string[]>> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01111", "10000", "10000", "10011", "10001", "10001", "01110"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "01110", "10000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["10010", "10010", "10010", "11111", "00010", "00010", "00010"],
  "5": ["11111", "10000", "10000", "11110", "00001", "00001", "11110"],
  "6": ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
};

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

export function createCubeText(
  text: string,
  scene: Scene,
  options: CubeTextOptions = {},
): Group {
  const cubeSize = options.cubeSize ?? 0.05;
  const spacing = options.spacing ?? 0.01;
  const characterWidth = 5 * (cubeSize + spacing) - spacing;
  const characterStep = characterWidth + spacing;
  const normalizedText = text.toUpperCase();
  const textWidth =
    normalizedText.length * characterWidth +
    (normalizedText.length - 1) * spacing;
  const group = new Group();
  group.name = "VrSnake cube text";
  group.position.set(
    options.position?.x ?? 0,
    options.position?.y ?? 0,
    options.position?.z ?? 0,
  );

  normalizedText.split("").forEach((character, characterIndex) => {
    const pattern = cubeTextFont[character];
    if (!pattern) {
      return;
    }
    const characterOffset =
      characterIndex * characterStep - textWidth / 2;

    pattern.forEach((row, rowIndex) => {
      [...row].forEach((pixel, columnIndex) => {
        if (pixel !== "1") {
          return;
        }
        const cube = new Mesh(
          new BoxGeometry(cubeSize, cubeSize, cubeSize),
          createToonMaterial(options.color ?? 0x75a7ff),
        );
        cube.name = "VrSnake cube text pixel";
        cube.position.set(
          characterOffset + columnIndex * (cubeSize + spacing),
          (3 - rowIndex) * (cubeSize + spacing),
          0,
        );
        group.add(cube);
      });
    });
  });

  scene.add(group);
  return group;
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
