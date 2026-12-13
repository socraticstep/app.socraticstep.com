# 0005: Vitest, a jsdom boot test and Playwright

Date: 2026-12-13. Status: accepted.

## Decision

Three layers, all run in GitHub Actions on every push:

1. **Unit tests** (Vitest, Node): every typed module, fast, no browser.
2. **Boot smoke test** (Vitest, jsdom): runs the real engine with a stand-in WebGL renderer, builds the city, loads the 3D people, starts a game, buys a car and round-trips a save. Catches wiring mistakes in seconds without a GPU.
3. **Browser tests** (Playwright, Chromium with SwiftShader WebGL): loads the built site on desktop and phone sizes, starts a game, checks for console errors and keeps screenshots as build artefacts. Also opens the staff portal sign-in.

## Why

Most regressions in this game have been wiring problems (a renamed function, a missing asset path) that a boot test finds at once, and layout problems that only a real browser shows. Pixel-perfect screenshot comparison is left out for now because WebGL output varies between GPU drivers.
