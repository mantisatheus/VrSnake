import type { Camera, Scene } from "three";

export interface XRRendererPort {
  xr: {
    enabled: boolean;
    isPresenting: boolean;
    setReferenceSpaceType(type: XRReferenceSpaceType): void;
    setSession(session: XRSession | null): Promise<void>;
    getReferenceSpace(): XRReferenceSpace | null;
  };
  setAnimationLoop(callback: XRFrameRequestCallback | null): void;
  render(scene: Scene, camera: Camera): void;
}

export interface XRRenderingLifecycle {
  start(session: XRSession): Promise<void>;
  stop(): void;
}

export interface XRGameplayLifecycle {
  start(session: XRSession): void;
  stop(): void;
  update?(): void;
}

export function createXRRenderingLifecycle(
  renderer: XRRendererPort,
  scene: Scene,
  camera: Camera,
  restoreDesktop: () => void,
  gameplay?: XRGameplayLifecycle,
): XRRenderingLifecycle {
  let stopped = true;

  return {
    async start(session) {
      stopped = false;
      renderer.xr.enabled = true;
      renderer.xr.setReferenceSpaceType("local-floor");

      try {
        await renderer.xr.setSession(session);
        if (!renderer.xr.getReferenceSpace()) {
          throw new Error("The XR session did not provide a reference space.");
        }
        gameplay?.start(session);
        renderer.setAnimationLoop(() => {
          gameplay?.update?.();
          renderer.render(scene, camera);
        });
      } catch (error) {
        renderer.setAnimationLoop(null);
        throw error;
      }
    },
    stop() {
      if (stopped) {
        return;
      }

      stopped = true;
      gameplay?.stop();
      renderer.setAnimationLoop(null);
      renderer.xr.enabled = false;
      restoreDesktop();
    },
  };
}
