# Shwimp Valley: what to make next

**Status, December 25:** Part 1 is done and in the game. All 73 Part 2 files have arrived in `art/new/`. Portraits, action poses, working cats, logo and icon are in the game, and so are the favors, box upgrades, the walk-in castle, the New Year fireworks and spring (all seven ideas in Part 3).

This list has three parts:

- **Part 1, finish the set:** art the game already has a slot for. Drop it in and it works.
- **Part 2, new art:** things the game does not have yet. Each needs a little code after the art arrives.
- **Part 3, new game ideas:** what the art in Part 2 is for, in the order worth building.

`ART_BRIEF.md` (next to this file) still holds the rules: exact sizes, 1 px outline, hard edges, palette, light from the top left. The new cats in `art/sprites/` are now the quality bar. Match their shading and level of detail.

## Part 1: finish the set

75 sprites and 2 backgrounds. Exact names and sizes are in `ART_BRIEF.md`, priorities 2 to 5. Do them in this order, because it follows how much screen space each one fills.

| Batch | Files | Why this order |
| --- | --- | --- |
| 1. Trees | `pineS` `pine1` `pine0` `pine2` `xtree` | They cover more of the screen than anything else |
| 2. Plaza | `hq` `home` `mail` `sign` `castle` `castle0` | The first thing every player sees |
| 3. Box district | `box` `lantern` `fire` `flame0`-`flame2` `petter` `post` `snowcat` `cane` `yarn` `fence` | Sit right beside the new cats |
| 4. Farm and pond | `sprout0` `sprout1` `stree` `streeF` `hole` `reed` `capy` `log` `rock` `bush` `bush2` | |
| 5. Office | `throne` `desk` `hearth` `shelf` `laptop` `easel` `barrel0` `barrel` `cushion` `xtreeS` | |
| 6. Small things | items, gifts, keycaps, 9 hats, icons | Drawn tiny, so change them last |
| 7. Backgrounds | `ground.png` `room.png` | Do these last, so they sit behind the finished props |

Notes from playtesting:

- `box`: cats sleep behind the front wall and only ears and backs show. Keep the opening low and wide.
- `castle` stands just south of the party. Keep it within its canvas and do not add height.
- `hq`: a bouncing "!" hangs just above the door, so keep that spot plain.
- Pines are often stacked in long rows. Keep the outline lively, but avoid one standout detail that would repeat.

Two optional touch-ups on the cats:

- `reginald`, all 13 frames: outline `#2f3448` instead of `#381c13`
- All cats, `d0` `d1` `d2`: lower the raised tail 2 to 3 px so it cannot be read as a third ear

## Part 2: new art

Put these in `art/new/`, not `art/sprites/`. The importer only accepts names the game already knows.

### A. Faces for the strays (highest value)

Dialogue shows a blown-up sprite for the eight strays, while Shwimp and Catherine have real portraits.

- `face-biscuit`, `face-mochi`, `face-pickles`, `face-beans`, `face-waffles`, `face-void`, `face-reginald`, `face-nugget`
- Same bold cartoon style as the assets.shwimp.dev illustrations. Square PNG, 512x512 or larger, head filling the frame, plain pale background. Shown at 64x64.
- Personality first: Kevin happily empty-headed, Susan shy, Denise scheming, Professor Leonard smug, Barbara mid-yell, Vincent staring, Reginald noble, Doug tiny and over-confident

### B. Shwimp in action (28x24, same positions as her other frames)

| Files | What |
| --- | --- |
| `shwimp_swat0`-`2` | Side view facing left: paw up, strike, wet paw |
| `shwimp_scratch0`-`1` | From behind, paws up on a tree, alternating |
| `shwimp_happy0`-`1` | Facing the viewer, little hop with closed eyes |
| `shwimp_carry0`-`2` | Side view walk with a shrimp in her mouth |

### C. Working cats (28x24)

One pose per job for each of the eight strays, so you can tell at a glance what everyone is doing. If 24 sprites is a lot, start with Kevin, Susan and Denise.

| File | What |
| --- | --- |
| `<cat>_fish` | Side view, sitting, staring down at the water |
| `<cat>_farm` | Facing the viewer, leaning in to purr at a plant |
| `<cat>_carry` | Side view, twig in mouth |

### D. More things to build

| File | Size | What |
| --- | --- | --- |
| `box2` | 28x28 | Upgraded box: second flap, tiny window, a flag |
| `box3` | 32x36 | Deluxe box: two storeys and a chimney |
| `tower` | 28x44 | Cat tree with two platforms |
| `blanket` | 28x16 | Heated blanket, visibly the best spot in town |
| `statue` | 24x36 | Heroic stone shrimp on a plinth |
| `lightpole` | 16x32 | Pole with string lights |
| `tunnel` | 36x20 | Crinkle tunnel, open at both ends |
| `bowl` | 16x12 | Food bowl full of shrimp |

### E. Inside the castle

- `castle-room.png`, 288x192: one big cardboard hall with crayon drawings, a taped window and a door mat at the bottom centre. No furniture.
- Furniture: `cthrone` 40x44 (cardboard throne), `banner` 16x32 (sock flag), `trophy` 14x18, `ballpit` 48x28

### F. After Christmas

- `ground-spring.png`, 960x736: the same map with the snow melted. Every path and shoreline must stay exactly where it is.
- `pineS-g`, `pine1-g`, `pine0-g`, `pine2-g`: the four pines without snow, same sizes and shapes as the snowy ones
- `flower0`-`2` 12x12, `butterfly0`-`1` 9x8
- `firework0`-`4`, 48x48: New Year burst, five frames, warm yellow and coral

### G. Title and sharing

- `logo`, 200x80: "Shwimp Valley" in chunky pixel letters with snow on top and a shrimp tucked in
- `icon`, 512x512: Shwimp's face, illustration style, readable at 32 px
- `cover`, 1200x630: Shwimp in front of the valley at dusk, room for the logo

## Part 3: new game ideas

| # | Idea | Needs | Size |
| --- | --- | --- | --- |
| 1 | **Done.** Real portraits and action poses in the current game | | |
| 2 | **Done.** Cats visibly doing their jobs | | |
| 3 | **Done.** Box upgrades: happy cats ask for a nicer box | | |
| 4 | **Done.** Two favors from each stray, with scrapbook pages as rewards | | |
| 5 | **Done.** Walk into the castle and decorate it. The cat tower, tunnel, statue, blanket, bowl and string lights (group D) live in here too | | |
| 6 | **Done.** Life after Christmas: New Year fireworks, then the thaw and a spring picnic | | |
| 7 | **Done.** Logo on the title screen and tab icon. `cover.png` is saved for when the game has a public page | | |

Everything on this list is built, and the game is online.

## Part 4: borrow from more than one shelf

The valley leans on farm and life sims. The night market is the first step away from that: every traveler brings a different kind of classic game with them.

| # | Idea | In the spirit of | Size |
| --- | --- | --- | --- |
| 1 | **Done.** Night market: a different odd visitor every third evening, rare things, gossip | Animal Crossing | |
| 2 | **Done.** Lucky's machine: seven one-button games that keep speeding up | WarioWare | |
| 3 | **Done.** Gerald's standoff: read his tell, pick a move | Pokémon, EarthBound | |
| 4 | **Done.** Under the castle: eight rooms made of boxes. Push crates, light lamps, find a key, meet the vacuum | Zelda | |
| 5 | **Rooftop run:** a side-scrolling level across the rooftops at night, bouncing off awnings | Mario, Kirby | Medium |
| 6 | **The odd trade:** one useless sock, traded cat by cat until it becomes something great | Zelda | Small |
| 7 | **Bug and fish book:** things to catch by season and time of day, with Professor Leonard getting facts wrong | Animal Crossing, Pokémon | Medium |

### Art for under the castle

All of this is in the game now, drawn by `tools/cellar.py`. A file with the same name in `art/new/` replaces it. Most useful first:

| File | Size | What |
| --- | --- | --- |
| `face-gregory` | 512x512 or larger | Portrait in the same style as the other faces. Gregory: round robot vacuum, red button on top, two green pixel eyes on a dark screen |
| `vac_calm` `vac_mad` `vac_glad` `vac_off` `vac_dizzy` | 34x28 | Gregory from the front, five moods. Only the eyes change: green squares, red slants, happy arcs, flat lines, yellow crosses |
| `bun0` `bun1` | 16x15 | Dust bunny: a grey fluff ball with ears, sitting and mid-hop |
| `hat_lint` | 14x13 | The same dust bunny, small enough to sit on a head |
| `crate` | 16x22 | Pushable crate with coral tape and a white paw print. Top 11 px are the lid |
| `gate` `gates` | 34x38, 34x18 | Bars made of cardboard tubes, and a short one for doors at the bottom of a room |
| `chest0` `chest1` | 24x22 | Cardboard gift chest with a teal ribbon, closed and open |
| `hatch0` `hatch1` | 32x16 | Floor hatch, closed and open with a ladder |
| `padlock` `fishkey` | 16x18, 18x10 | Gold padlock with a fish-shaped keyhole, and its key |
| `swi0` `swi1` `plate0` `plate1` | 18x24, 16x16 | Round target on a stand and a paw-print floor plate, off and on |
| `tin` `socks` `notice` `bridge` | 14x14, 26x16, 12x14, 32x32 | Candle in a tuna tin, pile of lost socks, pinned note, plank bridge |
| `cellar-a` to `cellar-h` | 288x192 each | The eight room backgrounds. Walls, door openings and gaps must stay exactly where they are |

### Art for the night market

All of this is in the game now, drawn by `tools/market.py`. A file with the same name in `art/new/` replaces it. Most useful first:

| File | Size | What |
| --- | --- | --- |
| `face-lucky` `face-gerald` `face-marge` | 512x512 or larger | Portraits in the same style as the other faces. Lucky: raccoon, coral scarf, up to something. Gerald: pigeon, intense orange eye. Marge: ancient turtle, thick glasses |
| `lucky` `lucky1` | 28x24 | Raccoon facing the viewer, eyes open and mid-blink |
| `gerald` `marge` | 28x24 | Side view facing left, feet on the bottom row |
| `stall` `stallf` | 60x58 each | Stall in two layers. `stall` is the dark inside, `stallf` is the posts, counter, wheels and striped awning. Leave the opening clear, from about 17 to 40 px down |
| `arcade` | 24x36 | Arcade cabinet with a green screen |
| `gramophone` `tank` | 28x32, 32x28 | Gramophone. Fish tank with one shrimp in it |
| `moonlamp` `cuckoo` | 16x28, 16x30 | Crescent moon lamp. Wall clock with a small bird door |
| `gnome` `pinwheel0` `pinwheel1` | 16x26 | Garden gnome. Pinwheel, two frames |
| `hat_cone` `hat_nest` `hat_lily` | 12x13, 16x9, 16x9 | Traffic cone, nest with two eggs, lily pad with a flower |
| `sack` `tea` | 16x16, 16x14 | Sack with a question mark, steaming mug |
