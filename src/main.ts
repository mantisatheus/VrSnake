import { Vector3, WebGLRenderer } from "three";
import "./style.css";
import { createTrackedControllers } from "./controller-visuals.ts";
import { createSceneFoundation } from "./scene.ts";
import { createVrEntryAction } from "./vr-entry-action.ts";
import { createWebXRSessionService } from "./webxr-sessions.ts";
import { createXRRenderingLifecycle } from "./xr-rendering.ts";
import { createXRSnakeGameplay } from "./xr-snake-gameplay.ts";

const app = document.querySelector<HTMLDivElement>("#app");

if (app) {
  app.innerHTML = '<canvas id="scene" aria-label="VrSnake 3D scene"></canvas>';

  const canvas = document.querySelector<HTMLCanvasElement>("#scene");

  if (canvas) {
    let foundation = createSceneFoundation(
      window.innerWidth / window.innerHeight,
    );
    const renderer = new WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const controllers = createTrackedControllers(foundation.scene, (index) =>
      renderer.xr.getControllerGrip(index),
    );
    const gameplay = createXRSnakeGameplay(
      foundation.scene,
      (inputSource) => {
        const index = inputSource.handedness === "right" ? 1 : 0;
        const grip = controllers.controllers[index]?.grip;
        if (!grip) {
          return new Vector3(0, 0, -1);
        }
        return grip.getWorldDirection(new Vector3());
      },
    );

    const resize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      foundation.camera.aspect = width / height;
      foundation.camera.updateProjectionMatrix();
      if (renderer.xr.isPresenting) {
        return;
      }
      renderer.setSize(width, height, false);
      renderer.render(foundation.scene, foundation.camera);
    };

    window.addEventListener("resize", resize);
    resize();
    const sessions = createWebXRSessionService(
      undefined,
      createXRRenderingLifecycle(
        renderer,
        foundation.scene,
        foundation.camera,
        resize,
        gameplay,
      ),
    );
    createVrEntryAction(app, undefined, sessions);
  }
}
