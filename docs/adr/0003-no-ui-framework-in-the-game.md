# 0003: Plain DOM for the game interface

Date: 2026-12-13. Status: accepted.

## Context

The game's interface (status strip, phone apps, menus, tickets) updates every frame in places, alongside a WebGL scene that already uses most of the frame budget on phones.

## Decision

Keep the game interface in plain TypeScript and DOM, with no React, Vue or Svelte in the game loop. The staff portal may adopt a framework later if it grows, since it has no frame budget.

## Why

- A framework adds 40 to 140 KB and a reconciler that runs on the main thread the renderer needs.
- The interface is small and mostly imperative (show a ticket, update a speed); the DOM is enough.
- Mixing a framework's render cycle with the game loop is a common source of jank.

## Turned down

React Three Fiber: it would mean rewriting the engine as components, which is the rewrite [0002](0002-vite-and-typescript.md) avoids.
