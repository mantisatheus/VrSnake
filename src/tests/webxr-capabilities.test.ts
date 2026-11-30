import { describe, expect, it, vi } from "vitest";
import { createWebXRCapabilityService } from "../webxr-capabilities.ts";

describe("createWebXRCapabilityService", () => {
  it("reports checking while querying immersive VR support", async () => {
    let resolveSupport: (supported: boolean) => void = () => {};
    const service = createWebXRCapabilityService({
      isSessionSupported: vi.fn(
        () =>
          new Promise<boolean>((resolve) => {
            resolveSupport = resolve;
          }),
      ),
    });

    const result = service.checkImmersiveVrSupport();

    expect(service.state).toEqual({ status: "checking" });
    resolveSupport(true);
    await expect(result).resolves.toEqual({ status: "supported" });
    expect(service.state).toEqual({ status: "supported" });
  });

  it("reports unsupported when immersive VR is not available", async () => {
    const service = createWebXRCapabilityService({
      isSessionSupported: vi.fn().mockResolvedValue(false),
    });

    await expect(service.checkImmersiveVrSupport()).resolves.toEqual({
      status: "unsupported",
    });
  });

  it("handles a missing WebXR API as unsupported", async () => {
    const service = createWebXRCapabilityService(undefined);

    await expect(service.checkImmersiveVrSupport()).resolves.toEqual({
      status: "unsupported",
    });
  });

  it("retains a capability error when the browser check rejects", async () => {
    const error = new Error("WebXR check failed");
    const service = createWebXRCapabilityService({
      isSessionSupported: vi.fn().mockRejectedValue(error),
    });

    await expect(service.checkImmersiveVrSupport()).resolves.toEqual({
      status: "unsupported",
      error,
    });
  });
});
