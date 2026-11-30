import {
  BoxGeometry,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
} from "three";
import { describe, expect, it } from "vitest";
import { createSceneFoundation, createCube } from "../scene.ts";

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

  it("creates one stable cube centered in front of the initial camera", () => {
    const cube = createCube();

    expect(cube).toBeInstanceOf(Mesh);
    expect(cube.geometry).toBeInstanceOf(BoxGeometry);
    expect(cube.material).toBeInstanceOf(MeshStandardMaterial);
    expect(cube.scale.toArray()).toEqual([1, 1, 1]);
    expect(cube.position.toArray()).toEqual([0, 0, 0]);
  });
});
