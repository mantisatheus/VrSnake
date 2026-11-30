import {
  AmbientLight,
  DirectionalLight,
  PerspectiveCamera,
  Scene,
} from "three";

export interface SceneFoundation {
  scene: Scene;
  camera: PerspectiveCamera;
}

export function createSceneFoundation(aspect = 1): SceneFoundation {
  const scene = new Scene();
  scene.name = "VrSnake scene";

  const camera = new PerspectiveCamera(52, aspect, 0.1, 100);
  camera.name = "VrSnake camera";
  camera.position.set(0, 2, 6);
  camera.lookAt(0, 0, 0);

  scene.add(new AmbientLight(0xffffff, 1.4));

  const keyLight = new DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(3, 6, 4);
  scene.add(keyLight);

  return { scene, camera };
}
