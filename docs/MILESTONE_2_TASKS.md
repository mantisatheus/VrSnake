# Milestone 2 Tasks: First Playable VR Prototype

Goal: make a single-segment snake move one meter above the floor in the existing WebXR scene and let the player change its direction by pointing a controller.

Status: M2-01 through M2-06 are complete.

## M2-01: Define the minimal six-axis snake state

Approval: Approved.

- [x] Define grid coordinates and six axis-aligned movement directions.
- [x] Define the initial state with one 5 cm segment one meter above the floor.
- [x] Set the initial direction to world-right (+X).
- [x] Test initial position, direction, and one-segment length.

Acceptance criteria:

- The game state contains exactly one segment at startup.
- The initial segment's bottom face is one meter above floor level.
- World axes are +X right, +Y up, and +Z depth.
- Each grid cell represents 5 cm.
- State and rules do not depend on DOM, rendering, or WebXR APIs.

## M2-02: Implement fixed 0.5-second movement

Approval: Approved.

- [x] Advance one grid cell along the current direction without mutating the previous state.
- [x] Provide a startable and stoppable movement loop that emits a tick every 500 ms.
- [x] Keep simulation timing independent of the render frame rate.
- [x] Test movement with a controlled clock, including before and at the 500 ms boundary.

Acceptance criteria:

- `advanceSnake` advances exactly one grid cell along the current direction.
- A started loop emits no tick before 500 ms and then emits one tick every 500 ms.
- Starting an active loop again does not create duplicate ticks; stopping it cancels future ticks.
- The initial state moves in +X as defined by M2-01.
- Timing behavior has focused automated tests.

## M2-03: Render the floor and snake segment

Approval: Approved.

- [x] Add a horizontal floor plane at floor level.
- [x] Render the snake as one cube measuring 5 cm on each side.
- [x] Position the initial cube with its bottom face one meter above the floor plane.
- [x] Test scene object dimensions and placement without requiring a browser GPU.

Acceptance criteria:

- The floor and single snake segment are visible in the existing scene, with the segment one meter above the floor.
- Meter-based scene units make the cube 0.05 units per side.
- No walls or additional gameplay objects are added.
- Scene placement has focused automated coverage.

## M2-04: Change direction through controller pointing

Approval: Approved.

- [x] On a WebXR `select` action, read the controller's world-space forward direction.
- [x] Select up/down only when vertical aim exceeds horizontal aim; otherwise select the horizontal direction by yaw.
- [x] Apply the selected direction immediately without moving until the next movement tick.
- [x] Test direction mapping and interaction handling with mocked controller input.

Acceptance criteria:

- A deliberate controller interaction selects one of the six movement directions.
- Controller pose changes without a `select` action do not change the direction.
- Direction state changes on selection; the snake's position changes only on a movement tick.
- Vertical as well as horizontal directions are supported.
- Horizontal direction selection remains broad with up to 45 degrees of controller pitch.
- Controller mapping has focused automated tests independent of headset hardware.

## M2-05: Connect the prototype to immersive XR rendering

Approval: Approved.

- [x] Render the snake state in the immersive XR session.
- [x] Connect movement ticks and controller direction changes to the rendered scene.
- [x] Start the movement loop automatically when immersive gameplay begins.
- [x] Preserve the current game state when entering and exiting an XR session.
- [x] Test the integrated mocked-XR path.

Acceptance criteria:

- The prototype is playable in an immersive session.
- The immersive scene uses the `local-floor` reference space so its floor plane aligns with the tracked floor.
- The existing desktop scene is used only as a development and test harness, not as a gameplay target.
- The displayed snake position matches the game state.
- Movement starts automatically in the initial +X direction during immersive gameplay.
- Entering or exiting XR does not reset the snake or create duplicate movement loops.
- No walls, boundary behavior, targets, growth, scoring, or game-over behavior are introduced.
- Focused smoke tests, `npm run test`, `npm run check`, and `npm run build` pass.

## M2-06: Preview the selected direction with a head laser

Approval: Approved.

- [x] Show a visible laser ray from the snake head along the controller's currently aimed, quantized direction.
- [x] Update the preview as the controller pose changes, before a `select` action.
- [x] Keep the snake position unchanged until `select` applies a direction; movement occurs on the next tick.
- [x] Keep the ray aligned to the head as the snake moves and hide it outside immersive gameplay.
- [x] Test preview direction, head alignment, and selection behavior without headset hardware.

Acceptance criteria:

- The immersive scene shows a laser ray originating at the snake head and pointing along one of the six grid directions.
- Aiming updates the preview without changing the snake's direction or position.
- A `select` action immediately commits the currently previewed direction; movement occurs on the next tick.
- The preview follows the snake head during movement and is hidden when immersive gameplay stops.
- The preview is updated on XR animation frames and has focused automated tests.

## Suggested execution order

1. M2-01: Define the minimal six-axis snake state.
2. M2-02: Implement fixed 0.5-second movement.
3. M2-03: Render the floor and snake segment.
4. M2-04: Change direction through controller pointing.
5. M2-05: Connect the prototype to immersive XR rendering.
6. M2-06: Preview the selected direction with a head laser.

Follow the project-wide Basic Rules and Task Workflow in `.github/copilot-instructions.md`. The user may approve multiple task IDs together; approval does not mark checklist items complete. Implement approved tasks sequentially, validating and committing each task separately.
