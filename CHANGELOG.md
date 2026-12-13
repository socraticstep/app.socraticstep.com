# Changelog

Player-visible changes and anything that affects running the game. Versions match `src/shared/version.js`.

## v39 (unreleased)

Production architecture. The game plays the same; how it is built, tested and shipped changed.

- Built with Vite and TypeScript. The single 740 KB page became a small shell plus hashed bundles: Three.js and supabase-js load once and stay cached between game updates; the motion-capture packs, 3D people, cloud code and portal load only when needed.
- Three.js 0.186.0 and supabase-js come from npm instead of a CDN and a vendored copy.
- 3D people are served as binary GLB files instead of base64 in JavaScript, about a quarter smaller.
- Typed and tested modules for the save format, render sharpness, and fines and licence points.
- Saves keep the volume and the Screen settings (sharpness, frame rate, crash buzz) through cloud copies and export codes. Save format 16; format 15 saves still import.
- Server functions are TypeScript.
- Tests: unit tests, a boot test that runs the real engine, and browser tests on desktop and phone sizes in GitHub Actions.
- Every database change is in `supabase/migrations`, with generated database types.
- Docs: architecture, decisions, setup, deploy and release, runbook, security, saves.
- `Strict-Transport-Security` and `Permissions-Policy` headers; long-term caching for hashed bundles.

Fixed

- The crowd of people walking around town did not draw: its shader was written for an older Three.js color slot, and browsers rejected it; it also used 17 vertex inputs where browsers allow 16, now 15. Found by the new browser tests.
- Shader errors in error reports now include the compiler's message.

## v38

Every device: safe areas, bottom sheets on phones, larger touch targets, Settings > Screen, add to home screen.

## Earlier

Features from v13 to v37 are described in `docs/features.md`; the git history has the detail.
