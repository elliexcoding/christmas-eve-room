# Christmas Eve development guide

This repository builds a static Three.js room with TypeScript and Vite.
Use British English for player instructions and documentation.

## Find the relevant guide

- [README](README.md) covers local setup, player controls and game rules.
- [Architecture](ARCHITECTURE.md) maps the room, games, frame timing and shared controls.
- [Development harness](docs/harness/README.md) explains how to maintain the guides and tests.
- [Principles](docs/harness/principles.md) describe constraints for new interactions.
- [Quality checks](docs/harness/quality-gates.md) list commands and browser checks by change.
- [Plans](docs/exec-plans/README.md), [decisions](docs/decisions/README.md) and [technical debt](docs/tech-debt.md) record longer work and open risks.

## Work on a change

1. Check `git status --short --branch` before editing. Check the base revision if the branch is behind. Preserve unrelated work.
2. Identify the affected interaction and its expected result. Read the relevant code and tests.
3. Add a focused test for changed rules. Keep the player guide and architecture map current.
4. Run `pnpm run check` with Node.js 24 after [installing the dependencies and Chromium](docs/harness/quality-gates.md#local-checks).
5. Run the relevant browser checks for changes to the room or controls.
6. Report what passed, what you could not check and any remaining risk.

Confirm any unresolved requirements for new player data or external services before implementation.
