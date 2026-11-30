import {
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  type Scene,
  type XRGripSpace,
} from "three";

export interface TrackedController {
  grip: XRGripSpace;
  visual: Group;
}

export interface TrackedControllerCollection {
  controllers: TrackedController[];
  dispose(): void;
}

function createControllerVisual(index: number): {
  group: Group;
  mesh: Mesh<CylinderGeometry, MeshStandardMaterial>;
} {
  const group = new Group();
  group.name = `VrSnake controller ${index + 1}`;
  group.visible = false;

  const geometry = new CylinderGeometry(0.035, 0.05, 0.18, 12);
  const material = new MeshStandardMaterial({
    color: 0x87f0d2,
    roughness: 0.4,
    metalness: 0.1,
  });
  const mesh = new Mesh(geometry, material);
  mesh.name = "VrSnake controller handle";
  mesh.rotation.x = Math.PI / 2;
  mesh.position.z = -0.09;
  group.add(mesh);

  return { group, mesh };
}

export function createTrackedControllers(
  scene: Scene,
  getControllerGrip: (index: number) => XRGripSpace,
  controllerCount = 2,
): TrackedControllerCollection {
  const controllers: TrackedController[] = [];
  const cleanup: Array<() => void> = [];

  for (let index = 0; index < controllerCount; index += 1) {
    const grip = getControllerGrip(index);
    const { group: visual, mesh } = createControllerVisual(index);
    const onConnected = () => {
      visual.visible = true;
    };
    const onDisconnected = () => {
      visual.visible = false;
    };

    grip.add(visual);
    grip.addEventListener("connected", onConnected);
    grip.addEventListener("disconnected", onDisconnected);
    scene.add(grip);
    controllers.push({ grip, visual });

    cleanup.push(() => {
      grip.removeEventListener("connected", onConnected);
      grip.removeEventListener("disconnected", onDisconnected);
      scene.remove(grip);
      mesh.geometry.dispose();
      mesh.material.dispose();
    });
  }

  return {
    controllers,
    dispose() {
      cleanup.forEach((removeController) => removeController());
    },
  };
}
