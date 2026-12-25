# Christmas Eve architecture

The browser runs the whole room. [index.html](index.html) provides the canvas, menus and dialogues.
[style.css](src/style.css) positions the controls. [main.ts](src/main.ts) creates the WebGL 2 renderer, camera and room.
The site has no application server. Vite builds static files in `dist/`.

## How a frame reaches the screen

1. `main.ts` schedules frames and handles resizing, page visibility and reduced motion.
2. [snowballGame.ts](src/snowballGame.ts) gets the first opportunity to draw the garden or a journey.
   [gardenJourney.ts](src/gardenJourney.ts) blends the garden into the window during travel.
3. For a room frame, `renderRoom` applies the camera offset, window approach and theme flight.
   It updates the camera matrix before projecting the controls onto the screen.
4. The room runs its registered updates before the renderer draws the scene.

Room updates receive **seconds**. Snowball Showdown advances in **milliseconds of active play**.
The room uses a single still frame at time zero under reduced motion.
A live snowball round still needs time updates.

## Portrait room views

[roomView.ts](src/roomView.ts) sets the canvas width and vertical field of view.
On screens narrower than four fifths of their height, the close view spans up to 2.5 screen widths.
The browser scrolls the canvas and the menu together inside `#room-view`.
Use percentages of the menu width for horizontal button positions. Keep the view buttons and elf controls fixed to the screen.

Scrolling keeps the camera projection and captured camouflage unchanged. **Full room** resizes the canvas.
Flights centre the view as the camera approaches the window.
Snowball Showdown switches to the screen width for the journey and garden so aiming still uses screen coordinates.

## Where to change a feature

| Change | Entry points and responsibilities |
| --- | --- |
| Room geometry | Register a builder in [main.ts](src/main.ts) under `builders`. Each builder receives a named group and can return an update function. [room.ts](src/room.ts), [hearth.ts](src/hearth.ts), [tree.ts](src/tree.ts), [furniture.ts](src/furniture.ts) and [decorations.ts](src/decorations.ts) populate the room. |
| Shared shapes and materials | [model.ts](src/model.ts) supplies geometry, textures and batching. [festive.ts](src/festive.ts) supplies reusable decorations. The floor is at `y = 0`. Positive Z points towards the camera. |
| Letter to Santa | [letter.ts](src/letter.ts) controls the envelope, editor and moving parchment. [stationery.ts](src/stationery.ts) draws the paper and writing. [letterFlight.ts](src/letterFlight.ts) calculates the flight path and curl in seconds. |
| Bedtime lighting | [lighting.ts](src/lighting.ts) connects the floor lamp to the room lights and the fairy lights from [festive.ts](src/festive.ts). [lampSwitch.ts](src/lampSwitch.ts) calculates the fade. The lamp shares button positioning with the toys and stays available with reduced motion. |
| Room details | [curtains.ts](src/curtains.ts) dresses the window. [gingerbread.ts](src/gingerbread.ts) and [rockingHorse.ts](src/rockingHorse.ts) build interactive decorations. |
| Bookshelf radio | [radio.ts](src/radio.ts) draws the dial and musical notes locally. It uses the shared decoration button. With reduced motion, a timer clears the still notes. |
| Shared decorations | [fir.ts](src/fir.ts) supplies needles for the tree and [greenery.ts](src/greenery.ts). [presents.ts](src/presents.ts) builds parcels for the room and Snowball Showdown. |
| Winter window | [landscape.ts](src/landscape.ts) combines [winterSky.ts](src/winterSky.ts), [snowyFirs.ts](src/snowyFirs.ts) and [winterCottage.ts](src/winterCottage.ts) with the sleigh and snowfall. [aurora.ts](src/aurora.ts) sets the height of the northern lights over time. |
| Toys and rewards | [toys.ts](src/toys.ts) projects buttons, controls playback and records train progress. [train.ts](src/train.ts) follows [trainRoute.ts](src/trainRoute.ts). [treeLights.ts](src/treeLights.ts) controls the tree light sequence. |
| Theme and travel | [theme.ts](src/theme.ts) switches [landscape.ts](src/landscape.ts) and [moon.ts](src/moon.ts). [flightPose.ts](src/flightPose.ts) calculates positions. [flight.ts](src/flight.ts) applies the effects. [sleigh.ts](src/sleigh.ts) controls the winter sleigh. |
| The Naughty Elf | [elfGame.ts](src/elfGame.ts) owns the dialogue, hints, timers and focus. [hidingPlaces.ts](src/hidingPlaces.ts) selects spots and decoys. [shuffle.ts](src/shuffle.ts) moves decorations and transforms anchored eye positions. [elf.ts](src/elf.ts) and [decoys.ts](src/decoys.ts) draw the figures. |
| Snowball Showdown | [showdown.ts](src/showdown.ts) owns levels, targets, scoring and time. [snowballGame.ts](src/snowballGame.ts) handles input and pause. [snowGarden.ts](src/snowGarden.ts) draws the game using the same target positions as the hit tests. |

The renderer caches shadows. When a shadow caster moves, use the supplied redraw callback or set `renderer.shadowMap.needsUpdate`.

## Elf hiding places

[Hiding places](src/hidingPlaces.ts) specify eye positions, tilt and clues.
Easy and Hard each have 14 places. Extreme and Legendary share 30 places.
The elf uses all 30 before repeating one. Use an `anchor` to follow a decoration when the layout changes.

[camouflage.ts](src/camouflage.ts) captures the scenery behind the Legendary elf after the decorations move.
It reuses that image until the next round or a resize. A find or **Show me** restores the original materials.
The companions and the Extreme elf use face paint and patterned clothing in the colours of their hiding places.

## Shared state

- The wreath launches Snowball Showdown. The framed picture switches themes. The elf launches The Naughty Elf.
- The letter uses a native dialogue. The current page keeps the draft in memory until the player sends it or reloads.
  Vite bundles Dancing Script with the site. The [font licence](public/dancing-script-LICENSE.txt) ships with the build.
- Flights, wrapping paper and garden travel set the `inert` property on `#menu-overlay` to disable room input.
  The hidden state of `#elf-start` also controls the availability of toys, the floor lamp, the envelope, the globe and the theme switch.
  The elf game restores full lighting while the lamp keeps its setting in memory.
  Check both the style rules and the game controller when changing the menu order.
- Only the theme and train progress use `sessionStorage`. Both features work in memory when storage fails.
  The game controllers keep the current round in memory.

See the [interaction rules](docs/harness/principles.md) and [validation guide](docs/harness/quality-gates.md) before changing these boundaries.
