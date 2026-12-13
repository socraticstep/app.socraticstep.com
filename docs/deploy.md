# Deploy and release

## Environments

| Environment | Address | Deploys from |
| --- | --- | --- |
| Production | https://play.socraticstep.com (and `/admin`) | `main` |
| Preview | a `*.vercel.app` address per push | any other branch |
| Old address | https://app.socraticstep.com | redirects to production with the same path (308) |

Vercel runs `npm ci` and `npm run build` and serves `dist/` with the functions in `api/`. Settings are in `vercel.json`: redirects, the `/admin` rewrite, security headers and cache rules (hashed `/assets/*` for a year, models and textures for a day with background refresh).

Previews use the production database. They are fine for checking the game, but anything you save there is real; use a test account.

## Release steps

1. Work on a branch. Every push runs CI and makes a preview.
2. When CI is green, open the preview and play: start a game, drive, open the phone, save, reload. Check the portal sign-in.
3. Bump the version in `src/shared/version.js` (`BUILD` and `BUILD_N`) and `package.json`, and add a section to `CHANGELOG.md`.
4. If the release has database changes, apply the migrations first (they must keep the live game working, see below), then merge.
5. Merge to `main`. Vercel promotes it to production in about a minute.
6. Check `https://play.socraticstep.com/api/health`: `build` shows the new version and `db.ok` is true. Watch the portal's Errors page for half an hour.

## Database changes and releases

The live game and the new one share one database during a release, and players keep old tabs open for hours. So:

- Add before you remove: new columns are nullable or have defaults; old columns stay until no build uses them.
- Never change what an existing function returns in a way the current build cannot read. Add a new function instead.
- Save format changes go through `sanitizeSave` and bump `SAVE_FORMAT` (see [saves.md](saves.md)).

## Rollback

The fastest rollback is in the staff portal: System > Deployments > Roll back (owners only), or Vercel's dashboard > Deployments > Instant Rollback. It swaps production to an earlier deployment in seconds. Database migrations are not rolled back with it, which is why they must stay compatible with the build before.

## Versioning

`v<N>` counts releases the players can see; `package.json` uses `<N>.<minor>.<patch>`. The game sends its build with statistics and error reports. Owners can set a minimum version in the portal's live tuning; older open tabs then ask the player to reload.
