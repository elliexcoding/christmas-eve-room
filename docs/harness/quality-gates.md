# Quality checks

## Local checks

Use Node.js 24 and the pnpm version in [package.json](../../package.json).
Run `pnpm install --frozen-lockfile` in a fresh working copy or after a dependency change.
Run `pnpm exec playwright install --only-shell chromium` before the first browser run and after Playwright updates.
On Linux, use `pnpm exec playwright install --with-deps --only-shell chromium` to install the system libraries too.

| Command | Expected result |
| --- | --- |
| `pnpm exec node --test tests/showdown.test.mjs` | Runs one suite during development. Substitute the relevant test file. |
| `pnpm test` | Runs the Node.js tests, including the guide links and the difficulty buttons in [index.html](../../index.html). |
| `pnpm run test:browser` | Checks TypeScript, builds the site and runs the [game tests](../../tests/browser/games.spec.mjs), [lamp test](../../tests/browser/lamp.spec.mjs), [radio test](../../tests/browser/radio.spec.mjs) and [letter tests](../../tests/browser/letter.spec.mjs) in Chromium. |
| `pnpm run check` | Runs `pnpm test` and `pnpm run test:browser`. |
| `git diff --check` | Reports no whitespace errors in unstaged changes. Use `git diff --cached --check` for staged changes. |

Playwright serves the build at `http://127.0.0.1:4173/christmas-eve-room/`. Keep port 4173 free during the tests.
The game and lamp tests use Easy with reduced motion. The elf test checks hints, a find and the next round in landscape.
The snowball test checks scoring, pause, resume and ducking in portrait.
Both game tests check keyboard focus on exit. The lamp test checks the lighting before and after the elf game. The letter tests cover editing, reduced motion, skipping and a late frame.
The radio test checks the dial, still notes and automatic reset. It also checks for media and external requests.
All tests report uncaught page errors.
Check animations, visual alignment and other levels manually when affected.

Run `pnpm run check` before handover. Review the changed files, including new files, with `git status --short` and `git diff`.
The [GitHub workflow](../../.github/workflows/pages.yml) runs the same command for pull requests to `main`, pushes to `main` and manual runs.
Only pushes to `main` and manual runs can upload and publish the checked build.

## Browser checks for affected features

Run `pnpm run dev`. Open the printed address in a browser with WebGL 2.
Use both portrait and landscape sizes, for example 375 × 812 and 1280 × 720 pixels.
Check the browser console for errors. Record the browser, dimensions and any steps that reproduce a failure.

| Change | What to verify |
| --- | --- |
| Scene, camera or lighting | Fire stays inside the arch. Snow stays outside. Buttons follow their objects after resize. With reduced motion, the idle room stays still. |
| Portrait room | Swipe across the room. Try each view button and the toys at both ends. Reveal an elf outside the current view. Rotate the screen and return from both games. Check that the controls still match the objects. |
| Theme or toys | Try a toy with the pointer and keyboard. Interrupt it with a flight. Skip both flight directions. Check focus, shadows and the final toy position. |
| Letter to Santa | Check the envelope beside the fire and edit a wish in both orientations. Check the cursive text, rolled parchment and path under the arch. Skip the flight and check keyboard focus. |
| Elf or scenery | Check every hiding place in both themes. In Legendary, move the pointer and check that the paint stays fixed. Use **Show me** to reveal the face and gold bell. Check both during the search on other levels. Select each figure separately. End the game and check that the layout returns. |
| Elf controls | Use Tab and Shift+Tab before and after a hint. Hidden figures stay outside the Tab order. Use **Show me**, then Enter. Repeat in the next round. |
| Snowball Showdown | Try both levels with the pointer and keyboard. Check aim after resizing. Hold Space to duck. Pause and resume. Check the clock and return focus to the globe. |
| Travel or motion | Enable reduced motion. Check that both journeys skip, the room still redraws and the snowball clock advances during play. |
| Build or asset paths | After `pnpm run check`, run `pnpm run preview --base=/christmas-eve-room/`. Open that path and check the room, styles and images. |

Report any omitted check and the remaining risk. Node.js tests cannot verify visual alignment or browser focus.
