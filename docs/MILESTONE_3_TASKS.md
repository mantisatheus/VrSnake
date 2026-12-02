# Milestone 3 Tasks: Targets, Score, and Game Over

Goal: complete the core run loop on an unbounded 3D grid with target collection, snake growth, scoring, and self-collision game over.

Status: M3-01 through M3-05 are complete.

Checklist boxes track implementation completion.

## M3-01: Place targets on the unbounded grid

Approval: Approved.

- [x] Represent a target as a grid position independent of rendering and WebXR.
- [x] Place an initial target on an unoccupied grid cell.
- [x] Replace a collected target on another unoccupied grid cell.
- [x] Allow the random source to be controlled in tests.
- [x] Keep targets on or above the floor.

Acceptance criteria:

- Target placement has no arena dimensions or boundary limits.
- Targets never occupy cells below the floor.
- A target never occupies a cell currently used by the snake.
- Given the same controlled random input and state, target placement is reproducible.
- Target placement has focused unit tests.

## M3-02: Collect targets, grow the snake, and update scores

Approval: Approved.

- [x] Detect when the snake head reaches the target on a movement tick.
- [x] Grow the snake by one segment while preserving its prior tail position.
- [x] Increment the current score once per collected target.
- [x] Track the best score across runs with a testable persistence boundary.

Acceptance criteria:

- Collection, growth, score updates, and target replacement happen exactly once per collection.
- The new segment occupies the cell vacated by the tail on the collection tick.
- Best score increases only when the current run exceeds it and persists across runs.
- Game rules and score updates remain independent of DOM, rendering, and WebXR.
- Collection, growth, and scoring have focused automated tests.

## M3-03: End a run on self-collision or floor breach

Approval: Approved.

- [x] Detect when the moved snake head overlaps a segment that remains occupied after tail movement and growth are applied.
- [x] Transition the run to a game-over state on self-collision.
- [x] Transition the run to a game-over state when the head moves below floor level.
- [x] Stop future movement ticks after game over.
- [x] Keep horizontal and depth movement unbounded; do not add walls or arena boundaries.

Acceptance criteria:

- Self-collision against a segment that remains occupied after the tick ends the run and prevents further movement.
- Moving below floor level ends the run and prevents further movement.
- Moving horizontally or in depth has no boundary limit.
- Collision and game-over rules remain independent of rendering and WebXR.
- Self-collision and stopped-loop behavior have focused tests.

## M3-04: Render the target

Approval: Approved.

- [x] Render the target at its grid position in the immersive scene.
- [x] Keep the displayed target synchronized with target placement and collection.
- [x] Keep score, best score, and game-over status in game state without an in-game HUD.
- [x] Test scene synchronization without requiring a browser GPU.

Acceptance criteria:

- The visible target matches the game-state target position.
- Score and best score remain available in game state; no in-game HUD is rendered.
- Game-over is represented by game state and stops movement.
- Rendering changes do not introduce arena walls or boundaries.
- Presentation behavior has focused automated tests.

## M3-05: Integrate and verify the complete run loop

Approval: Approved.

- [x] Connect movement, target collection, growth, scoring, and self-collision in immersive gameplay.
- [x] Verify game over stops movement and preserves the final score.
- [x] Add an integrated mocked-XR smoke test.
- [x] Run `npm run test`, `npm run check`, and `npm run build`.

Acceptance criteria:

- A player can collect targets, grow, and score during an immersive run.
- Self-collision visibly ends the run; there is no arena-boundary game over.
- Focused smoke tests, `npm run test`, `npm run check`, and `npm run build` pass.

## Suggested execution order

1. M3-01: Place targets on the unbounded grid.
2. M3-02: Collect targets, grow the snake, and update scores.
3. M3-03: End a run on self-collision.
4. M3-04: Render targets, score, and game over.
5. M3-05: Integrate and verify the complete run loop.

Follow the project-wide Basic Rules and Task Workflow in `.github/copilot-instructions.md`. The user may approve multiple task IDs together; approval does not mark checklist items complete. Implement approved tasks sequentially, validating and committing each task separately.
