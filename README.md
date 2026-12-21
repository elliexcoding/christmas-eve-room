# Christmas Eve

A 3D Christmas room built with Three.js, TypeScript and Vite. The scene generates its models and textures locally.

[Play Christmas Eve](https://elliexcoding.github.io/christmas-eve-room/)

![A candlelit fireplace, a Christmas tree and a snowy cottage](preview.png)

## Run locally

Use Node.js 24, pnpm and a browser with WebGL 2. Run these commands in the project directory.

```sh
pnpm install --frozen-lockfile
pnpm run dev
```

Open the address that Vite prints. Move the pointer to change the viewpoint slightly.
The system setting for reduced motion stops the animation and camera movement.

Run `pnpm run build` to check the types and build the site in `dist/`.
Run `pnpm run preview` to serve that build locally.

## Play with the decorations

Select the rocking horse, nutcracker, train, gingerbread house or teddy bear. You can also use Tab and Enter.
Select a present to make the parcels jump in turn. Select the books on the shelves to start a golden wave.
Select the open storybook to see a paper cottage and Christmas tree unfold from the pages.
Select the hot chocolate to see steam rise from the cup.
Select the star on top of the tree three times. The lights flash “Merry Christmas” in Morse code.
An eight-second colour wave follows, then the warm lights return.
Each decoration moves once and returns to rest. You can play with several at the same time.
The decorations stay still during flights, during the elf game and when reduced motion is on.

<details>
<summary>Secret toy reward (spoiler)</summary>

Select the teddy bear, rocking horse, nutcracker, gingerbread house and train once each, in any order.
When the fifth toy finishes moving, the Golden Train takes presents around the tree.
Select the train again to repeat the journey. On the Moon, it flies above the branches.
Changing the theme keeps your progress. If session storage is available, the tab also remembers your progress after a reload.

</details>

## Switch the room theme

Select the framed planet above the snowboard to visit **Christmas in space**.
The room lifts off and lands on the Moon in about six seconds.
Select the framed tree to fly back to the snowy cottage. The original wallpaper and tree decorations return during the flight.
Select **Skip flight** or press Escape to land immediately in either direction.
Reduced motion skips both flights.
The picture shows the other theme. The menu supports Tab and Enter.
The browser remembers your choice in this tab if session storage is available.

## Extend the scene

Register a new function in `builders` in [src/main.ts](src/main.ts).
Each function receives its own named Three.js group.
Add models to that group and optionally return an update function that receives time in seconds.

- [room.ts](src/room.ts) builds the walls, floor, ceiling and window frame.
- [theme.ts](src/theme.ts) switches the window view, wallpaper and tree decorations.
- [landscape.ts](src/landscape.ts) builds the winter view and animates the snow.
- [flight.ts](src/flight.ts) animates the camera, window light and stars using the timings in [flightPose.ts](src/flightPose.ts).
- [moon.ts](src/moon.ts) draws the lunar landscape and builds the rocket.
- [hearth.ts](src/hearth.ts) builds the fireplace, stockings and wreath, and animates the flames, sparks and lighting.
- [tree.ts](src/tree.ts) builds the tree and presents.
- [decorations.ts](src/decorations.ts) adds the toys, open storybook and snowboard.
- [toys.ts](src/toys.ts) positions the buttons over the toys and controls when each animation starts and stops.
- [train.ts](src/train.ts) builds the train and animates the journeys along the paths in [trainRoute.ts](src/trainRoute.ts).
- [furniture.ts](src/furniture.ts) builds the armchair and table.
- [festive.ts](src/festive.ts) and [model.ts](src/model.ts) provide reusable decorations, shapes and materials.

The floor is at `y = 0`. Positive Z points towards the camera.
Keep objects that need their own movement or input outside groups passed to `batch()`.
This function combines fixed meshes that share a material, so they lose their individual identities.
The renderer calculates shadows once. Set `renderer.shadowMap.needsUpdate` when a shadow caster moves.

## Play Snowball Showdown

Select the snow globe in the wreath above the fireplace to travel through the window into the snowy garden.
Select **Skip animation** or press Escape to skip the journey in either direction.
Reduced motion skips the journey and stops the falling snow.
Choose a level. The 60-second clock starts when the characters are in position.

- **Easy** has one elf who throws after four seconds.
- **Intermediate** has two elves who throw after 2.5 seconds. Hit both in either order to stop the attack.
  The first hit leaves the other elf active. The deadline stays the same.
  A red-nosed reindeer joins Santa. Intermediate has seven snowbanks. They form three rows on narrow screens and two rows on wider screens.

Click or tap an elf to throw a snowball. You can also select a snowbank with the arrow keys and press Enter.
Each hit on an elf scores 10 points. Your snowball must arrive before the elves throw.
Hitting Santa or the reindeer costs one heart and ends that exchange.
Santa holds a red no-entry sign only on Easy. Hitting the sign also costs one heart.
You keep any points you have scored.

When an elf raises a snowball, prepare to duck. Keep **Hold to duck** or the space bar pressed until the snowballs hit the fort.
One duck blocks both snowballs. Each attack costs at most one heart.
Release to throw again. The round ends after 60 seconds or when you lose all five hearts.
Select **Pause** or press Escape to pause. You can resume or return to the room.
**Play again** starts a new round at the same level.

## Visual checks

Check the scene in landscape and portrait orientations.
Confirm that the fire stays inside the arch and snow stays outside the window.
Enable reduced motion and check that the scene stays still after a resize.

## Play The Naughty Elf

Select the elf or the green label below the fireplace. Choose a level.

- **Easy — Little Helpers** gives you a full-sized elf in more visible positions. Hints are available immediately.
- **Hard — Expert Elf Hunters** hides more of the elf. His size varies from 65% to 90%, and his hat can turn green.
  Hints become available 15 seconds after the wrapping paper clears.
- **Extreme — Master of Disguise** uses the same size range as Hard. The elf stays still except for blinking.
  His clothes match each hiding place. In space, look for silver near the planets and the window.
  Hints become available 30 seconds after the wrapping paper clears.
- **Legendary — Christmas Chameleon** adds patches of face paint and a patterned hat and coat to match the hiding place.
  Look for his eyes and smile between the paint strokes. Hints still unlock 30 seconds after the wrapping paper clears.

While the wrapping paper covers the room, 3–5 decorations move in Extreme and 6–8 move in Legendary.
The rocking horse and storybook can swap sides. Teddy can move to the footstool.
The decorations stay still while you search. Ending the game restores the original room.

In Extreme and Legendary, look for the pointed ears and the **gold bell**.
Three different characters try to trick you each round.
You might see an impostor elf with round ears, a snowman, a reindeer, a gingerbread man or mini Santa.
Select one for a playful reply. You can still use your hint and keep all your finds.
After five finds, the next round is **Golden Elf**. All three decoys wear elf costumes with silver bells.
Find the real elf to start the next set of five. Ending the game resets your progress.

On small screens, the game increases the elf’s size to keep his face visible.
Look for the elf together and select him when you find him.
Use **Hint** for a clue. Select **Show me** to mark his location and move keyboard focus to him.
Press Enter to confirm the find.
When you find him, he hides again after a two-second countdown. Select **End game** or press Escape to return to the room.
Use Tab and Enter for the game controls. Tab skips hidden characters.
There is no time limit or score.

[Hiding places](src/hidingPlaces.ts) specify the eye positions for each level, the tilt and the clue.
Easy and Hard each have 14 places. Extreme and Legendary share 30 places. The elf uses all 30 before he repeats one.
[Room layouts](src/shuffle.ts) specify which decorations move from their original positions.
Give a hiding place an `anchor` to make it follow a decoration. Keep the decoration separate from fixed meshes when calling `batch()`.
After a scenery or camera change, check every place in portrait and landscape in both themes.
Check that the face and bell are visible and that you can select each character separately.
Check that Tab and Shift+Tab skip hidden figures before and after a hint.
Repeat this check in the round after **Show me**.
Run `node --test tests/*.test.*` with Node.js 24 to check the game, flights and decoration animations.
