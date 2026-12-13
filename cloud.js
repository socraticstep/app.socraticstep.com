/* Stacks City cloud: Supabase sign-in, cloud save slots and race leaderboards.
   The game works the same without it: saves always stay in this browser first,
   and the cloud copy follows when a player is signed in.
   Only the publishable key is used here; row-level security in the database
   lets each player read and write only their own profile, saves and race times. */

export const SB_URL = 'https://phtxoqiumgrdwxfjiwsp.supabase.co';
export const SB_KEY = 'sb_publishable_Rv8StOyBFFyAIuGXFIQJwg_x6dI_-7Y';
const LIB = 'vendor/supabase.js'; // @supabase/supabase-js 2.120.0, MIT, served from this site

const C = {
  sb: null, state: 'off', user: null, profile: null, err: '', mailTo: '', lastSync: 0,
  conflicts: [], api: null, subs: new Set(), timers: {}, busy: false,
  news: [], maint: null, ban: null, open: { saves: true, boards: true }
};

const clean = s => String(s || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 18);
const emit = () => { for (const f of C.subs) try { f(view()) } catch (e) {} };

function view() {
  const u = C.user;
  return {
    state: C.state, err: C.err, mailTo: C.mailTo, lastSync: C.lastSync, busy: C.busy,
    signedIn: !!u, email: u ? (u.email || '') : '', provider: u ? ((u.app_metadata || {}).provider || 'email') : '',
    name: C.profile ? C.profile.display_name : '', conflicts: C.conflicts.slice(),
    news: C.news.slice(), maint: C.maint, ban: C.ban, canSave: canSave(), canPost: canPost()
  };
}

function loadLib() {
  if (window.supabase && window.supabase.createClient) return Promise.resolve(window.supabase);
  return new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = LIB; s.async = true;
    s.integrity = 'sha256-Qdi7c0qBLEG4dqVb60EP6Be185EO/6LAyuUZnv3R5HQ=';
    s.crossOrigin = 'anonymous';
    s.onload = () => window.supabase && window.supabase.createClient ? ok(window.supabase) : no(new Error('no client'));
    s.onerror = () => no(new Error('could not load'));
    document.head.append(s);
  });
}

function niceErr(e) {
  const m = String((e && (e.message || e.error_description || e.msg)) || e || '');
  if (/row-level security|violates row/i.test(m)) return 'The cloud is not taking changes right now. Your game still saves in this browser.';
  if (/rate limit|too many/i.test(m)) return 'Too many emails were sent just now. Wait a little and try again.';
  if (/provider is not enabled|Unsupported provider/i.test(m)) return 'That sign-in option is not switched on yet.';
  if (/token has expired|invalid/i.test(m) && /otp|token/i.test(m)) return 'That code did not work. It may have expired, so ask for a new email.';
  if (/Email address .* invalid|valid email/i.test(m)) return 'That email address does not look right.';
  if (/fetch|network|Failed to/i.test(m)) return 'The cloud cannot be reached right now. Your game still saves in this browser.';
  return m ? m.slice(0, 160) : 'Something went wrong.';
}

/* -------- notices from the staff: maintenance, announcements and this player's ban -------- */
const banLive = b => !!b && (!b.until || new Date(b.until) > new Date());
function canSave() { return C.open.saves && !(C.ban && C.ban.scope === 'full') }
function canPost() { return C.open.boards && !C.ban }

async function loadNotices() {
  if (!C.sb) return;
  try {
    const [s, a] = await Promise.all([
      C.sb.from('game_settings').select('key,value'),
      C.sb.from('announcements').select('id,title,body,kind,starts_at,ends_at').eq('active', true).order('starts_at', { ascending: false }).limit(8)
    ]);
    if (!s.error) {
      const st = {}; for (const r of s.data || []) st[r.key] = r.value || {};
      const m = st.maintenance || {};
      C.maint = m.on ? { on: true, message: String(m.message || '').slice(0, 200) } : null;
      C.open = { saves: !C.maint && !(st.cloud_saves && st.cloud_saves.on === false), boards: !C.maint && !(st.leaderboards && st.leaderboards.on === false) };
    }
    if (!a.error) {
      const now = Date.now();
      C.news = (a.data || []).filter(n => new Date(n.starts_at) <= now && (!n.ends_at || new Date(n.ends_at) > now))
        .slice(0, 3).map(n => ({ id: n.id, title: String(n.title || '').slice(0, 80), body: String(n.body || '').slice(0, 600), kind: n.kind }));
    }
    if (C.user) {
      const b = await C.sb.from('bans').select('scope,reason,until').eq('user_id', C.user.id).maybeSingle();
      if (!b.error) C.ban = banLive(b.data) ? { scope: b.data.scope, reason: String(b.data.reason || '').slice(0, 200), until: b.data.until } : null;
    } else C.ban = null;
  } catch (e) {}
  emit();
}

/* -------- start up -------- */
export async function initCloud(api) {
  C.api = api;
  if (C.state !== 'off') return view();
  C.state = 'loading'; emit();
  try {
    const lib = await loadLib();
    C.sb = lib.createClient(SB_URL, SB_KEY, {
      auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true, storageKey: 'stacks-city-auth' }
    });
  } catch (e) {
    C.state = 'unavailable'; C.err = 'The cloud could not be loaded. Your game still saves in this browser.'; emit(); return view();
  }
  const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1));
  const urlErr = q.get('error_description') || h.get('error_description');
  C.sb.auth.onAuthStateChange((ev, session) => {
    const was = C.user && C.user.id, now = session && session.user;
    C.user = now || null;
    C.state = now ? 'in' : 'out';
    if (now && was !== now.id) setTimeout(afterSignIn, 0);
    if (!now) { C.profile = null; C.conflicts = []; C.ban = null; }
    emit();
  });
  try {
    const { data } = await C.sb.auth.getSession();
    C.user = data && data.session ? data.session.user : null;
    C.state = C.user ? 'in' : 'out';
  } catch (e) { C.state = 'out'; }
  if (urlErr) C.err = 'Sign-in did not finish: ' + urlErr.slice(0, 140);
  if (q.has('code') || q.has('error') || h.has('access_token') || h.has('error')) {
    const u = new URL(location.href);
    for (const k of ['code', 'error', 'error_code', 'error_description', 'state']) u.searchParams.delete(k);
    history.replaceState(null, '', u.pathname + (u.search === '?' ? '' : u.search));
  }
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); else if (Date.now() - C.noticeAt > 120000) refreshNotices() });
  setInterval(() => { if (document.visibilityState === 'visible') refreshNotices() }, 300000);
  refreshNotices();
  addEventListener('pagehide', flush);
  emit();
  return view();
}

C.noticeAt = 0;
function refreshNotices() { C.noticeAt = Date.now(); return loadNotices() }
export { refreshNotices };

export const onCloud = f => { C.subs.add(f); f(view()); return () => C.subs.delete(f) };
export const cloudView = view;

/* -------- signing in and out -------- */
const back = () => location.origin + location.pathname;

export async function signInWith(provider) {
  if (!C.sb) return 'The cloud is not available right now.';
  C.err = ''; emit();
  const { error } = await C.sb.auth.signInWithOAuth({ provider, options: { redirectTo: back() } });
  if (error) { C.err = niceErr(error); emit(); return C.err }
  return '';
}

export async function emailLink(email) {
  if (!C.sb) return 'The cloud is not available right now.';
  email = String(email || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { C.err = 'That email address does not look right.'; emit(); return C.err }
  C.busy = true; C.err = ''; emit();
  const { error } = await C.sb.auth.signInWithOtp({ email, options: { emailRedirectTo: back(), shouldCreateUser: true } });
  C.busy = false;
  if (error) { C.err = niceErr(error); emit(); return C.err }
  C.mailTo = email; emit(); return '';
}

export async function emailCode(code) {
  if (!C.sb || !C.mailTo) return 'Ask for an email first.';
  code = String(code || '').replace(/\D/g, '');
  if (code.length < 6) { C.err = 'Type the code from the email.'; emit(); return C.err }
  C.busy = true; C.err = ''; emit();
  const { error } = await C.sb.auth.verifyOtp({ email: C.mailTo, token: code, type: 'email' });
  C.busy = false;
  if (error) { C.err = niceErr(error); emit(); return C.err }
  C.mailTo = ''; emit(); return '';
}

export function cancelEmail() { C.mailTo = ''; C.err = ''; emit() }

export async function signOut() {
  if (!C.sb) return;
  await flush();
  await C.sb.auth.signOut({ scope: 'local' });
  C.user = null; C.profile = null; C.conflicts = []; C.state = 'out'; emit();
}

/* -------- profile -------- */
async function loadProfile() {
  const { data, error } = await C.sb.from('profiles').select('display_name').eq('id', C.user.id).maybeSingle();
  if (error) throw error;
  if (data) { C.profile = data; return }
  const meta = C.user.user_metadata || {};
  const nm = clean(meta.full_name || meta.name || meta.user_name || (C.user.email || '').split('@')[0]) || 'Player';
  const ins = await C.sb.from('profiles').insert({ id: C.user.id, display_name: nm }).select('display_name').single();
  if (ins.error) throw ins.error;
  C.profile = ins.data;
}

export async function setName(n) {
  n = clean(n);
  if (!n) return 'Type a name first.';
  if (!C.user) return 'Sign in first.';
  const { data, error } = await C.sb.from('profiles').update({ display_name: n }).eq('id', C.user.id).select('display_name').single();
  if (error) return niceErr(error);
  C.profile = data;
  await C.sb.from('race_times').update({ player_name: n }).eq('user_id', C.user.id);
  emit(); return '';
}

/* -------- saves -------- */
async function afterSignIn() {
  try { await loadProfile() } catch (e) { C.err = niceErr(e) }
  await refreshNotices();
  emit();
  await syncAll();
}

function rowOf(i) {
  const a = C.api, s = a.exportSlot(i);
  if (!s) return null;
  return { user_id: C.user.id, slot: i, data: s.data, passport: s.passport, saved_at: Math.max(1, Math.round(s.at || Date.now())) };
}

/* what each slot looked like at the last sync, so a change on either side can be told apart */
const baseKey = () => 'stacks-cloud-base:' + C.user.id;
function bases() { try { return JSON.parse(localStorage.getItem(baseKey()) || '{}') || {} } catch (e) { return {} } }
function setBase(i, c, l) { const b = bases(); if (c == null) delete b[i]; else b[i] = { c, l }; try { localStorage.setItem(baseKey(), JSON.stringify(b)) } catch (e) {} }

async function pushSlot(i) {
  if (!C.user || !C.sb || !canSave()) return;
  const r = rowOf(i);
  if (!r) return;
  const { error } = await C.sb.from('saves').upsert(r, { onConflict: 'user_id,slot' });
  if (error) { C.err = niceErr(error); emit(); return }
  setBase(i, r.saved_at, r.saved_at);
  C.lastSync = Date.now(); C.err = ''; emit();
}

function pull(i, row) {
  if (!C.api.importSlot(i, row.data, row.passport)) return false;
  const loc = C.api.exportSlot(i);
  setBase(i, Number(row.saved_at), loc ? loc.at : 0);
  return true;
}

export async function syncAll() {
  if (!C.user || !C.sb) return;
  C.busy = true; emit();
  try {
    const { data, error } = await C.sb.from('saves').select('slot,data,passport,saved_at').eq('user_id', C.user.id);
    if (error) throw error;
    const cloud = {}; for (const r of data || []) cloud[r.slot] = r;
    const a = C.api, conf = [], B = bases();
    let reload = false;
    for (let i = 0; i < 3; i++) {
      const loc = a.exportSlot(i), cl = cloud[i], b = B[i];
      const lt = loc ? (loc.at || 0) : 0, ct = cl ? Number(cl.saved_at) || 0 : 0;
      const cChg = !!cl && (!b || b.c !== ct), lChg = !!loc && (!b || b.l !== lt);
      let act = '';
      if (cl && !loc) act = 'pull';
      else if (loc && !cl) act = 'push';
      else if (cl && loc) {
        if (cChg && !lChg) act = 'pull';
        else if (lChg && !cChg) act = 'push';
        else if (cChg && lChg) act = (i === a.slot() && a.playing()) ? 'ask' : (ct > lt ? 'pull' : 'push');
      }
      if (act === 'pull' && loc && i === a.slot() && a.playing()) act = 'ask';
      if (act === 'ask') conf.push({ slot: i, name: String(cl.data.name || 'You').slice(0, 18), day: ((cl.data.day | 0) + 1), cr: cl.data.cr | 0, at: ct });
      else if (act === 'pull') { if (pull(i, cl) && i === a.slot()) reload = true }
      else if (act === 'push') await pushSlot(i);
    }
    C.conflicts = conf;
    if (reload) a.reloadSlot();
    await pushRaces();
    C.lastSync = Date.now(); C.err = '';
  } catch (e) { C.err = niceErr(e) }
  C.busy = false; emit();
}

export async function keepCloud(i) {
  const c = C.conflicts.find(x => x.slot === i); if (!c || !C.user) return;
  const { data, error } = await C.sb.from('saves').select('data,passport,saved_at').eq('user_id', C.user.id).eq('slot', i).maybeSingle();
  if (error || !data) { C.err = niceErr(error || 'That cloud save is gone.'); emit(); return }
  if (pull(i, data) && i === C.api.slot()) C.api.reloadSlot();
  C.conflicts = C.conflicts.filter(x => x.slot !== i); emit();
}

export async function keepLocal(i) {
  C.conflicts = C.conflicts.filter(x => x.slot !== i); emit();
  await pushSlot(i);
}

/* called by the game every time it saves; uploads a few seconds later */
export function saved(i) {
  if (!C.user || C.conflicts.some(c => c.slot === i)) return;
  clearTimeout(C.timers[i]);
  C.timers[i] = setTimeout(() => { delete C.timers[i]; pushSlot(i) }, 4000);
}

export async function flush() {
  const ids = Object.keys(C.timers).map(Number);
  for (const i of ids) { clearTimeout(C.timers[i]); delete C.timers[i] }
  for (const i of ids) await pushSlot(i);
}

export async function deleted(i) {
  clearTimeout(C.timers[i]); delete C.timers[i];
  if (!C.user || !C.sb) return;
  const { error } = await C.sb.from('saves').delete().eq('user_id', C.user.id).eq('slot', i);
  if (error) { C.err = niceErr(error); emit(); return }
  setBase(i, null);
}

/* -------- race leaderboards -------- */
async function postTime(race, sec, medal) {
  if (!C.user || !C.sb || !(sec > 0) || !canPost()) return false;
  const name = (C.profile && C.profile.display_name) || 'Player';
  const { error } = await C.sb.from('race_times').upsert(
    { user_id: C.user.id, race_id: race, best_ms: Math.round(sec * 1000), medal: medal | 0, player_name: name },
    { onConflict: 'user_id,race_id' });
  if (error) { if (!/too fast/i.test(error.message || '')) { C.err = niceErr(error); emit() } return false }
  return true;
}

async function pushRaces() {
  const best = C.api.raceBests();
  for (const k of Object.keys(best)) await postTime(+k, best[k].best, best[k].m);
}

export async function raced(race, sec, medal) { return postTime(race, sec, medal) }

export async function board(race, n = 10) {
  if (!C.sb) return { ok: false, rows: [], me: null };
  const { data, error } = await C.sb.from('race_times').select('user_id,player_name,best_ms,medal')
    .eq('race_id', race).order('best_ms', { ascending: true }).order('updated_at', { ascending: true }).limit(n);
  if (error) return { ok: false, rows: [], me: null, err: niceErr(error) };
  let me = null;
  if (C.user) {
    const mine = await C.sb.from('race_times').select('best_ms,medal').eq('race_id', race).eq('user_id', C.user.id).maybeSingle();
    if (mine.data) {
      const ahead = await C.sb.from('race_times').select('user_id', { count: 'exact', head: true }).eq('race_id', race).lt('best_ms', mine.data.best_ms);
      me = { best_ms: mine.data.best_ms, medal: mine.data.medal, rank: (ahead.count || 0) + 1 };
    }
  }
  return { ok: true, me, rows: (data || []).map(r => ({ name: r.player_name, ms: r.best_ms, medal: r.medal, me: !!(C.user && r.user_id === C.user.id) })) };
}

/* -------- leaving -------- */
export async function deleteCloudData() {
  if (!C.user) return 'Sign in first.';
  const id = C.user.id;
  const a = await C.sb.from('saves').delete().eq('user_id', id);
  const b = await C.sb.from('race_times').delete().eq('user_id', id);
  if (a.error || b.error) return niceErr(a.error || b.error);
  try { localStorage.removeItem(baseKey()) } catch (e) {}
  return '';
}

export async function deleteAccount() {
  if (!C.user) return 'Sign in first.';
  const { error } = await C.sb.rpc('delete_my_account');
  if (error) return niceErr(error);
  await C.sb.auth.signOut({ scope: 'local' });
  C.user = null; C.profile = null; C.conflicts = []; C.state = 'out'; emit();
  return '';
}
