# Credits and licences

Stacks City is an original game. Its design, names, map and art direction were made for it. This file lists the third-party work it uses or learned from.

## Bundled in this repository

| Work | Where | Licence |
| --- | --- | --- |
| [Microsoft Rocketbox avatars](https://github.com/microsoft/Microsoft-Rocketbox) | `people/p*`, `people/q*` (26 avatars: 10 adults in street clothes, 14 work outfits, 2 children; converted to glTF, weapons removed, textures packed into one image each) | MIT, see `people/LICENSE.txt` |
| [Microsoft Rocketbox animations](https://github.com/microsoft/Microsoft-Rocketbox/tree/master/Assets/Animations) | `people/anim_m.js`, `people/anim_f.js` (15 motion-capture clips per gender, resampled and packed) | MIT, see `people/LICENSE.txt` |
| Rocketbox preview renders | `people/face/` (portraits cropped for the character screen) | MIT, see `people/LICENSE.txt` |

### Why Rocketbox

The game needed realistic people that can live in a public repository and a commercial product. Microsoft Rocketbox is the one free set that has all of it: 115 photo-textured, rigged humans with real work outfits, one shared skeleton for all of them, hundreds of motion-capture clips on that skeleton, and the MIT licence. Sets that were looked at and left out: Quaternius and Kenney characters (CC0, but stylised low-poly), KayKit (fantasy, stylised), Mixamo (its characters and animations can't be shared as raw files in a public repository), MakeHuman exports (CC0 bodies but no animation and a different rig), CMU motion capture (unclear terms for repackaging) and SMPL bodies (non-commercial licence).

## Loaded at runtime (not bundled)

| Work | Source | Licence |
| --- | --- | --- |
| [Three.js](https://github.com/mrdoob/three.js) 0.186.0 | jsDelivr CDN | MIT |
| [Anek Bangla](https://github.com/EkType/Anek) by Ek Type | Google Fonts | SIL Open Font License 1.1 |

## Projects studied for techniques

These open-source projects taught techniques used in the game. No code was copied from them.

| Project | Licence | What it taught |
| --- | --- | --- |
| [bridge-mind/leonida](https://github.com/bridge-mind/leonida) | MIT | Route finding on the road network, chase levels, enterable homes, saving each part of the game |
| [appleweiping/overdrive-city](https://github.com/appleweiping/overdrive-city) | MIT | Line of sight checks, heat that drops only out of sight, getting caught when stopped next to an officer |
| [pranshuparmar/neon-mayhem](https://github.com/pranshuparmar/neon-mayhem) | Apache 2.0 | Ramming, boxing in, roadblocks and spike strips, searching the last place you were seen, sirens with Web Audio, rooms you can walk into, thinning the crowd when frames are slow |
| [comanjoni/svrljig-auto-theft](https://github.com/comanjoni/svrljig-auto-theft) | MIT | Police reacting when someone is hit, saving in the browser |
| [swift502/Sketchbook](https://github.com/swift502/Sketchbook) | MIT | A separate setup for each vehicle, getting in and out |
| [Mugen87/yuka](https://github.com/Mugen87/yuka) | MIT | Pursuit steering for police cars |
| [2600th/Kinema](https://github.com/2600th/Kinema) | MIT | Vehicles built in code, game feel |
| [Faizankhan17623/OpenCity](https://github.com/Faizankhan17623/OpenCity) | No licence (ideas only) | Save slots on the start screen |

## Art direction

The look, Brick and Monsoon, is an original art direction drawn from Dhaka rickshaw painting and Bengal modernist brick architecture. The painted outline pass follows the depth edge technique Maxime Heckel describes for Moebius-style rendering. The car radio plays original music that the browser generates as you drive.
