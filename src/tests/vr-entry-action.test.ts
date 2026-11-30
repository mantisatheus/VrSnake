import { waitFor } from "@testing-library/dom";
import { describe, expect, it, vi } from "vitest";
import { createWebXRCapabilityService } from "../webxr-capabilities.ts";
import { createWebXRSessionService } from "../webxr-sessions.ts";
import { createVrEntryAction } from "../vr-entry-action.ts";

function createSession(): XRSession {
  const session = new EventTarget();
  return Object.assign(session, {
    requestReferenceSpace: vi.fn().mockResolvedValue({}),
    end: vi.fn(async () => {
      session.dispatchEvent(new Event("end"));
    }),
  }) as unknown as XRSession;
}

describe("createVrEntryAction", () => {
  it("requests a session only after the accessible action is activated", async () => {
    const session = createSession();
    const xrSystem = {
      isSessionSupported: vi.fn().mockResolvedValue(true),
      requestSession: vi.fn().mockResolvedValue(session),
    };
    const container = document.createElement("div");
    const action = createVrEntryAction(
      container,
      createWebXRCapabilityService(xrSystem),
      createWebXRSessionService(xrSystem),
    );

    await action.ready;

    expect(action.button.textContent).toBe("Enter VR");
    expect(action.button.hidden).toBe(false);
    expect(action.button.type).toBe("button");
    expect(xrSystem.requestSession).not.toHaveBeenCalled();

    action.button.click();
    await waitFor(() =>
      expect(xrSystem.requestSession).toHaveBeenCalledExactlyOnceWith(
        "immersive-vr",
        { requiredFeatures: ["local-floor"] },
      ),
    );
    await waitFor(() => expect(action.button.textContent).toBe("VR active"));

    session.dispatchEvent(new Event("end"));
    await waitFor(() => expect(action.button.textContent).toBe("Enter VR"));
  });

  it("hides the action when immersive VR is unsupported", async () => {
    const xrSystem = {
      isSessionSupported: vi.fn().mockResolvedValue(false),
      requestSession: vi.fn(),
    };
    const action = createVrEntryAction(
      document.createElement("div"),
      createWebXRCapabilityService(xrSystem),
      createWebXRSessionService(xrSystem),
    );

    await action.ready;

    expect(action.button.hidden).toBe(true);
    expect(xrSystem.requestSession).not.toHaveBeenCalled();
  });

  it("keeps the desktop scene available when a session request is rejected", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const xrSystem = {
      isSessionSupported: vi.fn().mockResolvedValue(true),
      requestSession: vi
        .fn()
        .mockRejectedValue(new Error("Session request rejected")),
    };
    const container = document.createElement("div");
    const canvas = document.createElement("canvas");
    container.append(canvas);
    const action = createVrEntryAction(
      container,
      createWebXRCapabilityService(xrSystem),
      createWebXRSessionService(xrSystem),
    );

    await action.ready;
    action.button.click();
    await waitFor(() =>
      expect(action.status.textContent).toContain("Unable to enter VR"),
    );

    expect(container.contains(canvas)).toBe(true);
    expect(action.button.disabled).toBe(false);
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
