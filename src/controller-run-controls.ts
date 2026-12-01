export interface ControllerRunControlsOptions {
  readonly onB?: () => void;
  readonly onA?: () => void;
}

export interface ControllerRunControls {
  update(inputSources: readonly XRInputSource[]): void;
  reset(): void;
}

interface ButtonEdgeState {
  a: boolean;
  b: boolean;
}

export function createControllerRunControls(
  options: ControllerRunControlsOptions,
): ControllerRunControls {
  const states = new Map<XRInputSource, ButtonEdgeState>();

  return {
    update(inputSources) {
      for (const inputSource of inputSources) {
        const gamepad = inputSource.gamepad;
        if (!gamepad) {
          continue;
        }

        const a = gamepad.buttons[4]?.pressed === true;
        const b = gamepad.buttons[5]?.pressed === true;
        const previous = states.get(inputSource);
        if (!previous) {
          states.set(inputSource, { a, b });
          continue;
        }

        if (b && !previous.b) {
          options.onB?.();
        }
        if (a && !previous.a) {
          options.onA?.();
        }
        states.set(inputSource, { a, b });
      }
    },
    reset() {
      states.clear();
    },
  };
}
