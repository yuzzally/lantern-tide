# lantern-tide

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/yuzzally/lantern-tide/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/yuzzally/lantern-tide/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

LANTERN TIDE is an original fishing game for make.fun's `best-fishing-game-20261213-1200` bounty ($100). Mina fishes one dusk from a lantern-lit pier over Lantern Cove, owing the lantern guild 320 coins by dark. Aim, charge a cast into the reed shallows, the open lagoon, or the deep lantern glow, then watch the bobber: when the bell rings, hook at once and reel against a surging fish, easing off before the tension bar snaps the line. Every catch is counted in the wooden catch log beside the water and priced in coins, and the tackle shop under it sells a better rod, silk line, a golden lure and a brighter lantern, tier by tier.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server). No network, no build step, no files beyond `game/`.

- **Mouse** aims the cast marker; **hold SPACE or the mouse** to charge the cast, release to throw. Far power reaches the deep lantern glow.
- **SPACE / click** the instant the bell rings and the bobber dips, to hook the fish. Striking early spooks it.
- **Hold to reel, let go to rest**: tension climbs while you reel and while the fish surges; at 100 the line snaps. Rest too long during a surge and it runs to the deep.
- **L** opens the full catch log, **B** the tackle shop (keys **1-4** buy), **M** mutes, **R** starts a new dusk. The dusk clock pauses while a panel is open.

## The cove

- **10 original fish** across three depths: Copper Sprat and Reed Perch in the shallows, Dusk Trout and Lantern Pike in open water, Moon Koi, Old Bell Sturgeon and the legendary Aurora Serpentfish in the lantern glow. Rarity, weight and fight all scale with where the bobber lands.
- **A counted catch and a priced day**: the log board always shows each fish with its weight and coin value, the running count, and what the day has been worth against the 320-coin goal.
- **A working shop**: four upgrades, three tiers each, bought with the coins your catches earn, each changing the fight in a way you can feel.
- **A painted dusk**: sinking sun and glitter path, lighthouse beam, paper lanterns, a pier cat, fish shadows cruising under the surface, and WebAudio-synthesised splashes, bells and reel clicks. No image or sound files.

## Run it

```sh
node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's `vendor/makefun-game.ts` (unchanged). Set `MAKEFUN_OUTPUT_DIR` to choose where it writes.

## Files

- `game/index.html` + `game/src/` — the game, plain ES modules, no library, all art drawn in canvas code, all sound synthesised in WebAudio: `config` (fish, shop, day), `random` (seeded RNG), `audio` (synth bell, splashes, reel), `state` (cast, bite, reel, log, shop rules), `render` (lagoon, pier, log board), `input` (keyboard + mouse), `shots` (deterministic screenshot staging), `main` (boot + loop)
- `screenshots/` — 4 real renders of the game (cover mid-fight with a Moon Koi on a taut line, tension bar, counted catch, log and shop in one frame; a bite in the lantern glow; the tackle shop; a legendary catch card)
- `main.ts` — the hand-in program
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `LICENSE` — MIT

---

<sub>Entered on [make.fun](https://make.fun/?ref=fsk7668w&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
