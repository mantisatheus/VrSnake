# VrSnake Project Plan

## Product Vision

Create a browser-based VR snake game for compatible VR headsets through WebXR.

The snake is constructed from individual 3D cubes. The player moves it through a spatial 3D grid by using a VR controller. The 3D board is the core experience rather than a flat game adapted for VR.

The gameplay loop is:

- Guide the cube-based snake through a 3D arena.
- Move in six directions: left, right, forward, backward, up, and down.
- Collect targets with the snake head.
- Add a cube to the snake after collection.
- Increase the score with every collected target.
- End the run when the snake reaches an arena boundary or collides with itself.
- Pause, resume, restart, and adjust basic comfort settings.

## Platform Strategy

### Primary experience

- WebXR-compatible desktop and mobile browsers
- Head-mounted devices and supported controllers
- Immersive VR session with a virtual play area

### Browser fallback experience

- Desktop 3D browser view
- Keyboard controls for development and accessibility
- Mouse or on-screen controls where practical
- The same 3D engine and game state as the VR experience

The game logic must remain independent of rendering. The browser fallback and WebXR views share one tested 3D rules engine.

## Initial Release Scope

### Included

- Six-axis grid-based 3D movement
- A 3D arena made from visible grid boundaries
- A snake assembled from individual 3D cube segments
- Target collection represented by a distinct 3D object
- Snake growth
- Score and best score
- Wall and self-collision
- Pause, resume, and restart
- Keyboard controls for browser development and fallback
- WebXR entry and exit
- Primary directional control through a VR controller
- Controller pause and restart actions
- Accessibility labels and reduced-motion support

### Excluded from the initial release

- Multiplayer or network synchronization
- Accounts and remote leaderboards
- Hand tracking or advanced gesture recognition
- Voice controls
- Audio assets and procedural sound
- Backend services
- Analytics and monetization

## Technical Direction

- Vite and TypeScript
- ES modules
- DOM/CSS implementation for menus and status UI
- WebXR browser APIs for immersive sessions
- Three-dimensional cube and arena rendering in WebGL
- A 3D rendering library only if it clearly simplifies scene, input, or WebXR integration
- Vitest and DOM tests for observable behavior
- Small modules organized around features and rendering

The specific rendering library, if any, will be selected when the rendering milestone begins. A library will be added only when it provides clear game-loop or WebXR benefits.

## Development Workflow

Each implementation cycle follows test-first increments:

1. Review the active task in this plan.
2. Add or update a focused test.
3. Confirm the test fails for missing behavior.
4. Implement only the approved task.
5. Run `npm run test`, `npm run check`, and `npm run build`.
6. Review the resulting files and behavior.
7. Stop and wait for approval before starting the next task.

Implementation is never started from backlog ideas. A task becomes active only after explicit user approval.

## Milestones

### Milestone 1: 3D Scene and Controller

Goal: establish a visible 3D scene containing a cube and a tracked VR controller.

Tasks:

- [ ] Add a WebXR-compatible 3D scene.
- [ ] Render one clearly visible cube in the play area.
- [ ] Render the user's controller position and orientation when available.
- [ ] Detect whether WebXR is supported.
- [ ] Add a user-initiated immersive VR entry action.
- [ ] Add a desktop 3D view before or during WebXR sessions.
- [ ] Test WebXR capability handling with mocks.
- [ ] Test scene state independently of headset hardware.

Acceptance criteria:

- The cube renders in the browser without starter Vite content.
- A supported headset can enter an immersive session.
- Unsupported browsers can still see the 3D scene.
- A connected controller appears or updates in the scene.
- The controller is not required for the desktop 3D scene to render.
- Session entry, exit, and capability checks have focused tests.
- Test, typecheck, and production build pass.

Detailed tasks: [MILESTONE_1_TASKS.md](MILESTONE_1_TASKS.md).

### Milestone 2: First Playable VR Prototype

Goal: make a single-segment snake move on a floor in the existing WebXR scene and let the player change its direction by pointing a controller.

Prototype rules:

- Use meter-based world units with +X right, +Y up, and +Z depth; each snake segment is a 5 cm cube.
- Start with one segment resting on a horizontal floor plane, with its bottom face at floor level.
- Begin moving in world-right (+X) automatically, one cell every 0.5 seconds.
- Support all six axis-aligned movement directions.
- On a WebXR `select` action, quantize the controller's world-space forward direction to the nearest axis and commit that direction on the next movement tick.
- Do not add walls, boundaries, targets, growth, scoring, or game-over behavior in this milestone.

Tasks:

- [ ] M2-01: Define the minimal six-axis snake state and initial position.
- [ ] M2-02: Implement fixed 0.5-second grid movement, independent of render frame rate.
- [ ] M2-03: Render the 5 cm snake segment resting on a horizontal floor plane.
- [ ] M2-04: Map the controller's world-space pointing direction to one of six axis directions on a WebXR `select` action.
- [ ] M2-05: Connect movement, controller input, and rendering in desktop and immersive XR sessions.

Acceptance criteria:

- The prototype starts with one 5 cm cube on the floor, moving world-right every 0.5 seconds.
- Each movement advances exactly one 5 cm cell; timing does not depend on frame rate.
- A WebXR `select` action commits the nearest axis-aligned direction, applied at the next movement tick.
- Controller pose changes without an interaction do not change the snake's direction.
- No walls or boundary behavior constrain movement.
- The same game state is rendered in desktop and immersive sessions.
- Focused tests cover initial state, tick timing, six-axis direction changes, and mocked controller input.

## Approved Task Template

```markdown
Task: [Name]
Milestone: [Milestone name]

Goal:
[Observable behavior]

Tests:

- [Normal case]
- [Boundary or failure case]

Expected files:

- [File or area]

Acceptance criteria:

- [ ] Focused test passes.
- [ ] Only this task is implemented.
- [ ] Test, typecheck, and build pass.
- [ ] Existing changes are preserved.
- [ ] The task is committed separately with a conventional commit message.
```

## Active Task

None approved.

Milestone 1 is implemented and its task list is unchanged. Milestone 2 is the first playable VR prototype. No Milestone 2 task is approved; wait for explicit selection of one task ID before implementation begins.

## Backlog

- Decide final arena dimensions and boundary behavior if the prototype later grows beyond its wall-free scope.
- Choose target browser and headset support matrix.
- Define default VR comfort settings.
- Determine whether target placement is deterministic in tests.

## Basic Rules

The detailed project-wide basic rules and task workflow are in `.github/copilot-instructions.md`.

This plan adds these project-specific constraints:

- One approved task at a time.
- Do not implement tasks from the backlog.
- Keep game rules independent from DOM and WebXR APIs.
- Add tests before implementation.
- Keep one milestone complete and releasable before beginning the next.
- Stop after validation and report the result.
