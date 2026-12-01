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

    const camera = new PerspectiveCamera();
    const controller = new Group();
    camera.add(controller);
    const menu = createXRRunMenu(camera, [controller]);

    const upper = camera.getObjectByName("VrSnake 3D start") as
      | { geometry?: unknown; position: Vector3 }
      | undefined;
    const lower = camera.getObjectByName("VrSnake 3D return") as
      | { geometry?: unknown; position: Vector3 }
      | undefined;
    const laser = controller.getObjectByName("VrSnake menu controller laser");

    expect(menu.group).toBeDefined();
    expect(upper?.geometry).toBeInstanceOf(BoxGeometry);
    expect(lower?.geometry).toBeInstanceOf(BoxGeometry);
    expect(upper!.position.y).toBeGreaterThan(lower!.position.y);
    expect(laser).toBeDefined();
    expect(laser?.visible).toBe(true);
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
    const menu = createXRRunMenu(camera, [controller], {
      onStart,
      onPause,
      onResume,
      onRestart,
      onReturn,
    });

    expect(camera.getObjectByName("VrSnake 3D menu")).toBeDefined();
    expect(camera.getObjectByName("VrSnake 3D start")).toBeDefined();
    dispatchSelect(controller);
    expect(onStart).toHaveBeenCalledOnce();

    menu.setPhase("running");
    controller.quaternion.identity();
    controller.updateMatrixWorld(true);
    dispatchSelect(controller);
    expect(onPause).toHaveBeenCalledOnce();

    menu.setPhase("paused");
    dispatchSelect(controller);
    expect(onResume).toHaveBeenCalledOnce();

    menu.setPhase("game-over");
    controller.quaternion.identity();
    controller.updateMatrixWorld(true);
    dispatchSelect(controller);
    expect(onRestart).toHaveBeenCalledOnce();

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
    const menu = createXRRunMenu(camera, [controller], { onStart });

    menu.dispose();
    dispatchSelect(controller);

    expect(camera.getObjectByName("VrSnake 3D menu")).toBeUndefined();
    expect(onStart).not.toHaveBeenCalled();
  });
});
