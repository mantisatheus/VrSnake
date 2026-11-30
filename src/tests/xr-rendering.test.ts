import { PerspectiveCamera, Scene } from "three";
import { describe, expect, it, vi } from "vitest";
import { createSceneFoundation } from "../scene.ts";
import { createXRRenderingLifecycle } from "../xr-rendering.ts";

function createSession(
  requestReferenceSpace = vi.fn().mockResolvedValue({}),
): XRSession {
  const session = Object.assign(new EventTarget(), {
    requestReferenceSpace,
    end: vi.fn().mockResolvedValue(undefined),
  });
  return session as unknown as XRSession;
}

function createRenderer(
  referenceSpace: XRReferenceSpace | null = {} as XRReferenceSpace,
) {
  let currentReferenceSpace = referenceSpace;
  let referenceSpaceType: XRReferenceSpaceType = "local";
  let frameCallback: XRFrameRequestCallback | null = null;
  const xr = {
    enabled: false,
    isPresenting: false,
    setReferenceSpaceType: vi.fn((type: XRReferenceSpaceType) => {
      referenceSpaceType = type;
    }),
    setSession: vi.fn(async (session: XRSession | null) => {
      if (session) {
        currentReferenceSpace = (await session.requestReferenceSpace(
          referenceSpaceType,
        )) as XRReferenceSpace;
        xr.isPresenting = true;
      } else {
        currentReferenceSpace = null;
        xr.isPresenting = false;
      }
    }),
    getReferenceSpace: vi.fn(() => currentReferenceSpace),
  };
  const renderer = {
    xr,
    setAnimationLoop: vi.fn((callback: XRFrameRequestCallback | null) => {
      frameCallback = callback;
    }),
    render: vi.fn(),
  };

  return { renderer, frameCallback: () => frameCallback };
}

describe("createXRRenderingLifecycle", () => {
  it("starts and stops gameplay with the XR session lifecycle", async () => {
    const session = createSession();
    const gameplay = {
      start: vi.fn(),
      stop: vi.fn(),
      update: vi.fn(),
    };
    const { renderer, frameCallback } = createRenderer();
    const lifecycle = createXRRenderingLifecycle(
      renderer,
      new Scene(),
      new PerspectiveCamera(),
      vi.fn(),
      gameplay,
    );

    await lifecycle.start(session);
    expect(gameplay.start).toHaveBeenCalledExactlyOnceWith(session);
    frameCallback()?.(0, {} as XRFrame);
    expect(gameplay.update).toHaveBeenCalledOnce();

    lifecycle.stop();
    expect(gameplay.stop).toHaveBeenCalledOnce();
  });

  it("requests a floor-level reference space and renders on the XR animation loop", async () => {
    const scene = new Scene();
    const camera = new PerspectiveCamera();
    const session = createSession();
    const { renderer, frameCallback } = createRenderer();
    const restoreDesktop = vi.fn();
    const lifecycle = createXRRenderingLifecycle(
      renderer,
      scene,
      camera,
      restoreDesktop,
    );

    await lifecycle.start(session);

    expect(renderer.xr.setReferenceSpaceType).toHaveBeenCalledWith("local-floor");
    expect(session.requestReferenceSpace).toHaveBeenCalledWith("local-floor");
    expect(renderer.xr.getReferenceSpace()).not.toBeNull();
    expect(renderer.setAnimationLoop).toHaveBeenCalledWith(expect.any(Function));

    frameCallback()?.(0, {} as XRFrame);
    expect(renderer.render).toHaveBeenCalledWith(scene, camera);

    lifecycle.stop();
    expect(renderer.setAnimationLoop).toHaveBeenLastCalledWith(null);
    expect(restoreDesktop).toHaveBeenCalledOnce();
  });

  it("stops rendering and surfaces a reference-space setup failure", async () => {
    const error = new Error("Reference space unavailable");
    const session = createSession(vi.fn().mockRejectedValue(error));
    const { renderer } = createRenderer();
    const lifecycle = createXRRenderingLifecycle(
      renderer,
      new Scene(),
      new PerspectiveCamera(),
      vi.fn(),
    );

    await expect(lifecycle.start(session)).rejects.toBe(error);

    expect(renderer.xr.setReferenceSpaceType).toHaveBeenCalledWith("local-floor");
    expect(renderer.setAnimationLoop).toHaveBeenLastCalledWith(null);
  });

  it("keeps the same scene objects through a mocked XR session", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const foundation = createSceneFoundation(16 / 9);
      const floor = foundation.scene.getObjectByName("VrSnake floor");
      const segment = foundation.scene.getObjectByName("VrSnake segment");
      const sceneObjects = [
        { name: "VrSnake floor", object: floor },
        { name: "VrSnake segment", object: segment },
      ];
      const { renderer, frameCallback } = createRenderer();
      const renderDesktop = () =>
        renderer.render(foundation.scene, foundation.camera);
      const lifecycle = createXRRenderingLifecycle(
        renderer,
        foundation.scene,
        foundation.camera,
        renderDesktop,
      );

      expect(floor).toBeDefined();
      expect(segment).toBeDefined();

      const expectSceneObjectsUnchanged = () => {
        for (const { name, object } of sceneObjects) {
          expect(
            foundation.scene.children.filter((child) => child.name === name),
          ).toEqual([object]);
        }
      };

      renderDesktop();
      expect(renderer.render).toHaveBeenLastCalledWith(
        foundation.scene,
        foundation.camera,
      );

      await lifecycle.start(createSession());
      frameCallback()?.(0, {} as XRFrame);
      expect(renderer.render).toHaveBeenLastCalledWith(
        foundation.scene,
        foundation.camera,
      );
      expectSceneObjectsUnchanged();

      renderer.xr.isPresenting = false;
      lifecycle.stop();
      expect(renderer.render).toHaveBeenLastCalledWith(
        foundation.scene,
        foundation.camera,
      );
      expectSceneObjectsUnchanged();
      expect(consoleError).not.toHaveBeenCalled();
    } finally {
      consoleError.mockRestore();
    }
  });
});
