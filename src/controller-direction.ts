import { Vector3 } from "three";
import type { SnakeDirection } from "./game-state.ts";

export type ControllerDirectionSelection = (direction: SnakeDirection) => void;

export interface PendingDirection {
  select(direction: SnakeDirection): void;
  consume(): SnakeDirection | undefined;
}

export function quantizeControllerForward(
  forward: Vector3,
): SnakeDirection {
  const axis = forward.clone().normalize();
  if (
    !Number.isFinite(axis.x)
    || !Number.isFinite(axis.y)
    || !Number.isFinite(axis.z)
  ) {
    return "positiveX";
  }
  const x = Math.abs(axis.x);
  const y = Math.abs(axis.y);
  const z = Math.abs(axis.z);

  if (x >= y && x >= z) {
    return axis.x >= 0 ? "positiveX" : "negativeX";
  }
  if (y >= z) {
    return axis.y >= 0 ? "positiveY" : "negativeY";
  }
  return axis.z >= 0 ? "positiveZ" : "negativeZ";
}

export function createPendingDirection(): PendingDirection {
  let pending: SnakeDirection | undefined;

  return {
    select(direction) {
      pending = direction;
    },
    consume() {
      const selected = pending;
      pending = undefined;
      return selected;
    },
  };
}

export function attachControllerDirectionSelect(
  session: XRSession,
  getForward: (inputSource: XRInputSource) => Vector3,
  onDirectionSelected: ControllerDirectionSelection,
): () => void {
  const onSelect = (event: Event) => {
    const xrEvent = event as XRInputSourceEvent;
    const forward = getForward(xrEvent.inputSource);
    if (
      !Number.isFinite(forward.x)
      || !Number.isFinite(forward.y)
      || !Number.isFinite(forward.z)
    ) {
      return;
    }
    onDirectionSelected(quantizeControllerForward(forward));
  };

  session.addEventListener("select", onSelect);
  return () => session.removeEventListener("select", onSelect);
}
