import { waitFor } from "@testing-library/dom";
import { describe, expect, it, vi } from "vitest";
import { createRunMenu } from "../run-menu.ts";
import { createWebXRCapabilityService } from "../webxr-capabilities.ts";
import { createWebXRSessionService } from "../webxr-sessions.ts";

function createSession(): XRSession {
  const session = new EventTarget();
  return Object.assign(session, {
    requestReferenceSpace: vi.fn().mockResolvedValue({}),
    end: vi.fn(async () => {
      session.dispatchEvent(new Event("end"));
    }),
  }) as unknown as XRSession;
}

describe("createRunMenu", () => {
  it("starts a fresh run only from the accessible main-menu action", async () => {
    const session = createSession();
    const xrSystem = {
      isSessionSupported: vi.fn().mockResolvedValue(true),
      requestSession: vi.fn().mockResolvedValue(session),
    };
    const container = document.createElement("div");
    const onStart = vi.fn();
    const sessions = createWebXRSessionService(xrSystem);
    const menu = createRunMenu(
      container,
      createWebXRCapabilityService(xrSystem),
      sessions,
      { onStart },
    );

    await menu.ready;

    expect(menu.phase).toBe("main-menu");
    expect(menu.startButton.textContent).toBe("Start VR Run");
    expect(menu.startButton.type).toBe("button");
    expect(xrSystem.requestSession).not.toHaveBeenCalled();
    expect(onStart).not.toHaveBeenCalled();

    menu.startButton.click();
    await waitFor(() =>
      expect(xrSystem.requestSession).toHaveBeenCalledExactlyOnceWith(
        "immersive-vr",
        { requiredFeatures: ["local-floor"] },
      ),
    );
    await waitFor(() => {
      expect(onStart).toHaveBeenCalledOnce();
      expect(menu.phase).toBe("running");
    });
  });

  it("keeps the main menu usable when XR entry fails", async () => {
    const xrSystem = {
      isSessionSupported: vi.fn().mockResolvedValue(true),
      requestSession: vi
        .fn()
        .mockRejectedValue(new Error("Session request rejected")),
    };
    const container = document.createElement("div");
    const onStart = vi.fn();
    const sessions = createWebXRSessionService(xrSystem);
    const menu = createRunMenu(
      container,
      createWebXRCapabilityService(xrSystem),
      sessions,
      { onStart },
    );

    await menu.ready;
    menu.startButton.click();

    await waitFor(() =>
      expect(menu.status.textContent).toContain("Unable to start VR run"),
    );
    expect(onStart).not.toHaveBeenCalled();
    expect(menu.phase).toBe("main-menu");
    expect(menu.startButton.disabled).toBe(false);
  });

  it("hides the start action when immersive VR is unsupported", async () => {
    const xrSystem = {
      isSessionSupported: vi.fn().mockResolvedValue(false),
      requestSession: vi.fn(),
    };
    const menu = createRunMenu(
      document.createElement("div"),
      createWebXRCapabilityService(xrSystem),
      createWebXRSessionService(xrSystem),
    );

    await menu.ready;

    expect(menu.startButton.hidden).toBe(true);
    expect(xrSystem.requestSession).not.toHaveBeenCalled();
  });

  it("offers pause and resume actions while a run is active", async () => {
    const session = createSession();
    const xrSystem = {
      isSessionSupported: vi.fn().mockResolvedValue(true),
      requestSession: vi.fn().mockResolvedValue(session),
    };
    const onPause = vi.fn();
    const onResume = vi.fn();
    const sessions = createWebXRSessionService(xrSystem);
    const menu = createRunMenu(
      document.createElement("div"),
      createWebXRCapabilityService(xrSystem),
      sessions,
      { onPause, onResume },
    );

    await menu.ready;
    menu.startButton.click();
    await waitFor(() => expect(menu.phase).toBe("running"));

    menu.pauseButton.click();
    expect(onPause).toHaveBeenCalledOnce();
    expect(menu.status.textContent).toBe("VR run paused.");

    menu.resumeButton.click();
    expect(onResume).toHaveBeenCalledOnce();
    expect(menu.status.textContent).toBe("VR run resumed.");
  });

  it("offers restart and return actions while a run is active", async () => {
    const session = createSession();
    const xrSystem = {
      isSessionSupported: vi.fn().mockResolvedValue(true),
      requestSession: vi.fn().mockResolvedValue(session),
    };
    const onRestart = vi.fn();
    const onReturn = vi.fn();
    const sessions = createWebXRSessionService(xrSystem);
    const menu = createRunMenu(
      document.createElement("div"),
      createWebXRCapabilityService(xrSystem),
      sessions,
      { onRestart, onReturn },
    );

    await menu.ready;
    menu.startButton.click();
    await waitFor(() => expect(menu.phase).toBe("running"));

    menu.restartButton.click();
    expect(onRestart).toHaveBeenCalledOnce();

    menu.returnButton.click();
    expect(onReturn).toHaveBeenCalledOnce();
  });
});
