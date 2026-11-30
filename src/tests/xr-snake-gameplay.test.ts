import { Scene } from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createSceneFoundation } from "../scene.ts";
import { createXRSnakeGameplay } from "../xr-snake-gameplay.ts";

describe("XR snake gameplay", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("starts and stops movement without resetting state", () => {
    vi.useFakeTimers();
    const foundation = createSceneFoundation();
    const gameplay = createXRSnakeGameplay(foundation.scene, []);

    gameplay.start(new EventTarget() as unknown as XRSession);
    gameplay.start(new EventTarget() as unknown as XRSession);
    vi.advanceTimersByTime(500);

    expect(gameplay.getState().segments[0]).toEqual({ x: 1, y: 0, z: 0 });
    const segment = foundation.scene.getObjectByName("VrSnake segment");
    expect(segment?.position.toArray()).toEqual([0.05, 0.025, 0]);

    gameplay.stop();
    vi.advanceTimersByTime(1000);
    expect(gameplay.getState().segments[0]).toEqual({ x: 1, y: 0, z: 0 });
  });

  it("applies a queued direction on the next tick", () => {
    vi.useFakeTimers();
    const gameplay = createXRSnakeGameplay(new Scene(), []);

    gameplay.start(new EventTarget() as unknown as XRSession);
    gameplay.selectDirection("positiveY");
    vi.advanceTimersByTime(500);

    expect(gameplay.getState()).toEqual({
      segments: [{ x: 0, y: 1, z: 0 }],
      direction: "positiveY",
    });
  });
});
