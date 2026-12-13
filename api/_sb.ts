/* Shared by the staff functions: the Supabase project and a check that the caller is on the staff.
   Only the publishable key is here; the caller's own sign-in token decides what the database allows. */
import type { Req, Res } from './_http.js';

export const SB_URL = process.env.SUPABASE_URL || 'https://phtxoqiumgrdwxfjiwsp.supabase.co';
export const SB_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_Rv8StOyBFFyAIuGXFIQJwg_x6dI_-7Y';

export interface Staff {
  owner: boolean;
  note(action: string, detail: Record<string, unknown>): Promise<unknown>;
}

export async function staffOf(req: Req): Promise<Staff | null> {
  const auth = String(req.headers.authorization || '');
  if (!/^Bearer [A-Za-z0-9._-]{20,4096}$/.test(auth)) return null;
  const call = (fn: string, body: Record<string, unknown> = {}): Promise<unknown> =>
    fetch(`${SB_URL}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: { apikey: SB_KEY, Authorization: auth, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5000)
    })
      .then(r => (r.ok ? r.json() : false))
      .catch(() => false);
  const [admin, owner] = await Promise.all([call('is_admin'), call('is_owner')]);
  if (admin !== true) return null;
  return { owner: owner === true, note: (action, detail) => call('ops_note', { p_action: action, p_detail: detail }) };
}

export function send(res: Res, code: number, body: unknown): void {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.status(code).json(body);
}
