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

### Milestone 2: Browser Foundation

Goal: add an accessible and responsive VrSnake application shell around the 3D scene.

Tasks:

- [ ] Add the game title and application structure.
- [ ] Add start, paused, playing, and game-over status regions.
- [ ] Define a dark spatial theme and CSS design variables.
- [ ] Add reusable accessible button and status components.
- [ ] Add a responsive viewport layout.
- [ ] Test the shell's primary labels and interactions.

Acceptance criteria:

- The shell renders around the existing 3D scene.
- It remains usable on desktop and mobile viewports.
- Controls expose accessible names and keyboard focus states.
- The application shell has focused automated tests.
- Test, typecheck, and production build pass.

### Milestone 3: Pure Game Engine

Goal: implement and test the core snake rules without browser rendering.

Tasks:

- [ ] Define board, direction, snake, target, and game-state types.
- [ ] Implement initial game state.
- [ ] Test movement in all six 3D directions.
- [ ] Prevent immediate reverse movement.
- [ ] Test wall collision.
- [ ] Test self-collision.
- [ ] Test target collection and snake growth.
- [ ] Test random target placement on an empty cell.
- [ ] Test pause and restart behavior.

Acceptance criteria:

- The engine does not depend on DOM or WebXR APIs.
- Movement, collision, growth, score, pause, and restart are tested.
- Illegal state transitions do not occur silently.
- The engine can be reused by both fallback and VR renderers.

### Milestone 4: 3D Browser Play

Goal: deliver a complete playable 3D browser prototype.

Tasks:

- [ ] Render the 3D board, cube snake, and target in the browser.
- [ ] Add keyboard controls for all six movement axes.
- [ ] Connect controls and game ticks to the engine.
- [ ] Render score and best score.
- [ ] Display playing, paused, and game-over states.
- [ ] Implement restart and pause actions.
- [ ] Persist the best score locally.
- [ ] Verify the cube segments remain visually distinct during movement.

Acceptance criteria:

- A complete run starts in 3D, collects targets, ends, and can restart.
- The head and body are visibly assembled from separate cubes.
- Keyboard controls produce the same engine commands as VR controllers.
- State changes are visible and announced where appropriate.
- Invalid stored scores are ignored safely.
- The complete 3D browser game passes tests and build validation.

### Milestone 5: Spatial Presentation

Goal: make the 2D arena feel like a spatial VR-ready game.

Tasks:

- [ ] Add a true 3D arena camera with visible cube-grid depth.
- [ ] Use restrained cube lighting, depth cues, and motion.
- [ ] Expose a comfortable fixed play area.
- [ ] Add a reduced-motion mode.
- [ ] Ensure UI text remains legible outside an immersive session.
- [ ] Separate visual presentation from engine state.

Acceptance criteria:

- Spatial presentation does not alter game timing or rules.
- Movement remains visually clear and easy to track.
- Reduced-motion preferences are respected.
- No decorative movement creates user discomfort.

### Milestone 6: WebXR Entry

Goal: enter and exit an immersive WebXR experience safely.

Tasks:

- [ ] Detect WebXR availability.
- [ ] Display headset support state in the interface.
- [ ] Add an immersive-session entry action.
- [ ] Attach the game scene to a stable WebXR reference space.
- [ ] Exit cleanly when the session ends.
- [ ] Preserve game state across enter and exit actions.
- [ ] Test capability and state handling with mocks.

Acceptance criteria:

- Unsupported browsers receive a clear fallback message.
- WebXR entry requires a user gesture.
- Entering and exiting never corrupt the game state.
- A session failure leaves the browser view playable.

### Milestone 7: VR Controls and Comfort

Goal: make the game playable and comfortable on supported headsets.

Tasks:

- [ ] Add controller direction input where supported.
- [ ] Add a controller direction scheme for six movement axes.
- [ ] Map VR actions to the same engine commands as keyboard fallback.
- [ ] Add comfort settings for snap turning or direction framing.
- [ ] Add a clear VR pause and exit control.
- [ ] Test control mappings independently of XR hardware.

Acceptance criteria:

- Every VR input uses a shared, tested command interface.
- The player can pause and exit with the controller.
- Head movement alone never changes gameplay direction.
- Controller input remains consistent between arena and UI directions.

### Milestone 8: Release Readiness

Goal: produce a stable browser and WebXR playable release.

Tasks:

- [ ] Run desktop, mobile, and supported headset checks.
- [ ] Verify unsupported WebXR fallback behavior.
- [ ] Test a full run through restart.
- [ ] Check accessibility and console warnings.
- [ ] Verify HTTPS and WebXR deployment requirements.
- [ ] Update setup and control documentation.
- [ ] Prepare the first release build.

Acceptance criteria:

- A complete run works in browser fallback mode.
- WebXR entry and exit work on a supported device.
- Tests, typecheck, and production build pass.
- README and controls match the implemented experience.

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

Milestone 1 has an implementation-ready task list above. Wait for explicit selection of a task ID before implementation begins.

## Backlog

- Decide arena dimensions and 3D coordinate system.
- Decide cube size, spacing, and board wall presentation.
- Decide the initial VR controller input scheme for six directions.
- Choose target browser and headset support matrix.
- Define default VR comfort settings.
- Decide whether controller input uses the thumbstick, face buttons, or both.
- Determine whether target placement is deterministic in tests.

## Basic Rules

- Commit every completed approved task as one separate conventional commit.
- Stage only files belonging to that task.
- Before committing, verify the staged diff and confirm that unrelated working-tree changes are excluded.
- Do not implement unapproved tasks.
- One approved task at a time.
- Do not implement tasks from the backlog.
- Keep game rules independent from DOM and WebXR APIs.
- Add tests before implementation.
- Keep one milestone complete and releasable before beginning the next.
- Stop after validation and report the result.
