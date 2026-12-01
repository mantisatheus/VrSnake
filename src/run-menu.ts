import { createWebXRCapabilityService } from "./webxr-capabilities.ts";
import type {
  WebXRCapabilityService,
  WebXRCapabilityState,
} from "./webxr-capabilities.ts";
import type { WebXRSessionService } from "./webxr-sessions.ts";

export type RunMenuPhase = "main-menu" | "starting" | "running";

export interface RunMenuOptions {
  readonly onStart?: () => void;
  readonly onPause?: () => void;
  readonly onResume?: () => void;
  readonly onRestart?: () => void;
  readonly onReturn?: () => void;
}

export interface RunMenu {
  readonly phase: RunMenuPhase;
  readonly startButton: HTMLButtonElement;
  readonly pauseButton: HTMLButtonElement;
  readonly resumeButton: HTMLButtonElement;
  readonly restartButton: HTMLButtonElement;
  readonly returnButton: HTMLButtonElement;
  readonly status: HTMLParagraphElement;
  readonly ready: Promise<void>;
}

export function createRunMenu(
  container: HTMLElement,
  capabilities: WebXRCapabilityService = createWebXRCapabilityService(),
  sessions: WebXRSessionService,
  options: RunMenuOptions = {},
): RunMenu {
  const menu = container.ownerDocument.createElement("section");
  menu.className = "run-menu";
  menu.setAttribute("aria-label", "VrSnake main menu");

  const heading = container.ownerDocument.createElement("h1");
  heading.textContent = "VrSnake";

  const startButton = container.ownerDocument.createElement("button");
  startButton.type = "button";
  startButton.className = "run-menu-start";
  startButton.textContent = "Start VR Run";

  const pauseButton = container.ownerDocument.createElement("button");
  pauseButton.type = "button";
  pauseButton.className = "run-menu-control";
  pauseButton.textContent = "Pause Run";
  pauseButton.hidden = true;

  const resumeButton = container.ownerDocument.createElement("button");
  resumeButton.type = "button";
  resumeButton.className = "run-menu-control";
  resumeButton.textContent = "Resume Run";
  resumeButton.hidden = true;

  const restartButton = container.ownerDocument.createElement("button");
  restartButton.type = "button";
  restartButton.className = "run-menu-control";
  restartButton.textContent = "Restart Run";
  restartButton.hidden = true;

  const returnButton = container.ownerDocument.createElement("button");
  returnButton.type = "button";
  returnButton.className = "run-menu-control";
  returnButton.textContent = "Return to Menu";
  returnButton.hidden = true;

  const status = container.ownerDocument.createElement("p");
  status.className = "run-menu-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");

  menu.append(
    heading,
    startButton,
    pauseButton,
    resumeButton,
    restartButton,
    returnButton,
    status,
  );
  container.append(menu);

  let phase: RunMenuPhase = "main-menu";
  let supported = false;

  const setPhase = (nextPhase: RunMenuPhase) => {
    phase = nextPhase;
  };

  startButton.hidden = true;
  startButton.disabled = true;

  sessions.subscribe((state) => {
    if (state === "active") {
      setPhase("running");
      startButton.hidden = true;
      pauseButton.hidden = false;
      resumeButton.hidden = true;
      restartButton.hidden = false;
      returnButton.hidden = false;
      status.textContent = "VR run active.";
    } else if (phase !== "starting") {
      setPhase("main-menu");
      menu.hidden = false;
      startButton.disabled = !supported;
      startButton.hidden = !supported;
      pauseButton.hidden = true;
      resumeButton.hidden = true;
      restartButton.hidden = true;
      returnButton.hidden = true;
    }
  });

  startButton.addEventListener("click", async () => {
    if (
      !supported ||
      startButton.disabled ||
      sessions.state === "active"
    ) {
      return;
    }

    setPhase("starting");
    startButton.disabled = true;
    status.textContent = "Starting VR run.";

    try {
      await sessions.enterImmersiveVr();
      options.onStart?.();
      setPhase("running");
      startButton.hidden = true;
      pauseButton.hidden = false;
      resumeButton.hidden = true;
      status.textContent = "VR run active.";
    } catch (error) {
      console.error("Unable to start an immersive VR run.", error);
      setPhase("main-menu");
      startButton.disabled = false;
      status.textContent =
        "Unable to start VR run. The desktop scene remains available.";
    }
  });

  pauseButton.addEventListener("click", () => {
    options.onPause?.();
    pauseButton.hidden = true;
    resumeButton.hidden = false;
    status.textContent = "VR run paused.";
  });

  resumeButton.addEventListener("click", () => {
    options.onResume?.();
    pauseButton.hidden = false;
    resumeButton.hidden = true;
    status.textContent = "VR run resumed.";
  });

  restartButton.addEventListener("click", () => {
    options.onRestart?.();
    pauseButton.hidden = false;
    resumeButton.hidden = true;
    status.textContent = "VR run restarted.";
  });

  returnButton.addEventListener("click", () => {
    options.onReturn?.();
    setPhase("main-menu");
  });

  const ready = capabilities
    .checkImmersiveVrSupport()
    .then((result: WebXRCapabilityState) => {
      supported = result.status === "supported";
      startButton.hidden = !supported;
      startButton.disabled =
        !supported || sessions.state === "active";
      menu.hidden = false;
    })
    .catch((error: unknown) => {
      console.error("Unable to check immersive VR support.", error);
      startButton.hidden = true;
      status.textContent =
        "Unable to check VR support. The desktop scene remains available.";
    });

  return {
    get phase() {
      return phase;
    },
    startButton,
    pauseButton,
    resumeButton,
    restartButton,
    returnButton,
    status,
    ready,
  };
}
