/* Staff only: hosting facts from Vercel for the staff portal (deployments and Web Analytics),
   and rolling production back to an earlier deployment (owners only).
   Needs a Vercel access token in the VERCEL_TOKEN environment variable of this project.
   The token stays on the server; the browser only sends the staff member's Supabase sign-in. */
import { staffOf, send } from './_sb.js';
import type { Req, Res } from './_http.js';

/* Vercel's REST answers are read loosely: only the fields used below are touched, each with a fallback. */
/* eslint-disable @typescript-eslint/no-explicit-any */
type Json = any;
type Result = { ok: true; v: Json } | { ok: false; err: string };

const PROJECT = process.env.VERCEL_PROJECT_ID || 'prj_jReAtq3CMSHt3WpYsgemelkfRgTv';
const TEAM = 'team_mfGjwuEJctq8DTrMizOrUfZH';
const API = 'https://api.vercel.com';

async function vc(
  path: string,
  q: Record<string, string | number | Array<string | number>> = {},
  method = 'GET'
): Promise<Json> {
  const u = new URL(API + path);
  u.searchParams.set('teamId', TEAM);
  for (const [k, v] of Object.entries(q))
    for (const x of ([] as Array<string | number>).concat(v)) u.searchParams.append(k, String(x));
  const r = await fetch(u, {
    method,
    headers: { Authorization: `Bearer ${process.env.VERCEL_TOKEN}`, 'Content-Type': 'application/json' },
    body: method === 'GET' ? undefined : '{}',
    signal: AbortSignal.timeout(8000)
  });
  const j: Json = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = Object.assign(new Error((j.error && j.error.message) || `Vercel answered ${r.status}`), {
      status: r.status
    });
    throw e;
  }
  return j;
}
const safe = (p: Promise<Json>): Promise<Result> =>
  p.then(
    v => ({ ok: true as const, v }),
    (e: Json) => ({ ok: false as const, err: String(e.message || e).slice(0, 160) })
  );

async function overview(days: number): Promise<Json> {
  const until = new Date(),
    since = new Date(until.getTime() - days * 864e5);
  const span = { projectId: PROJECT, since: since.toISOString(), until: until.toISOString() };
  const agg = (by: string, limit = 8) => vc('/v1/query/web-analytics/visits/aggregate', { ...span, by, limit });
  const [deps, proj, count, day, paths, refs, countries, devices, browsers, oses] = await Promise.all([
    safe(vc('/v6/deployments', { projectId: PROJECT, limit: 15 })),
    safe(vc(`/v9/projects/${PROJECT}`)),
    safe(vc('/v1/query/web-analytics/visits/count', span)),
    safe(agg('day', 100)),
    safe(agg('requestPath')),
    safe(agg('referrerHostname')),
    safe(agg('country')),
    safe(agg('deviceType')),
    safe(agg('browserName')),
    safe(agg('osName'))
  ]);
  const live: string = proj.ok ? ((proj.v.targets || {}).production || {}).id || '' : '';
  const out: Json = {
    configured: true,
    days,
    live,
    deployments: deps.ok
      ? (deps.v.deployments || []).map((d: Json) => {
          const m = d.meta || {};
          return {
            id: d.uid,
            url: d.url,
            state: d.readyState || d.state,
            target: d.target || 'preview',
            created: d.created || d.createdAt,
            sha: String(m.githubCommitSha || '').slice(0, 7),
            msg: String(m.githubCommitMessage || '')
              .split('\n')[0]
              ?.slice(0, 120),
            ref: m.githubCommitRef || '',
            by: (d.creator && d.creator.username) || ''
          };
        })
      : [],
    errors: {}
  };
  if (!deps.ok) out.errors.deployments = deps.err;
  const rows = (r: Result) => (r.ok ? r.v.data || [] : null);
  out.analytics = {
    total: count.ok ? count.v.data || {} : null,
    day: rows(day),
    paths: rows(paths),
    refs: rows(refs),
    countries: rows(countries),
    devices: rows(devices),
    browsers: rows(browsers),
    os: rows(oses)
  };
  for (const [k, r] of Object.entries({ count, day, paths, refs, countries, devices, browsers, oses }))
    if (!r.ok) out.errors[k] = r.err;
  return out;
}

export default async function handler(req: Req, res: Res): Promise<void> {
  const who = await staffOf(req);
  if (!who) return send(res, 403, { error: 'Sign in with a staff account.' });
  if (!process.env.VERCEL_TOKEN) {
    console.log(JSON.stringify({ at: 'vercel-panel', configured: false }));
    return send(res, 200, { configured: false });
  }
  const u = new URL(req.url, 'http://x');
  try {
    if (req.method === 'GET') {
      const days = Math.min(90, Math.max(1, parseInt(u.searchParams.get('days') || '30', 10) || 30));
      const out = await overview(days);
      // one line per visit for the runtime logs: which parts worked, never the token or any figure
      console.log(
        JSON.stringify({
          at: 'vercel-panel',
          days,
          owner: who.owner,
          deployments: out.deployments.length,
          live: !!out.live,
          failed: out.errors
        })
      );
      return send(res, 200, out);
    }
    if (req.method === 'POST' && u.searchParams.get('do') === 'rollback') {
      if (!who.owner) return send(res, 403, { error: 'Only owners can roll back.' });
      const id = String(u.searchParams.get('id') || '');
      if (!/^dpl_[A-Za-z0-9]{8,40}$/.test(id))
        return send(res, 400, { error: 'That deployment id does not look right.' });
      await vc(`/v1/projects/${PROJECT}/rollback/${id}`, { description: 'Rolled back from the staff portal' }, 'POST');
      await who.note('ops.rollback', { deployment: id });
      return send(res, 200, { ok: true });
    }
    return send(res, 405, { error: 'Not supported.' });
  } catch (err) {
    const e = err as Json;
    console.error(
      JSON.stringify({ at: 'vercel-panel', error: String(e.message || e).slice(0, 200), status: e.status || 0 })
    );
    return send(res, e.status === 403 || e.status === 401 ? 502 : 500, { error: String(e.message || e).slice(0, 200) });
  }
}
