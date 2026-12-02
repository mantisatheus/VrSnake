import {
  BoxGeometry,
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  Raycaster,
  Vector3,
  type Object3D,
  type Scene,
} from "three";
import { CubeText, type CubeTextOptions } from "./cube-text.ts";
import { getControllerForward } from "./controller-direction.ts";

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
  private readonly baseColor: Color;
  private readonly hoverColor: Color;
  private hovered = false;

  constructor(text: string, scene: Scene, options: MenuButtonOptions) {
    super();
    this.name = `${options.labelName} button`;
    this.baseColor = new Color(options.color ?? 0x75a7ff);
    this.hoverColor = this.baseColor
      .clone()
      .lerp(new Color(0xffffff), 0.4);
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

  setHovered(hovered: boolean): void {
    if (this.hovered === hovered) {
      return;
    }
    this.hovered = hovered;
    const color = hovered ? this.hoverColor : this.baseColor;
    for (const child of this.label.children) {
      if (child instanceof Mesh && child.material instanceof MeshToonMaterial) {
        child.material.color.copy(color);
      }
    }
  }

  static updateHover(
    buttons: readonly MenuButton[],
    controllers: readonly Object3D[],
  ): void {
    const visibleButtons = buttons.filter((button) => {
      for (
        let parent: Object3D | null = button;
        parent;
        parent = parent.parent
      ) {
        if (!parent.visible) {
          return false;
        }
      }
      return button.hitArea.visible;
    });
    visibleButtons.forEach((button) => button.updateWorldMatrix(true, true));
    const hitAreas = visibleButtons.map((button) => button.hitArea);
    const raycaster = new Raycaster();
    raycaster.far = 4;
    const position = new Vector3();
    const hoveredButtons = new Set<MenuButton>();

    for (const controller of controllers) {
      controller.updateWorldMatrix(true, false);
      raycaster.set(
        controller.getWorldPosition(position),
        getControllerForward(controller),
      );
      const selectedHitArea = raycaster.intersectObjects(hitAreas, false)[0]
        ?.object;
      const hoveredButton = visibleButtons.find(
        (button) => button.hitArea === selectedHitArea,
      );
      if (hoveredButton) {
        hoveredButtons.add(hoveredButton);
      }
    }

    for (const button of buttons) {
      button.setHovered(hoveredButtons.has(button));
    }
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
