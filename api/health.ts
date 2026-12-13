/* Public health check: which build is live and whether the database answers. No secrets. */
import { SB_URL, SB_KEY, send } from './_sb.js';
import type { Req, Res } from './_http.js';
import { BUILD } from '../src/shared/version.js';

export default async function handler(_req: Req, res: Res): Promise<void> {
  const t0 = Date.now();
  let db = { ok: false, ms: 0 };
  try {
    const r = await fetch(`${SB_URL}/rest/v1/game_settings?select=key&limit=1`, {
      headers: { apikey: SB_KEY },
      signal: AbortSignal.timeout(4000)
    });
    db = { ok: r.ok, ms: Date.now() - t0 };
  } catch {
    db = { ok: false, ms: Date.now() - t0 };
  }
  const env = process.env;
  send(res, 200, {
    ok: db.ok,
    build: BUILD,
    commit: String(env.VERCEL_GIT_COMMIT_SHA || '').slice(0, 7),
    message:
      String(env.VERCEL_GIT_COMMIT_MESSAGE || '')
        .split('\n')[0]
        ?.slice(0, 120) ?? '',
    branch: String(env.VERCEL_GIT_COMMIT_REF || '').slice(0, 60),
    env: env.VERCEL_ENV || 'local',
    region: env.VERCEL_REGION || '',
    deployment: String(env.VERCEL_DEPLOYMENT_ID || '').slice(0, 40),
    db,
    at: new Date().toISOString()
  });
}
