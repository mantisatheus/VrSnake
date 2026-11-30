import { Group, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import {
  attachControllerDirectionSelect,
  getControllerForward,
  quantizeControllerForward,
} from "../controller-direction.ts";
import type { SnakeDirection } from "../game-state.ts";

function dispatchSelect(controller: Group): void {
  const eventTarget = controller as unknown as {
    dispatchEvent(event: { type: string }): void;
  };
  eventTarget.dispatchEvent({ type: "select" });
}

describe("controller direction mapping", () => {
  it.each([
    [40, 35, "positiveX"],
    [-40, 55, "positiveZ"],
    [60, 0, "positiveY"],
    [-60, 0, "negativeY"],
  ] as const)(
    "keeps horizontal selection broad for pitch %i and yaw %i",
    (pitch, yaw, expected) => {
      const pitchRadians = (pitch * Math.PI) / 180;
      const yawRadians = (yaw * Math.PI) / 180;
      const forward = new Vector3(
        Math.cos(pitchRadians) * Math.cos(yawRadians),
        Math.sin(pitchRadians),
        Math.cos(pitchRadians) * Math.sin(yawRadians),
      );

      expect(quantizeControllerForward(forward)).toBe(expected);
    },
  );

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
    const controller = new Group();
    let selected: SnakeDirection | undefined;
    const dispose = attachControllerDirectionSelect(
      controller,
      (direction) => {
        selected = direction;
      },
    );

    controller.quaternion.setFromUnitVectors(
      new Vector3(0, 0, -1),
      new Vector3(1, 0, 0),
    );
    controller.updateMatrixWorld(true);
    expect(selected).toBeUndefined();

    dispatchSelect(controller);

    expect(selected).toBe("positiveX");

    dispose();
  });

  it.each([
    [new Vector3(1, 0, 0), "positiveX"],
    [new Vector3(-1, 0, 0), "negativeX"],
    [new Vector3(0, 1, 0), "positiveY"],
    [new Vector3(0, -1, 0), "negativeY"],
    [new Vector3(0, 0, 1), "positiveZ"],
    [new Vector3(0, 0, -1), "negativeZ"],
  ])(
    "reads the controller target ray toward %s",
    (expectedForward, direction) => {
      const controller = new Group();
      controller.quaternion.setFromUnitVectors(
        new Vector3(0, 0, -1),
        expectedForward,
      );

      expect(
        getControllerForward(controller).distanceTo(expectedForward),
      ).toBeCloseTo(0);
      expect(quantizeControllerForward(getControllerForward(controller))).toBe(
        direction,
      );
    },
  );

  it("uses the world orientation of a nested controller", () => {
    const parent = new Group();
    parent.rotation.y = Math.PI / 2;
    const controller = new Group();
    parent.add(controller);

    expect(quantizeControllerForward(getControllerForward(controller))).toBe(
      "negativeX",
    );
  });

  it("uses the select event on the controller that generated it", () => {
    const controllers = [new Group(), new Group()];
    const selections: (SnakeDirection | undefined)[] = controllers.map(
      () => undefined,
    );
    const dispose = controllers.map((controller, index) =>
      attachControllerDirectionSelect(controller, (direction) => {
        selections[index] = direction;
      }),
    );

    controllers[0].quaternion.setFromUnitVectors(
      new Vector3(0, 0, -1),
      new Vector3(0, 0, 1),
    );
    controllers[1].quaternion.setFromUnitVectors(
      new Vector3(0, 0, -1),
      new Vector3(1, 0, 0),
    );
    dispatchSelect(controllers[0]);

    expect(selections[0]).toBe("positiveZ");
    expect(selections[1]).toBeUndefined();
    dispose.forEach((removeListener) => removeListener());
  });
});
