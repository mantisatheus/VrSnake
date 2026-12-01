import { Group } from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createRunMenu } from "../run-menu.ts";
import { createSceneFoundation } from "../scene.ts";
import { createWebXRCapabilityService } from "../webxr-capabilities.ts";
import { createWebXRSessionService } from "../webxr-sessions.ts";
import { createXRRenderingLifecycle } from "../xr-rendering.ts";
import { createXRSnakeGameplay } from "../xr-snake-gameplay.ts";

function createSession(): XRSession {
  const session = new EventTarget();
  return Object.assign(session, {
    requestReferenceSpace: vi.fn().mockResolvedValue({}),
    end: vi.fn(async () => {
      session.dispatchEvent(new Event("end"));
    }),
  }) as unknown as XRSession;
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("M4 mocked XR menu flow", () => {
  it("starts, pauses, resumes, restarts, and returns without duplicate loops", async () => {
    vi.useFakeTimers();
    const foundation = createSceneFoundation();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      fillText: vi.fn(),
    } as unknown as CanvasRenderingContext2D);

    const gameplay = createXRSnakeGameplay(
      foundation.scene,
      foundation.camera,
      [new Group()],
      {
        random: () => 0,
        bestScoreStorage: {
          getItem: () => "8",
          setItem: vi.fn(),
        },
      },
    );
    const renderer = {
      xr: {
        enabled: false,
        isPresenting: false,
        setReferenceSpaceType: vi.fn(),
        setSession: vi.fn(async () => {}),
        getReferenceSpace: () => ({} as XRReferenceSpace),
      },
      setAnimationLoop: vi.fn(),
      render: vi.fn(),
    };
    const xrLifecycle = createXRRenderingLifecycle(
      renderer,
      foundation.scene,
      foundation.camera,
      vi.fn(),
      gameplay,
    );
    const session = createSession();
    const xrSystem = {
      isSessionSupported: vi.fn().mockResolvedValue(true),
      requestSession: vi.fn().mockResolvedValue(session),
    };
    const sessions = createWebXRSessionService(xrSystem, xrLifecycle);
    const container = document.createElement("div");
    const menu = createRunMenu(
      container,
      createWebXRCapabilityService(xrSystem),
      sessions,
      {
        onStart: vi.fn(),
        onPause: () => gameplay.pause(),
        onResume: () => gameplay.resume(),
        onRestart: () => gameplay.restart(),
        onReturn: () => {
          gameplay.returnToMenu();
          void sessions.leaveImmersiveVr();
        },
      },
    );

    await menu.ready;
    menu.startButton.click();
    for (let index = 0; index < 10; index += 1) {
      await Promise.resolve();
    }
    expect(sessions.state).toBe("active");

    menu.pauseButton.click();
    vi.advanceTimersByTime(2_000);
    expect(gameplay.getState().status).toBe("paused");
    expect(gameplay.getState().snake.segments[0]).toEqual({
      x: 0,
      y: 20,
      z: 0,
    });

    menu.resumeButton.click();
    vi.advanceTimersByTime(500);
    expect(gameplay.getState().snake.segments[0]).toEqual({
      x: 1,
      y: 20,
      z: 0,
    });

    menu.restartButton.click();
    expect(gameplay.getState()).toMatchObject({
      score: 0,
      bestScore: 8,
      status: "playing",
      snake: {
        segments: [{ x: 0, y: 20, z: 0 }],
        direction: "positiveX",
      },
    });

    menu.returnButton.click();
    await Promise.resolve();
    await Promise.resolve();

    expect(sessions.state).toBe("inactive");
    expect(session.end).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });
});
