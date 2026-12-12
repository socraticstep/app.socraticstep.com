# Credits and licences

Stacks City is an original game. Its design, names, map and art direction were made for it. This file lists the third-party work it uses or learned from.

## Bundled in this repository

| Work | Where | Licence |
| --- | --- | --- |
| [Microsoft Rocketbox avatars](https://github.com/microsoft/Microsoft-Rocketbox) | `people/p*`, `people/q*` (26 avatars: 10 adults in street clothes, 14 work outfits, 2 children; converted to glTF, weapons removed, textures packed into one image each) | MIT, see `people/LICENSE.txt` |
| [Microsoft Rocketbox animations](https://github.com/microsoft/Microsoft-Rocketbox/tree/master/Assets/Animations) | `people/anim_m.js`, `people/anim_f.js` (15 motion-capture clips per gender, resampled and packed) | MIT, see `people/LICENSE.txt` |
| Rocketbox preview renders | `people/face/` (portraits cropped for the character screen) | MIT, see `people/LICENSE.txt` |
| [Kenney Car Kit](https://kenney.nl/assets/car-kit) | `vehicles/fleet.bin` (17 cars, vans, trucks and service vehicles, reshaped to real proportions with new textures) | CC0 1.0, see `vehicles/LICENSE.txt` |
| Vehicles built for this game | `vehicles/fleet.bin` (CNG auto-rickshaw, cycle rickshaw, two motorbikes, city bus) and the textures in `vehicles/` | Part of the game |
| [ez-tree](https://github.com/dgreenheck/ez-tree) leaf images by Daniel Greenheck | `town/leaves.webp` (oak, ash and aspen sprigs, recoloured and packed with leaves painted for the game) | MIT, see `town/LICENSE.txt` |
| [Poly Haven](https://polyhaven.com) bark textures, as shipped with ez-tree | `town/bark_o*`, `town/bark_w*` (brown and willow bark, resized) | CC0 1.0, see `town/LICENSE.txt` |
| Trees built for this game | `town/veg.bin` (rain tree, mahogany, mango, flame tree, coconut and areca palms, banana, shrubs) and `town/bark_p*` | Part of the game |

### Why the trees were built for the game

A Bengal street needs rain trees, mahogany, mango, flame trees, coconut and areca palms and banana plants. Free tree packs with a clear licence (Quaternius and Kenney nature kits, CC0) are stylised low-poly and almost all temperate, and model sites rarely confirm the licence on the source page. So the game builds its own trees from one script, following the branch-and-leaf-card approach of ez-tree (MIT), with leaf images from ez-tree and CC0 bark from Poly Haven. Each tree has a detailed near version that sways in the wind and a light far version, so the whole town can be planted. Facade details (balconies, window grills, sunshades, AC units, washing lines, roof water tanks, shop signs) and street items (kerbs, foot overbridges, electric poles with wires, benches, bins and road markings) are drawn in code to match the Brick and Monsoon look.

### Why the Kenney Car Kit

The city needed every kind of vehicle in one consistent style, with a licence that allows a public repository and commercial use and no real brands. The Kenney Car Kit is CC0, covers cars, taxis, vans, delivery trucks, pickups, a garbage truck, a fire engine, an ambulance and a police car, and shares one texture across all of them, so the whole fleet draws in a few calls. Its models were stretched to real sizes and given new materials. Nothing free covered the vehicles of a Bengal street, so the CNG autos, cycle rickshaws, motorbikes and the city bus were built for the game. Left out: Quaternius vehicle packs (CC0, but too few service vehicles), rickshaw and CNG models on model sites (licence or author could not be confirmed on the source page), and kits with real brands and logos.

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
| [dgreenheck/ez-tree](https://github.com/dgreenheck/ez-tree) | MIT | Building branches as tubes with child branches along them, leaf cards on twigs, near and far versions of a tree |
| [swift502/Sketchbook](https://github.com/swift502/Sketchbook) | MIT | A separate setup for each vehicle, getting in and out |
| [Mugen87/yuka](https://github.com/Mugen87/yuka) | MIT | Pursuit steering for police cars |
| [2600th/Kinema](https://github.com/2600th/Kinema) | MIT | Vehicles built in code, game feel |
| [Faizankhan17623/OpenCity](https://github.com/Faizankhan17623/OpenCity) | No licence (ideas only) | Save slots on the start screen |
| [volkhin/RoadTrafficSimulator](https://github.com/volkhin/RoadTrafficSimulator) | MIT | Lanes as a graph of junctions, curved turns through a junction, signals per direction |
| [traffic-simulation.de](https://traffic-simulation.de/) by Martin Treiber | Ideas only | Car following with a safe gap and smooth braking, as in the Intelligent Driver Model |

## Art direction

The look, Brick and Monsoon, is an original art direction drawn from Dhaka rickshaw painting and Bengal modernist brick architecture. The painted outline pass follows the depth edge technique Maxime Heckel describes for Moebius-style rendering. The car radio plays original music that the browser generates as you drive.
