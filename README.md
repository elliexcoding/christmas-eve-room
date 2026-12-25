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
The northern lights move slowly behind the moon in the winter window.
Reduced motion stops idle animation and camera movement. The snowball clock still runs during play.

Run `pnpm test` for the Node.js tests.
Before the first browser test, run `pnpm exec playwright install --only-shell chromium`.
Run `pnpm run check` for the Node.js tests, type checks, GitHub Pages build and the browser tests in Chromium.
See the [development guide](AGENTS.md) for the repository map and [quality checks](docs/harness/quality-gates.md).

Run `pnpm run build` to check the types and build the site in `dist/`.
Run `pnpm run preview` to serve that build locally.

## Explore the room on a phone

On narrow portrait screens, the room opens at the fireplace. Swipe sideways to explore.
Select **Tree**, **Fire** or **Window** to move directly to that part of the room.
Select **Full room** to see everything at once. Select any of the other views to look closer again.

Both games start at the fireplace. You can change views while you search for the elf.
**Show me** brings his hiding place into view. Snowball Showdown always fits the screen.
Turn your phone to landscape to see the whole room without the view buttons.

## Send a letter to Santa

Select the envelope with the red seal to the left of the fire. On a phone, choose **Fire**.
Use the example letter or select the cursive text to write a wish of up to 150 characters.
**Back** closes the letter and keeps your draft until you send it or reload the page.

Select **Send up the chimney**. The parchment rolls up and flies up the chimney with a trail of golden stars.
Select **Skip animation** or press Escape to finish immediately. Reduced motion skips the flight.
The delivery happens inside the game. The site sends no words over the network and clears your wish after delivery.

## Dim the room for bedtime

Select the floor lamp beside the armchair. On a phone, choose **Window** to find it.
The lamp and fairy lights fade out. The fire, candles, moonlight and tree lights still light the room.
Select the lamp again to bring the lights back. You can also use Tab and Enter.
With reduced motion, the lighting changes immediately.

The lamp keeps its setting when you change themes. The Naughty Elf uses normal lighting until you end the game.
Reloading the page switches the lamp on.

## Play with the decorations

Select the rocking horse, nutcracker, train, gingerbread house or teddy bear. You can also use Tab and Enter.
Select a present to make the parcels jump in turn. Select the books on the shelves to start a golden wave.
Select the radio on top of the bookcase to light the dial and send golden musical notes into the air.
The radio stays silent. With reduced motion, the notes stay still until the dial goes dark.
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

## Play The Naughty Elf

Select the elf or the green label below the fireplace. Choose a level.

- **Easy — Little Helpers** gives you a full-sized elf in more visible positions. Hints are available immediately.
- **Hard — Expert Elf Hunters** hides more of the elf. His size varies from 65% to 90%, and his hat can turn green.
  Hints become available 15 seconds after the wrapping paper clears.
- **Extreme — Master of Disguise** uses the same size range as Hard. The elf stays still except for blinking.
  His face paint, patterned hat and coat match the hiding place. Look for his smile and gold bell.
- **Legendary — Christmas Chameleon** uses the colours and textures behind the elf to paint his face, clothes and bell.
  Look for his curled hat and pointed ears. Select him or use **Show me** to see his colours again.

Hints become available 30 seconds after the wrapping paper clears in Extreme and Legendary.

While the wrapping paper covers the room, 3–5 decorations move in Extreme and 6–8 move in Legendary.
The rocking horse and storybook can swap sides. Teddy can move to the footstool.
The decorations stay still while you search. Ending the game restores the original room.

In Extreme and Legendary, three different characters try to trick you each round.
Their face paint and patterned outfits match the colours of their hiding places.
Look for details such as the reindeer’s red nose or the snowman’s carrot.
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

## Extend the scene

Use the [architecture map](ARCHITECTURE.md) to find the relevant builder, game controller or timing function.
Read the [interaction rules](docs/harness/principles.md) before adding an object that moves or responds to input.
Run the [browser checks](docs/harness/quality-gates.md) for the features you change.
