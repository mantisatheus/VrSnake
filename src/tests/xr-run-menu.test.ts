import {
  Group,
  Mesh,
  MeshToonMaterial,
  Object3D,
  PerspectiveCamera,
  Scene,
  Vector3,
} from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import packageJson from "../../package.json";
import { CubeText } from "../cube-text.ts";
import { MenuButton } from "../menu-button.ts";
import { createXRRunMenu } from "../xr-run-menu.ts";
import { createXRSnakeGameplay } from "../xr-snake-gameplay.ts";

function dispatchSelect(controller: Group): void {
  const eventTarget = controller as unknown as {
    dispatchEvent(event: { type: string }): void;
  };
  eventTarget.dispatchEvent({ type: "select" });
}

function getCubeTextChildren(group: Object3D): CubeText[] {
  const labels: CubeText[] = [];
  group.traverse((child) => {
    if (child instanceof CubeText) {
      labels.push(child);
    }
  });
  return labels;
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("createXRRunMenu", () => {
  it("shows a vertically arranged CubeText menu with the current version", () => {
    const scene = new Scene();
    const camera = new PerspectiveCamera();
    scene.add(camera);
    const controller = new Group();
    scene.add(controller);
    const menu = createXRRunMenu(scene, [controller]);

    const title = scene.getObjectByName("VrSnake main menu title");
    const play = scene.getObjectByName("VrSnake main menu play");
    const quit = scene.getObjectByName("VrSnake main menu quit");
    const version = scene.getObjectByName("VrSnake main menu version");
    const playHitArea = scene.getObjectByName("VrSnake main menu play action");
    const quitHitArea = scene.getObjectByName("VrSnake main menu quit action");
    const laser = controller.getObjectByName("VrSnake menu controller laser");

    expect(menu.group).toBeDefined();
    menu.setPhase("main-menu");
    expect(camera.getObjectByName("VrSnake 3D menu")).toBeUndefined();
    expect(scene.getObjectByName("VrSnake 3D menu")).toBe(menu.group);
    expect(title).toBeInstanceOf(CubeText);
    expect(play).toBeInstanceOf(CubeText);
    expect(quit).toBeInstanceOf(CubeText);
    expect(version).toBeInstanceOf(CubeText);
    expect(playHitArea).toBeDefined();
    expect(quitHitArea).toBeDefined();
    expect(play?.parent).toBeInstanceOf(MenuButton);
    expect(quit?.parent).toBeInstanceOf(MenuButton);
    if (
      !(title instanceof CubeText) ||
      !(play instanceof CubeText) ||
      !(quit instanceof CubeText) ||
      !(version instanceof CubeText)
    ) {
      throw new Error("Main-menu cube text is missing.");
    }
    expect(title.text).toBe("SNAKE VR");
    expect(play.text).toBe("PLAY");
    expect(quit.text).toBe("QUIT");
    expect(version.text).toBe(`VERSION ${packageJson.version}`.toUpperCase());
    expect(title.position.y).toBeGreaterThan(play.position.y);
    expect(play.position.y).toBeGreaterThan(quit.position.y);
    expect(quit.position.y).toBeGreaterThan(version.position.y);
    expect(laser).toBeDefined();
    expect(laser?.visible).toBe(true);

    menu.setPhase("game-over");
    expect(laser?.visible).toBe(true);
    menu.setPhase("running");
    expect(laser?.visible).toBe(false);

    const worldPosition = menu.group.getWorldPosition(new Vector3());
    camera.position.set(3, 4, 5);
    camera.rotation.set(0.4, 0.2, 0.1);
    camera.updateMatrixWorld(true);
    expect(menu.group.getWorldPosition(new Vector3())).toEqual(worldPosition);
    menu.dispose();
  });

  it("explodes every menu label when Play or Quit is selected", () => {
    vi.useFakeTimers();
    const scene = new Scene();
    const controller = new Group();
    scene.add(controller);
    const onStart = vi.fn();
    const menu = createXRRunMenu(scene, [controller], { onStart });
    menu.setPhase("main-menu");
    const labels = getCubeTextChildren(menu.group);
    const explode = labels.map((label) => vi.spyOn(label, "explode"));
    const playHitArea = scene.getObjectByName("VrSnake main menu play action");
    if (!playHitArea) {
      throw new Error("Play hit area is missing.");
    }
    const playPosition = playHitArea.getWorldPosition(new Vector3());
    controller.quaternion.setFromUnitVectors(
      new Vector3(0, 0, -1),
      playPosition.clone().sub(controller.position).normalize(),
    );
    controller.updateMatrixWorld(true);
    expect(scene.getObjectByName("VrSnake 3D menu")).toBeDefined();
    dispatchSelect(controller);
    expect(explode).toHaveLength(4);
    explode.forEach((spy) => expect(spy).toHaveBeenCalledOnce());
    expect(onStart).toHaveBeenCalledOnce();
    menu.setPhase("running");
    expect(labels.every((label) => label.visible)).toBe(true);

    vi.advanceTimersByTime(520);
    labels.forEach((label) => {
      expect(scene.getObjectByName(label.name)).toBeUndefined();
    });
    menu.dispose();

    const quitScene = new Scene();
    const quitController = new Group();
    quitScene.add(quitController);
    const onQuit = vi.fn();
    const quitMenu = createXRRunMenu(quitScene, [quitController], { onQuit });
    quitMenu.setPhase("main-menu");
    const quitLabels = getCubeTextChildren(quitMenu.group);
    const quitExplode = quitLabels.map((label) =>
      vi.spyOn(label, "explode"),
    );
    const quitHitArea = quitScene.getObjectByName(
      "VrSnake main menu quit action",
    );
    if (!quitHitArea) {
      throw new Error("Quit hit area is missing.");
    }
    const quitPosition = quitHitArea.getWorldPosition(new Vector3());
    quitController.quaternion.setFromUnitVectors(
      new Vector3(0, 0, -1),
      quitPosition.clone().sub(quitController.position).normalize(),
    );
    quitController.updateMatrixWorld(true);
    dispatchSelect(quitController);
    quitExplode.forEach((spy) => expect(spy).toHaveBeenCalledOnce());
    expect(onQuit).toHaveBeenCalledOnce();

    quitMenu.dispose();
  });

  it("activates only a visible menu action hit by a controller", () => {
    const scene = new Scene();
    const camera = new PerspectiveCamera();
    scene.add(camera);
    const controller = new Group();
    scene.add(controller);
    camera.updateMatrixWorld(true);
    controller.updateMatrixWorld(true);
    const onStart = vi.fn();
    const onQuit = vi.fn();
    const menu = createXRRunMenu(scene, [controller], { onStart, onQuit });
    menu.setPhase("main-menu");
    const playHitArea = scene.getObjectByName("VrSnake main menu play action");
    if (!playHitArea) {
      throw new Error("Play hit area is missing.");
    }
    const playPosition = playHitArea.getWorldPosition(new Vector3());
    controller.quaternion.setFromUnitVectors(
      new Vector3(0, 0, -1),
      playPosition.clone().sub(controller.position).normalize(),
    );
    controller.updateMatrixWorld(true);
    dispatchSelect(controller);
    expect(onStart).toHaveBeenCalledOnce();
    expect(onQuit).not.toHaveBeenCalled();

    menu.setPhase("running");
    controller.updateMatrixWorld(true);
    dispatchSelect(controller);
    expect(onStart).toHaveBeenCalledOnce();
    expect(onQuit).not.toHaveBeenCalled();
    menu.dispose();
  });

  it("lightens a button while a controller ray hovers over it", () => {
    const scene = new Scene();
    const controller = new Group();
    scene.add(controller);
    const menu = createXRRunMenu(scene, [controller]);
    menu.setPhase("main-menu");
    const play = scene.getObjectByName("VrSnake main menu play");
    const hitArea = scene.getObjectByName("VrSnake main menu play action");
    if (
      !(play instanceof CubeText) ||
      !(play.parent instanceof MenuButton) ||
      !(hitArea instanceof Mesh)
    ) {
      throw new Error("Play menu button is missing.");
    }
    const pixel = play.children[0];
    if (
      !(pixel instanceof Mesh) ||
      !(pixel.material instanceof MeshToonMaterial)
    ) {
      throw new Error("Play label has no cube material.");
    }
    const baseColor = pixel.material.color.clone();
    const hitPosition = hitArea.getWorldPosition(new Vector3());
    controller.quaternion.setFromUnitVectors(
      new Vector3(0, 0, -1),
      hitPosition.clone().sub(controller.position).normalize(),
    );
    controller.updateMatrixWorld(true);

    menu.update();

    expect(pixel.material.color.r).toBeGreaterThanOrEqual(baseColor.r);
    expect(pixel.material.color.g).toBeGreaterThanOrEqual(baseColor.g);
    expect(pixel.material.color.b).toBeGreaterThanOrEqual(baseColor.b);
    expect(
      pixel.material.color.r + pixel.material.color.g + pixel.material.color.b,
    ).toBeGreaterThan(baseColor.r + baseColor.g + baseColor.b);

    controller.quaternion.setFromUnitVectors(
      new Vector3(0, 0, -1),
      new Vector3(1, 0, 0),
    );
    controller.updateMatrixWorld(true);
    menu.update();

    expect(pixel.material.color.getHex()).toBe(baseColor.getHex());
    menu.dispose();
  });

  it("starts the gameplay loop when Play is selected", () => {
    vi.useFakeTimers();
    const scene = new Scene();
    const controller = new Group();
    scene.add(controller);
    const gameplay = createXRSnakeGameplay(scene, [controller], {
      bestScoreStorage: { getItem: () => null, setItem: vi.fn() },
      random: () => 0,
      waitForMenuStart: true,
    });
    gameplay.start(new EventTarget() as unknown as XRSession);
    const onStart = vi.fn(() => gameplay.beginRun());
    const menu = createXRRunMenu(scene, [controller], { onStart });
    menu.setPhase("main-menu");
    const playHitArea = scene.getObjectByName("VrSnake main menu play action");
    if (!playHitArea) {
      throw new Error("Play hit area is missing.");
    }

    expect(scene.getObjectByName("VrSnake segment")?.visible).toBe(false);
    expect(scene.getObjectByName("VrSnake target")?.visible).toBe(false);
    const playPosition = playHitArea.getWorldPosition(new Vector3());
    controller.quaternion.setFromUnitVectors(
      new Vector3(0, 0, -1),
      playPosition.clone().sub(controller.position).normalize(),
    );
    controller.updateMatrixWorld(true);
    dispatchSelect(controller);

    expect(onStart).toHaveBeenCalledOnce();
    expect(scene.getObjectByName("VrSnake segment")?.visible).toBe(true);
    expect(scene.getObjectByName("VrSnake target")?.visible).toBe(true);
    vi.advanceTimersByTime(500);
    expect(gameplay.getState().snake.segments[0]).toEqual({
      x: 1,
      y: 20,
      z: 0,
    });

    menu.dispose();
    gameplay.stop();
  });

  it("disposes its panels and controller listeners", () => {
    const camera = new PerspectiveCamera();
    const controller = new Group();
    const onStart = vi.fn();
    const scene = new Scene();
    scene.add(camera);
    const menu = createXRRunMenu(scene, [controller], { onStart });
    menu.setPhase("main-menu");

    menu.dispose();
    dispatchSelect(controller);

    expect(scene.getObjectByName("VrSnake 3D menu")).toBeUndefined();
    expect(scene.getObjectByName("VrSnake main menu title")).toBeUndefined();
    expect(onStart).not.toHaveBeenCalled();
  });
});
