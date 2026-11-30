import { PerspectiveCamera, Scene } from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SnakeGameState } from "../snake-game.ts";
import { createGamePresentation } from "../game-presentation.ts";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("game presentation", () => {
  it("synchronizes the target, scores, and game-over display without WebGL", () => {
    const scene = new Scene();
    const camera = new PerspectiveCamera();
    scene.add(camera);
    const drawText = vi.fn();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      fillText: drawText,
    } as unknown as CanvasRenderingContext2D);
    const presentation = createGamePresentation(scene, camera);
    const state: SnakeGameState = {
      snake: { segments: [{ x: 0, y: 0, z: 0 }], direction: "positiveX" },
      target: { x: 3, y: 2, z: -4 },
      score: 4,
      bestScore: 8,
      status: "playing",
    };

    presentation.sync(state);

    const target = scene.getObjectByName("VrSnake target");
    expect(target?.position.x).toBeCloseTo(0.15);
    expect(target?.position.y).toBeCloseTo(0.125);
    expect(target?.position.z).toBeCloseTo(-0.2);
    expect(drawText.mock.calls.map(([text]) => text)).toEqual([
      "SCORE 4",
      "BEST 8",
    ]);

    drawText.mockClear();
    presentation.sync({
      ...state,
      target: { x: -1, y: 0, z: 2 },
      status: "game-over",
    });

    expect(target?.position.x).toBeCloseTo(-0.05);
    expect(target?.position.y).toBeCloseTo(0.025);
    expect(target?.position.z).toBeCloseTo(0.1);
    expect(drawText.mock.calls.map(([text]) => text)).toEqual([
      "SCORE 4",
      "BEST 8",
      "GAME OVER",
    ]);
  });
});
