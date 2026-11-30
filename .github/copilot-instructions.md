# Project instructions

This is a Vite web project written in TypeScript.

## Basic rules

- Commit every completed task as one separate conventional commit.
- Stage only files belonging to that task.
- Before committing, verify the staged diff and exclude unrelated working-tree changes.
- Do not implement an unapproved task.
- Implement only the selected task and stop after validation.

- Keep implementation in `src/` and static public assets in `public/`.
- Use modern TypeScript and browser APIs.
- Use ES modules and `type="module"` conventions.
- Keep UI code modular and accessible.
- Use semantic HTML and CSS custom properties for consistent styling.
- Preserve responsive behavior on mobile and desktop.
- Develop incrementally using tests.
- Before implementing a feature, add or update a focused Vitest test that describes the behavior.
- Run `npm run test`, `npm run check`, and `npm run build` after implementation changes.
- Keep components and functions small; test observable behavior rather than implementation details.
- Place unit tests beside the code as `*.test.ts` files.
- Do not add React or another framework unless the project requirements explicitly call for it.

## Task workflow

- Select exactly one task ID and approve it before implementation.
- Add or update a focused test that describes observable behavior before the implementation.
- Confirm the test fails for missing behavior where practical.
- Implement only the selected task; do not add backlog scope.
- Run `npm run test`, `npm run check`, and `npm run build` after implementation.
- Review the diff and commit the task as one separate conventional commit.
- Verify the commit and working tree before starting the next task.
- Stop after validation and wait for approval before the next task.
