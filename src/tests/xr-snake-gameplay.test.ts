import { Group, PerspectiveCamera, Scene, Vector3 } from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createSceneFoundation } from "../scene.ts";
import {
  createXRSnakeGameplay,
  type XRSnakeGameplayOptions,
} from "../xr-snake-gameplay.ts";

function createGameplay(
  scene: Scene,
  controllers: Group[],
  options: XRSnakeGameplayOptions = {},
) {
  const camera = new PerspectiveCamera();
  scene.add(camera);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    fillText: vi.fn(),
  } as unknown as CanvasRenderingContext2D);
  return createXRSnakeGameplay(scene, camera, controllers, {
    bestScoreStorage: {
      getItem: () => null,
      setItem: vi.fn(),
    },
    ...options,
  });
}

function dispatchSelect(controller: Group): void {
  const eventTarget = controller as unknown as {
    dispatchEvent(event: { type: string }): void;
  };
  eventTarget.dispatchEvent({ type: "select" });
}

describe("XR snake gameplay", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("waits for Play before starting movement", () => {
    vi.useFakeTimers();
    const scene = new Scene();
    const gameplay = createGameplay(scene, [], { waitForMenuStart: true });

    gameplay.start(new EventTarget() as unknown as XRSession);
    vi.advanceTimersByTime(2_000);
    expect(gameplay.getState().snake.segments[0]).toEqual({
      x: 0,
      y: 20,
      z: 0,
    });

    gameplay.beginRun();
    vi.advanceTimersByTime(499);
    expect(gameplay.getState().snake.segments[0]).toEqual({
      x: 0,
      y: 20,
      z: 0,
    });
    vi.advanceTimersByTime(1);
    expect(gameplay.getState().snake.segments[0]).toEqual({
      x: 1,
      y: 20,
      z: 0,
    });
  });

  it("starts and stops movement without resetting state", () => {
    vi.useFakeTimers();
    const foundation = createSceneFoundation();
    const gameplay = createGameplay(foundation.scene, []);

    gameplay.start(new EventTarget() as unknown as XRSession);
    gameplay.start(new EventTarget() as unknown as XRSession);
    vi.advanceTimersByTime(500);

    expect(gameplay.getState().snake.segments[0]).toEqual({
      x: 1,
      y: 20,
      z: 0,
    });
    const segment = foundation.scene.getObjectByName("VrSnake segment");
    expect(segment?.position.x).toBeCloseTo(0.05);
    expect(segment?.position.y).toBeCloseTo(1.025);
    expect(segment?.position.z).toBe(0);

    gameplay.stop();
    vi.advanceTimersByTime(1000);
    expect(gameplay.getState().snake.segments[0]).toEqual({
      x: 1,
      y: 20,
      z: 0,
    });
  });

  it("uses controller B to pause or resume and A to exit", () => {
    vi.useFakeTimers();
    const source = {
      gamepad: {
        buttons: [
          { pressed: false },
          { pressed: false },
          { pressed: false },
          { pressed: false },
          { pressed: false },
          { pressed: false },
        ],
      },
    } as unknown as XRInputSource;
    const session = Object.assign(new EventTarget(), {
      inputSources: [source],
    }) as unknown as XRSession;
    const onExit = vi.fn();
    const gameplay = createGameplay(new Scene(), [], { onExit });

    gameplay.start(session);
    gameplay.update();
    (source.gamepad!.buttons[5] as unknown as { pressed: boolean }).pressed =
      true;
    gameplay.update();
    expect(gameplay.getState().status).toBe("paused");

    gameplay.update();
    expect(gameplay.getState().status).toBe("paused");

    (source.gamepad!.buttons[5] as unknown as { pressed: boolean }).pressed =
      false;
    gameplay.update();
    (source.gamepad!.buttons[5] as unknown as { pressed: boolean }).pressed =
      true;
    gameplay.update();
    expect(gameplay.getState().status).toBe("playing");

    (source.gamepad!.buttons[5] as unknown as { pressed: boolean }).pressed =
      false;
    (source.gamepad!.buttons[4] as unknown as { pressed: boolean }).pressed =
      true;
    gameplay.update();
    expect(onExit).toHaveBeenCalledOnce();
  });

  it("moves along a selected direction on the next tick", () => {
    vi.useFakeTimers();
    const gameplay = createGameplay(new Scene(), []);

    gameplay.start(new EventTarget() as unknown as XRSession);
    gameplay.selectDirection("positiveY");
    vi.advanceTimersByTime(500);

    expect(gameplay.getState().snake).toEqual({
      segments: [{ x: 0, y: 21, z: 0 }],
      direction: "positiveY",
    });
  });

  it("previews the aimed direction from the head without changing game state", () => {
    const scene = createSceneFoundation().scene;
    const controller = new Group();
    const gameplay = createGameplay(scene, [controller]);
    gameplay.start(new EventTarget() as unknown as XRSession);
    gameplay.update();

    controller.quaternion.setFromUnitVectors(
      new Vector3(0, 0, -1),
      new Vector3(0, 1, 0),
    );
    controller.updateMatrixWorld(true);
    gameplay.update();

    const ray = scene.getObjectByName("VrSnake direction preview ray");
    expect(ray).toBeDefined();
    expect(ray?.visible).toBe(true);
    expect(ray?.position.x).toBe(0);
    expect(ray?.position.y).toBeCloseTo(1.525);
    expect(ray?.position.z).toBe(0);
    expect(
      new Vector3(0, 1, 0).applyQuaternion(ray!.quaternion).toArray(),
    ).toEqual([0, 1, 0]);
    expect(gameplay.getState().snake).toEqual({
      segments: [{ x: 0, y: 20, z: 0 }],
      direction: "positiveX",
    });

    gameplay.stop();
    expect(ray?.visible).toBe(false);
  });

  it("updates direction on select and moves on the next tick", () => {
    vi.useFakeTimers();
    const foundation = createSceneFoundation();
    const controller = new Group();
    const gameplay = createGameplay(foundation.scene, [controller]);
    gameplay.start(new EventTarget() as unknown as XRSession);
    controller.quaternion.setFromUnitVectors(
      new Vector3(0, 0, -1),
      new Vector3(0, 0, 1),
    );
    controller.updateMatrixWorld(true);
    gameplay.update();

    dispatchSelect(controller);
    expect(gameplay.getState().snake.direction).toBe("positiveZ");
    expect(gameplay.getState().snake.segments[0]).toEqual({
      x: 0,
      y: 20,
      z: 0,
    });
    vi.advanceTimersByTime(500);

    const ray = foundation.scene.getObjectByName("VrSnake direction preview ray");
    expect(gameplay.getState().snake).toEqual({
      segments: [{ x: 0, y: 20, z: 1 }],
      direction: "positiveZ",
    });
    expect(ray?.position.x).toBe(0);
    expect(ray?.position.y).toBeCloseTo(1.025);
    expect(ray?.position.z).toBeCloseTo(0.55);
  });

  it("previews the controller whose aim changes", () => {
    const scene = createSceneFoundation().scene;
    const controllers = [new Group(), new Group()];
    const gameplay = createGameplay(scene, controllers);
    gameplay.start(new EventTarget() as unknown as XRSession);
    gameplay.update();

    controllers[1].quaternion.setFromUnitVectors(
      new Vector3(0, 0, -1),
      new Vector3(-1, 0, 0),
    );
    controllers[1].updateMatrixWorld(true);
    gameplay.update();

    const ray = scene.getObjectByName("VrSnake direction preview ray");
    expect(
      new Vector3(0, 1, 0)
        .applyQuaternion(ray!.quaternion)
        .distanceTo(new Vector3(-1, 0, 0)),
    ).toBeCloseTo(0);
  });

  it("recognizes aim changes smaller than the former controller-switch threshold", () => {
    const scene = createSceneFoundation().scene;
    const controllers = [new Group(), new Group()];
    const gameplay = createGameplay(scene, controllers);
    const setSecondControllerAim = (angle: number) => {
      controllers[1].quaternion.setFromUnitVectors(
        new Vector3(0, 0, -1),
        new Vector3(Math.sin(angle), 0, -Math.cos(angle)),
      );
    };

    setSecondControllerAim(Math.PI / 4 - 0.005);
    gameplay.start(new EventTarget() as unknown as XRSession);
    gameplay.update();

    setSecondControllerAim(Math.PI / 4 + 0.005);
    gameplay.update();

    const ray = scene.getObjectByName("VrSnake direction preview ray");
    expect(
      new Vector3(0, 1, 0)
        .applyQuaternion(ray!.quaternion)
        .distanceTo(new Vector3(1, 0, 0)),
    ).toBeCloseTo(0);
  });
});
