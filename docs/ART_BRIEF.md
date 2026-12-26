# Shwimp Valley art brief

Shwimp Valley is a cozy 2D cat-colony game set in a snowy valley the week before Christmas. The look is Game Boy Advance era Pokémon crossed with Stardew Valley: chunky, warm, funny, readable at a glance.

Look at these before drawing anything:

- `art/reference/sheet-cats.png` and `art/reference/sheet-props.png`: everything in the game today, enlarged and labelled
- `art/reference/sprites/`: the same 205 sprites as separate files at real size. Draw over these.
- `art/reference/ground.png` and `room.png`: the full map and the office

## Rules for every sprite

| | |
| --- | --- |
| Format | PNG, RGBA, transparent background, one sprite per file |
| Size | Exactly the size listed, **or an exact multiple of it** (8x is comfortable: 28x24 becomes 224x192). Multiples are shrunk with nearest-neighbour, so every art pixel must be a clean, flat 8x8 block on the grid. |
| Grid | One map tile is 16x16. Every sprite uses the same pixel size. No mixed resolutions, no rotated or half pixels. |
| Edges | Hard. No anti-aliasing, blur, glow, gradients or texture noise. A pixel is solid or empty; the one exception is the ground shadow. |
| Outline | 1 px, dark brown `#381c13`, never pure black. Very pale or very dark cats use their own outline colour, listed below. |
| Shading | 2 to 4 flat tones per material. Light from the top left. Small dither patches are fine on trees and snow only. |
| View | Three-quarter top-down, like Pokémon: you see the front of things and a little of the top |
| Shadow | Props: flat ellipse at the base, `#46608c` at alpha 80 of 255. Cats and hats: **no shadow**, the game draws it. |
| Anchor | Props stand on the bottom centre of the canvas. Keep the base touching the same rows as the reference. |

On screen the game enlarges art 2x to 7x depending on the window, always in whole steps. Do not send higher-detail art to make it sharper: it would clash with everything else.

If the image model cannot hold a pixel grid, generate large, shrink to the listed size, then clean up by hand at 1x.

### Palette

| Use | Colours |
| --- | --- |
| Outline, paper | `#381c13` `#fff6e6` `#ffffff` |
| Brand: pine, teal, coral, butter | `#074c49` `#0b6a65` `#fb694e` `#efa432` |
| Cardboard and wood | `#d9a263` `#c98f5a` `#8a5a35` `#5a321f` |
| Pine trees | `#0f6b58` `#0b5249` `#084038` |
| Snow | `#ffffff` `#f3f8fd` `#e6f0fa` `#d8e6f4` `#b9cbe2` |
| Ice and water | `#d6f3fa` `#b6e4f2` `#96d1e8` `#7bbddc` `#5c9fc6` |
| Dirt path | `#dfcdb4` `#d2bc9f` `#c3a888` |

New colours are fine if they sit in the same family. Aim for 16 or fewer colours in one sprite.

## Priority 1: the cats (28x24, 13 frames each)

This is where better art pays off most. Start with Shwimp, get her approved, then use her as the template for the rest.

File name: `<cat>_<frame>.png`, for example `shwimp_d0.png`.

| Frame | What it is |
| --- | --- |
| `d0` `d1` `d2` | Facing the viewer: standing, left step, right step |
| `u0` `u1` `u2` | Facing away: standing, left step, right step. `u1` doubles as the scratching pose. |
| `s0` `s1` `s2` | Side view **facing left** (the game mirrors it): standing, legs apart, legs together |
| `sit` | Sitting, facing the viewer |
| `purr` | Same as `sit` with happy closed eyes. Also used as the blink, so nothing else may move. |
| `z0` `z1` | Curled up asleep: breath out, breath in (back rises 1 px) |

Walking plays 0, 1, 0, 2. Hold these positions or hats and faces will not line up (x and y count from 0 at the top left):

- Paws rest on row 22. Row 23 stays empty.
- Front and back view: the head is centred on x = 14, ears start at row 6. Walk frames 1 and 2 drop the head by 1 px.
- Side view: the head is centred on x = 8, ears start at row 5
- Asleep: the head is centred on x = 7
- `sit`: the head stays inside x 6 to 21, y 5 to 18. The game crops it for the cat's portrait.

| Cat | Look | Main colours (body, markings, belly, eyes) |
| --- | --- | --- |
| `shwimp` | Brown tabby, the heroine. Big ears, big yellow-green eyes, permanently plotting. | `#b07a50` `#5a321f` `#ffe9cb` `#c9e265` |
| `catherine` | Grey tabby and white, the CEO. Flat, unimpressed eyelids in `sit`. | `#8d8790` `#4c4852` `#fffaf0` `#c9dc5c` |
| `biscuit` | Orange tabby. Sweet, not bright. | `#f2a04a` `#cf6f27` `#fff0d0` `#7fce62` |
| `mochi` | Pure white, shy. Outline `#5b4650`. | `#fdf8f0` `#ece2da` `#ffffff` `#67b9f0` |
| `pickles` | Calico, troublemaker | `#fdf6ea`, patches `#ef9440` `#453740`, `#8fd06a` |
| `beans` | Tuxedo, professor. Outline `#17151f`. | `#3b3a48` `#3b3a48` `#ffffff` `#a5d85a` |
| `waffles` | Siamese, very loud | `#f4e3c6` `#e6cfa9` `#6e4a3c` `#5cc0ff` |
| `void` | All black, mysterious. Outline `#15121a`. | `#37343f` `#2a2731` `#4a4654` `#ffd34a` |
| `reginald` | Fluffy grey knight. Outline `#2f3448`. Should look the biggest and fluffiest. | `#a9b4c6` `#8e9ab0` `#d9e1ec` `#f2a83b` |
| `nugget` | Cream kitten, eleven weeks old. Should look the smallest. | `#ffd08a` `#f2ae58` `#fff6e0` `#6fc7a0` |

All ten share one body today. Giving Reginald, Doug and Vincent their own silhouettes would be a big upgrade.

The strays were renamed after most of the art was made, so files keep the old names:

| Art file name | Cat in the game |
| --- | --- |
| `biscuit` | Kevin |
| `mochi` | Susan |
| `pickles` | Denise |
| `beans` | Professor Leonard |
| `waffles` | Barbara |
| `void` | Vincent |
| `reginald` | Sir Reginald Pemberton |
| `nugget` | Doug |

## Priority 2: landmarks

| File | Size | What it is |
| --- | --- | --- |
| `hq` | 132x112 | ShrimpWorks HQ: log cabin, teal snowy roof, sign, coral door with wreath. Keep the door in the middle; animated lights follow the eave. |
| `castle` / `castle0` | 76x92 | Finished cardboard castle / the empty lot with its plan board. Same canvas for both. |
| `xtree` | 80x96 | Big plaza Christmas tree with presents. Keep the triangle shape; lights twinkle on it. |
| `throne` | 48x52 | Catherine's yellow plaid armchair. She sits in the middle, with the desk in front. |
| `desk` | 76x34 | Executive desk with banker's lamp |
| `hearth` | 52x60 | Brick fireplace, three stockings. Leave the opening dark; the game adds flames. |
| `xtreeS` | 34x58 | Small indoor Christmas tree |
| `home` | 32x34 | Shwimp's little snowy house, shrimp on the roof |
| `stree` / `streeF` | 36x42 | Shrimp tree without / with shrimp hanging in it. The tree must be identical in both. |

## Priority 3: things you build or use

| File | Size | What it is |
| --- | --- | --- |
| `box` | 28x24 | Cardboard box home. Sleeping cats are drawn just behind the front, so keep it low and open. |
| `petter` | 26x32 | Automated petting robot arm with a white glove |
| `barrel0` / `barrel` | 26x30 | Feast barrel, empty / full of shrimp |
| `sprout0` / `sprout1` | 20x20 / 24x28 | Young shrimp tree, two stages before `stree` |
| `fire` | 30x24 | Campfire ring without flames |
| `flame0` `flame1` `flame2` | 16x18 | Looping flame, three frames |
| `lantern` | 16x28 | Street lantern, lit |
| `snowcat` | 22x28 | Snowman shaped like a cat |
| `post` | 18x28 | Scratching post |
| `yarn` | 16x14 | Pink ball of yarn |
| `cane` | 14x26 | Candy cane |
| `fence` | 18x18 | Fence piece. Two side by side must join up. |
| `mail` | 18x26 | Mailbox |
| `sign` | 20x20 | Wooden sign |
| `laptop` | 44x28 | Side table with a terminal laptop |
| `easel` | 30x40 | Pitch easel: a shrimp and a line going up |
| `shelf` | 36x44 | Bookshelf |
| `cushion` | 26x14 | Floor cushion |
| `capy` | 26x18 | Capybara in the hot spring, orange on head |

## Priority 4: nature

| File | Size |
| --- | --- |
| `pineS`, `pine1`, `pine0`, `pine2` (small to large) | 20x26, 30x40, 34x48, 38x56 |
| `bush` (berries), `bush2` (plain), `rock` | 20x16 |
| `log` | 22x14 |
| `reed` | 12x14 |
| `hole` (ice hole, anchored at its centre) | 24x15 |

## Priority 5: items, hats and small icons

These also appear in the menus, so the silhouette matters more than detail.

| File | Size |
| --- | --- |
| `shrimp`, `gshrimp` (golden) | 12x12 |
| `twig`, `card` (cardboard scrap) | 14x12 |
| `keyE`, `keyN`, `keyT`, `keyR` (keycaps) | 13x13 |
| `gift0`, `gift1`, `gift2` | 14x13, 16x12, 12x11 |
| `heart`, `heart0` (empty) | 9x8 |
| `bang` (!), `ask` (?), `note`, `zzz` | 6x11, 8x11, 8x9, 10x10 |
| `spark`, `paw` (print in snow), `flake`, `dot` (plain white, gets tinted) | 7x7, 5x4, 3x3, 2x2 |
| `cursor` (tile selector, white, gets tinted) | 18x18 |

Hats sit on the bottom centre of their canvas, on a head 16 px wide: `hat_santa` 16x10, `hat_elf` 16x11, `hat_antlers` 18x11, `hat_box` 18x11, `hat_top` 14x11, `hat_bow` 14x9, `hat_crown` 12x8, `hat_halo` 14x5, `hat_shrimp` 12x12.

## Full-size images

| File | Size | Notes |
| --- | --- | --- |
| `ground.png` | 960x736 | The whole valley floor: snow, paths, pond, hot spring. No trees or buildings. Paint over `art/reference/ground.png` and keep every path and shoreline where it is, because walking and collisions follow it. |
| `room.png` | 288x192 | Office floor, walls, rug and window, without furniture. Keep the door mat at the bottom centre. |

## Illustrations (not pixel art)

The story scenes already use the art from assets.shwimp.dev, and it looks great, so nothing is needed here. To replace one, or restyle it:

- Square PNG, 1120x1120 or larger, in the same bold-outline cartoon style. Name it after the scene, as listed in `src/assets/cards/` (`nap.png`, `boop.png`, and so on).
- The game makes two versions itself: 560x560 for the scrapbook and a 168x168 pixelated one for story scenes. Keep the subject large and the background simple so it survives at 168.
- Dialogue portraits are `face-shwimp`, `face-catherine` and `face-catherine-ceo`, 64x64 or a larger square, head filling the frame

## Nice extras (these need a small code change, so ask first)

- Dialogue portraits for the eight strays, 64x64 (they use an enlarged sprite today)
- Four or six walk frames instead of three
- New Shwimp poses, 28x24: ice-fishing swat (3 frames), scratching a tree (2), happy hop (2), carrying a shrimp
- A pixel title logo, "Shwimp Valley", about 200x80

## Handing it in

```
art/sprites/shwimp_d0.png     any sprite above, same name
art/ground.png  art/room.png
art/cards/nap.png             illustrations and portraits
```

Then run `npm run art`, which swaps in what it finds and names any file it skipped and why, followed by `npm run build`. Missing files keep the current art, so partial batches are fine.

Before handing in, check that each file:

1. has the exact size or an exact multiple, and the exact name
2. has a transparent background with no stray or half-transparent pixels
3. keeps paws, base and head where the reference has them
4. still reads clearly at 2x on both snow (`#e6f0fa`) and dirt (`#d2bc9f`)
