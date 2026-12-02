import { WebGLRenderer } from "three";
import "./style.css";
import { createTrackedControllers } from "./controller-visuals.ts";
import { createSceneFoundation } from "./scene.ts";
import { createVrEntryAction } from "./vr-entry-action.ts";
import { createWebXRSessionService } from "./webxr-sessions.ts";
import type { WebXRSessionService } from "./webxr-sessions.ts";
import { createXRRenderingLifecycle } from "./xr-rendering.ts";
import { createXRSnakeGameplay } from "./xr-snake-gameplay.ts";
import { createXRRunMenu } from "./xr-run-menu.ts";
import type { XRRunMenu } from "./xr-run-menu.ts";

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
    createTrackedControllers(foundation.scene, (index) =>
      renderer.xr.getControllerGrip(index),
    );
    const targetRays = [0, 1].map((index) => renderer.xr.getController(index));
    targetRays.forEach((targetRay) => foundation.scene.add(targetRay));
    let xrMenu: XRRunMenu | undefined;
    let sessions: WebXRSessionService;
    const gameplay = createXRSnakeGameplay(
      foundation.scene,
      targetRays,
      {
        waitForMenuStart: true,
        onStateChange: (state) => {
          xrMenu?.setPhase(
            state.status === "game-over"
              ? "game-over"
              : state.status === "paused"
                ? "paused"
                : "running",
          );
        },
        onExit: () => {
          gameplay.returnToMenu();
          xrMenu?.setPhase("main-menu");
          void sessions.leaveImmersiveVr();
        },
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
    const xrGameplay = {
      start: (session: XRSession) => gameplay.start(session),
      stop: () => gameplay.stop(),
      update() {
        gameplay.update();
        xrMenu?.update();
      },
    };
    sessions = createWebXRSessionService(
      undefined,
      createXRRenderingLifecycle(
        renderer,
        foundation.scene,
        foundation.camera,
        resize,
        xrGameplay,
      ),
    );
    xrMenu = createXRRunMenu(foundation.scene, targetRays, {
      onPause: () => gameplay.pause(),
      onResume: () => gameplay.resume(),
      onRestart: () => gameplay.restart(),
      onQuit: () => {
        gameplay.returnToMenu();
        void sessions.leaveImmersiveVr();
      },
      onStart: () => {
        gameplay.beginRun();
        xrMenu?.setPhase("running");
      },
      sessions,
    });
    createVrEntryAction(app, undefined, sessions);
  }
}
