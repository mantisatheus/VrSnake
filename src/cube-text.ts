import {
  BoxGeometry,
  Group,
  Mesh,
  Vector3,
  type ColorRepresentation,
  type Object3D,
  type Scene,
} from "three";
import { createToonMaterial } from "./scene.ts";

export interface CubeTextOptions {
  readonly cubeSize?: number;
  readonly spacing?: number;
  readonly letterSpacing?: number;
  readonly color?: ColorRepresentation;
  readonly position?: { readonly x: number; readonly y: number; readonly z: number };
}

export const CUBE_TEXT_EXPLOSION_DURATION_MS = 512;

const cubeTextFont: Readonly<Record<string, readonly string[]>> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01111", "10000", "10000", "10011", "10001", "10001", "01110"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  ":": ["00000", "00100", "00100", "00000", "00100", "00100", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "00100", "00100"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "01110", "10000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["10010", "10010", "10010", "11111", "00010", "00010", "00010"],
  "5": ["11111", "10000", "10000", "11110", "00001", "00001", "11110"],
  "6": ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
};

export class CubeText extends Group {
  readonly text: string;
  private explosionInterval: ReturnType<typeof setInterval> | undefined;
  private disposed = false;
  private exploding = false;

  constructor(text: string, scene: Scene, options: CubeTextOptions = {}) {
    super();
    const cubeSize = options.cubeSize ?? 0.05;
    const spacing = options.spacing ?? 0.01;
    const letterSpacing = options.letterSpacing ?? 0;
    const characterWidth = 5 * (cubeSize + spacing) - spacing;
    const characterStep = characterWidth + spacing + letterSpacing;
    const normalizedText = text.toUpperCase();
    this.text = normalizedText;
    const textWidth =
      normalizedText.length * characterWidth +
      (normalizedText.length - 1) * (spacing + letterSpacing);
    this.name = "VrSnake cube text";
    this.position.set(
      options.position?.x ?? 0,
      options.position?.y ?? 0,
      options.position?.z ?? 0,
    );

    normalizedText.split("").forEach((character, characterIndex) => {
      const pattern = cubeTextFont[character];
      if (!pattern) {
        return;
      }
      const characterOffset =
        characterIndex * characterStep - textWidth / 2;

      pattern.forEach((row, rowIndex) => {
        [...row].forEach((pixel, columnIndex) => {
          if (pixel !== "1") {
            return;
          }
          const cube = new Mesh(
            new BoxGeometry(cubeSize, cubeSize, cubeSize),
            createToonMaterial(options.color ?? 0x75a7ff),
          );
          cube.name = "VrSnake cube text pixel";
          cube.position.set(
            characterOffset + columnIndex * (cubeSize + spacing),
            (3 - rowIndex) * (cubeSize + spacing),
            0,
          );
          this.add(cube);
        });
      });
    });

    scene.add(this);
  }

  override remove(...objects: Object3D[]): this {
    if (objects.length > 0) {
      return super.remove(...objects);
    }
    this.explode();
    return this;
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    this.exploding = false;
    if (this.explosionInterval !== undefined) {
      clearInterval(this.explosionInterval);
      this.explosionInterval = undefined;
    }
    this.removeFromParent();
    for (const child of [...this.children]) {
      if (!(child instanceof Mesh)) {
        continue;
      }
      child.geometry.dispose();
      if (Array.isArray(child.material)) {
        child.material.forEach((material) => material.dispose());
      } else {
        child.material.dispose();
      }
    }
  }

  explode(): void {
    if (this.disposed || this.exploding) {
      return;
    }
    this.exploding = true;

    const cubes = this.children.filter(
      (child): child is Mesh => child instanceof Mesh,
    );
    const velocities = cubes.map((cube) => {
      const direction = new Vector3(cube.position.x, cube.position.y, 0);
      if (direction.lengthSq() === 0) {
        direction.set(Math.random() - 0.5, Math.random() - 0.5, 0);
      }
      direction.normalize();
      direction.z = 0.35;
      direction.normalize();
      return direction.multiplyScalar(Math.random() * 0.5);
    });

    let elapsed = 0;
    this.explosionInterval = setInterval(() => {
      elapsed += 16;
      for (const [index, cube] of cubes.entries()) {
        cube.position.addScaledVector(velocities[index], 0.016);
      }
      if (elapsed >= CUBE_TEXT_EXPLOSION_DURATION_MS) {
        this.dispose();
      }
    }, 16);
  }
}
