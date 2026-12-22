# Quality checks

## Local checks

Use Node.js 24 and the pnpm version in [package.json](../../package.json).
Run `pnpm install --frozen-lockfile` in a fresh working copy or after a dependency change.

| Command | Expected result |
| --- | --- |
| `pnpm exec node --test tests/showdown.test.mjs` | Runs one suite during development. Substitute the relevant test file. |
| `pnpm test` | Runs the Node.js tests, including the guide links and the difficulty buttons in [index.html](../../index.html). |
| `pnpm run check` | Runs all tests, checks TypeScript and builds the site for `/christmas-eve-room/`. |
| `git diff --check` | Reports no whitespace errors in unstaged changes. Use `git diff --cached --check` for staged changes. |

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
| Theme or toys | Try a toy with the pointer and keyboard. Interrupt it with a flight. Skip both flight directions. Check focus, shadows and the final toy position. |
| Elf or scenery | Check every hiding place in both themes. In Legendary, move the pointer and check that the paint stays fixed. Use **Show me** to reveal the face and gold bell. Check both during the search on other levels. Select each figure separately. End the game and check that the layout returns. |
| Elf controls | Use Tab and Shift+Tab before and after a hint. Hidden figures stay outside the Tab order. Use **Show me**, then Enter. Repeat in the next round. |
| Snowball Showdown | Try both levels with the pointer and keyboard. Check aim after resizing. Hold Space to duck. Pause and resume. Check the clock and return focus to the globe. |
| Travel or motion | Enable reduced motion. Check that both journeys skip, the room still redraws and the snowball clock advances during play. |
| Build or asset paths | After `pnpm run check`, run `pnpm run preview --base=/christmas-eve-room/`. Open that path and check the room, styles and images. |

Report any omitted check and the remaining risk. Node.js tests cannot verify visual alignment or browser focus.
