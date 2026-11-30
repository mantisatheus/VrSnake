import { Group, Scene, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import type { XRGripSpace } from "three";
import { createTrackedControllers } from "../controller-visuals.ts";

function createGrip() {
  const group = new Group();
  const grip = group as unknown as XRGripSpace;

  return {
    group,
    grip,
    emit(type: "connected" | "disconnected") {
      grip.dispatchEvent({
        type,
        data: {} as unknown as XRInputSource,
      });
    },
  };
}

describe("createTrackedControllers", () => {
  it("shows connected controller visuals and follows their tracked poses", () => {
    const scene = new Scene();
    const grips = [createGrip(), createGrip()];
    const controllers = createTrackedControllers(
      scene,
      (index) => grips[index].grip,
    );

    expect(controllers.controllers).toHaveLength(2);
    expect(scene.children).toEqual(grips.map(({ group }) => group));
    expect(controllers.controllers[0].visual.visible).toBe(false);

    grips[0].emit("connected");
    grips[0].group.position.set(1, 2, 3);
    grips[0].group.quaternion.setFromAxisAngle(new Vector3(0, 1, 0), 0.5);
    scene.updateMatrixWorld(true);

    const visual = controllers.controllers[0].visual;
    expect(visual.visible).toBe(true);
    expect(visual.getWorldPosition(new Vector3()).toArray()).toEqual([1, 2, 3]);
    expect(visual.getWorldQuaternion(visual.quaternion.clone()).angleTo(
      grips[0].group.quaternion,
    )).toBeCloseTo(0);
  });

  it("hides disconnected controllers and removes its listeners on disposal", () => {
    const scene = new Scene();
    const grip = createGrip();
    const controllers = createTrackedControllers(scene, () => grip.grip, 1);
    const visual = controllers.controllers[0].visual;

    grip.emit("connected");
    expect(visual.visible).toBe(true);
    grip.emit("disconnected");
    expect(visual.visible).toBe(false);

    controllers.dispose();
    grip.emit("connected");
    expect(visual.visible).toBe(false);
    expect(scene.children).toHaveLength(0);
  });
});
