# Credits and licences

Stacks City is an original game. Its design, names, map and art direction were made for it. This file lists the third-party work it uses or learned from.

## Bundled in this repository

| Work | Where | Licence |
| --- | --- | --- |
| [Microsoft Rocketbox avatars](https://github.com/microsoft/Microsoft-Rocketbox) | `people/p*`, `people/q*` (26 avatars: 10 adults in street clothes, 14 work outfits, 2 children; converted to glTF, weapons removed, textures packed into one image each) | MIT, see `people/LICENSE.txt` |
| [Microsoft Rocketbox animations](https://github.com/microsoft/Microsoft-Rocketbox/tree/master/Assets/Animations) | `people/anim_m.js`, `people/anim_f.js` (15 motion-capture clips per gender, resampled and packed) | MIT, see `people/LICENSE.txt` |
| Rocketbox preview renders | `people/face/` (portraits cropped for the character screen) | MIT, see `people/LICENSE.txt` |
| Vehicles built for this game | `vehicles/fleet.bin` and the textures in `vehicles/` (23 cars, city EVs, robotaxis, vans, trucks, service vehicles, a bus, a digger, motorbikes and an e-bike, all modelled in code by `tools/vehicles`) | Part of the game, see `vehicles/LICENSE.txt` |
| [Inter](https://github.com/rsms/inter) by Rasmus Andersson | Lettering on number plates and liveries, drawn into `vehicles/atlas.png` | SIL Open Font License 1.1 |
| [ez-tree](https://github.com/dgreenheck/ez-tree) leaf images by Daniel Greenheck | `town/leaves.webp` (oak, ash and aspen sprigs, recoloured and packed with leaves painted for the game) | MIT, see `town/LICENSE.txt` |
| [Poly Haven](https://polyhaven.com) bark textures, as shipped with ez-tree | `town/bark_o*`, `town/bark_w*` (brown and willow bark, resized) | CC0 1.0, see `town/LICENSE.txt` |
| [supabase-js](https://github.com/supabase/supabase-js) 2.120.0 by Supabase | npm package `@supabase/supabase-js`, bundled into the game and portal by Vite (unchanged), used for sign-in, cloud saves and leaderboards | MIT, see `public/licenses/supabase-js.txt` |
| Trees built for this game | `town/veg.bin` (rain tree, mahogany, mango, flame tree, coconut and areca palms, banana, shrubs) and `town/bark_p*` | Part of the game |

### Why the trees were built for the game

The city is planted with warm-climate street trees: rain trees, mahogany, mango, flame trees, coconut and areca palms and banana plants. Free tree packs with a clear licence (Quaternius and Kenney nature kits, CC0) are stylised low-poly and almost all temperate, and model sites rarely confirm the licence on the source page. So the game builds its own trees from one script, following the branch-and-leaf-card approach of ez-tree (MIT), with leaf images from ez-tree and CC0 bark from Poly Haven. Each tree has a detailed near version that sways in the wind and a light far version, so the whole town can be planted. Facade details (aluminium sunshades, glass balconies, rooftop plant rooms, backlit shop signs) and street items (granite kerbs, foot overbridges, LED street lights, benches, bins, bike lanes and road markings) are drawn in code to match the Meridian look.

### Why the vehicles were built in code

The city needed every kind of vehicle in one realistic style, with real glass, a cabin you can see into, working lamps, alloy wheels and liveries, under a licence that allows a public repository and commercial use, and with no real brands. Free kits were either stylised (Kenney Car Kit and Quaternius vehicle packs, CC0) or had unclear licences or real brands (most model sites). So every vehicle is modelled by the scripts in `tools/vehicles`: bodies are lofted from cross sections, cut with shut lines and given glass, seats, dashboards, mirrors, plates and wheels, then packed into one file that the whole fleet shares. Earlier versions used the Kenney Car Kit (CC0); none of it remains.

### Why Rocketbox

The game needed realistic people that can live in a public repository and a commercial product. Microsoft Rocketbox is the one free set that has all of it: 115 photo-textured, rigged humans with real work outfits, one shared skeleton for all of them, hundreds of motion-capture clips on that skeleton, and the MIT licence. Sets that were looked at and left out: Quaternius and Kenney characters (CC0, but stylised low-poly), KayKit (fantasy, stylised), Mixamo (its characters and animations can't be shared as raw files in a public repository), MakeHuman exports (CC0 bodies but no animation and a different rig), CMU motion capture (unclear terms for repackaging) and SMPL bodies (non-commercial licence).

## Loaded at runtime (not bundled)

| Work | Source | Licence |
| --- | --- | --- |
| [Three.js](https://github.com/mrdoob/three.js) 0.186.0 | npm package `three`, bundled by Vite | MIT, see `public/licenses/three.txt` |
| [Schibsted Grotesk](https://github.com/schibsted/schibsted-grotesk) by Schibsted | Google Fonts | SIL Open Font License 1.1 |

## Projects studied for techniques

These open-source projects taught techniques used in the game. No code was copied from them.

| Project | Licence | What it taught |
| --- | --- | --- |
| [bridge-mind/leonida](https://github.com/bridge-mind/leonida) | MIT | Route finding on the road network, chase levels, enterable homes, saving each part of the game |
| [appleweiping/overdrive-city](https://github.com/appleweiping/overdrive-city) | MIT | Line of sight checks, heat that drops only out of sight, getting caught when stopped next to an officer |
| [pranshuparmar/neon-mayhem](https://github.com/pranshuparmar/neon-mayhem) | Apache 2.0 | Ramming, boxing in, roadblocks and spike strips, searching the last place you were seen, sirens with Web Audio, rooms you can walk into, thinning the crowd when frames are slow |
| [comanjoni/svrljig-auto-theft](https://github.com/comanjoni/svrljig-auto-theft) | MIT | Police reacting when someone is hit, saving in the browser |
| [dgreenheck/ez-tree](https://github.com/dgreenheck/ez-tree) | MIT | Building branches as tubes with child branches along them, leaf cards on twigs, near and far versions of a tree |
| [swift502/Sketchbook](https://github.com/swift502/Sketchbook) | MIT | A separate setup for each vehicle, getting in and out |
| [Mugen87/yuka](https://github.com/Mugen87/yuka) | MIT | Pursuit steering for police cars |
| [2600th/Kinema](https://github.com/2600th/Kinema) | MIT | Vehicles built in code, game feel |
| [Faizankhan17623/OpenCity](https://github.com/Faizankhan17623/OpenCity) | No licence (ideas only) | Save slots on the start screen |
| [volkhin/RoadTrafficSimulator](https://github.com/volkhin/RoadTrafficSimulator) | MIT | Lanes as a graph of junctions, curved turns through a junction, signals per direction |
| [traffic-simulation.de](https://traffic-simulation.de/) by Martin Treiber | Ideas only | Car following with a safe gap and smooth braking, as in the Intelligent Driver Model |

## Art direction

The look, Meridian, is an original art direction for a futuristic international city: glass, aluminium and pale concrete towers, granite kerbs, coloured bike lanes and warm LED street light, with graphite glass menus and a single teal accent. Real cities were used only as a bar for realism; nothing was copied from any game or place. Wet road reflections use the planar mirror method with an oblique near clipping plane described by Eric Lengyel, the same idea as three.js's Reflector (MIT); the shader that smears them into streaks and puddles was written for the game. The painted outline pass follows the depth edge technique Maxime Heckel describes for Moebius-style rendering. The car radio plays original music that the browser generates as you drive.
