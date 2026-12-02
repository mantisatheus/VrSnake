import {
  CylinderGeometry,
  Mesh,
  MeshBasicMaterial,
  Raycaster,
  Vector3,
  Object3D,
  type Scene,
} from "three";
import { getControllerForward } from "./controller-direction.ts";
import {
  CUBE_TEXT_EXPLOSION_DURATION_MS,
  CubeText,
} from "./cube-text.ts";
import type { WebXRSessionService } from "./webxr-sessions.ts";
import packageJson from "../package.json";
import { MenuButton } from "./menu-button.ts";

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
  readonly onQuit?: () => void;
  readonly onReturn?: () => void;
  readonly sessions?: WebXRSessionService;
}

export interface XRRunMenu {
  readonly group: Object3D;
  readonly cubes: readonly Mesh[];
  update(): void;
  setPhase(phase: XRRunMenuPhase): void;
  dispose(): void;
}

export function createXRRunMenu(
  scene: Scene,
  controllers: readonly Object3D[],
  options: XRRunMenuOptions = {},
): XRRunMenu {
  const group = new Object3D();
  group.name = "VrSnake 3D menu";
  group.position.set(0, 1.2, -2);
  scene.add(group);

  const labels = [
    {
      name: "VrSnake main menu title",
      text: "Snake vr",
      y: 0.56,
      size: 0.035,
      spacing: 0.005,
      letterSpacing: 0.018,
      color: 0xff0000,
    },
    {
      name: "VrSnake main menu version",
      text: `Version ${packageJson.version}`,
      y: -0.5,
      size: 0.012,
      spacing: 0.002,
      letterSpacing: 0.006,
      color: 0xffffff,
    },
  ];

  for (const definition of labels) {
    const text = new CubeText(definition.text, scene, {
      cubeSize: definition.size,
      spacing: definition.spacing,
      letterSpacing: definition.letterSpacing,
      color: definition.color,
      position: { x: 0, y: definition.y, z: 0 },
    });
    text.name = definition.name;
    text.visible = false;
    group.add(text);
  }

  const actions = new Map<string, MenuButton>();
  const actionDefinitions = [
    { name: "play", text: "Play", y: 0.08 },
    { name: "quit", text: "Quit", y: -0.18 },
  ];
  for (const definition of actionDefinitions) {
    const action = new MenuButton(definition.text, scene, {
      labelName: `VrSnake main menu ${definition.name}`,
      hitAreaName: `VrSnake main menu ${definition.name} action`,
      width: 0.7,
      height: 0.16,
      depth: 0.1,
      cubeSize: 0.022,
      spacing: 0.004,
      letterSpacing: 0.012,
      color: 0xffa500,
      position: { x: 0, y: definition.y, z: 0 },
    });
    action.visible = false;
    group.add(action);
    actions.set(definition.name, action);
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
  raycaster.far = 4;
  const worldPosition = new Vector3();
  let phase: XRRunMenuPhase = "starting";
  let actionPending = false;
  let explosionTimeout: ReturnType<typeof setTimeout> | undefined;
  const setPhase = (nextPhase: XRRunMenuPhase) => {
    phase = nextPhase;
    for (const action of actions.values()) {
      action.hitArea.visible = phase === "main-menu" && !actionPending;
    }
    for (const child of group.children) {
      if (child instanceof CubeText || child instanceof MenuButton) {
        child.visible = phase === "main-menu" || actionPending;
      }
    }
    lasers.forEach((laser) => {
      laser.visible = phase === "main-menu" || phase === "game-over";
    });
  };

  setPhase("starting");

  const removeListeners = controllers.map((controller) => {
    const eventTarget = controller as Object3D & {
      addEventListener(type: string, listener: () => void): void;
      removeEventListener(type: string, listener: () => void): void;
    };
    const onSelect = () => {
      if (actionPending) {
        return;
      }
      controller.getWorldPosition(worldPosition);
      const forward = getControllerForward(controller);
      raycaster.set(worldPosition, forward);
      group.updateWorldMatrix(true, true);
      const selectedAction = raycaster.intersectObjects(
        [...actions.values()]
          .filter((action) => action.hitArea.visible)
          .map((action) => action.hitArea),
        false,
      )[0]?.object;
      const action = [...actions.entries()].find(
        ([, button]) => button.hitArea === selectedAction,
      );
      if (!action) {
        return;
      }

      actionPending = true;
      setPhase(phase);
      for (const child of group.children) {
        if (child instanceof CubeText) {
          child.explode();
        } else if (child instanceof MenuButton) {
          child.explode();
        }
      }
      explosionTimeout = setTimeout(() => {
        actionPending = false;
        explosionTimeout = undefined;
        setPhase(phase);
      }, CUBE_TEXT_EXPLOSION_DURATION_MS);
      if (action[0] === "play") {
        options.onStart?.();
      } else {
        (options.onQuit ?? options.onReturn)?.();
      }
    };
    eventTarget.addEventListener("select", onSelect);
    return () => eventTarget.removeEventListener("select", onSelect);
  });

  const unsubscribe = options.sessions?.subscribe((state) => {
    setPhase(state === "active" ? "main-menu" : "starting");
  });

  return {
    group,
    cubes: [...actions.values()].map((action) => action.hitArea),
    update() {
      MenuButton.updateHover([...actions.values()], controllers);
    },
    setPhase,
    dispose() {
      if (explosionTimeout !== undefined) {
        clearTimeout(explosionTimeout);
        explosionTimeout = undefined;
      }
      removeListeners.forEach((removeListener) => removeListener());
      unsubscribe?.();
      scene.remove(group);
      for (const laser of lasers) {
        laser.parent?.remove(laser);
        laser.geometry.dispose();
        (laser.material as MeshBasicMaterial).dispose();
      }
      for (const child of [...group.children]) {
        if (child instanceof CubeText) {
          child.dispose();
        } else if (child instanceof MenuButton) {
          child.dispose();
        } else if (child instanceof Mesh) {
          child.geometry.dispose();
          (child.material as MeshBasicMaterial).dispose();
        }
      }
    },
  };
}
