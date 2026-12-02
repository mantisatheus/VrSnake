import { BoxGeometry, Group, PerspectiveCamera, Scene, Vector3 } from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createXRRunMenu } from "../xr-run-menu.ts";

function dispatchSelect(controller: Group): void {
  const eventTarget = controller as unknown as {
    dispatchEvent(event: { type: string }): void;
  };
  eventTarget.dispatchEvent({ type: "select" });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("createXRRunMenu", () => {
  it("uses vertically arranged cube buttons and a controller laser", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      fillText: vi.fn(),
      strokeRect: vi.fn(),
    } as unknown as CanvasRenderingContext2D);

    const scene = new Scene();
    const camera = new PerspectiveCamera();
    scene.add(camera);
    const controller = new Group();
    scene.add(controller);
    const menu = createXRRunMenu(scene, [controller]);

    const upper = scene.getObjectByName("VrSnake 3D start") as
      | { geometry?: unknown; position: Vector3 }
      | undefined;
    const lower = scene.getObjectByName("VrSnake 3D return") as
      | { geometry?: unknown; position: Vector3 }
      | undefined;
    const laser = controller.getObjectByName("VrSnake menu controller laser");

    expect(menu.group).toBeDefined();
    menu.setPhase("main-menu");
    expect(camera.getObjectByName("VrSnake 3D menu")).toBeUndefined();
    expect(scene.getObjectByName("VrSnake 3D menu")).toBe(menu.group);
    expect(upper?.geometry).toBeInstanceOf(BoxGeometry);
    expect(lower?.geometry).toBeInstanceOf(BoxGeometry);
    expect(upper!.position.y).toBeGreaterThan(lower!.position.y);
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
  });

  it("shows 3D action panels and activates the panel hit by a controller", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      fillText: vi.fn(),
      strokeRect: vi.fn(),
    } as unknown as CanvasRenderingContext2D);

    const scene = new Scene();
    const camera = new PerspectiveCamera();
    scene.add(camera);
    const controller = new Group();
    scene.add(controller);
    camera.updateMatrixWorld(true);
    controller.updateMatrixWorld(true);

    const onStart = vi.fn();
    const onPause = vi.fn();
    const onResume = vi.fn();
    const onRestart = vi.fn();
    const onReturn = vi.fn();
    const menu = createXRRunMenu(scene, [controller], {
      onStart,
      onPause,
      onResume,
      onRestart,
      onReturn,
    });
    menu.setPhase("main-menu");
    controller.quaternion.setFromUnitVectors(
      new Vector3(0, 0, -1),
      new Vector3(0, 0.7, -1).normalize(),
    );
    controller.updateMatrixWorld(true);

    expect(scene.getObjectByName("VrSnake 3D menu")).toBeDefined();
    expect(scene.getObjectByName("VrSnake 3D start")).toBeDefined();
    dispatchSelect(controller);
    expect(onStart).toHaveBeenCalledOnce();

    menu.setPhase("running");
    expect(scene.getObjectByName("VrSnake 3D start")?.visible).toBe(false);
    controller.updateMatrixWorld(true);
    dispatchSelect(controller);
    expect(onPause).not.toHaveBeenCalled();
    expect(onResume).not.toHaveBeenCalled();
    expect(onRestart).not.toHaveBeenCalled();

    menu.setPhase("main-menu");
    controller.position.set(0, 5, 0);
    controller.quaternion.identity();
    controller.updateMatrixWorld(true);
    dispatchSelect(controller);
    expect(onStart).toHaveBeenCalledOnce();
  });

  it("disposes its panels and controller listeners", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      fillText: vi.fn(),
      strokeRect: vi.fn(),
    } as unknown as CanvasRenderingContext2D);

    const camera = new PerspectiveCamera();
    const controller = new Group();
    const onStart = vi.fn();
    const scene = new Scene();
    scene.add(camera);
    const menu = createXRRunMenu(scene, [controller], { onStart });

    menu.dispose();
    dispatchSelect(controller);

    expect(scene.getObjectByName("VrSnake 3D menu")).toBeUndefined();
    expect(onStart).not.toHaveBeenCalled();
  });
});
