# Development harness

The harness consists of the repository guides, tests and build checks.
Start with the [agent guide](../../AGENTS.md) or the [player guide](../../README.md).

| If you change | Update or check |
| --- | --- |
| A game rule | The player guide and a focused test in [tests](../../tests) |
| A module boundary, a clock or shared state | The [architecture map](../../ARCHITECTURE.md) and [principles](principles.md) |
| A validation command | [package.json](../../package.json), the [workflow](../../.github/workflows/pages.yml) and [quality checks](quality-gates.md) |
| A recurring failure | A regression test or a reproducible browser check |

Link each new guide from an existing guide. Keep the shared instructions in `AGENTS.md`.
Review the [debt list](../tech-debt.md) when changing an affected feature.
Remove resolved entries and replace obsolete instructions in the same change.
