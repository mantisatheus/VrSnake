import { getWebXRSystem } from "./webxr-capabilities.ts";
import type { WebXRSessionLike } from "./webxr-capabilities.ts";

export type WebXRSessionState = "inactive" | "active";
export type WebXRSessionStateListener = (state: WebXRSessionState) => void;

interface WebXRSessionSystemLike {
  requestSession?(mode: "immersive-vr"): Promise<WebXRSessionLike>;
}

export interface WebXRSessionService {
  readonly state: WebXRSessionState;
  enterImmersiveVr(): Promise<void>;
  subscribe(listener: WebXRSessionStateListener): () => void;
}

export function createWebXRSessionService(
  xrSystem: WebXRSessionSystemLike | undefined = getWebXRSystem(),
): WebXRSessionService {
  let state: WebXRSessionState = "inactive";
  let requestPending = false;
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
      try {
        const session = await xrSystem.requestSession("immersive-vr");
        session.addEventListener("end", () => setState("inactive"));
        setState("active");
      } finally {
        requestPending = false;
      }
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
