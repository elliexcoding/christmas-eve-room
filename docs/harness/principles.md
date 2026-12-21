# Rules for room interactions

- **Keep game rules testable in Node.js.** Pass elapsed time, screen dimensions and random values into calculations where needed.
  Keep browser input and rendering in the controllers and scene builders.
- **Use the existing frame loop.** Register a room update or request a redraw for a change to a still scene.
  Test the final state after a late frame, a skip and an interruption.
- **Keep movable parts separate.** `batch()` merges fixed meshes that share materials.
  Keep each moving group outside the batch that combines its surroundings. Request a shadow update when a shadow caster moves.
- **Use one position for display and input.** Project room buttons after the camera moves.
  Reuse `target()` for snowbank placement and hit tests. Give a moving hiding place an `anchor`.
- **Return control to the player.** Stop obsolete timers, restore the room layout and return focus to the launcher on exit.
  Keep hidden figures out of the Tab order. Preserve keyboard controls and reduced motion.
- **Keep storage optional.** Test an unavailable store before relying on saved progress.

Use the [quality checks](quality-gates.md) to verify the affected rules.
