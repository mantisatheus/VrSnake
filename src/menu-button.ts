import {
  BoxGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  Raycaster,
  type Scene,
} from "three";
import { CubeText, type CubeTextOptions } from "./cube-text.ts";

export interface MenuButtonOptions extends CubeTextOptions {
  readonly labelName: string;
  readonly hitAreaName: string;
  readonly width: number;
  readonly height: number;
  readonly depth: number;
}

export class MenuButton extends Group {
  readonly label: CubeText;
  readonly hitArea: Mesh<BoxGeometry, MeshBasicMaterial>;

  constructor(text: string, scene: Scene, options: MenuButtonOptions) {
    super();
    this.name = `${options.labelName} button`;
    this.label = new CubeText(text, scene, options);
    this.label.name = options.labelName;
    this.add(this.label);

    this.hitArea = new Mesh(
      new BoxGeometry(options.width, options.height, options.depth),
      new MeshBasicMaterial({
        colorWrite: false,
        depthWrite: false,
        side: DoubleSide,
        transparent: true,
        opacity: 0,
      }),
    );
    this.hitArea.name = options.hitAreaName;
    this.hitArea.position.copy(this.label.position);
    this.add(this.hitArea);
  }

  isHitBy(raycaster: Raycaster): boolean {
    return raycaster.intersectObject(this.hitArea, false).length > 0;
  }

  explode(): void {
    this.label.explode();
  }

  dispose(): void {
    this.label.dispose();
    this.hitArea.geometry.dispose();
    this.hitArea.material.dispose();
    this.removeFromParent();
  }
}
