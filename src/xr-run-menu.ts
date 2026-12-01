import {
  CanvasTexture,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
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
  group.position.set(0, -0.2, -2);
  camera.add(group);

  const panels = new Map<string, Mesh>();
  const panelDefinitions: readonly [string, string, number][] = [
    ["VrSnake 3D start", "START VR RUN", 0],
    ["VrSnake 3D pause", "PAUSE", -0.48],
    ["VrSnake 3D resume", "RESUME", -0.48],
    ["VrSnake 3D restart", "RESTART", 0],
    ["VrSnake 3D return", "RETURN TO MENU", 0.48],
  ];

  for (const [name, label, x] of panelDefinitions) {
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
    const panel = new Mesh(new PlaneGeometry(0.78, 0.195), material);
    panel.name = name;
    panel.position.set(x, 0, 0);
    panel.renderOrder = 10;
    panel.visible = false;
    group.add(panel);
    panels.set(name, panel);
  }

  const raycaster = new Raycaster();
  const worldPosition = new Vector3();
  const setPhase = (phase: XRRunMenuPhase) => {
    const visibleNames = new Set<string>();
    if (phase === "main-menu") {
      visibleNames.add("VrSnake 3D start");
    } else if (phase === "running") {
      visibleNames.add("VrSnake 3D pause");
      visibleNames.add("VrSnake 3D restart");
      visibleNames.add("VrSnake 3D return");
    } else if (phase === "paused") {
      visibleNames.add("VrSnake 3D resume");
      visibleNames.add("VrSnake 3D restart");
      visibleNames.add("VrSnake 3D return");
    } else if (phase === "game-over") {
      visibleNames.add("VrSnake 3D restart");
      visibleNames.add("VrSnake 3D return");
    }
    for (const [name, panel] of panels) {
      panel.visible = visibleNames.has(name);
    }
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
      const visiblePanels = [...panels.values()].filter(
        (panel) => panel.visible,
      );
      const hit = raycaster.intersectObjects(visiblePanels, false)[0];
      if (!hit) {
        return;
      }
      switch (hit.object.name) {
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
    setPhase,
    dispose() {
      removeListeners.forEach((removeListener) => removeListener());
      unsubscribe?.();
      camera.remove(group);
      for (const panel of panels.values()) {
        const material = panel.material as MeshBasicMaterial;
        material.map?.dispose();
        material.dispose();
        panel.geometry.dispose();
      }
    },
  };
}
