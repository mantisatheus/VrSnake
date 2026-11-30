import { Vector3 } from "three";
import { describe, expect, it, vi } from "vitest";
import {
  attachControllerDirectionSelect,
  quantizeControllerForward,
  createPendingDirection,
} from "../controller-direction.ts";

describe("controller direction mapping", () => {
  it.each([
    [new Vector3(1, 0, 0), "positiveX"],
    [new Vector3(-1, 0, 0), "negativeX"],
    [new Vector3(0, 1, 0), "positiveY"],
    [new Vector3(0, -1, 0), "negativeY"],
    [new Vector3(0, 0, 1), "positiveZ"],
    [new Vector3(0, 0, -1), "negativeZ"],
  ])("quantizes %o to %s", (forward, expected) => {
    expect(quantizeControllerForward(forward)).toBe(expected);
  });

  it("changes the direction only when a select action is received", () => {
    const session = new EventTarget() as unknown as XRSession;
    const getForward = vi.fn(() => new Vector3(0, 0, -1));
    const pending = createPendingDirection();
    const dispose = attachControllerDirectionSelect(
      session,
      getForward,
      pending.select,
    );

    const selectEvent = new Event("select");
    Object.defineProperty(selectEvent, "inputSource", {
      value: { handedness: "right" },
    });
    session.dispatchEvent(selectEvent);

    expect(getForward).toHaveBeenCalledOnce();
    expect(pending.consume()).toBe("negativeZ");

    dispose();
  });

  it("keeps a selected direction until the next movement tick", () => {
    const pending = createPendingDirection();

    expect(pending.consume()).toBeUndefined();
    pending.select("positiveY");
    expect(pending.consume()).toBe("positiveY");
    expect(pending.consume()).toBeUndefined();
  });
});
