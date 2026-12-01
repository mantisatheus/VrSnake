import { describe, expect, it, vi } from "vitest";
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

describe("createWebXRSessionService", () => {
  it("tracks a requested session until its end event", async () => {
    const session = createSession();
    const requestSession = vi.fn().mockResolvedValue(session);
    const lifecycle = {
      start: vi.fn().mockResolvedValue(undefined),
      stop: vi.fn(),
    };
    const service = createWebXRSessionService(
      { requestSession },
      lifecycle,
    );

    expect(service.state).toBe("inactive");
    await service.enterImmersiveVr();

    expect(requestSession).toHaveBeenCalledExactlyOnceWith("immersive-vr", {
      requiredFeatures: ["local-floor"],
    });
    expect(lifecycle.start).toHaveBeenCalledExactlyOnceWith(session);
    expect(service.state).toBe("active");
    session.dispatchEvent(new Event("end"));
    expect(service.state).toBe("inactive");
    await Promise.resolve();
    expect(lifecycle.stop).toHaveBeenCalledOnce();
  });

  it("remains inactive when the session request is rejected", async () => {
    const error = new Error("Session request rejected");
    const service = createWebXRSessionService({
      requestSession: vi.fn().mockRejectedValue(error),
    });

    await expect(service.enterImmersiveVr()).rejects.toBe(error);
    expect(service.state).toBe("inactive");
  });

  it("ends an active session through a user-controlled leave action", async () => {
    const session = createSession();
    const lifecycle = {
      start: vi.fn().mockResolvedValue(undefined),
      stop: vi.fn(),
    };
    const service = createWebXRSessionService(
      { requestSession: vi.fn().mockResolvedValue(session) },
      lifecycle,
    );

    await service.enterImmersiveVr();
    await service.leaveImmersiveVr();

    expect(session.end).toHaveBeenCalledOnce();
    expect(service.state).toBe("inactive");
  });

  it("ends the session and restores rendering when XR setup fails", async () => {
    const error = new Error("Reference space unavailable");
    const session = createSession();
    const lifecycle = {
      start: vi.fn().mockRejectedValue(error),
      stop: vi.fn(),
    };
    const service = createWebXRSessionService(
      { requestSession: vi.fn().mockResolvedValue(session) },
      lifecycle,
    );

    await expect(service.enterImmersiveVr()).rejects.toBe(error);

    expect(session.end).toHaveBeenCalledOnce();
    expect(lifecycle.stop).toHaveBeenCalledOnce();
    expect(service.state).toBe("inactive");
  });
});
