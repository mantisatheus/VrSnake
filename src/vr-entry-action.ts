import { createWebXRCapabilityService } from "./webxr-capabilities.ts";
import type {
  WebXRCapabilityService,
  WebXRCapabilityState,
} from "./webxr-capabilities.ts";
import { createWebXRSessionService } from "./webxr-sessions.ts";
import type { WebXRSessionService } from "./webxr-sessions.ts";

export interface VrEntryAction {
  button: HTMLButtonElement;
  status: HTMLParagraphElement;
  ready: Promise<void>;
}

export function createVrEntryAction(
  container: HTMLElement,
  capabilities: WebXRCapabilityService = createWebXRCapabilityService(),
  sessions: WebXRSessionService = createWebXRSessionService(),
): VrEntryAction {
  const button = container.ownerDocument.createElement("button");
  button.type = "button";
  button.className = "vr-entry-action";
  button.textContent = "Enter VR";
  button.hidden = true;
  button.disabled = true;

  const status = container.ownerDocument.createElement("p");
  status.className = "vr-entry-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");

  container.append(button, status);

  let supported = false;

  sessions.subscribe((state) => {
    button.textContent = state === "active" ? "VR active" : "Enter VR";
    button.disabled = state === "active" || !supported;
    status.textContent = state === "active" ? "VR session active." : "";
  });

  button.addEventListener("click", async () => {
    if (!supported || sessions.state === "active" || button.disabled) {
      return;
    }

    button.disabled = true;
    status.textContent = "Starting VR session.";

    try {
      await sessions.enterImmersiveVr();
    } catch (error) {
      console.error("Unable to start an immersive VR session.", error);
      status.textContent =
        "Unable to enter VR. The desktop scene remains available.";
      button.disabled = false;
    }
  });

  const ready = capabilities
    .checkImmersiveVrSupport()
    .then((result: WebXRCapabilityState) => {
      supported = result.status === "supported";
      button.hidden = !supported;
      button.disabled = !supported || sessions.state === "active";

      if (result.status === "unsupported" && result.error) {
        console.error("Unable to check immersive VR support.", result.error);
        status.textContent =
          "Unable to check VR support. The desktop scene remains available.";
      }
    })
    .catch((error: unknown) => {
      console.error("Unable to check immersive VR support.", error);
      status.textContent =
        "Unable to check VR support. The desktop scene remains available.";
    });

  return { button, status, ready };
}
