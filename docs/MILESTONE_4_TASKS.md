# Milestone 4 Tasks: Menus and Run Controls

Goal: provide an accessible menu flow for starting and managing game runs.

Status: M4 tasks are planned and not implemented.

Checklist boxes track implementation completion.

## M4-01: Add the main menu and start a run

Approval: Not approved.

- [ ] Replace or extend the current VR entry control with a clear main-menu start action.
- [ ] Starting a run requests an immersive VR session only after a user gesture.
- [ ] Enter the run menu state and create a fresh initial game state before immersive gameplay begins.
- [ ] Return to a usable desktop scene and show a clear status if XR entry fails.
- [ ] Test menu display, start gestures, successful entry, and session-entry failure.

Acceptance criteria:

- The main menu exposes a clear `Start VR Run` action.
- Activating start performs a fresh run setup and requests an immersive session once.
- Unsupported or rejected XR entry does not reset or discard a usable desktop scene.
- Starting has focused automated coverage with mocked XR sessions.

## M4-02: Pause and resume without duplicate movement loops

Approval: Not approved.

- [ ] Add independent paused and resumed run states around the existing game loop.
- [ ] Pause stops future movement ticks and resumes from the same snake, target, score, and direction.
- [ ] Prevent repeated pause or resume calls from creating duplicate movement loops.
- [ ] Expose pause and resume as accessible menu actions, plus supported controller actions when available.
- [ ] Test pause timing, resume timing, state preservation, and idempotent loop lifecycle.

Acceptance criteria:

- Pausing prevents movement until resume or restart.
- Resuming continues the existing run without advancing twice or starting duplicate loops.
- Repeated start/stop calls do not create duplicate timers or XR input listeners.
- Menu and mocked-controller pause/resume behavior has focused tests.

## M4-03: Restart and return to the main menu

Approval: Not approved.

- [ ] Add a restart action that resets the snake, direction, target, and current score while preserving the best score.
- [ ] Add a return-to-menu action that leaves the active run and does not leave a movement loop running.
- [ ] End the XR gameplay lifecycle only when returning to menu or leaving XR; do not end XR merely to restart.
- [ ] Expose restart and return actions in the menu and through supported controller actions.
- [ ] Test restart, return, score preservation, and XR lifecycle behavior.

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

Approval: Not approved.

- [ ] Connect the main menu, run lifecycle, pause/resume, restart, return-to-menu, status UI, and comfort setting.
- [ ] Ensure session entry/exit and game-over states never leave duplicate loops or listeners active.
- [ ] Add a complete mocked-XR menu-flow smoke test.
- [ ] Run `npm run test`, `npm run check`, and `npm run build`.

Acceptance criteria:

- A player can start, pause, resume, restart, and return to menu in a mocked immersive session.
- XR session exit returns to the menu or a stable desktop state without active gameplay loops.
- Status UI and game controls remain synchronized with the run state.
- Focused smoke tests, `npm run test`, `npm run check`, and `npm run build` pass.

## Suggested execution order

1. M4-01: Add the main menu and start a run.
2. M4-02: Pause and resume without duplicate movement loops.
3. M4-03: Restart and return to the main menu.
4. M4-04: Add accessible status UI and comfort settings.
5. M4-05: Integrate and verify the complete menu flow.

Follow the project-wide Basic Rules and Task Workflow in `.github/copilot-instructions.md`. The user may approve multiple task IDs together; approval does not mark checklist items complete. Implement approved tasks sequentially, validating and committing each task separately.
