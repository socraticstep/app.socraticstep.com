# 0001: Keep Three.js as the engine

Date: 2026-12-13. Status: accepted.

## Context

The game is an open city with procedural buildings, about 120 vehicles, skinned people, transit and weather, delivered by a link with no install. The options were Three.js (current), Babylon.js, PlayCanvas, a WebGPU-first engine, or a native engine exported to WebAssembly (Unity, Godot, Bevy).

## Decision

Keep Three.js, pinned to an exact version and bundled from npm instead of a CDN.

## Why

- The whole city, vehicle fleet generator and people pipeline are already written against it; a port would cost months and change how the game looks.
- It is the smallest of the full engines (about 209 KB gzipped here) and loads fast on phones. Unity and Godot web exports start at several megabytes and load slowly on mid-range phones.
- It has a WebGPU renderer, so moving to WebGPU later is a renderer change, not a rewrite.
- Bundling from npm removes the run-time dependency on jsDelivr and lets the build hash and cache it.

## Turned down

- Babylon.js: comparable, but a full port for no gain the players would notice.
- Native engines to WebAssembly: large downloads, weak on phones, and the city generator would have to be rewritten.
- A physics engine (Rapier, Cannon): the arcade driving model is tuned for feel and costs little; a rigid-body engine would make cars harder to drive and cost frame time on phones. Revisit if the game needs stacking or ragdolls.
