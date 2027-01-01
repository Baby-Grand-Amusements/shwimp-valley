<p align="center">
  <img src="docs/images/cover.jpg" alt="Shwimp, a brown tabby with a shrimp asleep on her head, in front of a snowy valley at dusk" width="800">
</p>

<h1 align="center">Shwimp Valley</h1>

<p align="center">A cozy retro cat-colony sim. Shwimp ate the entire Christmas feast.<br>She has one week to refill the barrel before anyone notices.</p>

<p align="center"><a href="https://baby-grand-amusements.github.io/shwimp-valley/"><b>Play it in your browser</b></a></p>

Swat shrimp out of a frozen pond, grow shrimp trees by purring at them, house stray cats in cardboard boxes, give them jobs, and pitch increasingly bad ideas to Catherine, the cat who runs ShrimpWorks. It runs in any modern browser, on desktop or phone, and saves as you go.

| | |
| --- | --- |
| ![A row of cardboard box homes, shrimp trees and a cardboard castle in the snow](docs/images/village.jpg) | ![Shwimp ice fishing with a timing bar above her](docs/images/pond.jpg) |
| **Build a village** out of cardboard, mostly | **Swat shrimp.** Timing is everything. Patience is optional. |
| ![Shwimp on a cardboard throne with eight cats in attendance](docs/images/castle.jpg) | ![Fireworks in the shape of Shwimp's face over a crowd of cats](docs/images/fireworks.jpg) |
| **Hold court** in a castle you furnish yourself | **Stay up for New Year's Eve.** Six rockets were approved. |
| ![The pond in spring with a wooden dock, cats fishing from it](docs/images/spring.jpg) | ![Shwimp, Catherine and eight cats around a checkered blanket](docs/images/picnic.jpg) |
| **Nap until spring.** The snow leaves on its own. | **Host a picnic.** It counts as a meeting. |
| ![A striped market stall at night with a turtle behind the counter and cats gathered in front](docs/images/market.jpg) | ![A retro battle screen: a large pigeon called Gerald faces Shwimp](docs/images/gerald.jpg) |
| **Shop at the night market.** Every third evening, one odd traveler. | **Settle it with a pigeon.** Nobody gets hurt. Somebody blinks. |
| ![A dim room made of cardboard boxes, with Shwimp facing a large robot vacuum](docs/images/cellar.jpg) | ![Shwimp riding a robot vacuum through the snowy valley](docs/images/gregory.jpg) |
| **Look under the castle.** Eight rooms, nine lives, one ball of yarn. | **Make a friend.** He does floors. |

## Play

**[Play online](https://baby-grand-amusements.github.io/shwimp-valley/)**, nothing to install. Your save stays in your browser.

To run it yourself, you need [Node.js](https://nodejs.org) 20.11 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5188.

To get the whole game as one HTML file you can double-click or send to a friend, run `npm run build` and open `dist/shwimp-valley.html`.

## Controls

| Key | What it does |
| --- | --- |
| `WASD` or arrows | Walk |
| `E` or `Space` | Talk, swat, purr, scratch, and everything else |
| `Z` | Nap |
| `B` | Build |
| `C` | Cats and their jobs |
| `J` | Scrapbook |
| `H` | Hats |
| `?` | Help |

On a phone, tap where you want to go and tap things to use them. Cats may respond to `pspsps`.

## How it is made

Plain JavaScript modules and [Phaser 4](https://phaser.io), with no framework and no build step while developing. The music is a small chiptune synth written in code. Python scripts pack the sprites and the map.

| Where | What |
| --- | --- |
| `src/data.js` | Cats, dialogue, pitches, things to build, hats, scrapbook. Start here to change the writing. |
| `src/valley.js` | The world, cat behavior, fishing, the day cycle, story scenes |
| `src/homes.js` | Box upgrades |
| `src/castle.js` | Inside the castle: furniture, the throne, cats dropping by |
| `src/cellar.js` | Under the castle: crates, yarn, lamps, dust bunnies and the vacuum |
| `src/favors.js` | The two favors each stray asks for |
| `src/newyear.js` | New Year's Eve and the fireworks |
| `src/spring.js` | The thaw, flowers, butterflies and the picnic |
| `src/market.js` | The night market: three travelers, what they sell, what they say |
| `src/arcade.js` | Lucky's machine: seven games, a few seconds each |
| `src/standoff.js` | Gerald's turn-based standoff |
| `src/handheld.js` | The 160 by 144 screen both of those run on |
| `src/ui.js` | Menus, dialogue, the notebook, the office laptop |
| `src/audio.js` | The synth, songs and sound effects |
| `src/state.js` | Save data and the calendar |
| `tools/` | Sprite, map and scrapbook scripts, and the bundler |
| `art/` | Source art. Files here replace the sprites drawn by the scripts. |

### Changing the art

Put files in `art/`, then rebuild the sprite sheet. This needs Python 3 and [Pillow](https://python-pillow.org) (`python3 -m pip install pillow`).

```bash
npm run art
```

Sizes, palette and rules are in the [art brief](docs/ART_BRIEF.md). What is planned next is in the [roadmap](docs/ROADMAP.md).

## Credits

- Shwimp and Catherine come from [shwimp.dev](https://shwimp.dev), with illustrations from [assets.shwimp.dev](https://assets.shwimp.dev).
- [Phaser](https://phaser.io) is used under the [MIT License](vendor/licenses/phaser.txt).
- The [Jersey 10](https://fonts.google.com/specimen/Jersey+10) font is used under the [SIL Open Font License](vendor/licenses/jersey-10.txt).
- The carols are traditional.

## License

The code is [MIT](LICENSE). The art and the characters are not: see the [art license](ART_LICENSE.md). Phaser and the font keep their own licenses, listed above.
