# Project instructions

This is a Vite web project written in TypeScript.

## Basic rules

- Commit every completed task as one separate conventional commit.
- Stage only files belonging to that task.
- Before committing, verify the staged diff and exclude unrelated working-tree changes.
- Do not implement an unapproved task.
- When the user approves multiple task IDs together, record each approval and implement those tasks sequentially, with a separate validation and commit for each.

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
- Place unit tests in `src/tests/` as `*.test.ts` files.
- Do not add React or another framework unless the project requirements explicitly call for it.

## Task workflow

- The user may approve one or more specific task IDs at once; no task is approved implicitly.
- Add or update a focused test that describes observable behavior before the implementation.
- Confirm the test fails for missing behavior where practical.
- Implement only approved tasks, in the order listed; do not add backlog scope.
- Run `npm run test`, `npm run check`, and `npm run build` after implementation.
- Review the diff and commit the task as one separate conventional commit.
- Verify the commit and working tree before starting the next task.
- After each task is validated and committed, continue only if the next task was included in the user's explicit batch approval; otherwise stop and wait for approval.
