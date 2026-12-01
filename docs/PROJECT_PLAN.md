# VrSnake Project Plan

## Product Vision

Create a browser-based VR snake game for compatible VR headsets through WebXR.

The snake is constructed from individual 3D cubes. The player moves it through an unbounded spatial 3D grid by using a VR controller. The 3D playfield is the core experience rather than a flat game adapted for VR.

The gameplay loop is:

- Guide the cube-based snake through an unbounded 3D playfield.
- Move in six directions: left, right, forward, backward, up, and down.
- Collect targets with the snake head.
- Add a cube to the snake after collection.
- Increase the score with every collected target.
- End the run when the snake collides with itself.
- Pause, resume, restart, and adjust basic comfort settings.

## Platform Strategy

### Primary experience

- WebXR-compatible headsets and supported controllers
- Immersive VR session with a virtual play area

### Development and test harness

- The existing desktop 3D scene supports development and automated tests only.
- Desktop gameplay, keyboard controls, and on-screen gameplay controls are out of scope for now.

The game logic must remain independent of rendering and is exercised with automated tests and the immersive WebXR experience.

## Initial Release Scope

### Included

- Six-axis grid-based 3D movement
- An unbounded 3D grid playfield with no walls or boundary limits
- A snake assembled from individual 3D cube segments
- Target collection represented by a distinct 3D object
- Snake growth
- Score and best score
- Self-collision
- Pause, resume, and restart
- Sound effects for core gameplay and menu actions
- WebXR entry and exit
- Primary directional control through a VR controller
- Controller pause and restart actions
- Accessibility labels and reduced-motion support

### Excluded from the initial release

- Desktop gameplay, keyboard controls, and on-screen gameplay controls (deferred; the desktop scene remains a development and test harness)
- Multiplayer or network synchronization
- Accounts and remote leaderboards
- Hand tracking or advanced gesture recognition
- Voice controls
- Music and voice-over
- Backend services
- Analytics and monetization

## Technical Direction

- Vite and TypeScript
- ES modules
- DOM/CSS implementation for menus and status UI
- WebXR browser APIs for immersive sessions
- Three-dimensional playfield and cube rendering in WebGL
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

Goal: make a single-segment snake move one meter above the floor in the existing WebXR scene and let the player change its direction by pointing a controller.

Prototype rules:

- Use meter-based world units with +X right, +Y up, and +Z depth; each snake segment is a 5 cm cube.
- Start with one segment one meter above a horizontal floor plane.
- Use the `local-floor` WebXR reference space so the scene floor aligns with the tracked floor.
- Begin moving in world-right (+X) automatically, one cell every 0.5 seconds.
- Support all six axis-aligned movement directions.
- On a WebXR `select` action, use the controller's yaw for horizontal directions and select up/down only when it is aimed more vertically than horizontally; update direction immediately and move on the next tick.
- Preview the aimed direction with a laser ray from the snake head before selection.
- Do not add walls, boundaries, targets, growth, scoring, or game-over behavior in this milestone.

Acceptance criteria:

- The prototype starts with one 5 cm cube one meter above the floor, moving world-right every 0.5 seconds.
- The immersive scene uses the tracked floor as world Y=0.
- Each movement advances exactly one 5 cm cell; timing does not depend on frame rate.
- A WebXR `select` action immediately updates direction: horizontal across up to 45 degrees of pitch, or vertical when aimed more steeply; movement still waits for the next tick.
- The laser preview follows the aimed direction without changing game state before selection.
- Controller pose changes without an interaction do not change the snake's direction.
- No walls or boundary behavior constrain movement.
- The game is rendered and playable in an immersive XR session; the desktop scene is not a gameplay target.
- Focused tests cover initial state, tick timing, six-axis direction changes, and mocked controller input.

Detailed tasks: [MILESTONE_2_TASKS.md](MILESTONE_2_TASKS.md).

### Milestone 3: Targets, Score, and Game Over

Goal: complete the core run loop by letting the player collect targets, grow the snake, score points, and reach a clear game-over state.

Tasks:

- [ ] Place a visible target on an unoccupied cell of the unbounded grid and replace it after collection.
- [ ] Grow the snake and increase the score when its head reaches a target.
- [ ] Track the best score across completed runs.
- [ ] Detect self-collision and transition gameplay to game over.
- [ ] Display the current score and game-over state in immersive gameplay.
- [ ] Test target placement, collection, growth, scoring, collision, and game-over behavior.

Acceptance criteria:

- Targets spawn on unoccupied grid cells and never overlap the snake.
- Targets are never placed below the tracked floor (world Y=0).
- Collecting a target grows the snake and increments the score once.
- A new best score is recorded when a run exceeds the previous best.
- Self-collision or moving below the floor stops movement and enters a visible game-over state.
- Core rules remain independent of rendering and WebXR APIs.
- Focused tests cover normal play and collision edge cases.

Detailed tasks: [MILESTONE_3_TASKS.md](MILESTONE_3_TASKS.md).

### Milestone 4: Menus and Run Controls

Goal: provide an accessible menu flow for starting and managing game runs.

Tasks:

- [ ] Add a main menu with a clear action to begin an immersive run.
- [ ] Add pause and resume actions that stop and continue gameplay without duplicate movement loops.
- [ ] Add restart and return-to-menu actions, resetting run state and score where appropriate.
- [ ] Provide accessible labels, status announcements, and basic comfort settings including reduced-motion support.
- [ ] Test menu navigation and run-control behavior with mocked XR sessions.

Acceptance criteria:

- Players can start, pause, resume, restart, and leave a run through clear menu actions.
- Pausing stops movement; resuming continues the same run; restarting begins a fresh run.
- Menu and status UI remain usable with supported assistive technology.
- Comfort settings are available from the menu and reduced-motion behavior is respected.
- Tests cover state transitions and prevent duplicate movement loops.

Detailed tasks: [MILESTONE_4_TASKS.md](MILESTONE_4_TASKS.md).

### Milestone 5: Sound Effects

Goal: add restrained audio feedback for important gameplay and menu events.

Tasks:

- [ ] Add sound effects for target collection, game over, and key menu actions.
- [ ] Start or resume audio only after an appropriate user gesture.
- [ ] Provide a way to mute or re-enable sound.
- [ ] Test sound triggers and mute behavior through a mocked audio interface.

Acceptance criteria:

- Audio feedback corresponds to the relevant gameplay or menu event and does not alter game rules.
- Muted audio produces no playback; sound can be re-enabled.
- Audio setup failures are surfaced without preventing gameplay.
- Tests verify event-to-sound mapping and mute behavior.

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

M4-02: Pause and resume without duplicate movement loops.

Milestone 1 is implemented. M2-01 through M2-06 are complete. M3-01 through M3-05 are complete. Milestone 4 is the next planned milestone and requires explicit approval before implementation.

## Backlog

- Choose target browser and headset support matrix.
- Define default VR comfort settings.

## Basic Rules

The detailed project-wide basic rules and task workflow are in `.github/copilot-instructions.md`.

This plan adds these project-specific constraints:

- One approved task at a time.
- Do not implement tasks from the backlog.
- Keep game rules independent from DOM and WebXR APIs.
- Add tests before implementation.
- Keep one milestone complete and releasable before beginning the next.
- Stop after validation and report the result.
