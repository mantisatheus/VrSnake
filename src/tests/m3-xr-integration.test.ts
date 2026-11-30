import { Group } from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createSceneFoundation } from "../scene.ts";
import { createXRRenderingLifecycle } from "../xr-rendering.ts";
import { createXRSnakeGameplay } from "../xr-snake-gameplay.ts";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("M3 mocked XR gameplay", () => {
  it("collects targets, persists score, and stops on a visible game over", async () => {
    vi.useFakeTimers();
    const foundation = createSceneFoundation();
    const canvasContext = {
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      fillText: vi.fn(),
    };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      canvasContext as unknown as CanvasRenderingContext2D,
    );
    const values = [21.5 / 26, 14.5 / 25, 11.5 / 24, 0];
    const storage = new Map<string, string>([["vrsnake.bestScore", "2"]]);
    const controllers = [new Group()];
    const gameplay = createXRSnakeGameplay(
      foundation.scene,
      foundation.camera,
      controllers,
      {
        random: () => values.shift() ?? 0,
        bestScoreStorage: {
          getItem: (key) => storage.get(key) ?? null,
          setItem: (key, value) => storage.set(key, value),
        },
      },
    );

    const animationLoop: { frameCallback: XRFrameRequestCallback | null } = {
      frameCallback: null,
    };
    const renderer = {
      xr: {
        enabled: false,
        isPresenting: false,
        setReferenceSpaceType: vi.fn(),
        setSession: vi.fn(async () => {}),
        getReferenceSpace: () => ({} as XRReferenceSpace),
      },
      setAnimationLoop: vi.fn((callback: XRFrameRequestCallback | null) => {
        animationLoop.frameCallback = callback;
      }),
      render: vi.fn(),
    };
    const lifecycle = createXRRenderingLifecycle(
      renderer,
      foundation.scene,
      foundation.camera,
      vi.fn(),
      gameplay,
    );
    const session = new EventTarget() as unknown as XRSession;
    await lifecycle.start(session);
    animationLoop.frameCallback?.(0, {} as XRFrame);

    gameplay.selectDirection("positiveX");
    vi.advanceTimersByTime(500);
    gameplay.selectDirection("positiveY");
    vi.advanceTimersByTime(500);
    gameplay.selectDirection("positiveZ");
    vi.advanceTimersByTime(500);
    gameplay.selectDirection("negativeZ");
    vi.advanceTimersByTime(500);

    expect(gameplay.getState()).toMatchObject({
      score: 3,
      bestScore: 3,
      status: "game-over",
    });
    expect(storage.get("vrsnake.bestScore")).toBe("3");
    expect(
      foundation.scene.children.filter(
        (child) => child.name === "VrSnake segment",
      ),
    ).toHaveLength(4);
    expect(foundation.scene.getObjectByName("VrSnake target")).toBeDefined();
    expect(
      foundation.camera.getObjectByName("VrSnake game HUD"),
    ).toBeDefined();
    expect(canvasContext.fillText).toHaveBeenLastCalledWith(
      "GAME OVER",
      512,
      190,
    );
    expect(vi.getTimerCount()).toBe(0);
    expect(renderer.render).toHaveBeenCalledWith(
      foundation.scene,
      foundation.camera,
    );
  });
});
