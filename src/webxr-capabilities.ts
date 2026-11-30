export interface WebXRSystemLike {
  isSessionSupported(mode: "immersive-vr"): Promise<boolean>;
  requestSession?(mode: "immersive-vr"): Promise<WebXRSessionLike>;
}

export interface WebXRSessionLike {
  addEventListener(type: "end", listener: () => void): void;
}

export type WebXRCapabilityState =
  | { status: "checking" }
  | { status: "supported" }
  | { status: "unsupported"; error?: unknown };

export interface WebXRCapabilityService {
  readonly state: WebXRCapabilityState;
  checkImmersiveVrSupport(): Promise<WebXRCapabilityState>;
}

export function getWebXRSystem(): WebXRSystemLike | undefined {
  if (typeof navigator === "undefined") {
    return undefined;
  }

  return (navigator as Navigator & { xr?: WebXRSystemLike }).xr;
}

export function createWebXRCapabilityService(
  xrSystem = getWebXRSystem(),
): WebXRCapabilityService {
  let state: WebXRCapabilityState = { status: "checking" };

  return {
    get state() {
      return state;
    },
    async checkImmersiveVrSupport() {
      state = { status: "checking" };

      if (!xrSystem) {
        state = { status: "unsupported" };
        return state;
      }

      try {
        const supported = await xrSystem.isSessionSupported("immersive-vr");
        state = supported
          ? { status: "supported" }
          : { status: "unsupported" };
      } catch (error) {
        state = { status: "unsupported", error };
      }

      return state;
    },
  };
}
