# Vehicle generator

These scripts build `public/vehicles/fleet.bin` and its textures (`atlas.png`, `paint.png`, `orm.png`, `lights.png`). Every vehicle in Stacks City is modelled here in code: bodies are lofted from cross sections along the car, cut with shut lines, and given glass, a cabin with seats and a dashboard, lamps, plates, mirrors and wheels with tyres and rims.

You only need this to change the vehicles; the game itself loads the finished files.

## What it needs

- Node 20 or later with `three@0.186.0` and `three-mesh-bvh@0.9.1` (MIT) installed next to the scripts (`npm i three@0.186.0 three-mesh-bvh@0.9.1`).
- Python 3 with Pillow (built with libraqm) and NumPy.
- The Inter font files from `@fontsource/inter` (SIL Open Font License); set `INTER_DIR` to the folder holding `inter-latin-700-normal.woff` and friends.

## Build

```sh
mkdir -p out
OUT=out INTER_DIR=path/to/inter/files python3 tex.py   # textures and out/atlas.json
OUT=out node gen.mjs --out                             # out/fleet.bin
cp out/fleet.bin out/atlas.png out/paint.png out/orm.png out/lights.png ../../public/vehicles/
```

`node gen.mjs --dump sedan taxi` writes one JSON file per model, and `OUT=out python3 sheet.py sedan,taxi out/sheet.png fq,rq,s` draws a contact sheet of them with a small software renderer, for checking shapes without a browser.

## Files

- `lib.mjs`: the building blocks (lofted bodies, panels, decals, wheels, riders) and the packer.
- `cars.mjs`: car bodies and their details.
- `heavy.mjs`: cab-over trucks, the bus, the fire engine, the wheel loader and two-wheelers.
- `fleet.mjs`: the 23 models and their proportions.
- `gen.mjs`: writes `fleet.bin`.
- `tex.py`: draws the textures. `render.py` and `sheet.py`: preview renders.
