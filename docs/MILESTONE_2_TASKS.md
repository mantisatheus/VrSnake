# Milestone 2 Tasks: First Playable VR Prototype

Goal: make a single-segment snake move on a floor in the existing WebXR scene and let the player change its direction by pointing a controller.

Status: No M2 task is approved. Checklist boxes track implementation completion.

## M2-01: Define the minimal six-axis snake state

Approval: Pending.

- [ ] Define grid position and six axis-aligned movement directions in meter-based world coordinates.
- [ ] Define the initial state with one 5 cm segment resting on the floor.
- [ ] Set the initial direction to world-right (+X).
- [ ] Test initial position, direction, and one-segment length.

Acceptance criteria:

- The game state contains exactly one segment at startup.
- World axes are +X right, +Y up, and +Z depth.
- Each grid cell represents 5 cm.
- State and rules do not depend on DOM, rendering, or WebXR APIs.

## M2-02: Implement fixed 0.5-second movement

Approval: Pending.

- [ ] Advance the snake by one grid cell every 500 ms.
- [ ] Start movement automatically in the initial +X direction.
- [ ] Keep simulation timing independent of the render frame rate.
- [ ] Test movement with a controlled clock, including before and at the 500 ms boundary.

Acceptance criteria:

- No movement occurs before the first 500 ms tick.
- Each tick advances exactly one 5 cm cell.
- Movement continues at the configured interval regardless of render frame rate.
- Timing behavior has focused automated tests.

## M2-03: Render the floor and snake segment

Approval: Pending.

- [ ] Add a horizontal floor plane at floor level.
- [ ] Render the snake as one cube measuring 5 cm on each side.
- [ ] Position the cube with its bottom face resting on the floor plane.
- [ ] Test scene object dimensions and placement without requiring a browser GPU.

Acceptance criteria:

- The floor and single snake segment are visible in the existing scene.
- Meter-based scene units make the cube 0.05 units per side.
- No walls or additional gameplay objects are added.
- Scene placement has focused automated coverage.

## M2-04: Change direction through controller pointing

Approval: Pending.

- [ ] On a WebXR `select` action, read the controller's world-space forward direction.
- [ ] Quantize the forward vector to the nearest of the six axis-aligned directions.
- [ ] Apply the selected direction on the next movement tick.
- [ ] Test direction mapping and interaction handling with mocked controller input.

Acceptance criteria:

- A deliberate controller interaction selects one of the six movement directions.
- Controller pose changes without a `select` action do not change the direction.
- Direction changes take effect on a movement tick, not between ticks.
- Vertical as well as horizontal directions are supported.
- Controller mapping has focused automated tests independent of headset hardware.

## M2-05: Connect the prototype to immersive XR rendering

Approval: Pending.

- [ ] Render the snake state in the immersive XR session.
- [ ] Connect movement ticks and controller direction changes to the rendered scene.
- [ ] Preserve the current game state when entering and exiting an XR session.
- [ ] Test the integrated mocked-XR path.

Acceptance criteria:

- The prototype is playable in an immersive session.
- The existing desktop scene is used only as a development and test harness, not as a gameplay target.
- The displayed snake position matches the game state.
- Entering or exiting XR does not reset the snake or create duplicate movement loops.
- No walls, boundary behavior, targets, growth, scoring, or game-over behavior are introduced.
- Focused smoke tests, `npm run test`, `npm run check`, and `npm run build` pass.

## Suggested execution order

1. M2-01: Define the minimal six-axis snake state.
2. M2-02: Implement fixed 0.5-second movement.
3. M2-03: Render the floor and snake segment.
4. M2-04: Change direction through controller pointing.
5. M2-05: Connect the prototype to immersive XR rendering.

Follow the project-wide Basic Rules and Task Workflow in `.github/copilot-instructions.md`. Select and approve exactly one task ID before implementation; do not treat these planning checkboxes as implementation approval.
