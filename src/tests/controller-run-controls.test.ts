import { describe, expect, it, vi } from "vitest";
import { createControllerRunControls } from "../controller-run-controls.ts";

function inputSource(aPressed: boolean, bPressed: boolean): XRInputSource {
  return {
    gamepad: {
      buttons: [
        { pressed: false },
        { pressed: false },
        { pressed: false },
        { pressed: false },
        { pressed: aPressed },
        { pressed: bPressed },
      ],
    },
  } as unknown as XRInputSource;
}

describe("controller run controls", () => {
  it("maps B to play/pause and A to exit", () => {
    const onB = vi.fn();
    const onA = vi.fn();
    const controls = createControllerRunControls({
      onB,
      onA,
    });
    const source = inputSource(false, false);
    controls.update([source]);
    (source.gamepad!.buttons[5] as unknown as { pressed: boolean }).pressed = true;
    controls.update([source]);
    controls.update([source]);
    (source.gamepad!.buttons[5] as unknown as { pressed: boolean }).pressed = false;
    (source.gamepad!.buttons[4] as unknown as { pressed: boolean }).pressed = true;
    controls.update([source]);

    expect(onB).toHaveBeenCalledOnce();
    expect(onA).toHaveBeenCalledOnce();
  });

  it("tracks button edge state independently for each controller", () => {
    const onB = vi.fn();
    const onA = vi.fn();
    const left = inputSource(false, false);
    const right = inputSource(false, false);
    const controls = createControllerRunControls({ onB, onA });

    controls.update([left, right]);

    (left.gamepad!.buttons[5] as unknown as { pressed: boolean }).pressed = true;
    controls.update([left, right]);
    controls.update([left, right]);

    expect(onB).toHaveBeenCalledOnce();
  });
});
