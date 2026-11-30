import { PerspectiveCamera, Scene } from "three";
import { describe, expect, it } from "vitest";
import { createSceneFoundation } from "./scene.ts";

describe("createSceneFoundation", () => {
  it("creates a scene, perspective camera, and environment light", () => {
    const foundation = createSceneFoundation();

    expect(foundation.scene).toBeInstanceOf(Scene);
    expect(foundation.camera).toBeInstanceOf(PerspectiveCamera);
    expect(foundation.camera.position.z).toBeGreaterThan(0);
    expect(foundation.scene.children.length).toBeGreaterThan(0);
  });

  it("uses the requested viewport aspect ratio", () => {
    const foundation = createSceneFoundation(16 / 9);

    expect(foundation.camera.aspect).toBe(16 / 9);
  });
});
