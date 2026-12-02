# VrSnake

**A browser-based 3D VR snake prototype built for WebXR.**

VrSnake explores a simple idea: guide a cube-built snake through an unbounded three-dimensional grid using a VR controller. This project is being developed with VS Code Copilot, with the goal of creating the playable prototype without manually written application code.

![VrSnake project status](https://img.shields.io/badge/status-prototype-orange)
![WebXR](https://img.shields.io/badge/platform-WebXR-blue)
![TypeScript](https://img.shields.io/badge/language-TypeScript-3178C6)
![Vite](https://img.shields.io/badge/build-Vite-646CFF)

## Current Prototype

The game is an immersive VR experience with a desktop 3D view for development and testing.

- A three-dimensional playfield rendered with WebGL
- A snake assembled from individual cube segments
- Six-axis movement: left, right, forward, backward, up, and down
- Controller-directed movement in an immersive WebXR session
- Automatic forward movement at a fixed grid-based tick rate
- Target collection, snake growth, and score tracking
- Best score tracking across runs
- Self-collision and floor collision game-over detection
- Pause, resume, restart, and menu controls
- Accessible status UI, reduced-motion support, and controller actions

Desktop keyboard and on-screen gameplay controls are intentionally not part of the game experience.

## Technology

- [Vite](https://vite.dev/) for development and production builds
- [TypeScript](https://www.typescriptlang.org/) and ES modules
- [Three.js](https://threejs.org/) for 3D rendering
- WebXR APIs for immersive sessions and controller input
- [Vitest](https://vitest.dev/) and jsdom for focused automated tests

## Development

### Requirements

- Node.js 18 or newer
- npm
- A WebXR-compatible headset and browser for immersive testing
- HTTPS is required for WebXR on a non-local device

### Install and run

```powershell
npm install
npm run dev
```

Open the URL printed by Vite. Unsupported browsers can still open the desktop 3D development view.

### Quest 2 LAN testing

Vite listens on the local network. To enable HTTPS for WebXR, create a local certificate with [mkcert](https://github.com/FiloSottile/mkcert):

```powershell
New-Item -ItemType Directory -Force .cert
mkcert -cert-file .cert/dev-cert.pem -key-file .cert/dev-key.pem <PC-LAN-IP> localhost 127.0.0.1
mkcert -CAROOT
```

Replace `<PC-LAN-IP>` with the computer's LAN address. Vite uses the certificate files when both are present; without them it serves HTTP.

Copy only `rootCA.pem` from the directory printed by `mkcert -CAROOT` to the headset and install it as a trusted CA certificate. Do not copy or share `rootCA-key.pem` or `.cert/dev-key.pem`.

Then open `https://<PC-LAN-IP>:5173/` in Quest Browser.

## Validation

Run the test suite, TypeScript check, and production build:

```powershell
npm run test
npm run check
npm run build
```

Use `npm run test:watch` during incremental development.

## Project structure

- `src/` - application TypeScript, styles, scenes, game logic, and UI
- `src/tests/` - Vitest test suite
- `public/` - static files copied directly to the production build
- `docs/` - project plan and milestone task specifications
- `dist/` - generated production build

## Development approach

The project follows a test-first, task-by-task workflow:

1. Approve a specific task.
2. Add a focused behavioral test.
3. Implement only that task.
4. Run tests, type checking, and the production build.
5. Commit the change separately.

Core gameplay rules are kept independent from DOM and WebXR APIs so movement, targeting, scoring, and game-over behavior can be tested without headset hardware.

## Documentation

- [Project plan](docs/PROJECT_PLAN.md)
- [Milestone 1 - 3D scene and controller](docs/MILESTONE_1_TASKS.md)
- [Milestone 2 - first VR prototype](docs/MILESTONE_2_TASKS.md)
- [Milestone 3 - targets and game over](docs/MILESTONE_3_TASKS.md)
- [Milestone 4 - menus and run controls](docs/MILESTONE_4_TASKS.md)
