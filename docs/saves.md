# Saves

## Where saves live

- **Browser:** three slots in `localStorage` under `stacks-city`, `stacks-city-1` and `stacks-city-2`. Always written first, so the game works offline.
- **Cloud:** when signed in, each slot is copied to `saves` a few seconds after it changes. If another device saved more recently, the game asks which copy to keep.
- **Export code:** a slot can be copied as text (`SC1.` and base64 of the envelope below) and imported on another device.

## Format

```json
{ "app": "stacks-city", "v": 16, "at": 1765600000000, "stats": { "...": "..." }, "passport": [0, 3] }
```

`stats` holds the game state: credits, cars, homes, character and look, licence points and log, goals, race medals, car damage, settings and the rest. The full list of fields and their limits is the `SaveData` type and `SETTING_RANGES` in `src/game/save/schema.ts`.

## Rules

Every save from storage, the cloud or a pasted code is untrusted. `sanitizeSave` keeps only known fields, clamps numbers to their ranges, drops ids the game does not know (cars, homes, characters, looks, goals) and strips markup from names. `parseSave` never throws; a broken code returns `{ ok: false }`.

When you change what a save holds:

1. Add the field to `SaveData` and to `sanitizeSave`, with its range.
2. Bump `SAVE_FORMAT` and add a line to the format history at the top of `schema.ts`.
3. Older formats must still import: add a unit test that imports a save in the previous format.
4. Never rename or reuse a field. Old builds still running in open tabs, and old cloud copies, keep the old meaning.

## History

| Format | Builds | Change |
| --- | --- | --- |
| 15 | v15 to v38 | First versioned format |
| 16 | v39 | Keeps the volume and the Screen settings (sharpness, frame rate, crash buzz) through cloud copies and export codes |
