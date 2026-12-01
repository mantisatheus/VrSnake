import { getWebXRSystem } from "./webxr-capabilities.ts";

export type WebXRSessionState = "inactive" | "active";
export type WebXRSessionStateListener = (state: WebXRSessionState) => void;

interface WebXRSessionSystemLike {
  requestSession?(
    mode: "immersive-vr",
    options?: XRSessionInit,
  ): Promise<XRSession>;
}

export interface WebXRSessionLifecycle {
  start(session: XRSession): Promise<void>;
  stop(): void;
}

export interface WebXRSessionService {
  readonly state: WebXRSessionState;
  enterImmersiveVr(): Promise<void>;
  leaveImmersiveVr(): Promise<void>;
  subscribe(listener: WebXRSessionStateListener): () => void;
}

export function createWebXRSessionService(
  xrSystem: WebXRSessionSystemLike | undefined = getWebXRSystem(),
  lifecycle?: WebXRSessionLifecycle,
): WebXRSessionService {
  let state: WebXRSessionState = "inactive";
  let requestPending = false;
  let activeSession: XRSession | undefined;
  const listeners = new Set<WebXRSessionStateListener>();

  const setState = (nextState: WebXRSessionState) => {
    if (state === nextState) {
      return;
    }

    state = nextState;
    for (const listener of listeners) {
      listener(state);
    }
  };

  return {
    get state() {
      return state;
    },
    async enterImmersiveVr() {
      if (!xrSystem?.requestSession) {
        throw new Error("Immersive VR session requests are unavailable.");
      }

      if (state === "active" || requestPending) {
        return;
      }

      requestPending = true;
      let session: XRSession | undefined;
      try {
        session = await xrSystem.requestSession("immersive-vr", {
          requiredFeatures: ["local-floor"],
        });
        let lifecycleReady = false;
        let ended = false;
        session.addEventListener(
          "end",
          () => {
            ended = true;
            activeSession = undefined;
            setState("inactive");
            if (lifecycleReady) {
              queueMicrotask(() => lifecycle?.stop());
            }
          },
          { once: true },
        );
        await lifecycle?.start(session);
        lifecycleReady = true;
        if (ended) {
          lifecycle?.stop();
        } else {
          activeSession = session;
          setState("active");
        }
      } catch (error) {
        if (session) {
          try {
            await session.end();
          } catch (cleanupError) {
            lifecycle?.stop();
            throw new AggregateError(
              [error, cleanupError],
              "XR setup failed and the session could not be ended.",
            );
          }
          lifecycle?.stop();
        }
        throw error;
      } finally {
        requestPending = false;
      }
    },
    async leaveImmersiveVr() {
      if (!activeSession) {
        return;
      }
      await activeSession.end();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
