# Shwimp Valley: what to make next

**Status, December 25:** Part 1 is done and in the game. All 73 Part 2 files have arrived in `art/new/`. Portraits, action poses, working cats, logo and icon are in the game, and so are the favors, box upgrades, the walk-in castle and the New Year fireworks (ideas 1 to 5, 7, and half of 6).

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
- Personality first: Biscuit happily empty-headed, Mochi shy, Pickles scheming, Beans smug, Waffles mid-yell, Void staring, Reginald noble, Nugget tiny and over-confident

### B. Shwimp in action (28x24, same positions as her other frames)

| Files | What |
| --- | --- |
| `shwimp_swat0`-`2` | Side view facing left: paw up, strike, wet paw |
| `shwimp_scratch0`-`1` | From behind, paws up on a tree, alternating |
| `shwimp_happy0`-`1` | Facing the viewer, little hop with closed eyes |
| `shwimp_carry0`-`2` | Side view walk with a shrimp in her mouth |

### C. Working cats (28x24)

One pose per job for each of the eight strays, so you can tell at a glance what everyone is doing. If 24 sprites is a lot, start with Biscuit, Mochi and Pickles.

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
| 6 | Life after Christmas: New Year fireworks, then the thaw and a spring goal | F | Large |
| 7 | **Done.** Logo on the title screen and tab icon. `cover.png` is saved for when the game has a public page | | |

Next up: spring, the other half of 6. It needs snow-free versions of 16 props first, each with `-g` at the end of its name: hq, home, castle, castle0, mail, sign, fence, lantern, post, bush, bush2, rock, log, hole, lightpole, box3. Same sizes as the snowy ones.
