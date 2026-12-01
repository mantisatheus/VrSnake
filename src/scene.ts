import {
  AmbientLight,
  BackSide,
  BoxGeometry,
  Color,
  DataTexture,
  DirectionalLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  MeshToonMaterial,
  NearestFilter,
  PlaneGeometry,
  PerspectiveCamera,
  RGBAFormat,
  Scene,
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
  const segment = new Mesh(
    geometry,
    new MeshToonMaterial({
      color: 0x75a7ff,
      gradientMap: snakeGradientMap,
    }),
  );
  segment.name = "VrSnake segment";
  const outline = new Mesh(
    geometry,
    new MeshBasicMaterial({ color: 0x000000, side: BackSide }),
  );
  outline.name = "VrSnake segment outline";
  outline.scale.setScalar(1.12);
  segment.add(outline);
  segment.position.set(
    position.x * size,
    (position.y + 0.5) * size,
    position.z * size,
  );
  return segment;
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
  );

  const keyLight = new DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(3, 6, 4);
  scene.add(keyLight);

  return { scene, camera };
}
