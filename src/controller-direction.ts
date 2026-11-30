import { Quaternion, Vector3, type Object3D } from "three";
import type { SnakeDirection } from "./game-state.ts";

export type ControllerDirectionSelection = (direction: SnakeDirection) => void;

export interface PendingDirection {
  select(direction: SnakeDirection): void;
  consume(): SnakeDirection | undefined;
}

export function getControllerForward(controller: Object3D): Vector3 {
  const worldRotation = controller.getWorldQuaternion(new Quaternion());
  return new Vector3(0, 0, -1).applyQuaternion(worldRotation).normalize();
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
  const horizontal = Math.hypot(axis.x, axis.z);
  if (Math.abs(axis.y) > horizontal) {
    return axis.y >= 0 ? "positiveY" : "negativeY";
  }

  if (Math.abs(axis.x) >= Math.abs(axis.z)) {
    return axis.x >= 0 ? "positiveX" : "negativeX";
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
  controller: Object3D,
  onDirectionSelected: ControllerDirectionSelection,
): () => void {
  const onSelect = () => {
    onDirectionSelected(
      quantizeControllerForward(getControllerForward(controller)),
    );
  };

  const eventTarget = controller as Object3D & {
    addEventListener(
      type: string,
      listener: (event: { type: string }) => void,
    ): void;
    removeEventListener(
      type: string,
      listener: (event: { type: string }) => void,
    ): void;
  };
  eventTarget.addEventListener("select", onSelect);
  return () => eventTarget.removeEventListener("select", onSelect);
}
