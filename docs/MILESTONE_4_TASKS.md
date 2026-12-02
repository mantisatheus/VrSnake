# Milestone 4 Tasks: Menus and Run Controls

Goal: provide an accessible menu flow for starting and managing game runs.

Status: M4-01 through M4-03, M4-05 through M4-15 are complete. M4-04 is not approved.

Checklist boxes track implementation completion.

## M4-01: Add the main menu and start a run

Approval: Approved.

- [x] Replace or extend the current VR entry control with a clear main-menu start action.
- [x] Starting a run requests an immersive VR session only after a user gesture.
- [x] Enter the run menu state and create a fresh initial game state before immersive gameplay begins.
- [x] Return to a usable desktop scene and show a clear status if XR entry fails.
- [x] Test menu display, start gestures, successful entry, and session-entry failure.

Acceptance criteria:

- The main menu exposes a clear `Start VR Run` action.
- Activating start performs a fresh run setup and requests an immersive session once.
- Unsupported or rejected XR entry does not reset or discard a usable desktop scene.
- Starting has focused automated coverage with mocked XR sessions.

## M4-02: Pause and resume without duplicate movement loops

Approval: Approved.

- [x] Add independent paused and resumed run states around the existing game loop.
- [x] Pause stops future movement ticks and resumes from the same snake, target, score, and direction.
- [x] Prevent repeated pause or resume calls from creating duplicate movement loops.
- [x] Expose pause and resume as accessible menu actions, plus supported controller actions when available.
- [x] Test pause timing, resume timing, state preservation, and idempotent loop lifecycle.

Acceptance criteria:

- Pausing prevents movement until resume or restart.
- Resuming continues the existing run without advancing twice or starting duplicate loops.
- Repeated start/stop calls do not create duplicate timers or XR input listeners.
- Menu and mocked-controller pause/resume behavior has focused tests.

## M4-03: Restart and return to the main menu

Approval: Approved.

- [x] Add a restart action that resets the snake, direction, target, and current score while preserving the best score.
- [x] Add a return-to-menu action that leaves the active run and does not leave a movement loop running.
- [x] End the XR gameplay lifecycle only when returning to menu or leaving XR; do not end XR merely to restart.
- [x] Expose restart and return actions in the menu and through supported controller actions.
- [x] Test restart, return, score preservation, and XR lifecycle behavior.

Acceptance criteria:

- Restart begins a fresh run with score zero and the previous best score retained.
- Returning to menu clears active gameplay and stops movement and preview input.
- Restart and return do not create stale timers or stale input listeners.
- Game-over and paused states expose appropriate restart and return actions.
- Focused tests cover mocked XR and controller state transitions.

## M4-04: Add accessible status UI and comfort settings

Approval: Not approved.

- [ ] Add semantic labels and keyboard focus states to menu and run-control actions.
- [ ] Announce start, pause, resume, game-over, restart, and menu-return status changes politely.
- [ ] Add a basic reduced-motion comfort setting persisted locally.
- [ ] Respect reduced motion in movement-preview or other animated presentation, without changing game timing or rules.
- [ ] Test labels, live status updates, focus behavior, setting persistence, and reduced-motion presentation.

Acceptance criteria:

- Menu actions have accessible names and visible focus indicators.
- Status changes are exposed through appropriate live regions and do not rely on color alone.
- Reduced motion can be enabled from the menu and persists across reloads.
- Turning on reduced motion disables purely presentational motion while preserving gameplay behavior.
- Accessibility and comfort behavior has focused automated coverage.

## M4-05: Integrate and verify the complete menu flow

Approval: Approved.

- [x] Connect the main menu, run lifecycle, pause/resume, restart, and return-to-menu.
- [x] Ensure session entry/exit and game-over states never leave duplicate loops or listeners active.
- [x] Add a complete mocked-XR menu-flow smoke test.
- [x] Run `npm run test`, `npm run check`, and `npm run build`.

Acceptance criteria:

- A player can start, pause, resume, restart, and return to menu in a mocked immersive session.
- XR session exit returns to the menu or a stable desktop state without active gameplay loops.
- Status UI and game controls remain synchronized with the run state.
- Focused smoke tests, `npm run test`, `npm run check`, and `npm run build` pass.

## M4-06: Add a controller-clickable 3D/HUD menu

Approval: Approved.

- [x] Move the main menu and run controls from the DOM overlay into a 3D HUD attached to the XR camera.
- [x] Render start, pause, resume, restart, and return actions as visible 3D HUD panels.
- [x] Let either tracked controller aim and select an action using WebXR `select` events.
- [x] Keep the 3D HUD synchronized with menu phase, session state, pause state, and game-over state.
- [x] Preserve keyboard/desktop fallback for starting XR where controller input is unavailable.
- [x] Test HUD visibility, controller ray hits, action callbacks, and session-state synchronization.

Acceptance criteria:

- The menu is rendered in the 3D scene/HUD rather than as a DOM overlay.
- A controller ray that intersects an action panel activates it on `select`.
- Start, pause, resume, restart, and return actions update their corresponding run state.
- The HUD remains attached to the player view and hidden appropriately outside an active menu state.
- Focused automated tests cover controller selection and menu synchronization.

## Suggested execution order

1. M4-01: Add the main menu and start a run.
2. M4-02: Pause and resume without duplicate movement loops.
3. M4-03: Restart and return to the main menu.
4. M4-04: Add accessible status UI and comfort settings.
5. M4-05: Integrate and verify the complete menu flow.
6. M4-06: Add a controller-clickable 3D/HUD menu.
7. M4-07: Build the 3D vertical main menu.
8. M4-08: Add controller A and B run controls.
9. M4-09: Place the main menu in world space.
10. M4-10: Start the game only after selecting Play.
11. M4-15: Add Quit to the game-over menu.

## M4-07: Build the 3D vertical main menu

Approval: Approved.

- [x] Replace the planar main-menu panel with a 3D menu containing vertically arranged cube buttons.
- [x] Show the main-menu cube buttons in the 3D scene rather than in a DOM overlay.
- [x] Add a visible controller laser for pointing at main-menu cubes.
- [x] Activate a main-menu cube with the existing WebXR `select` action.
- [x] Keep the menu synchronized with main-menu, running, paused, and game-over states.
- [x] Test cube geometry, vertical ordering, laser visibility, ray selection, and menu state synchronization.

Acceptance Criteria:

- The main menu uses 3D cubes arranged vertically.
- A tracked controller displays a laser that clearly points toward menu cubes.
- A controller `select` on a cube starts or activates the corresponding menu action.
- Run-state changes hide inappropriate menu cubes and preserve the existing desktop fallback.
- Focused tests cover cube layout and controller selection without headset hardware.

## M4-08: Add controller A and B run controls

Approval: Approved.

- [x] Map controller B to play/pause: B pauses a running game and resumes a paused game.
- [x] Map controller A to exit: A returns to the main menu and ends the active XR session.
- [x] Prevent duplicate pause, resume, or exit actions from repeated controller events.
- [x] Keep controller button mapping independent of DOM and rendering code.
- [x] Test button index detection, repeated input, pause/resume transitions, and exit behavior.

Acceptance Criteria:

- Pressing B once pauses a running game or resumes a paused game.
- Pressing A once returns to the main menu and ends the active XR session.
- Repeated/released button states do not trigger duplicate actions.
- Run controls work from supported standard controller `gamepad` button states.
- Focused tests cover normal transitions and repeated-button edge cases.

## M4-09: Place the main menu in world space

Approval: Approved.

- [x] Add the main menu and its cube buttons to the 3D scene as fixed world-space objects.
- [x] Remove all menu grouping, positioning, and movement dependence on the XR camera/HUD.
- [x] Keep controller laser pointers attached to tracked controllers and aimed toward world-space menu cubes.
- [x] Hide or remove the main menu while gameplay is active.
- [x] Test that the menu is a scene child and is not a camera child.

Acceptance Criteria:

- The main menu is visible before the run in a fixed location in the 3D scene.
- Moving or rotating the XR camera does not move the menu.
- Controller lasers point from controllers toward the world-scene menu cubes.
- Selecting a world-space cube starts the corresponding action.
- Focused tests verify scene ownership and camera independence.

## M4-10: Start the game only after selecting Play

Approval: Approved.

- [x] Show the world-space main menu immediately after a successful immersive VR entry.
- [x] Keep snake movement stopped while the main menu is visible.
- [x] Hide the main menu and start the run only when the user selects the Play cube.
- [x] Preserve A/B controls and session exit behavior after the run starts.
- [x] Test XR entry, menu visibility, Play selection, movement start, and menu hiding.

Acceptance Criteria:

- Entering VR does not start movement before Play is selected.
- The Play cube is visible only in the pre-run world-space menu.
- Selecting Play hides the menu and starts exactly one movement loop.
- Exiting or restarting returns behavior to the appropriate menu or run state.
- A mocked XR flow covers session entry through Play selection.

## M4-11: Redesign the main menu

Approval: Approved.

- [x] Match the world-space main menu's visual style to the game-over panel using `CubeText`.
- [x] Show a large "Snake vr" title, smaller Play and Quit actions, and the current project version.
- [x] Explode every menu text label when Play or Quit is selected.
- [x] Keep Play's run-start behavior and make Quit leave the immersive session.
- [x] Test menu text, version, action selection, and explosion behavior.

Acceptance Criteria:

- The title, Play, Quit, and version labels are vertically ordered and use cube text.
- The displayed version always matches `package.json`.
- Selecting either action calls `CubeText.explode()` for every menu label.
- Play starts the run; Quit returns to the browser by leaving the XR session.
- Focused tests, `npm run test`, `npm run check`, and `npm run build` pass.

## M4-12: Fix Play start and hide gameplay in the menu

Approval: Approved.

- [x] Keep the snake, its outline, the target, and target outline hidden while waiting at the main menu.
- [x] Reveal gameplay visuals and start exactly one fresh movement loop when Play is selected.
- [x] Restart from a clean initial state when Play is selected after returning from game over.
- [x] Test controller Play selection, menu visibility, fresh-run behavior, and movement.

Acceptance Criteria:

- The main-menu phase shows no snake or targets.
- Selecting Play starts a fresh run and reveals gameplay objects.
- A run advances after its first movement interval without duplicate loops.
- Focused tests, `npm run test`, `npm run check`, and `npm run build` pass.

## M4-13: Explode the game-over menu on retry

Approval: Approved.

- [x] Explode each game-over menu label when the Retry button is selected.
- [x] Keep the game-over menu visible for the explosion animation while starting the fresh run immediately.
- [x] Prevent repeated retry selections and dispose of the completed animation.
- [x] Test the explosion and immediate restart through mocked controller selection.

Acceptance Criteria:

- Selecting Retry triggers the explosion animation for the game-over title, score, best score, and button label.
- A fresh run begins immediately while the game-over menu explodes, then the panel is removed when the animation completes.
- Focused tests, `npm run test`, `npm run check`, and `npm run build` pass.

## M4-14: Mark the project version as alpha

Approval: Approved.

- [x] Set the package and lockfile version to `0.0.0-alpha.0`.
- [x] Keep the main-menu version label synchronized with the package version.
- [x] Test and build with the alpha version.

Acceptance Criteria:

- The project and lockfile report `0.0.0-alpha.0`.
- The main-menu version label displays the current package version.
- Focused tests, `npm run test`, `npm run check`, and `npm run build` pass.

## M4-15: Add Quit to the game-over menu

Approval: Approved.

- [x] Add a controller-selectable Quit button to the game-over panel.
- [x] Leave the active XR session when Quit is selected.
- [x] Prevent repeated Quit selections from triggering duplicate exits.
- [x] Test game-over Quit selection and exit behavior.

Acceptance Criteria:

- The game-over panel exposes Retry and Quit actions.
- Selecting Quit leaves the immersive session without restarting the run.
- Repeated controller selections trigger only one exit action.
- Focused tests, `npm run test`, `npm run check`, and `npm run build` pass.

Follow the project-wide Basic Rules and Task Workflow in `.github/copilot-instructions.md`. The user may approve multiple task IDs together; approval does not mark checklist items complete. Implement approved tasks sequentially, validating and committing each task separately.
