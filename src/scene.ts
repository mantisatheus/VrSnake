import {
  AmbientLight,
  BoxGeometry,
  DirectionalLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
} from "three";

export interface SceneFoundation {
  scene: Scene;
  camera: PerspectiveCamera;
}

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

export function createSceneFoundation(aspect = 1): SceneFoundation {
  const scene = new Scene();
  scene.name = "VrSnake scene";

  const camera = new PerspectiveCamera(52, aspect, 0.1, 100);
  camera.name = "VrSnake camera";
  camera.position.set(0, 2, 6);
  camera.lookAt(0, 0, 0);

  scene.add(new AmbientLight(0xffffff, 1.4));
  scene.add(createCube());

  const keyLight = new DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(3, 6, 4);
  scene.add(keyLight);

  return { scene, camera };
}
