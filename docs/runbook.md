# Runbook

What to check when something goes wrong, fastest first.

## The game does not load

1. `https://play.socraticstep.com/api/health`. No answer: Vercel is down or the domain broke; check https://www.vercel-status.com and the project's Domains page.
2. Answers but `build` is not the expected one: the last deploy failed. Vercel > Deployments shows the build log.
3. Portal > Errors: a spike of the same message since a release means the release broke it. Roll back (see [deploy.md](deploy.md)), then fix on a branch.
4. One player sees a flat page instead of the city: their browser could not start WebGL, so the game shows its fallback page. Ask them to turn on hardware acceleration or try another browser.

## Saves or sign-in fail

1. `api/health` shows `db.ok: false`: Supabase is down or paused. Check https://status.supabase.com and the project's dashboard.
2. Sign-in only: Supabase > Authentication > URL Configuration must list `https://play.socraticstep.com` and `https://play.socraticstep.com/admin` as redirect URLs; the Google and GitHub providers need their client ids set.
3. Players never lose progress from a cloud outage: saves are written to the browser first and synced later.

## Alerts

The `ops-alerts` cron job runs `ops_alert_check()` every 5 minutes. Portal > Alerts shows recent alerts and lets owners test a channel.

- No alerts arrive: Portal > Alerts > Test. If the test fails, the channel's link or key is wrong or revoked; add it again.
- Check the job: `select * from cron.job_run_details order by start_time desc limit 10;` in the SQL Editor.

## Slow frame rate reports

Portal > Performance groups frame rate by device class and build. A drop after a release points at the release. Settings > Screen in the game offers players battery saver and lower sharpness.

## Abuse

- A player cheating a leaderboard: Portal > Players > the player > hide their race times, or ban from leaderboards.
- Abusive feedback or names: rename the player, ban from cloud saves, or delete the feedback.
- Every staff action is written to the action log.

## Contacts and access

Owners are listed in Portal > Staff. Supabase, Vercel and the GitHub organisation are administered by the project owner.
