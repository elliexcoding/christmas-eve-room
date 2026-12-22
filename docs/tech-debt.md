# Technical debt

Review each entry when its trigger applies. Remove it once the stated check passes.

| Area | Evidence and consequence | Trigger and next check |
| --- | --- | --- |
| Browser coverage | Chromium tests cover the Easy controls in both games. They cannot detect a covered elf or confirm that buttons align with the scenery. | When changing the camera or controls, run the [browser checks](harness/quality-gates.md). If the same defect recurs, automate that sequence with a repeatable scene. |
| Initial download | At `8d6411b`, Vite reported one 697.12 kB JavaScript file after minification, or 193.44 kB compressed with gzip. This exceeds its 500 kB warning threshold before compression. | Before adding a large scene or dependency, compare build sizes and measure loading on a target device. Consider loading the garden separately if initial loading suffers. |
| Snowbank capacity | [snowGarden.ts](../src/snowGarden.ts) creates the bank pool from `levels.intermediate.spots`. A larger level could have selectable targets without visible banks. | Before adding a larger level, size the pool from the largest layout and verify every target in portrait and landscape. |
