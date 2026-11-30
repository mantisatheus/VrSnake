import { XRControllerModelFactory } from "three/examples/jsm/webxr/XRControllerModelFactory.js";
import {
  type Object3D,
  type Scene,
  type XRGripSpace,
} from "three";

export interface TrackedController {
  grip: XRGripSpace;
  visual: Object3D;
}

export interface TrackedControllerCollection {
  controllers: TrackedController[];
  dispose(): void;
}

export function createTrackedControllers(
  scene: Scene,
  getControllerGrip: (index: number) => XRGripSpace,
  controllerCount = 2,
): TrackedControllerCollection {
  const modelFactory = new XRControllerModelFactory();
  const controllers: TrackedController[] = [];
  const cleanup: Array<() => void> = [];

  for (let index = 0; index < controllerCount; index += 1) {
    const grip = getControllerGrip(index);
    const visual = modelFactory.createControllerModel(grip);
    visual.name = `VrSnake controller ${index + 1}`;

    grip.add(visual);
    scene.add(grip);
    controllers.push({ grip, visual });

    cleanup.push(() => {
      scene.remove(grip);
      grip.remove(visual);
    });
  }

  return {
    controllers,
    dispose() {
      cleanup.forEach((removeController) => removeController());
    },
  };
}
