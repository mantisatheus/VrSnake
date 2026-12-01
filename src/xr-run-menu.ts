import {
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  Mesh,
  MeshBasicMaterial,
  Raycaster,
  SRGBColorSpace,
  Vector3,
  Object3D,
  type Camera,
} from "three";
import { getControllerForward } from "./controller-direction.ts";
import type { WebXRSessionService } from "./webxr-sessions.ts";

export type XRRunMenuPhase =
  | "main-menu"
  | "starting"
  | "running"
  | "paused"
  | "game-over";

export interface XRRunMenuOptions {
  readonly onStart?: () => void;
  readonly onPause?: () => void;
  readonly onResume?: () => void;
  readonly onRestart?: () => void;
  readonly onReturn?: () => void;
  readonly sessions?: WebXRSessionService;
}

export interface XRRunMenu {
  readonly group: Object3D;
  readonly cubes: readonly Mesh[];
  setPhase(phase: XRRunMenuPhase): void;
  dispose(): void;
}

export function createXRRunMenu(
  camera: Camera,
  controllers: readonly Object3D[],
  options: XRRunMenuOptions = {},
): XRRunMenu {
  const group = new Object3D();
  group.name = "VrSnake 3D menu";
  group.position.set(0, 0.05, -1.2);
  camera.add(group);

  const cubes = new Map<string, Mesh>();
  const cubeDefinitions: readonly [string, string, number][] = [
    ["VrSnake 3D start", "START", 0.24],
    ["VrSnake 3D pause", "PAUSE", 0.24],
    ["VrSnake 3D resume", "RESUME", 0.24],
    ["VrSnake 3D restart", "RESTART", -0.12],
    ["VrSnake 3D return", "EXIT", -0.48],
  ];

  for (const [name, label, x] of cubeDefinitions) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Unable to create the 3D menu canvas context.");
    }
    context.fillStyle = "rgba(9, 11, 16, 0.94)";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "#aa3bff";
    context.lineWidth = 8;
    context.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
    context.fillStyle = "#f7f9fc";
    context.font = "bold 44px system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(label, canvas.width / 2, canvas.height / 2);

    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    const material = new MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthTest: false,
    });
    const cube = new Mesh(new BoxGeometry(0.38, 0.38, 0.38), material);
    cube.name = name;
    cube.position.set(0, x, 0);
    cube.renderOrder = 10;
    cube.visible = false;
    group.add(cube);
    cubes.set(name, cube);
  }

  const lasers: Mesh[] = [];
  for (const [index, controller] of controllers.entries()) {
    const laser = new Mesh(
      new CylinderGeometry(0.003, 0.003, 1, 8),
      new MeshBasicMaterial({
        color: 0x31e8ff,
        transparent: true,
        opacity: 0.9,
        depthTest: false,
      }),
    );
    laser.name = "VrSnake menu controller laser";
    laser.position.z = -0.5;
    laser.quaternion.setFromUnitVectors(
      new Vector3(0, 1, 0),
      new Vector3(0, 0, -1),
    );
    laser.visible = true;
    laser.renderOrder = 11;
    laser.userData.controllerIndex = index;
    controller.add(laser);
    lasers.push(laser);
  }

  const raycaster = new Raycaster();
  const worldPosition = new Vector3();
  const setPhase = (phase: XRRunMenuPhase) => {
    const visibleNames = new Set<string>();
    if (phase === "main-menu") {
      visibleNames.add("VrSnake 3D start");
    } else if (phase === "running") {
      visibleNames.add("VrSnake 3D pause");
    } else if (phase === "paused") {
      visibleNames.add("VrSnake 3D resume");
    } else if (phase === "game-over") {
      visibleNames.add("VrSnake 3D restart");
      visibleNames.add("VrSnake 3D return");
    }
    for (const [name, cube] of cubes) {
      cube.visible = visibleNames.has(name);
    }
    lasers.forEach((laser) => {
      laser.visible = phase === "main-menu";
    });
  };

  setPhase("main-menu");

  const removeListeners = controllers.map((controller) => {
    const eventTarget = controller as Object3D & {
      addEventListener(type: string, listener: () => void): void;
      removeEventListener(type: string, listener: () => void): void;
    };
    const onSelect = () => {
      controller.getWorldPosition(worldPosition);
      const forward = getControllerForward(controller);
      raycaster.set(worldPosition, forward);
      const visibleCubes = [...cubes.values()].filter(
        (cube) => cube.visible,
      );
      let closest: Mesh | undefined;
      let closestDistance = 0.5;
      for (const cube of visibleCubes) {
        cube.updateWorldMatrix(true, false);
        const cubePosition = new Vector3();
        cube.getWorldPosition(cubePosition);
        const alongRay = cubePosition.clone().sub(worldPosition).dot(forward);
        if (alongRay < 0) {
          continue;
        }
        const distance = raycaster.ray.distanceSqToPoint(cubePosition);
        if (distance < closestDistance * closestDistance) {
          closestDistance = Math.sqrt(distance);
          closest = cube;
        }
      }
      if (!closest) {
        return;
      }
      switch (closest.name) {
        case "VrSnake 3D start":
          options.onStart?.();
          break;
        case "VrSnake 3D pause":
          options.onPause?.();
          break;
        case "VrSnake 3D resume":
          options.onResume?.();
          break;
        case "VrSnake 3D restart":
          options.onRestart?.();
          break;
        case "VrSnake 3D return":
          options.onReturn?.();
          break;
      }
    };
    eventTarget.addEventListener("select", onSelect);
    return () => eventTarget.removeEventListener("select", onSelect);
  });

  const unsubscribe = options.sessions?.subscribe((state) => {
    setPhase(state === "active" ? "running" : "main-menu");
  });

  return {
    group,
    cubes: [...cubes.values()],
    setPhase,
    dispose() {
      removeListeners.forEach((removeListener) => removeListener());
      unsubscribe?.();
      camera.remove(group);
      for (const laser of lasers) {
        laser.parent?.remove(laser);
        laser.geometry.dispose();
        (laser.material as MeshBasicMaterial).dispose();
      }
      for (const cube of cubes.values()) {
        const material = cube.material as MeshBasicMaterial;
        material.map?.dispose();
        material.dispose();
        cube.geometry.dispose();
      }
    },
  };
}
