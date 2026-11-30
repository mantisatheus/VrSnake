# Milestone 1 Tasks: 3D Scene and Controller

Goal: establish a visible 3D scene containing a cube and a tracked VR controller.

Status: All M1 tasks approved; M1-01 through M1-06 complete.

All milestone tasks are approved. Checklist boxes track implementation completion.

## M1-01: Add 3D scene foundation

Approval: Approved.

- [x] Install and configure the selected 3D library.
- [x] Replace starter rendering with a full-viewport 3D canvas.
- [x] Set up scene, camera, and an illuminated environment.
- [x] Test scene initialization state without requiring a browser GPU.

Acceptance criteria:

- The canvas fills the available viewport responsively.
- The scene initializes without console errors.
- Initialization behavior has focused automated coverage.
- No game logic or snake movement is added.

## M1-02: Render the cube

Approval: Approved.

- [x] Add one cube to the 3D scene.
- [x] Position the cube so it is visible in both desktop and VR cameras.
- [x] Give the cube a stable size and clear visual material.
- [x] Test cube configuration and scene placement.

Acceptance criteria:

- One cube is visibly rendered in the desktop fallback.
- The cube remains in front of and centered on the initial camera.
- Cube dimensions and position are isolated from rendering setup.
- No controller or gameplay behavior is added.

## M1-03: Detect WebXR support

Approval: Approved.

- [x] Add a typed WebXR capability service.
- [x] Detect whether `immersive-vr` sessions are supported.
- [x] Expose unsupported, supported, and checking states.
- [x] Test supported and unsupported browser responses with mocks.

Acceptance criteria:

- WebXR detection has no direct dependency on React or UI components.
- Missing WebXR APIs are handled safely.
- Capability failures do not prevent desktop rendering.
- Capability behavior has focused automated tests.

## M1-04: Add immersive entry action

Approval: Approved.

- [x] Add a single accessible "Enter VR" action.
- [x] Request an immersive session only from the action's user event.
- [x] Store active and inactive session state.
- [x] Test session request success and rejection paths.

Acceptance criteria:

- The action is hidden or disabled when immersive VR is unavailable.
- Session entry is initiated only through an explicit user action.
- Rejected session requests do not remove the desktop scene.
- Session lifecycle behavior has focused automated tests.

## M1-05: Enter and exit an XR reference space

Approval: Approved.

- [x] Request an XR reference space when a session begins.
- [x] Attach the 3D renderer to the session animation loop.
- [x] End or clean up the session animation loop on exit.
- [x] Test reference-space and session lifecycle transitions with mocks.

Acceptance criteria:

- VR and desktop rendering use separate lifecycle paths.
- Session exit restores a stable desktop scene.
- Reference-space setup failures are handled safely.
- Lifecycle transitions have focused automated coverage.

## M1-06: Render tracked controllers

Approval: Approved.

- [x] Create a WebXR controller input source.
- [x] Track connected controller position and orientation.
- [x] Add a simple visible 3D representation for each controller.
- [x] Update controller pose during the XR frame loop.
- [x] Test controller connect, update, and disconnect state transitions.

Acceptance criteria:

- Controller state works without hardware in tests.
- A disconnected controller is removed or hidden safely.
- Controller poses update independently of game movement.
- No directional gameplay commands are implemented in this task.

## M1-07: Verify a complete desktop and XR scene smoke path

Approval: Approved.

- [ ] Connect desktop camera rendering to the same scene.
- [ ] Connect WebXR session rendering to the same scene.
- [ ] Ensure the cube remains visible through scene-to-session transitions.
- [ ] Run desktop and mocked-XR smoke checks.

Acceptance criteria:

- One scene supports desktop and XR rendering paths.
- Entering and exiting XR does not duplicate or remove the cube.
- No console errors occur during normal desktop initialization.
- Test, typecheck, and production build pass.

## Suggested execution order

1. M1-01: Add 3D scene foundation.
2. M1-02: Render the cube.
3. M1-03: Detect WebXR support.
4. M1-04: Add immersive entry action.
5. M1-05: Enter and exit an XR reference space.
6. M1-06: Render tracked controllers.
7. M1-07: Verify the complete scene smoke path.

Follow the project-wide Basic Rules and Task Workflow in `.github/copilot-instructions.md`.
