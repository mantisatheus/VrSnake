import { describe, expect, it, vi } from "vitest";
import { createWebXRSessionService } from "./webxr-sessions.ts";

describe("createWebXRSessionService", () => {
  it("tracks a requested session until its end event", async () => {
    let endSession: (() => void) | undefined;
    const requestSession = vi.fn().mockResolvedValue({
      addEventListener: vi.fn(
        (_type: "end", listener: () => void) => {
          endSession = listener;
        },
      ),
    });
    const service = createWebXRSessionService({ requestSession });

    expect(service.state).toBe("inactive");
    await service.enterImmersiveVr();

    expect(requestSession).toHaveBeenCalledExactlyOnceWith("immersive-vr");
    expect(service.state).toBe("active");
    endSession?.();
    expect(service.state).toBe("inactive");
  });

  it("remains inactive when the session request is rejected", async () => {
    const error = new Error("Session request rejected");
    const service = createWebXRSessionService({
      requestSession: vi.fn().mockRejectedValue(error),
    });

    await expect(service.enterImmersiveVr()).rejects.toBe(error);
    expect(service.state).toBe("inactive");
  });
});
