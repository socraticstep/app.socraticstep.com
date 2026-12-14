// @ts-nocheck
/* Staff portal for Stacks City. Every rule lives in the database: this page only
   asks, and row-level security decides. A player who is not on the staff sees
   nothing here, whatever they change in this page. */
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL as SB_URL, SUPABASE_KEY as SB_KEY } from '../shared/config';
const app = document.getElementById('app');
const S = { sb: null, user: null, role: '', mailTo: '', names: new Map(), races: [] };
const SECTIONS = [['overview', 'Overview'], ['analytics', 'Analytics'], ['perf', 'Performance'], ['funnel', 'First visit'], ['retention', 'Retention'], ['economy', 'Economy'], ['map', 'City map'], ['players', 'Players'], ['boards', 'Leaderboards'], ['bans', 'Bans'], ['errors', 'Errors'], ['feedback', 'Feedback'], ['news', 'Announcements'], ['gifts', 'Gifts'], ['settings', 'Settings'], ['system', 'System'], ['alerts', 'Alerts'], ['staff', 'Staff'], ['log', 'Log']];
const MED = ['', 'Bronze', 'Silver', 'Gold'];

/* ---------- small helpers ---------- */
function el(tag, props, ...kids) {
  const e = document.createElement(tag);
  if (props) for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'on') e.addEventListener('click', v);
    else if (k === 'text') e.textContent = v;
    else if (k in e && k !== 'list') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c instanceof Node ? c : String(c));
  return e;
}
const btn = (text, on, cls, dis) => el('button', { type: 'button', className: cls || '', text, on, disabled: !!dis });
const tag = (text, cls) => el('span', { className: 'tag ' + (cls || ''), text });
const msgEl = () => el('p', { className: 'msg', ariaLive: 'polite' });
function say(m, text, bad) { m.textContent = text || ''; m.classList.toggle('err', !!bad); }
const when = t => t ? new Date(t).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '';
const fms = ms => { const t = ms / 1000, m = Math.floor(t / 60); return `${m}:${(t - m * 60).toFixed(1).padStart(4, '0')}`; };
const cr = n => n == null ? '' : Number(n).toLocaleString() + ' cr';
const clean = s => String(s || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();
const isOwner = () => S.role === 'owner';
function errText(e) {
  const m = String((e && (e.message || e.error_description || e.msg)) || e || '');
  if (/row-level security|permission denied|42501|owners only/i.test(m)) return isOwner() ? 'The database refused that change.' : 'Only an owner can do that.';
  if (/staff only/i.test(m)) return 'This account is not on the staff.';
  if (/fetch|network|Failed to/i.test(m)) return 'The database cannot be reached right now.';
  if (/rate limit|too many/i.test(m)) return 'Too many emails were sent just now. Wait a little and try again.';
  if (/provider is not enabled|Unsupported provider/i.test(m)) return 'That sign-in option is not switched on yet.';
  return m ? m.slice(0, 200) : 'Something went wrong.';
}
async function q(p) { const r = await p; if (r.error) throw r.error; return r; }
async function names(ids) {
  const want = [...new Set(ids.filter(id => id && !S.names.has(id)))];
  for (let i = 0; i < want.length; i += 100) {
    const { data } = await S.sb.from('profiles').select('id,display_name,email').in('id', want.slice(i, i + 100));
    for (const p of data || []) S.names.set(p.id, p);
  }
  for (const id of want) if (!S.names.has(id)) S.names.set(id, null);
}
const nameOf = id => { const p = S.names.get(id); return p ? p.display_name : (id ? 'Player ' + id.slice(0, 8) : ''); };
const playerLink = id => el('a', { href: '#players/' + id, text: nameOf(id) });
const banLive = b => b && (!b.until || new Date(b.until) > new Date());

/* ---------- sign-in ---------- */
async function start() {
  S.sb = createClient(SB_URL, SB_KEY, {
    auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true, storageKey: 'stacks-city-auth' }
  });
  const qs = new URLSearchParams(location.search);
  const urlErr = qs.get('error_description');
  let shown = '-';
  const show = (u, err) => { S.user = u || null; const k = S.user ? S.user.id : ''; if (k === shown) return; shown = k; boot(err); };
  const { data } = await S.sb.auth.getSession();
  if (qs.has('code') || qs.has('error')) history.replaceState(null, '', location.pathname + location.hash);
  show(data && data.session ? data.session.user : null, urlErr);
  S.sb.auth.onAuthStateChange((ev, session) => setTimeout(() => show(session && session.user), 0));
}

/* The way in: the same line map as the portal's menu, then one plain form. */
function doorMap() {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 440 300'); s.setAttribute('class', 'map'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML =
    '<path class="ln" style="stroke:var(--l-watch)" d="M24 96H150L220 156H416"/>' +
    '<path class="ln" style="stroke:var(--l-players)" d="M220 22V278"/>' +
    '<path class="ln" style="stroke:var(--l-inbox)" d="M28 262H100L220 156L320 60H414"/>' +
    '<path class="ln" style="stroke:var(--l-run)" d="M412 262H316L220 156L132 28H40"/>' +
    [[70, 96, 'watch', 'Overview', 0, -16], [340, 156, 'watch', 'Analytics', 0, -16], [220, 62, 'players', 'Players', 14, 4], [220, 236, 'players', 'Bans', 14, 4],
     [56, 262, 'inbox', 'Errors', 0, 24], [372, 60, 'inbox', 'Alerts', 0, -16], [372, 262, 'run', 'Settings', 0, 24], [80, 28, 'run', 'System', 0, 24]]
      .map(([x, y, l, t, dx, dy]) => `<circle class="st" cx="${x}" cy="${y}" r="7" style="stroke:var(--l-${l})"/><text x="${x + dx}" y="${y + dy}" text-anchor="${dx ? 'start' : 'middle'}">${t}</text>`).join('') +
    '<rect class="ix" x="186" y="140" width="68" height="32" rx="16"/><text class="ixt" x="220" y="161" text-anchor="middle">Staff</text>';
  return s;
}
function door(...kids) {
  const theme = el('select', { ariaLabel: 'Colour theme' });
  for (const [k, t] of THEMES) theme.append(el('option', { value: k, text: t, selected: k === savedTheme() }));
  theme.addEventListener('change', () => { try { localStorage.setItem('adm-theme', theme.value); } catch (e) { } applyTheme(theme.value); });
  app.replaceChildren(el('div', { className: 'door' },
    el('section', { className: 'art' },
      el('a', { className: 'brand', href: '/' }, logo(), el('div', null, el('b', { text: 'Stacks City' }), el('span', { text: 'Staff portal' }))),
      doorMap(),
      el('div', { className: 'pitch' }, el('h2', { text: 'Everything behind the city, in one place.' }),
        el('p', { text: 'Players, health, errors, alerts and settings for play.socraticstep.com.' }))),
    el('main', { className: 'form' }, el('div', { className: 'box' }, ...kids,
      el('div', { className: 'links' }, el('a', { href: '/', text: 'Back to the game' }), theme)))));
}
function gateMsg(t) { door(el('h1', { text: 'Stacks City staff' }), el('p', { className: 'mute', text: t })); }

async function boot(urlErr) {
  if (!S.user) return signInView(urlErr ? 'Sign-in did not finish: ' + urlErr.slice(0, 140) : '');
  const { data, error } = await S.sb.from('admins').select('role').eq('user_id', S.user.id).maybeSingle();
  if (error) return gateMsg(errText(error));
  if (!data) {
    door(el('h1', { text: 'Not on the staff' }),
      el('p', { className: 'mute', text: `You are signed in as ${S.user.email || 'a player'}, but this account is not on the game's staff. An owner can add you from the Staff page.` }),
      el('div', { className: 'stack' }, btn('Sign out', signOut, 'pri')));
    return;
  }
  S.role = data.role;
  try { const r = await q(S.sb.from('races').select('id,name,length_m').order('id')); S.races = r.data || []; } catch (e) { S.races = []; }
  shell();
}

function signInView(err) {
  mainEl = null;
  const m = msgEl(); if (err) say(m, err, true);
  const send = async (v, after) => {
    const { error } = await S.sb.auth.signInWithOtp({ email: v, options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: false } });
    if (error) return say(m, /signups not allowed|not found|Signups/i.test(error.message || '') ? 'No player has signed in with that email yet. Sign in once in the game first.' : errText(error), true);
    after();
  };
  if (S.mailTo) {
    const code = el('input', { type: 'text', className: 'otp', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 10, placeholder: '000000', ariaLabel: 'Sign-in code' });
    const go = async () => {
      const t = code.value.replace(/\D/g, ''); if (t.length < 6) return say(m, 'Type the code from the email.', true);
      const { error } = await S.sb.auth.verifyOtp({ email: S.mailTo, token: t, type: 'email' });
      if (error) say(m, errText(error), true); else S.mailTo = '';
    };
    code.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    code.addEventListener('input', () => { if (code.value.replace(/\D/g, '').length === 6) go(); });
    door(el('h1', { text: 'Check your email' }),
      el('p', { className: 'mute', text: 'Type the code from the email, or open its link on this device.' }),
      el('p', { className: 'sent' }, 'Sent to ', el('b', { text: S.mailTo })),
      el('label', null, 'Sign-in code', code),
      el('div', { className: 'stack', style: 'margin-top:12px' }, btn('Sign in', go, 'pri')), m,
      el('div', { className: 'row', style: 'justify-content:space-between' },
        btn('Use another email', () => { S.mailTo = ''; signInView(); }),
        btn('Send a new code', e => { const b = e.currentTarget; b.disabled = true; send(S.mailTo, () => say(m, 'A new code is on its way.')).finally(() => setTimeout(() => { b.disabled = false; }, 30000)); })));
    setTimeout(() => code.focus(), 0);
  } else {
    const em = el('input', { type: 'email', autocomplete: 'email', placeholder: 'you@example.com', ariaLabel: 'Email address' });
    const go = async () => {
      const v = em.value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return say(m, 'That email address does not look right.', true);
      await send(v, () => { S.mailTo = v; signInView(); });
    };
    em.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    const oauth = p => async () => { const { error } = await S.sb.auth.signInWithOAuth({ provider: p, options: { redirectTo: location.origin + location.pathname } }); if (error) say(m, errText(error), true); };
    door(el('h1', { text: 'Sign in' }),
      el('p', { className: 'mute', text: 'Sign in with the account you use in the game.' }),
      el('div', { className: 'stack' }, btn('Continue with Google', oauth('google')), btn('Continue with GitHub', oauth('github'))),
      el('div', { className: 'or', text: 'or use your email' }),
      el('label', null, 'Email address', em),
      el('div', { className: 'stack', style: 'margin-top:12px' }, btn('Email me a code', go, 'pri')), m,
      el('p', { className: 'safe', text: 'Only staff accounts can open the portal. The database checks every request, so other accounts see nothing here.' }));
  }
}

async function signOut() { await S.sb.auth.signOut({ scope: 'local' }); }

/* ---------- layout ----------
   The sections are drawn as a transit line diagram: four lines, one per kind of
   work, each page a station. The current station is the filled one. */
const LINES = [
  ['watch', 'Watch the game', ['overview', 'analytics', 'perf', 'funnel', 'retention', 'economy', 'map']],
  ['players', 'Look after players', ['players', 'boards', 'bans', 'gifts']],
  ['inbox', 'Inbox', ['errors', 'feedback', 'alerts']],
  ['run', 'Run the game', ['news', 'settings', 'system', 'staff', 'log']]
];
const secName = k => (SECTIONS.find(s => s[0] === k) || [k, k])[1];
let mainEl, navEl, crumbEl, appEl, badge = { t: 0, errors: 0, feedback: 0 };
const THEMES = [['system', 'Match device'], ['light', 'Light'], ['dark', 'Dark']];
function applyTheme(t) {
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const dark = t === 'dark' || (t !== 'light' && !!(mq && mq.matches));
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}
const savedTheme = () => { try { return localStorage.getItem('adm-theme') || 'system'; } catch (e) { return 'system'; } };
applyTheme(savedTheme());
try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(savedTheme()); }); } catch (e) { }
const isDark = () => document.documentElement.dataset.theme === 'dark';
function logo() {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('width', '30'); s.setAttribute('height', '30'); s.setAttribute('viewBox', '0 0 30 30'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = '<rect x="1" y="1" width="28" height="28" rx="7" fill="var(--ink)"/><path d="M8 20 L8 12 L15 12 L15 20 L22 20 L22 9" fill="none" stroke="var(--page)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="8" cy="20" r="2.6" fill="var(--l-watch)"/><circle cx="15" cy="12" r="2.6" fill="var(--l-players)"/><circle cx="22" cy="9" r="2.6" fill="var(--l-inbox)"/>';
  return s;
}
function shell() {
  navEl = el('nav', { ariaLabel: 'Sections' });
  mainEl = el('main', { id: 'main', tabIndex: -1 });
  crumbEl = el('span', { className: 'crumb' });
  const role = S.role === 'owner' ? 'Owner' : 'Moderator';
  const theme = el('select', { ariaLabel: 'Colour theme', on: null });
  for (const [k, t] of THEMES) theme.append(el('option', { value: k, text: t, selected: k === savedTheme() }));
  theme.addEventListener('change', () => { try { localStorage.setItem('adm-theme', theme.value); } catch (e) { } applyTheme(theme.value); rerun(); });
  const menu = btn('Sections', () => { const o = appEl.classList.toggle('open'); menu.setAttribute('aria-expanded', String(o)); if (o) { const c = navEl.querySelector('[aria-current=page]'); if (c) c.focus(); } }, 'menu');
  menu.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-controls', 'side');
  const side = el('aside', { className: 'side', id: 'side' }, el('a', { className: 'brand', href: '#overview' }, logo(), el('div', null, el('b', { text: 'Stacks City' }), el('span', { text: 'Staff portal' }))), navEl);
  const scrim = el('div', { className: 'scrim', on: () => appEl.classList.remove('open') });
  appEl = el('div', { className: 'app' }, side,
    el('div', null, el('header', { className: 'top' }, menu, crumbEl,
      el('div', { className: 'who' }, el('span', { text: S.user.email || '' }), tag(role, S.role === 'owner' ? 'on' : ''), theme, btn('Sign out', signOut))), mainEl), scrim);
  app.replaceChildren(appEl);
  route();
}
addEventListener('hashchange', () => { if (mainEl) route(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && appEl) appEl.classList.remove('open'); });
async function refreshBadges() {
  if (Date.now() - badge.t < 60000) return;
  badge.t = Date.now();
  try {
    const c = (t, s) => S.sb.from(t).select('*', { count: 'exact', head: true }).eq('status', s).then(r => r.error ? 0 : (r.count || 0));
    [badge.errors, badge.feedback] = await Promise.all([c('client_errors', 'open'), c('feedback', 'new')]);
    if (navEl && navEl.isConnected) drawNav(location.hash.slice(1).split('/')[0]);
  } catch (e) { }
}
function drawNav(id) {
  const cur = SECTIONS.some(s => s[0] === id) ? id : 'overview';
  navEl.replaceChildren(...LINES.map(([k, name, secs]) => el('div', { className: 'line l-' + k },
    el('h4', { text: name }),
    el('ol', null, ...secs.map(s => el('li', null, el('a', { href: '#' + s, 'aria-current': s === cur ? 'page' : null },
      el('span', { text: secName(s) }), badge[s] ? el('span', { className: 'cnt', text: String(badge[s]), ariaLabel: badge[s] + (s === 'errors' ? ' open' : ' new') }) : null)))))));
}
function route() {
  const [sec, arg] = location.hash.slice(1).split('/');
  const id = SECTIONS.some(s => s[0] === sec) ? sec : 'overview';
  drawNav(id);
  if (appEl) appEl.classList.remove('open');
  crumbEl.textContent = secName(id);
  document.title = secName(id) + ' – Stacks City staff';
  mainEl.replaceChildren(el('p', { className: 'mute', text: 'Loading…' }));
  refreshBadges();
  const f = { overview, analytics, perf, funnel, retention, economy, map, alerts, players, boards, bans, errors, feedback, news, gifts, settings, system, staff, log }[id];
  f(arg).catch(e => mainEl.replaceChildren(el('p', { className: 'msg err', text: NEEDS_DB(e) ? 'This page needs the v31 database update, which is not applied yet. The rest of the portal works as before.' : errText(e) })));
}
/* Every page opens with its title, what it is for, and when its numbers were read,
   with a way to read them again. */
const clock = () => new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
function page(title, lead, ...kids) {
  let tools = null;
  if (kids[0] && kids[0].__tools) tools = kids.shift();
  const fresh = el('span', { className: 'fresh', text: 'Updated ' + clock() });
  const again = btn('Refresh', () => { badge.t = 0; S.ins = null; rerun(); });
  mainEl.replaceChildren(el('div', { className: 'ph' },
    el('div', null, el('h2', { text: title }), el('p', { className: 'lead', text: lead })),
    el('div', { className: 'tools' }, ...(tools ? tools.kids : []), fresh, again)), ...kids);
}
const tools = (...kids) => ({ __tools: true, kids: kids.filter(Boolean) });
const rerun = () => { if (navEl && navEl.isConnected) route(); };

/* ---------- overview ----------
   One screen that answers: is the game up, is anything on fire, and how is it
   trending? Live state first, trends second, lists last. */
async function overview() {
  const now = new Date().toISOString();
  const count = (t, f) => { let p = S.sb.from(t).select('*', { count: 'exact', head: true }); if (f) p = f(p); return p.then(r => r.error ? '?' : (r.count ?? 0)); };
  const soft = p => Promise.resolve(p).then(r => r, () => null);
  const [pl, sv, rt, bn, an, set, newest, on, er, fb, st28, health, alertsR] = await Promise.all([
    count('profiles'), count('saves'), count('race_times'),
    count('bans', p => p.or(`until.is.null,until.gt.${now}`)),
    count('announcements', p => p.eq('active', true).lte('starts_at', now).or(`ends_at.is.null,ends_at.gt.${now}`)),
    S.sb.from('game_settings').select('key,value'),
    S.sb.from('profiles').select('id,display_name,email,created_at').order('created_at', { ascending: false }).limit(8),
    count('play_sessions', p => p.gt('last_seen', new Date(Date.now() - 180000).toISOString())),
    count('client_errors', p => p.eq('status', 'open')), count('feedback', p => p.eq('status', 'new')),
    soft(S.sb.rpc('ops_stats', { p_days: 28, p_tz: tzName() })),
    soft(fetch('/api/health', { cache: 'no-store' }).then(r => r.json())),
    soft(S.sb.from('alerts_log').select('at,rule,level,title').order('at', { ascending: false }).limit(5))
  ]);
  const ins = await insights(30).catch(() => null);
  const st = {}; for (const r of (set && set.data) || []) st[r.key] = r.value;
  const isOn = k => k === 'maintenance' ? !!(st[k] && st[k].on) : !(st[k] && st[k].on === false);
  badge = { t: Date.now(), errors: er === '?' ? 0 : er, feedback: fb === '?' ? 0 : fb }; drawNav('overview');

  /* live state: one line of plain facts, each with a dot and words, never colour alone */
  const hi = (state, text, href) => el(href ? 'a' : 'span', { className: 'hi', href, style: href ? 'color:inherit;text-decoration:none' : null }, el('i', { className: 'dot ' + state, ariaHidden: 'true' }), text);
  const up = health && health.ok, mt = isOn('maintenance');
  const live = el('div', { className: 'health', role: 'status' },
    hi(health ? (up ? 'ok' : 'bad') : 'warn', health ? (up ? `Game up, database answers in ${health.db ? health.db.ms : '?'} ms` : 'The database is not answering') : 'Health check did not answer', '#system'),
    hi(mt ? 'warn' : 'ok', mt ? 'Maintenance is on, players see the notice' : 'Maintenance off', '#settings'),
    hi(er > 0 ? 'bad' : 'ok', er > 0 ? `${er} open error${er === 1 ? '' : 's'}` : 'No open errors', '#errors'),
    hi(fb > 0 ? 'warn' : 'ok', fb > 0 ? `${fb} new feedback` : 'No new feedback', '#feedback'),
    health && health.build ? el('span', { className: 'hi mute', text: `Live version ${health.build}${health.commit ? ' (' + health.commit + ')' : ''}` }) : null);

  /* the last 14 days against the 14 before them */
  const D = (st28 && st28.data && st28.data.days) || [], cur = D.slice(-14), prev = D.slice(0, Math.max(0, D.length - 14));
  const sum = (a, k) => a.reduce((t, d) => t + (Number(d[k]) || 0), 0), ser = k => cur.map(d => Number(d[k]) || 0);
  const N = (st28 && st28.data && st28.data.now) || {};
  const kpis = el('div', { className: 'stats' },
    kpi(on, 'Playing now', { href: '#map', sub: `${num(N.dau)} today, ${num(N.wau)} this week` }),
    kpi(fmtN(sum(cur, 'visitors')), 'Different players, last 14 days', { series: ser('visitors'), cur: sum(cur, 'visitors'), prev: sum(prev, 'visitors'), href: '#analytics' }),
    kpi(fmtN(sum(cur, 'sessions')), 'Sessions, last 14 days', { series: ser('sessions'), cur: sum(cur, 'sessions'), prev: sum(prev, 'sessions'), href: '#analytics' }),
    kpi(mins(sum(cur, 'minutes')), 'Time played, last 14 days', { series: ser('minutes'), cur: sum(cur, 'minutes'), prev: sum(prev, 'minutes'), href: '#retention' }),
    kpi(fmtN(sum(cur, 'signups')), 'New accounts, last 14 days', { series: ser('signups'), cur: sum(cur, 'signups'), prev: sum(prev, 'signups'), href: '#players' }));

  const dash = el('div', { className: 'dash' });
  const put = (cls, node) => { if (node) { node.classList.add(cls); dash.append(node); } };
  if (D.length) put('c8', lineChart(D.map(d => ({ k: shortDay(d.d), tip: shortDay(d.d), v: d.visitors, s: d.sessions })),
    { title: 'Players and sessions per day', sub: 'Last 28 days', series: [{ key: 'v', name: 'Different players' }, { key: 's', name: 'Sessions' }] }));
  const hrs = (st28 && st28.data && st28.data.hours_of_day) || [];
  if (D.length) put('c4', heatStrip('Busiest hours', Array.from({ length: 24 }, (_, h) => (hrs.find(x => x.h === h) || {}).n || 0), `Session starts, ${tzName()}`));
  if (ins) {
    const F = (ins.funnel || {}).new || [], top = F[0] || 0;
    put('c4', chartCard('First visit', 'Last 30 days', el('div', { className: 'bars' }, ...STEPS.map((s, i) => el('div', { className: 'bar' },
      el('span', { className: 'bk', text: s }), el('span', { className: 'bt' }, el('i', { style: `width:${top ? Math.max(1.5, (F[i] || 0) / top * 100) : 0}%` })),
      el('span', { className: 'bn', text: pct(F[i] || 0, top) })))), STEPS.map((s, i) => [s, num(F[i] || 0), pct(F[i] || 0, top)]), ['Step', 'Players', 'Of those who opened']));
    const P = (ins.perf || {}).daily || [];
    put('c4', lineChart(P.map(r => ({ k: shortDay(r.d), tip: shortDay(r.d), f: r.fps || 0 })), { title: 'Frames a second', sub: `Typical ${(ins.perf || {}).fps ?? '–'} fps`, h: 170, series: [{ key: 'f', name: 'Typical fps' }], guides: [{ v: 30, label: '30 fps' }, { v: 50, label: '50 fps' }] }));
    const E = (ins.econ || {}).daily || [];
    put('c4', lineChart(E.map(r => ({ k: shortDay(r.d), tip: shortDay(r.d), i: Number(r.in) || 0, o: Number(r.out) || 0 })), { title: 'Credits earned and spent', sub: 'Per day', h: 170, fmt: n => cr(n), series: [{ key: 'i', name: 'Earned' }, { key: 'o', name: 'Spent' }] }));
  }
  const dev = (st28 && st28.data && st28.data.devices) || null;
  if (dev) put('c6', splitBar('Devices', kv(dev), 'Sessions, last 28 days'));
  const AL = (alertsR && alertsR.data) || [];
  put('c6', chartCard('Recent alerts', null, AL.length ? el('div', { className: 'wrap' }, el('table', null, el('tbody', null, ...AL.map(a => el('tr', null,
    el('td', null, tag(a.level === 'crit' ? 'Critical' : a.level === 'warn' ? 'Warning' : 'Note', a.level === 'crit' ? 'bad' : a.level === 'warn' ? 'warn' : '')),
    el('td', { text: a.title || a.rule }), el('td', { className: 'mute small', text: when(a.at) })))))) : el('p', { className: 'empty', text: 'No alerts have fired. Rules and where alerts go are on the Alerts page.' })));

  const tb = el('tbody'); for (const p of (newest && newest.data) || []) { S.names.set(p.id, p); tb.append(el('tr', { className: 'pick', on: () => location.hash = 'players/' + p.id }, el('td', { text: p.display_name }), el('td', { className: 'mute', text: p.email || '' }), el('td', { className: 'mute', text: when(p.created_at) }))); }
  const stat = (n, label, href) => el('a', { className: 'stat', href }, el('b', { text: String(n) }), el('span', { text: label }));
  const pill = (k, label) => { const v = isOn(k); return el('a', { className: 'stat', href: '#settings' }, el('b', null, tag(k === 'maintenance' ? (v ? 'On' : 'Off') : (v ? 'Open' : 'Paused'), k === 'maintenance' ? (v ? 'warn' : 'on') : (v ? 'on' : 'warn'))), el('span', { text: label })); };
  page('Overview', 'How the game stands right now, and how the last two weeks compare with the two before.', live, kpis, dash,
    el('h3', { text: 'Game data' }),
    el('div', { className: 'stats' }, stat(pl, 'Players with an account', '#players'), stat(sv, 'Cloud saves', '#players'), stat(rt, 'Race times', '#boards'), stat(bn, 'Bans in force', '#bans'), stat(an, 'Live announcements', '#news')),
    el('h3', { text: 'Switches' }),
    el('div', { className: 'stats' }, pill('maintenance', 'Maintenance'), pill('cloud_saves', 'Cloud saves'), pill('leaderboards', 'Leaderboards'), pill('analytics', 'Play statistics'), pill('feedback', 'Feedback button')),
    el('h3', { text: 'Newest players' }), el('div', { className: 'wrap' }, el('table', null, el('thead', null, el('tr', null, el('th', { text: 'Name' }), el('th', { text: 'Email' }), el('th', { text: 'Joined' }))), tb)));
}

/* ---------- players ---------- */
async function players(id) {
  if (id) return player(id);
  const box = el('div'), m = msgEl();
  const qIn = el('input', { type: 'search', placeholder: 'Name or email', ariaLabel: 'Search players', value: sessionStorage.getItem('adm-q') || '' });
  const run = async () => {
    const t = qIn.value.replace(/[,()*%\\"']/g, ' ').trim().slice(0, 60);
    sessionStorage.setItem('adm-q', qIn.value);
    let p = S.sb.from('profiles').select('id,display_name,email,created_at').order('created_at', { ascending: false }).limit(60);
    if (t) p = p.or(`display_name.ilike.*${t}*,email.ilike.*${t}*`);
    const { data, error } = await p; if (error) return say(m, errText(error), true);
    const ids = (data || []).map(r => r.id); for (const r of data || []) S.names.set(r.id, r);
    const [sv, bn] = await Promise.all([ids.length ? S.sb.from('saves').select('user_id,credits').in('user_id', ids) : { data: [] }, ids.length ? S.sb.from('bans').select('user_id,until').in('user_id', ids) : { data: [] }]);
    const sc = {}, crs = {}; for (const s of sv.data || []) { sc[s.user_id] = (sc[s.user_id] || 0) + 1; crs[s.user_id] = Math.max(crs[s.user_id] || 0, s.credits || 0); }
    const bans = new Map((bn.data || []).filter(banLive).map(b => [b.user_id, b]));
    say(m, data.length ? `${data.length}${data.length === 60 ? ' or more' : ''} player${data.length === 1 ? '' : 's'}` : 'No players match.');
    const tb = el('tbody');
    for (const r of data) tb.append(el('tr', { className: 'pick', on: () => location.hash = 'players/' + r.id },
      el('td', null, r.display_name, ' ', bans.has(r.id) ? tag('Banned', 'bad') : null), el('td', { className: 'mute', text: r.email || '' }),
      el('td', { text: String(sc[r.id] || 0) }), el('td', { text: sc[r.id] ? cr(crs[r.id]) : '' }), el('td', { className: 'mute', text: when(r.created_at) })));
    box.replaceChildren(el('div', { className: 'wrap' }, el('table', null, el('thead', null, el('tr', null, ...['Name', 'Email', 'Saves', 'Most credits', 'Joined'].map(h => el('th', { text: h })))), tb)));
  };
  qIn.addEventListener('keydown', e => { if (e.key === 'Enter') run(); });
  page('Players', 'Everyone who has signed in to the game. Open a player to see their saves, race times and ban.',
    el('div', { className: 'row' }, qIn, btn('Search', run, 'pri')), m, box);
  await run();
}

async function player(id) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) { location.hash = 'players'; return; }
  const [pr, sv, rt, bn, ps] = await Promise.all([
    q(S.sb.from('profiles').select('id,display_name,email,created_at').eq('id', id).maybeSingle()),
    q(S.sb.from('saves').select('slot,player_name,credits,game_day,saved_at,updated_at').eq('user_id', id).order('slot')),
    q(S.sb.from('race_times').select('race_id,best_ms,medal,player_name,hidden,updated_at').eq('user_id', id).order('race_id')),
    q(S.sb.from('bans').select('scope,reason,until,created_at,created_by').eq('user_id', id).maybeSingle()),
    S.sb.from('play_sessions').select('seconds,last_seen,device,build').eq('user_id', id).order('last_seen', { ascending: false }).limit(1000)
  ]);
  const p = pr.data;
  if (!p) { page('Player not found', 'This player has no profile. They may have deleted their account.', el('a', { href: '#players', text: 'Back to players' })); return; }
  S.names.set(p.id, p);
  const m = msgEl();

  const nm = el('input', { type: 'text', maxLength: 18, value: p.display_name, ariaLabel: 'Player name' });
  const rename = async () => {
    const n = clean(nm.value).slice(0, 18); if (!n) return say(m, 'Type a name first.', true);
    try { await q(S.sb.from('profiles').update({ display_name: n }).eq('id', id)); await q(S.sb.from('race_times').update({ player_name: n }).eq('user_id', id)); S.names.delete(id); say(m, 'Name changed here and on the leaderboards.'); }
    catch (e) { say(m, errText(e), true); }
  };

  const saves = el('tbody');
  for (const s of sv.data) {
    const crIn = el('input', { type: 'number', min: 0, max: 100000000, step: 1, value: s.credits ?? 0, ariaLabel: `Credits in slot ${s.slot + 1}`, style: 'width:130px' });
    const setCr = async () => {
      const n = Math.round(Number(crIn.value)); if (!(n >= 0 && n <= 1e8)) return say(m, 'Credits must be between 0 and 100,000,000.', true);
      if (!confirm(`Set slot ${s.slot + 1} of ${p.display_name} to ${n.toLocaleString()} credits? The player gets it the next time their game syncs.`)) return;
      try {
        const cur = await q(S.sb.from('saves').select('data').eq('user_id', id).eq('slot', s.slot).single());
        const at = Date.now(), d = { ...cur.data.data, cr: n }; if ('at' in d) d.at = at;
        await q(S.sb.from('saves').update({ data: d, saved_at: at }).eq('user_id', id).eq('slot', s.slot));
        say(m, `Slot ${s.slot + 1} now has ${n.toLocaleString()} credits.`); setTimeout(rerun, 900);
      } catch (e) { say(m, errText(e), true); }
    };
    const del = async () => {
      if (!confirm(`Delete cloud save slot ${s.slot + 1} of ${p.display_name}? A copy in their own browser stays.`)) return;
      try { await q(S.sb.from('saves').delete().eq('user_id', id).eq('slot', s.slot)); say(m, 'Cloud save deleted.'); setTimeout(rerun, 900); } catch (e) { say(m, errText(e), true); }
    };
    saves.append(el('tr', null, el('td', { text: 'Slot ' + (s.slot + 1) }), el('td', { text: s.player_name || '' }), el('td', { text: s.game_day != null ? 'Day ' + (s.game_day + 1) : '' }),
      el('td', null, isOwner() ? el('div', { className: 'row' }, crIn, btn('Set', setCr)) : cr(s.credits)), el('td', { className: 'mute', text: when(Number(s.saved_at)) }),
      el('td', null, isOwner() ? btn('Delete', del, 'bad') : null)));
  }

  const times = el('tbody'), raceName = rid => (S.races.find(r => r.id === rid) || {}).name || 'Race ' + rid;
  for (const t of rt.data) {
    const rm = async () => { if (!confirm(`Remove ${p.display_name}'s time on ${raceName(t.race_id)}?`)) return; try { await q(S.sb.from('race_times').delete().eq('user_id', id).eq('race_id', t.race_id)); say(m, 'Race time removed.'); setTimeout(rerun, 900); } catch (e) { say(m, errText(e), true); } };
    times.append(el('tr', null, el('td', { text: raceName(t.race_id) }), el('td', { text: fms(t.best_ms) }), el('td', { text: MED[t.medal] || '' }), el('td', null, t.hidden ? tag('Hidden', 'warn') : tag('Shown', 'on')), el('td', null, btn('Remove', rm, 'bad'))));
  }

  const b = bn.data, live = banLive(b);
  const scope = el('select', { ariaLabel: 'Ban scope' }, el('option', { value: 'leaderboard', text: 'Leaderboards only' }), el('option', { value: 'full', text: 'Leaderboards and cloud saves' }));
  scope.value = b ? b.scope : 'leaderboard';
  const len = el('select', { ariaLabel: 'Ban length' }, ...[['1', '1 day'], ['7', '7 days'], ['30', '30 days'], ['0', 'Until lifted']].map(([v, t]) => el('option', { value: v, text: t })));
  len.value = '7';
  const why = el('input', { type: 'text', maxLength: 200, placeholder: 'Reason the player will see', value: b ? b.reason : '', style: 'min-width:260px;flex:1' });
  const doBan = async () => {
    const days = Number(len.value), until = days ? new Date(Date.now() + days * 864e5).toISOString() : null;
    const row = { user_id: id, scope: scope.value, reason: clean(why.value).slice(0, 200), until };
    try { await q(b ? S.sb.from('bans').update({ scope: row.scope, reason: row.reason, until }).eq('user_id', id) : S.sb.from('bans').insert(row)); say(m, 'Ban saved. Their race times are hidden while it lasts.'); setTimeout(rerun, 900); }
    catch (e) { say(m, errText(e), true); }
  };
  const lift = async () => { try { await q(S.sb.from('bans').delete().eq('user_id', id)); say(m, 'Ban lifted.'); setTimeout(rerun, 900); } catch (e) { say(m, errText(e), true); } };

  const th = h => el('th', { text: h });
  page(p.display_name, `${p.email || 'No email'}, joined ${when(p.created_at)}`,
    el('p', null, el('a', { href: '#players', text: '← All players' })),
    el('div', { className: 'card' }, el('label', null, 'Name in the game and on the leaderboards', el('div', { className: 'row' }, nm, btn('Rename', rename))), m),
    playTime(ps.data || []),
    el('h3', { text: 'Cloud saves' }),
    sv.data.length ? el('div', { className: 'wrap' }, el('table', null, el('thead', null, el('tr', null, th('Slot'), th('Character'), th('Day'), th('Credits'), th('Saved'), th(''))), saves)) : el('p', { className: 'mute', text: 'No cloud saves.' }),
    isOwner() ? null : el('p', { className: 'mute small', text: 'Only an owner can change credits or delete saves.' }),
    el('h3', { text: 'Race times' }),
    rt.data.length ? el('div', { className: 'wrap' }, el('table', null, el('thead', null, el('tr', null, th('Race'), th('Best'), th('Medal'), th('Board'), th(''))), times)) : el('p', { className: 'mute', text: 'No race times.' }),
    el('h3', { text: 'Ban' }),
    el('div', { className: 'card' },
      el('p', { style: 'margin-top:0' }, live ? tag('Banned', 'bad') : tag(b ? 'Ban ended' : 'Not banned', b ? 'warn' : 'on'), ' ',
        b ? `${b.scope === 'full' ? 'Leaderboards and cloud saves' : 'Leaderboards only'}, ${b.until ? (live ? 'until ' : 'ended ') + when(b.until) : 'until lifted'}${b.reason ? '. Reason: ' + b.reason : ''}` : 'This player can post times and save to the cloud.'),
      el('div', { className: 'row' }, scope, len, why, btn(b ? 'Change ban' : 'Ban player', doBan, 'pri'), b ? btn('Lift ban', lift) : null)));
}

function playTime(rows) {
  if (!rows.length) return el('p', { className: 'mute small', text: 'No play statistics for this player while signed in.' });
  const secs = rows.reduce((a, r) => a + (r.seconds || 0), 0), dev = {}; for (const r of rows) dev[r.device || 'unknown'] = (dev[r.device || 'unknown'] || 0) + 1;
  return el('div', { className: 'stats' }, tile(mins(secs / 60), 'Time played while signed in'), tile(rows.length.toLocaleString(), 'Sessions'),
    tile(when(rows[0].last_seen), 'Last seen', rows[0].build || ''), tile(Object.keys(dev).sort((a, b) => dev[b] - dev[a]).join(', '), 'Devices'));
}

/* ---------- leaderboards ---------- */
async function boards(arg) {
  const rid = Number(arg) || (S.races[0] && S.races[0].id) || 1;
  const pick = el('select', { ariaLabel: 'Race' }, ...S.races.map(r => el('option', { value: r.id, text: r.name })));
  pick.value = String(rid); pick.addEventListener('change', () => location.hash = 'boards/' + pick.value);
  const { data } = await q(S.sb.from('race_times').select('user_id,best_ms,medal,player_name,hidden,updated_at').eq('race_id', rid).order('best_ms').limit(100));
  const m = msgEl(), tb = el('tbody'); let n = 0;
  for (const t of data) {
    if (!t.hidden) n++;
    const rm = async () => { if (!confirm(`Remove ${t.player_name}'s time?`)) return; try { await q(S.sb.from('race_times').delete().eq('user_id', t.user_id).eq('race_id', rid)); say(m, 'Removed.'); setTimeout(rerun, 700); } catch (e) { say(m, errText(e), true); } };
    const rn = async () => { const v = clean(prompt('New name on the board (up to 18 letters)', t.player_name) || '').slice(0, 18); if (!v) return; try { await q(S.sb.from('race_times').update({ player_name: v }).eq('user_id', t.user_id).eq('race_id', rid)); say(m, 'Renamed.'); setTimeout(rerun, 700); } catch (e) { say(m, errText(e), true); } };
    tb.append(el('tr', null, el('td', { text: t.hidden ? '' : String(n) }), el('td', null, el('a', { href: '#players/' + t.user_id, text: t.player_name }), ' ', t.hidden ? tag('Hidden: banned', 'warn') : null),
      el('td', { text: fms(t.best_ms) }), el('td', { text: MED[t.medal] || '' }), el('td', { className: 'mute', text: when(t.updated_at) }), el('td', null, el('div', { className: 'row' }, btn('Rename', rn), btn('Remove', rm, 'bad')))));
  }
  page('Leaderboards', 'The 100 fastest times for each race. Times from banned players are hidden from the game but listed here.',
    el('div', { className: 'row' }, pick, data.length ? csvBtn('Download CSV', () => csv('race-' + rid, ['player', 'user_id', 'best_ms', 'time', 'medal', 'hidden', 'set'], data.map(t => [t.player_name, t.user_id, t.best_ms, fms(t.best_ms), MED[t.medal] || '', t.hidden, t.updated_at]))) : null), m,
    data.length ? el('div', { className: 'wrap' }, el('table', null, el('thead', null, el('tr', null, ...['#', 'Player', 'Time', 'Medal', 'Set', ''].map(h => el('th', { text: h })))), tb)) : el('p', { className: 'mute', text: 'No times on this race yet.' }));
}

/* ---------- bans ---------- */
async function bans() {
  const { data } = await q(S.sb.from('bans').select('user_id,scope,reason,until,created_at,created_by').order('created_at', { ascending: false }).limit(200));
  await names(data.flatMap(b => [b.user_id, b.created_by]));
  const m = msgEl(), tb = el('tbody');
  for (const b of data) {
    const lift = async () => { try { await q(S.sb.from('bans').delete().eq('user_id', b.user_id)); say(m, 'Ban lifted.'); setTimeout(rerun, 700); } catch (e) { say(m, errText(e), true); } };
    tb.append(el('tr', null, el('td', null, playerLink(b.user_id)), el('td', null, banLive(b) ? tag('In force', 'bad') : tag('Ended', 'warn')),
      el('td', { text: b.scope === 'full' ? 'Boards and saves' : 'Boards' }), el('td', { text: b.until ? when(b.until) : 'Until lifted' }), el('td', { text: b.reason || '' }),
      el('td', { className: 'mute', text: nameOf(b.created_by) }), el('td', null, btn('Lift', lift))));
  }
  page('Bans', 'A ban hides the player\'s race times and stops new ones. A full ban also stops their cloud saves. Ban a player from their page under Players.', m,
    data.length ? el('div', { className: 'wrap' }, el('table', null, el('thead', null, el('tr', null, ...['Player', 'State', 'Covers', 'Ends', 'Reason', 'By', ''].map(h => el('th', { text: h })))), tb)) : el('p', { className: 'mute', text: 'Nobody is banned.' }));
}

/* ---------- announcements ---------- */
async function news(editId) {
  const { data } = await q(S.sb.from('announcements').select('*').order('starts_at', { ascending: false }).limit(100));
  const ed = data.find(a => String(a.id) === editId) || null;
  const m = msgEl();
  const ti = el('input', { type: 'text', maxLength: 80, value: ed ? ed.title : '', placeholder: 'Weekend race event' });
  const bo = el('textarea', { maxLength: 600, value: ed ? ed.body : '', placeholder: 'What players should know' });
  const kd = el('select', null, el('option', { value: 'info', text: 'News' }), el('option', { value: 'event', text: 'Event' }), el('option', { value: 'warning', text: 'Warning' })); kd.value = ed ? ed.kind : 'info';
  const local = t => { const d = new Date(t); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
  const st = el('input', { type: 'datetime-local', value: local(ed ? ed.starts_at : Date.now()) });
  const en = el('input', { type: 'datetime-local', value: ed && ed.ends_at ? local(ed.ends_at) : '' });
  const ac = el('input', { type: 'checkbox', checked: ed ? ed.active : true });
  const save = async () => {
    const row = { title: clean(ti.value).slice(0, 80), body: String(bo.value || '').replace(/[<>]/g, '').trim().slice(0, 600), kind: kd.value, active: ac.checked,
      starts_at: st.value ? new Date(st.value).toISOString() : new Date().toISOString(), ends_at: en.value ? new Date(en.value).toISOString() : null };
    if (!row.title) return say(m, 'Give it a title.', true);
    if (row.ends_at && row.ends_at <= row.starts_at) return say(m, 'The end has to come after the start.', true);
    try { await q(ed ? S.sb.from('announcements').update(row).eq('id', ed.id) : S.sb.from('announcements').insert(row)); location.hash = 'news'; if (!ed) rerun(); }
    catch (e) { say(m, errText(e), true); }
  };
  const now = Date.now(), tb = el('tbody');
  for (const a of data) {
    const live = a.active && new Date(a.starts_at) <= now && (!a.ends_at || new Date(a.ends_at) > now);
    const st2 = !a.active ? tag('Off') : live ? tag('Live', 'on') : new Date(a.starts_at) > now ? tag('Scheduled', 'warn') : tag('Ended');
    const tog = async () => { try { await q(S.sb.from('announcements').update({ active: !a.active }).eq('id', a.id)); rerun(); } catch (e) { say(m, errText(e), true); } };
    const del = async () => { if (!confirm(`Delete "${a.title}"?`)) return; try { await q(S.sb.from('announcements').delete().eq('id', a.id)); rerun(); } catch (e) { say(m, errText(e), true); } };
    tb.append(el('tr', null, el('td', null, el('b', { text: a.title }), el('div', { className: 'mute small', text: a.body })), el('td', { text: { info: 'News', event: 'Event', warning: 'Warning' }[a.kind] }), el('td', null, st2),
      el('td', { className: 'mute small', text: when(a.starts_at) + (a.ends_at ? ' to ' + when(a.ends_at) : '') }),
      el('td', null, el('div', { className: 'row' }, btn('Edit', () => location.hash = 'news/' + a.id), btn(a.active ? 'Turn off' : 'Turn on', tog), btn('Delete', del, 'bad')))));
  }
  page('Announcements', 'Live announcements show on the title screen and once during play. Times are in your time zone.',
    el('div', { className: 'card' }, el('h3', { style: 'margin-top:0', text: ed ? 'Edit announcement' : 'New announcement' }),
      el('div', { className: 'grid2' }, el('label', null, 'Title', ti), el('label', null, 'Kind', kd), el('label', null, 'Starts', st), el('label', null, 'Ends (leave empty to keep it up)', en)),
      el('label', { style: 'margin-top:12px' }, 'Text', bo),
      el('div', { className: 'row', style: 'margin-top:12px' }, el('label', { style: 'display:flex;gap:8px;align-items:center' }, ac, 'Show it'), btn(ed ? 'Save changes' : 'Post', save, 'pri'), ed ? btn('Cancel', () => location.hash = 'news') : null), m),
    data.length ? el('div', { className: 'wrap' }, el('table', null, el('thead', null, el('tr', null, ...['Announcement', 'Kind', 'State', 'When', ''].map(h => el('th', { text: h })))), tb)) : el('p', { className: 'mute', text: 'No announcements yet.' }));
}

/* ---------- settings ---------- */
async function settings() {
  const { data } = await q(S.sb.from('game_settings').select('key,value,updated_at,updated_by'));
  const st = {}; for (const r of data) st[r.key] = r;
  await names(data.map(r => r.updated_by));
  const m = msgEl(), own = isOwner();
  const mt = st.maintenance ? st.maintenance.value : { on: false, message: '' };
  const mOn = el('input', { type: 'checkbox', checked: !!mt.on, disabled: !own });
  const mMsg = el('input', { type: 'text', maxLength: 200, value: mt.message || '', placeholder: 'Back in an hour: we are upgrading the leaderboards.', disabled: !own, style: 'flex:1;min-width:260px' });
  const lb = el('input', { type: 'checkbox', checked: !(st.leaderboards && st.leaderboards.value.on === false), disabled: !own });
  const cs = el('input', { type: 'checkbox', checked: !(st.cloud_saves && st.cloud_saves.value.on === false), disabled: !own });
  const an = el('input', { type: 'checkbox', checked: !(st.analytics && st.analytics.value.on === false), disabled: !own });
  const fbk = el('input', { type: 'checkbox', checked: !(st.feedback && st.feedback.value.on === false), disabled: !own });
  const cf = Object.assign({ fine: 1, pay: 1, race: 1, event: '', event_until: null, min_build: 0 }, st.config ? st.config.value : {});
  const local = t => { const d = new Date(t); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
  const mult = (v, max) => el('input', { type: 'number', min: 0, max, step: 0.05, value: v, disabled: !own, style: 'width:110px' });
  const cFine = mult(cf.fine, 5), cPay = mult(cf.pay, 10), cRace = mult(cf.race, 10);
  const cEv = el('input', { type: 'text', maxLength: 60, value: cf.event || '', placeholder: 'Double pay weekend', disabled: !own, style: 'flex:1;min-width:220px' });
  const cEvU = el('input', { type: 'datetime-local', value: cf.event_until ? local(cf.event_until) : '', disabled: !own });
  const cMin = el('input', { type: 'number', min: 0, max: 9999, step: 1, value: cf.min_build || 0, disabled: !own, style: 'width:110px' });
  const tt = Object.assign({ on: false, key: 'pay', b: 1.2, share: 50, name: '' }, cf.test || {});
  const tOn = el('input', { type: 'checkbox', checked: !!tt.on, disabled: !own });
  const tKey = el('select', { ariaLabel: 'What to test', disabled: !own }, el('option', { value: 'pay', text: 'Job pay' }), el('option', { value: 'fine', text: 'Fines' }), el('option', { value: 'race', text: 'Race prizes' }));
  tKey.value = ['pay', 'fine', 'race'].includes(tt.key) ? tt.key : 'pay';
  const tB = mult(tt.b, 10), tShare = el('input', { type: 'number', min: 1, max: 99, step: 1, value: tt.share, disabled: !own, style: 'width:90px' });
  const tName = el('input', { type: 'text', maxLength: 30, value: tt.name || '', placeholder: 'Pay boost', disabled: !own });
  const put = (k, v) => q(S.sb.from('game_settings').update({ value: v }).eq('key', k));
  const testBox = el('div');
  const save = async () => {
    const n = (i, lo, hi) => { const v = Number(i.value); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v * 100) / 100)) : 1; };
    const config = { fine: n(cFine, 0, 5), pay: n(cPay, 0, 10), race: n(cRace, 0, 10), event: clean(cEv.value).slice(0, 60), event_until: cEvU.value ? new Date(cEvU.value).toISOString() : null, min_build: Math.round(n(cMin, 0, 9999)),
      test: { on: tOn.checked, key: tKey.value, b: n(tB, 0, 10), share: Math.round(n(tShare, 1, 99)), name: clean(tName.value).slice(0, 30).replace(/:/g, '') || 'Test' } };
    if (config.test.on && (!cf.test || !cf.test.on || cf.test.name !== config.test.name) && !confirm(`Start the test "${config.test.name}"? ${config.test.share}% of players get ${tKey.selectedOptions[0].text.toLowerCase()} x${config.test.b}; the rest get the normal setting. Compare the groups on the Retention and Performance pages.`)) return;
    if (config.min_build > 31 && !confirm(`Players on versions older than v${config.min_build} will be asked to reload. The live version is v31. Save anyway?`)) return;
    try {
      await put('maintenance', { on: mOn.checked, message: clean(mMsg.value).slice(0, 200) }); await put('leaderboards', { on: lb.checked }); await put('cloud_saves', { on: cs.checked });
      await put('analytics', { on: an.checked }); await put('feedback', { on: fbk.checked }); await put('config', config);
      say(m, 'Saved. Games pick this up within five minutes.');
    } catch (e) { say(m, errText(e), true); }
  };
  const by = k => st[k] && st[k].updated_by ? `Changed by ${nameOf(st[k].updated_by)}, ${when(st[k].updated_at)}` : '';
  const line = (box, title, help, k) => el('div', { className: 'card' }, el('label', { style: 'display:flex;gap:10px;align-items:center;font-size:15px;color:var(--ink)' }, box, title), el('p', { className: 'mute small', style: 'margin:6px 0 0', text: help }), el('p', { className: 'mute small', style: 'margin:2px 0 0', text: by(k) }));
  page('Settings', own ? 'Switches for the whole game. Players keep playing either way; their games always save in their own browser.' : 'Only an owner can change these.',
    el('div', { className: 'card' }, el('label', { style: 'display:flex;gap:10px;align-items:center;font-size:15px;color:var(--ink)' }, mOn, 'Maintenance mode'),
      el('p', { className: 'mute small', style: 'margin:6px 0 10px', text: 'Shows your message to every player and pauses cloud saves and new race times.' }), el('div', { className: 'row' }, mMsg), el('p', { className: 'mute small', style: 'margin:6px 0 0', text: by('maintenance') })),
    line(cs, 'Cloud saves', 'When off, games stop uploading saves. Saves already in the cloud stay.', 'cloud_saves'),
    line(lb, 'Leaderboards', 'When off, new race times are not posted. The boards stay visible.', 'leaderboards'),
    line(an, 'Play statistics', 'When off, games stop sending sessions and events. Error reports still arrive.', 'analytics'),
    line(fbk, 'Feedback button', 'When off, the Feedback button in the phone menu says feedback is closed.', 'feedback'),
    el('h3', { text: 'Live game tuning' }),
    el('div', { className: 'card' }, el('p', { className: 'mute small', style: 'margin-top:0', text: 'Change the economy without a new release. 1 means normal; 2 doubles it; 0.5 halves it.' }),
      el('div', { className: 'row' }, el('label', null, 'Fines', cFine), el('label', null, 'Job pay', cPay), el('label', null, 'Race prizes', cRace), el('label', null, 'Oldest version allowed', cMin)),
      el('div', { className: 'row', style: 'margin-top:10px' }, el('label', { style: 'flex:1' }, 'City event name shown to players (empty for none)', cEv), el('label', null, 'Event ends', cEvU)),
      el('p', { className: 'mute small', style: 'margin:6px 0 0', text: by('config') })),
    el('h3', { text: 'Tuning test' }),
    el('div', { className: 'card' }, el('p', { className: 'mute small', style: 'margin-top:0', text: 'Try a change on part of the players before giving it to everyone. Each player stays in the same group. The results show under Tuning tests below.' }),
      el('label', { style: 'display:flex;gap:10px;align-items:center;font-size:15px;color:var(--ink)' }, tOn, 'Test running'),
      el('div', { className: 'row', style: 'margin-top:10px' }, el('label', null, 'Name', tName), el('label', null, 'What to change', tKey), el('label', null, 'Test group gets', tB), el('label', null, 'Share of players in the test (%)', tShare))),
    own ? el('div', { className: 'row' }, btn('Save settings', save, 'pri')) : null, m, testBox);
  insights(30).then(d => {
    const T = d.tests || [];
    if (!T.length) return testBox.replaceChildren(el('p', { className: 'mute small', text: 'No test results yet.' }));
    testBox.replaceChildren(el('h3', { text: 'Tuning tests, last 30 days' }), table(['Group', 'Players', 'Sessions', 'Minutes a session', 'New players back next day'], T.map(r => [r.g.replace(/:a$/, ' (normal)').replace(/:b$/, ' (test)'), num(r.v), num(r.n), r.mins ?? '–', `${pct(r.ret, r.firsts)} of ${num(r.firsts)}`])));
  }).catch(() => testBox.replaceChildren());
}

/* ---------- staff ---------- */
async function staff() {
  const { data } = await q(S.sb.rpc('admin_staff', { p_action: 'list' }));
  const m = msgEl(), own = isOwner(), tb = el('tbody');
  const act = async (a, email, role) => { try { await q(S.sb.rpc('admin_staff', { p_action: a, p_email: email, p_role: role || null })); rerun(); } catch (e) { say(m, errText(e), true); } };
  for (const s of data) {
    const me = s.user_id === S.user.id;
    tb.append(el('tr', null, el('td', { text: (s.display_name || '') + (me ? ' (you)' : '') }), el('td', { className: 'mute', text: s.email }), el('td', null, s.role === 'owner' ? tag('Owner', 'on') : tag('Moderator')), el('td', { className: 'mute', text: when(s.created_at) }),
      el('td', null, own ? el('div', { className: 'row' }, btn(s.role === 'owner' ? 'Make moderator' : 'Make owner', () => act('set', s.email, s.role === 'owner' ? 'moderator' : 'owner')), btn('Remove', () => { if (confirm(`Remove ${s.email} from the staff?`)) act('remove', s.email); }, 'bad')) : null)));
  }
  const em = el('input', { type: 'email', placeholder: 'Their sign-in email', style: 'min-width:240px' });
  const ro = el('select', null, el('option', { value: 'moderator', text: 'Moderator' }), el('option', { value: 'owner', text: 'Owner' }));
  page('Staff', 'Moderators handle players, bans, leaderboards and announcements. Owners can also change credits, delete saves, change settings and manage the staff.',
    el('div', { className: 'wrap' }, el('table', null, el('thead', null, el('tr', null, ...['Name', 'Email', 'Role', 'Since', ''].map(h => el('th', { text: h })))), tb)),
    own ? el('div', { className: 'card', style: 'margin-top:14px' }, el('h3', { style: 'margin-top:0', text: 'Add someone' }), el('p', { className: 'mute small', style: 'margin-top:0', text: 'They need to have signed in to the game once.' }),
      el('div', { className: 'row' }, em, ro, btn('Add', () => act('set', em.value.trim(), ro.value), 'pri'))) : null, m);
}

/* ---------- log ---------- */
async function log() {
  const { data } = await q(S.sb.from('admin_log').select('*').order('at', { ascending: false }).limit(150));
  await names(data.flatMap(r => [r.admin_id, r.target_user]));
  const WHAT = { 'bans.insert': 'Banned', 'bans.update': 'Changed a ban', 'bans.delete': 'Lifted a ban', 'saves.update': 'Changed a save', 'saves.delete': 'Deleted a save', 'race_times.update': 'Changed a race time', 'race_times.delete': 'Removed a race time',
    'profiles.update': 'Renamed a player', 'profiles.insert': 'Made a profile', 'profiles.delete': 'Removed a profile', 'announcements.insert': 'Posted an announcement', 'announcements.update': 'Edited an announcement', 'announcements.delete': 'Deleted an announcement',
    'game_settings.update': 'Changed a setting', 'admins.set': 'Set a staff role', 'admins.remove': 'Removed from the staff',
    'gifts.insert': 'Made a credit gift', 'gifts.update': 'Changed a gift', 'gifts.delete': 'Deleted a gift', 'ops.prune': 'Cleared old statistics', 'ops.rollback': 'Rolled the site back' };
  const tb = el('tbody');
  for (const r of data) tb.append(el('tr', null, el('td', { className: 'mute small', text: when(r.at) }), el('td', { text: nameOf(r.admin_id) }), el('td', { text: WHAT[r.action] || r.action }),
    el('td', null, r.target_user ? playerLink(r.target_user) : ''), el('td', null, el('pre', { text: JSON.stringify(r.detail).slice(0, 400) }))));
  page('Log', 'Every change staff make to someone else\'s data, newest first. Nobody can edit or delete this log from here. Download all of it under System.',
    data.length ? el('div', { className: 'wrap' }, el('table', null, el('thead', null, el('tr', null, ...['When', 'Staff', 'What', 'Player', 'Details'].map(h => el('th', { text: h })))), tb)) : el('p', { className: 'mute', text: 'Nothing has been logged yet.' }));
}


/* ---------- v30: charts, CSV, analytics, errors, feedback, gifts, system ---------- */
const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '–';
const mins = m => m == null ? '–' : m < 60 ? `${Math.round(m * 10) / 10} min` : `${Math.floor(m / 60)} h ${Math.round(m % 60)} min`;
const niceMax = v => { const p = Math.pow(10, Math.floor(Math.log10(Math.max(1, v)))); for (const k of [1, 2, 2.5, 5, 10]) if (k * p >= v) return k * p; return 10 * p; };
const shortDay = d => new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
async function token() { const { data } = await S.sb.auth.getSession(); return data && data.session ? data.session.access_token : ''; }
async function api(path, opt = {}) {
  const r = await fetch(path, { ...opt, headers: { Authorization: 'Bearer ' + await token(), ...(opt.headers || {}) }, cache: 'no-store' });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `The server answered ${r.status}.`);
  return j;
}

/* A downloadable CSV. Cells that start like a spreadsheet formula get a quote mark so Excel shows them as text. */
function csv(name, head, rows) {
  const cell = v => { let s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const text = '﻿' + [head, ...rows].map(r => r.map(cell).join(',')).join('\r\n');
  const a = el('a', { href: URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' })), download: `stacks-${name}-${new Date().toISOString().slice(0, 10)}.csv` });
  document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
const csvBtn = (label, fn) => btn(label, async e => { const b = e.currentTarget; b.disabled = true; try { await fn(); } catch (er) { alert(errText(er)); } b.disabled = false; });
async function allRows(make, cap = 20000) { const out = []; for (let i = 0; i < cap; i += 1000) { const { data, error } = await make().range(i, i + 999); if (error) throw error; out.push(...data); if (data.length < 1000) break; } return out; }

/* ---------- charts ----------
   Drawn here as SVG, so there is no chart library to load. Colours come from CSS
   classes, so light and dark themes each use their own checked palette. Every chart
   has a hover read-out and a table view, so no value depends on colour alone. */
const NS = 'http://www.w3.org/2000/svg';
const sv = (t, a, txt) => { const e = document.createElementNS(NS, t); for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; };
const fmtN = n => Number(n || 0).toLocaleString();
const compact = n => { n = Number(n) || 0; const a = Math.abs(n); return a >= 1e6 ? (n / 1e6).toFixed(a >= 1e7 ? 0 : 1) + 'M' : a >= 1e4 ? Math.round(n / 1e3) + 'k' : a >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(Math.round(n * 10) / 10); };
function chartCard(title, sub, body, rows, cols) {
  const head = el('div', { className: 'ch' }, el('h3', { text: title }), sub ? el('span', { className: 'sub', text: sub }) : null);
  const kids = [head, body];
  if (rows) {
    const tb = el('tbody'); for (const r of rows) tb.append(el('tr', null, ...r.map(c => el('td', { text: c }))));
    kids.push(el('details', null, el('summary', { text: 'Show as a table' }), el('div', { className: 'wrap' }, el('table', null, el('thead', null, el('tr', null, ...cols.map(c => el('th', { text: c })))), tb))));
  }
  return el('div', { className: 'card' }, ...kids);
}
function placeTip(tip, fx) { tip.hidden = false; tip.style.left = `clamp(0px, calc(${fx * 100}% - 70px), calc(100% - 180px))`; }
/* Column chart: one series, a hover tooltip on every column, and a table view underneath. */
function colChart(rows, { title, fmt = fmtN, h = 170, tickEvery, sub } = {}) {
  const W = 760, H = h, L = 44, R = 8, T = 10, B = 24, n = rows.length || 1;
  const top = niceMax(Math.max(1, ...rows.map(r => r.n))), cw = (W - L - R) / n, bw = Math.max(2, Math.min(28, cw - 2));
  const y = v => T + (H - T - B) * (1 - v / top);
  const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': title || 'Chart' });
  for (const v of [0, top / 2, top]) { svg.append(sv('line', { class: v ? 'gl' : 'ax', x1: L, x2: W - R, y1: y(v), y2: y(v) }), sv('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end' }, compact(v))); }
  const every = tickEvery || Math.max(1, Math.ceil(n / 7));
  const tip = el('div', { className: 'tip', hidden: true }), wrap = el('div', { className: 'chart' });
  rows.forEach((r, i) => {
    const x = L + i * cw + (cw - bw) / 2, yt = y(r.n), yb = y(0), rr = Math.min(4, bw / 2, yb - yt);
    if (r.n > 0) svg.append(sv('path', { class: 'm1', d: `M${x},${yb}V${yt + rr}Q${x},${yt} ${x + rr},${yt}H${x + bw - rr}Q${x + bw},${yt} ${x + bw},${yt + rr}V${yb}Z` }));
    if (i % every === 0 || i === n - 1) svg.append(sv('text', { x: x + bw / 2, y: H - 6, 'text-anchor': 'middle' }, r.k));
    const hit = sv('rect', { x: L + i * cw, y: T, width: cw, height: H - T - B, fill: 'transparent' });
    hit.addEventListener('pointerenter', () => { tip.replaceChildren(el('b', { text: fmt(r.n) }), el('div', { text: r.tip || r.k })); placeTip(tip, (L + i * cw + cw / 2) / W); });
    hit.addEventListener('pointerleave', () => { tip.hidden = true; });
    svg.append(hit);
  });
  wrap.append(svg, tip);
  return chartCard(title, sub, wrap, rows.map(r => [r.tip || r.k, fmt(r.n)]), ['When', 'Value']);
}
/* Line chart for anything over time: up to three series on one axis, a legend when
   there is more than one, a crosshair that reads every series at once, optional
   guide lines (a target or a limit), and a table view. */
function lineChart(rows, { title, series, fmt = fmtN, h = 200, sub, guides = [], area, min0 = true } = {}) {
  const W = 760, H = h, L = 44, R = 12, T = 12, B = 26, n = rows.length;
  const vals = rows.flatMap(r => series.map(s => Number(r[s.key]) || 0)).concat(guides.map(g => g.v));
  const top = niceMax(Math.max(1, ...vals)), lo = min0 ? 0 : 0;
  const x = i => n < 2 ? (L + W - R) / 2 : L + (W - L - R) * i / (n - 1), y = v => T + (H - T - B) * (1 - (v - lo) / (top - lo));
  const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': title || 'Chart' });
  for (const v of [0, top / 4, top / 2, top * 3 / 4, top]) svg.append(sv('line', { class: v ? 'gl' : 'ax', x1: L, x2: W - R, y1: y(v), y2: y(v) }));
  for (const v of [0, top / 2, top]) svg.append(sv('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end' }, compact(v)));
  for (const g of guides) { svg.append(sv('line', { class: 'guide', x1: L, x2: W - R, y1: y(g.v), y2: y(g.v) }), sv('text', { class: 'gtx', x: W - R, y: y(g.v) - 5, 'text-anchor': 'end' }, g.label)); }
  const every = Math.max(1, Math.ceil(n / 7));
  rows.forEach((r, i) => { if (i % every === 0 || i === n - 1) svg.append(sv('text', { x: x(i), y: H - 7, 'text-anchor': i === 0 && n > 1 ? 'start' : i === n - 1 && n > 1 ? 'end' : 'middle' }, r.k)); });
  series.forEach((s, si) => {
    const pts = rows.map((r, i) => [x(i), y(Number(r[s.key]) || 0)]);
    if (!pts.length) return;
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('');
    if (area && si === 0 && n > 1) svg.append(sv('path', { class: 'ar1', d: d + `L${pts[n - 1][0]},${y(0)}L${pts[0][0]},${y(0)}Z` }));
    svg.append(sv('path', { class: 'ln k' + (si + 1), d }));
    if (n === 1) svg.append(sv('circle', { class: 'pt m' + (si + 1), cx: pts[0][0], cy: pts[0][1], r: 4.5 }));
  });
  const xh = sv('line', { class: 'xh', y1: T, y2: H - B, visibility: 'hidden' }), dots = series.map((s, si) => sv('circle', { class: 'pt m' + (si + 1), r: 4.5, visibility: 'hidden' }));
  svg.append(xh, ...dots);
  const tip = el('div', { className: 'tip', hidden: true }), wrap = el('div', { className: 'chart' });
  const hit = sv('rect', { x: L, y: T, width: W - L - R, height: H - T - B, fill: 'transparent' });
  const show = ev => {
    if (!n) return;
    const box = svg.getBoundingClientRect(), fx = box.width ? (ev.clientX - box.left) / box.width * W : L;
    const i = Math.max(0, Math.min(n - 1, Math.round((fx - L) / ((W - L - R) / Math.max(1, n - 1)))));
    const r = rows[i];
    xh.setAttribute('x1', x(i)); xh.setAttribute('x2', x(i)); xh.setAttribute('visibility', 'visible');
    series.forEach((s, si) => { dots[si].setAttribute('cx', x(i)); dots[si].setAttribute('cy', y(Number(r[s.key]) || 0)); dots[si].setAttribute('visibility', 'visible'); });
    tip.replaceChildren(el('div', { className: 'small', text: r.tip || r.k }), ...series.map((s, si) => el('div', { className: 'tr' }, el('i', { className: 'sw' + (si + 1) }), el('span', { text: s.name + ' ' }), el('b', { text: (s.fmt || fmt)(r[s.key]) }))));
    placeTip(tip, x(i) / W);
  };
  hit.addEventListener('pointermove', show); hit.addEventListener('pointerenter', show);
  hit.addEventListener('pointerleave', () => { tip.hidden = true; xh.setAttribute('visibility', 'hidden'); dots.forEach(d => d.setAttribute('visibility', 'hidden')); });
  svg.append(hit);
  const legend = series.length > 1 ? el('div', { className: 'legend' }, ...series.map((s, si) => el('span', null, el('i', { className: 'sw' + (si + 1) }), s.name))) : null;
  wrap.append(svg, tip);
  return chartCard(title, sub, el('div', null, legend, wrap), rows.map(r => [r.tip || r.k, ...series.map(s => (s.fmt || fmt)(r[s.key]))]), ['When', ...series.map(s => s.name)]);
}
/* Sparkline for a KPI tile: the shape of the period, no axes. */
function spark(values) {
  const W = 120, H = 30, n = values.length;
  const s = sv('svg', { class: 'spark', viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  if (n < 2) return s;
  const mx = Math.max(1, ...values), x = i => W * i / (n - 1), y = v => H - 2 - (H - 4) * v / mx;
  const d = values.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(v).toFixed(1)).join('');
  s.append(sv('path', { d: d + `L${W},${H}L0,${H}Z`, fill: 'var(--s1)', opacity: '.12' }), sv('path', { d, fill: 'none', stroke: 'var(--s1)', 'stroke-width': 1.6, 'vector-effect': 'non-scaling-stroke' }));
  return s;
}
/* Change against the previous period of the same length, worded and coloured. */
function delta(cur, prev, { goodUp = true } = {}) {
  if (!prev && !cur) return el('span', { className: 'delta flat', text: 'no change' });
  if (!prev) return el('span', { className: 'delta flat', text: 'new' });
  const p = Math.round((cur - prev) / prev * 100);
  if (!p) return el('span', { className: 'delta flat', text: 'same as before' });
  const good = (p > 0) === goodUp;
  return el('span', { className: 'delta ' + (good ? 'up' : 'down'), text: (p > 0 ? '▲ ' : '▼ ') + Math.abs(p) + '%', title: `${p > 0 ? 'Up' : 'Down'} ${Math.abs(p)}% on the period before` });
}
/* KPI tile with a sparkline and the change against the period before. */
function kpi(value, label, { series, cur, prev, href, sub, goodUp } = {}) {
  const kids = [el('b', null, String(value), cur != null ? delta(cur, prev, { goodUp }) : null), el('span', { text: label })];
  if (sub) kids.push(el('div', { className: 'mute small', text: sub }));
  if (series) kids.push(spark(series));
  return href ? el('a', { className: 'stat', href }, ...kids) : el('div', { className: 'stat' }, ...kids);
}
/* 24 hour strip on one blue ramp: darker means busier. Values are in the tooltip and table. */
function heatStrip(title, counts, sub) {
  const mx = Math.max(1, ...counts), step = v => v <= 0 ? 'var(--q1)' : `var(--q${Math.min(6, 1 + Math.ceil(v / mx * 5))})`;
  const hh = h => String(h).padStart(2, '0') + ':00';
  const strip = el('div', { className: 'heat', role: 'img', ariaLabel: title }, ...counts.map((v, h) => el('i', { style: `background:${step(v)}`, title: `${hh(h)} to ${String(h).padStart(2, '0')}:59: ${fmtN(v)}` })));
  const axis = el('div', { className: 'heatx' }, ...[0, 3, 6, 9, 12, 15, 18, 21].map(h => el('span', { text: hh(h) })));
  const scale = el('div', { className: 'legend', style: 'margin-top:8px' }, el('span', { text: 'Quiet' }), ...[1, 2, 3, 4, 5, 6].map(i => el('i', { style: `background:var(--q${i})` })), el('span', { text: 'Busy' }));
  return chartCard(title, sub, el('div', null, strip, axis, scale), counts.map((v, h) => [hh(h), fmtN(v)]), ['Hour', 'Count']);
}
/* Part to whole in one bar, with every part named and counted beside it. */
function splitBar(title, rows, sub) {
  const sum = rows.reduce((a, r) => a + r.n, 0) || 1, top = rows.slice(0, 3), rest = rows.slice(3).reduce((a, r) => a + r.n, 0);
  const parts = rest ? [...top, { k: 'Other', n: rest }] : top, cls = ['sw1', 'sw2', 'sw3', ''];
  const bar = el('div', { className: 'split', role: 'img', ariaLabel: title }, ...parts.map((p, i) => el('i', { className: cls[i], style: `width:${p.n / sum * 100}%;${i === 3 ? 'background:var(--faint)' : ''}`, title: `${p.k}: ${pct(p.n, sum)}` })));
  const legend = el('div', { className: 'legend' }, ...parts.map((p, i) => el('span', null, el('i', { className: cls[i], style: i === 3 ? 'background:var(--faint)' : '' }), `${p.k} ${pct(p.n, sum)}`)));
  return chartCard(title, sub, rows.length ? el('div', null, bar, legend) : el('p', { className: 'empty', text: 'No data yet.' }));
}
/* Ranked list with bars: label, bar and value in one row, so nothing depends on colour alone. */
function barList(title, rows, total, sub) {
  const max = Math.max(1, ...rows.map(r => r.n)), sum = total || rows.reduce((a, r) => a + r.n, 0);
  return chartCard(title, sub, rows.length ? el('div', { className: 'bars' }, ...rows.map(r => el('div', { className: 'bar', title: `${r.k}: ${r.n.toLocaleString()}` },
    el('span', { className: 'bk', text: r.k }), el('span', { className: 'bt' }, el('i', { style: `width:${Math.max(1.5, r.n / max * 100)}%` })),
    el('span', { className: 'bn', text: `${r.n.toLocaleString()} (${pct(r.n, sum)})` })))) : el('p', { className: 'empty', text: 'No data yet.' }));
}
/* A rate cell for cohort tables: the shade grows with the rate on one blue ramp, and the
   number is always printed, so the shade only helps the eye find patterns. */
function heatCell(n, of) {
  const r = of ? n / of : 0, step = Math.min(6, 1 + Math.round(r * 5 / 0.6));
  const dark = isDark() ? step <= 3 : step >= 5;
  return el('span', { className: 'hc', style: `display:inline-block;min-width:64px;padding:3px 8px;border-radius:5px;background:var(--q${of ? step : 1});color:${dark ? '#fff' : '#161c22'}` },
    el('b', { text: pct(n, of) }), el('span', { style: 'opacity:.8;font-size:12px', text: ` ${n}` }));
}
/* Net change around zero: above the line in blue, below it in red, each with its value
   in the tooltip and the table. */
function netChart(rows, { title, sub, fmt = fmtN, h = 200 } = {}) {
  const W = 520, H = h, L = 52, R = 8, T = 10, B = 24, n = rows.length || 1;
  const m = niceMax(Math.max(1, ...rows.map(r => Math.abs(r.n)))), cw = (W - L - R) / n, bw = Math.max(2, Math.min(24, cw - 2));
  const y = v => T + (H - T - B) * (1 - (v + m) / (2 * m));
  const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': title });
  for (const v of [-m, 0, m]) svg.append(sv('line', { class: v ? 'gl' : 'ax', x1: L, x2: W - R, y1: y(v), y2: y(v) }), sv('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end' }, (v > 0 ? '+' : '') + compact(v)));
  const every = Math.max(1, Math.ceil(n / 5)), tip = el('div', { className: 'tip', hidden: true }), wrap = el('div', { className: 'chart' });
  rows.forEach((r, i) => {
    const x = L + i * cw + (cw - bw) / 2, y0 = y(0), y1 = y(r.n);
    if (r.n) svg.append(sv('rect', { class: r.n > 0 ? 'm1' : '', style: r.n > 0 ? null : 'fill:var(--bad)', x, y: Math.min(y0, y1), width: bw, height: Math.max(1, Math.abs(y1 - y0)), rx: 2 }));
    if (i % every === 0 || i === n - 1) svg.append(sv('text', { x: x + bw / 2, y: H - 6, 'text-anchor': 'middle' }, r.k));
    const hit = sv('rect', { x: L + i * cw, y: T, width: cw, height: H - T - B, fill: 'transparent' });
    hit.addEventListener('pointerenter', () => { tip.replaceChildren(el('b', { text: (r.n > 0 ? '+' : '') + fmt(r.n) }), el('div', { text: r.tip || r.k })); placeTip(tip, (L + i * cw + cw / 2) / W); });
    hit.addEventListener('pointerleave', () => { tip.hidden = true; });
    svg.append(hit);
  });
  wrap.append(svg, tip);
  return chartCard(title, sub, wrap, rows.map(r => [r.tip || r.k, (r.n > 0 ? '+' : '') + fmt(r.n)]), ['When', 'Net']);
}
const tile = (v, label, sub) => el('div', { className: 'stat' }, el('b', { text: String(v) }), el('span', { text: label }), sub ? el('div', { className: 'mute small', text: sub }) : null);
const kv = o => Object.entries(o || {}).map(([k, n]) => ({ k, n: Number(n) || 0 })).sort((a, b) => b.n - a.n);
const kn = a => (a || []).map(r => ({ k: String(r.k), n: Number(r.n) || 0 }));

/* ---------- analytics ---------- */
const VDASH = 'https://vercel.com/socraticstep/app-socraticstep';
async function analytics(arg) {
  const days = [7, 30, 90].includes(Number(arg)) ? Number(arg) : 30;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const [{ data: s }, two] = await Promise.all([q(S.sb.rpc('ops_stats', { p_days: days, p_tz: tz })), S.sb.rpc('ops_stats', { p_days: days * 2, p_tz: tz }).then(r => r, () => null)]);
  const range = el('select', { ariaLabel: 'Time range' }, ...[[7, 'Last 7 days'], [30, 'Last 30 days'], [90, 'Last 90 days']].map(([v, t]) => el('option', { value: v, text: t })));
  range.value = String(days); range.addEventListener('change', () => location.hash = 'analytics/' + range.value);
  const D = s.days || [], T = s.totals || {}, N = s.now || {}, R = s.retention || {};
  /* the period before, of the same length, for the change shown on each tile */
  const W2 = (two && two.data && two.data.days) || [], P = W2.length > D.length ? W2.slice(0, W2.length - D.length) : [];
  const sum = (a, k) => a.reduce((t, d) => t + (Number(d[k]) || 0), 0), ser = k => D.map(d => Number(d[k]) || 0);
  const trend = k => P.length ? { cur: sum(D, k), prev: sum(P, k), series: ser(k) } : { series: ser(k) };
  const line = (title, series, o = {}) => lineChart(D.map(d => ({ k: shortDay(d.d), tip: shortDay(d.d), ...d })), { title, series, ...o });
  const hours = Array.from({ length: 24 }, (_, h) => ((s.hours_of_day || []).find(x => x.h === h) || {}).n || 0);
  const ver = el('div', null, el('p', { className: 'mute', text: 'Loading Vercel…' }));
  const exportDays = () => csv('daily', ['day', 'sessions', 'visitors', 'signed_in_players', 'minutes', 'new_accounts', 'races', 'fines'], D.map(d => [d.d, d.sessions, d.visitors, d.players, d.minutes, d.signups, d.races, d.fines]));
  const before = P.length ? `Change against the ${days} days before` : null;
  page('Analytics', `Play statistics from the game itself, counted in ${s.tz}. Players who switch statistics off in Settings, or whose browser sends Global Privacy Control, are not counted.`,
    tools(range, csvBtn('Download daily CSV', exportDays)),
    el('div', { className: 'stats' }, tile(N.online ?? 0, 'Playing now', 'Seen in the last 3 minutes'), tile(N.dau ?? 0, 'Players today'), tile(N.wau ?? 0, 'Players this week'), tile(N.mau ?? 0, 'Players this month'),
      tile(pct(R.d1 || 0, R.cohort || 0), 'Came back next day', `${R.back || 0} of ${R.cohort || 0} new players returned at some point`)),
    el('div', { className: 'stats' }, kpi((T.sessions ?? 0).toLocaleString(), 'Sessions', trend('sessions')), kpi((T.visitors ?? 0).toLocaleString(), 'Different players', trend('visitors')),
      kpi(`${T.hours ?? 0} h`, 'Time played', trend('minutes')), kpi(mins(T.median_min), 'Typical session', { sub: `Average ${mins(T.avg_min)}` }), kpi(fmtN(T.signups ?? sum(D, 'signups')), 'New accounts', trend('signups'))),
    before ? el('p', { className: 'mute small', style: 'margin:-6px 0 14px', text: before + '.' }) : null,
    el('div', { className: 'dash' },
      cls('c12', line('Sessions per day', [{ key: 'sessions', name: 'Sessions' }, { key: 'visitors', name: 'Different players' }, { key: 'players', name: 'Signed-in players' }], { area: false })),
      cls('c6', line('Minutes played per day', [{ key: 'minutes', name: 'Minutes' }], { area: true })),
      cls('c6', colChart(D.map(d => ({ k: shortDay(d.d), n: d.signups || 0, tip: shortDay(d.d) })), { title: 'New accounts per day' })),
      cls('c6', line('Races and fines per day', [{ key: 'races', name: 'Races finished' }, { key: 'fines', name: 'Fines' }])),
      cls('c6', heatStrip('When sessions start (your time)', hours, s.tz)),
      cls('c4', splitBar('Devices', kv(s.devices))), cls('c4', splitBar('Graphics quality', kn(s.quality))), cls('c4', splitBar('Game version', kn(s.builds)))),
    el('div', { className: 'grid2', style: 'margin-top:14px' }, barList('Devices', kv(s.devices)), barList('Browsers', kn(s.browsers)), barList('Systems', kn(s.os)), barList('Where players came from', kn(s.refs)),
      barList('Languages', kn(s.langs)), barList('What players did', kn(s.events))),
    el('h2', { style: 'margin-top:28px', text: 'Vercel Web Analytics' }), el('p', { className: 'lead', text: 'Page visits counted by Vercel, which also sees visitors who never start a game.' }), ver);
  vercelPanel(ver, days).catch(e => ver.replaceChildren(el('p', { className: 'msg err', text: errText(e) })));
}
const cls = (c, node) => { if (node) node.classList.add(c); return node; };
function vercelSetup(box) {
  box.replaceChildren(el('div', { className: 'card' }, el('h3', { style: 'margin-top:0', text: 'Connect Vercel to this portal' }),
    el('p', { className: 'small', text: 'The portal reads Vercel through a private key that only the server sees. To switch it on, an owner of the Vercel team does this once:' }),
    el('ol', { className: 'small' }, el('li', { text: 'In Vercel, open Account Settings, then Tokens, and create a token scoped to the socraticstep team.' }),
      el('li', { text: 'In the app-socraticstep project, open Settings, then Environment Variables, and add it as VERCEL_TOKEN for Production.' }),
      el('li', { text: 'Redeploy the latest production deployment so the server picks it up.' }),
      el('li', { text: 'In the project, open Analytics and Speed Insights and switch both on if they are off.' })),
    el('p', null, el('a', { href: VDASH, target: '_blank', rel: 'noopener', text: 'Open the project in Vercel' }))));
}
const pickKey = r => { for (const k of ['key', 'value', 'day', 'date', 'requestPath', 'path', 'referrerHostname', 'referrer', 'country', 'deviceType', 'browserName', 'osName']) if (r[k] != null && typeof r[k] !== 'object') return String(r[k]); const f = Object.values(r).find(v => typeof v === 'string'); return f || '–'; };
const pickNum = r => { for (const k of ['visitors', 'devices', 'total', 'pageviews', 'pageViews', 'count', 'sessions']) if (typeof r[k] === 'number') return r[k]; const f = Object.values(r).find(v => typeof v === 'number'); return f || 0; };
async function vercelPanel(box, days) {
  const v = await api('/api/vercel?days=' + days);
  if (!v.configured) return vercelSetup(box);
  const A = v.analytics || {}, list = rows => (rows || []).map(r => ({ k: pickKey(r) || 'direct', n: pickNum(r) }));
  const tot = A.total || {}, nums = Object.entries(tot).filter(([, n]) => typeof n === 'number');
  const dayRows = (A.day || []).map(r => { const k = pickKey(r); return { k: /^\d{4}-\d\d-\d\d/.test(k) ? shortDay(k.slice(0, 10)) : k, n: pickNum(r) }; });
  const names = { visitors: 'Visitors', devices: 'Visitors', pageviews: 'Page views', pageViews: 'Page views', total: 'Page views', bounceRate: 'Bounce rate' };
  const errs = Object.entries(v.errors || {}).filter(([k]) => k !== 'deployments');
  box.replaceChildren(
    nums.length ? el('div', { className: 'stats' }, ...nums.slice(0, 4).map(([k, n]) => tile(n.toLocaleString(), names[k] || k))) : null,
    dayRows.length ? lineChart(dayRows.map(r => ({ ...r, tip: r.k })), { title: 'Visitors per day (Vercel)', series: [{ key: 'n', name: 'Visitors' }], area: true }) : null,
    el('div', { className: 'grid2' }, barList('Pages', list(A.paths)), barList('Referrers', list(A.refs)), barList('Countries', list(A.countries)), barList('Devices', list(A.devices)), barList('Browsers', list(A.browsers)), barList('Systems', list(A.os))),
    errs.length ? el('p', { className: 'mute small', text: `Some Vercel figures could not be read: ${errs.map(([k, e]) => `${k} (${e})`).join('; ')}. If it says analytics is not enabled, switch Web Analytics on for the project.` }) : null,
    el('p', null, el('a', { href: VDASH + '/analytics', target: '_blank', rel: 'noopener', text: 'Open full analytics in Vercel' }), ' and ', el('a', { href: VDASH + '/speed-insights', target: '_blank', rel: 'noopener', text: 'Speed Insights' })));
}

/* ---------- v31 insight pages: performance, first visit, retention, economy, map, alerts ---------- */
const NEEDS_DB = e => /Could not find the function|PGRST202|schema cache|does not exist/i.test(String((e && (e.message || e.code || e.hint)) || e || ''));
const tzName = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
async function insights(days) {
  const k = days + '|' + tzName();
  if (S.ins && S.ins.k === k && Date.now() - S.ins.at < 60000) return S.ins.d;
  const { data } = await q(S.sb.rpc('ops_insights', { p_days: days, p_tz: tzName() }));
  S.ins = { k, at: Date.now(), d: data || {} };
  return S.ins.d;
}
function daysPick(sec, days, opts = [7, 30, 90]) {
  const s = el('select', { ariaLabel: 'Time range' }, ...opts.map(v => el('option', { value: v, text: `Last ${v} days` })));
  s.value = String(days); s.addEventListener('change', () => location.hash = sec + '/' + s.value);
  return s;
}
const argDays = (arg, def = 30) => [1, 7, 30, 90].includes(Number(arg)) ? Number(arg) : def;
const num = v => v == null ? '–' : Number(v).toLocaleString();
const secs = ms => ms == null ? '–' : (ms / 1000).toFixed(ms < 10000 ? 1 : 0) + ' s';
function table(head, rows, opt = {}) {
  const tb = el('tbody');
  for (const r of rows) tb.append(el('tr', null, ...r.map((c, i) => el('td', { className: i && opt.mute ? 'mute' : '' }, c instanceof Node ? c : String(c ?? '')))));
  return el('div', { className: 'wrap' }, el('table', null, el('thead', null, el('tr', null, ...head.map(h => el('th', { text: h })))), tb));
}
const TIER = { '0': 'Software (no graphics card)', '1': 'Low', '2': 'Middle', '3': 'High', '?': 'Unknown' };
const fpsTag = f => f == null ? tag('–') : f >= 50 ? tag(f + ' fps', 'on') : f >= 30 ? tag(f + ' fps', 'warn') : tag(f + ' fps', 'bad');

/* ---------- performance ---------- */
async function perf(arg) {
  const days = argDays(arg), d = await insights(days), P = d.perf || {}, R = d.releases || [];
  const FB = ['under 15', '15 to 24', '25 to 34', '35 to 49', '50 to 57', '58 and up'], LB = ['under 2 s', '2 to 4 s', '4 to 8 s', '8 to 15 s', '15 to 30 s', '30 s and up'];
  const hist = (vals, labels, title) => colChart((vals || []).map((n, i) => ({ k: labels[i], n: n || 0 })), { title, tickEvery: 1 });
  page('Performance', 'How smoothly the game runs on players’ devices. Frame rate is measured only while someone is actually playing with the tab in view.',
    tools(daysPick('perf', days)),
    el('div', { className: 'stats' }, tile(P.fps ?? '–', 'Typical frames a second', `Measured in ${num(P.n)} of ${num(P.all)} sessions`), tile(P.low ?? '–', 'Frames a second at the slowest moments', 'The slowest 5% of frames'),
      tile(P.slow == null ? '–' : Math.round(P.slow * 100) + '%', 'Sessions under 30 fps'), tile(secs(P.load), 'Typical load time', `9 in 10 load within ${secs(P.load90)}`),
      tile(P.heap ? Math.round(P.heap) + ' MB' : '–', 'Typical memory used', 'Chrome and Edge report this'), tile(num(P.gl), 'Sessions with a graphics crash', 'The browser lost WebGL')),
    el('div', { className: 'dash' },
      cls('c6', lineChart((P.daily || []).map(r => ({ k: shortDay(r.d), tip: shortDay(r.d), f: r.fps || 0 })), { title: 'Typical frames a second per day', sub: 'Above 50 is smooth, under 30 feels choppy', series: [{ key: 'f', name: 'Typical fps' }], guides: [{ v: 30, label: '30 fps' }, { v: 50, label: '50 fps' }] })),
      cls('c6', lineChart((P.daily || []).map(r => ({ k: shortDay(r.d), tip: shortDay(r.d), l: Math.round((r.load || 0) / 100) / 10 })), { title: 'Average load time per day (seconds)', series: [{ key: 'l', name: 'Load time' }], fmt: n => Number(n || 0).toFixed(1) + ' s', area: true }))),
    el('div', { style: 'height:14px' }),
    el('div', { className: 'grid2' }, hist(P.fps_hist, FB, 'Sessions by frames a second'), hist(P.load_hist, LB, 'Sessions by load time')),
    el('h3', { text: 'By graphics card class' }),
    table(['Class', 'Sessions', 'Average', 'Slowest moments'], (P.tiers || []).map(r => [TIER[r.k] || r.k, num(r.n), fpsTag(r.fps), r.low ?? '–'])),
    el('h3', { text: 'By device' }),
    table(['Device', 'Sessions', 'Average', 'Load'], (P.devices || []).map(r => [r.k, num(r.n), fpsTag(r.fps), secs(r.load)])),
    el('div', { className: 'grid2', style: 'margin-top:14px' },
      table(['Graphics setting', 'Sessions', 'Average'], (P.quality || []).map(r => [r.k === '?' ? 'Not reported' : r.k, num(r.n), fpsTag(r.fps)])),
      table(['Device memory', 'Sessions', 'Average'], (P.mem || []).map(r => [r.k + ' GB', num(r.n), fpsTag(r.fps)]))),
    el('h3', { text: 'Graphics cards' }),
    el('p', { className: 'mute small', style: 'margin-top:0', text: 'The 15 most common. Cards with low frame rates or crashes are where the game needs lighter settings.' }),
    table(['Card', 'Class', 'Sessions', 'Average', 'Slowest', 'Crashes'], (P.gpus || []).map(r => [r.k, TIER[String(r.t ?? '?')] || '', num(r.n), fpsTag(r.fps), r.low ?? '–', r.gl ? tag(String(r.gl), 'bad') : '0'])),
    el('h3', { text: 'Versions' }),
    el('p', { className: 'mute small', style: 'margin-top:0', text: 'Compare a new release with the one before it. Error reports count every report for that version.' }),
    table(['Version', 'Sessions', 'Average', 'Graphics crashes', 'Error reports', 'Minutes a session', 'New players who moved', 'Last seen'],
      R.map(r => [r.b || '?', num(r.n), fpsTag(r.fps), num(r.gl), num(r.errs), r.mins ?? '–', `${num(r.moved)} of ${num(r.firsts)}`, when(r.last)])));
}

/* ---------- first visit ---------- */
const STEPS = ['Opened the game', 'Saw the title screen', 'Started playing', 'Drove or walked 100 m', 'Took a job, race or ride', 'Finished a goal'];
async function funnel(arg) {
  const days = argDays(arg), d = await insights(days), F = d.funnel || {}, T = F.times || {};
  const which = el('select', { ariaLabel: 'Players' }, el('option', { value: 'new', text: 'First visits only' }), el('option', { value: 'all', text: 'Every session' }), el('option', { value: 'phone', text: 'First visits on phones and tablets' }));
  const box = el('div');
  const draw = () => {
    const v = F[which.value] || [], top = v[0] || 0, stay = (F.stay || {})[which.value] || 0;
    const rows = STEPS.map((s, i) => {
      const n = v[i] || 0, prev = i ? v[i - 1] || 0 : n, lost = prev - n;
      return el('div', { className: 'bar', title: `${s}: ${n}` }, el('span', { className: 'bk', text: `${i + 1}. ${s}` }),
        el('span', { className: 'bt' }, el('i', { style: `width:${top ? Math.max(1.5, n / top * 100) : 0}%` })),
        el('span', { className: 'bn', text: `${num(n)} (${pct(n, top)})${i && lost > 0 ? `, ${pct(lost, prev)} left here` : ''}` }));
    });
    box.replaceChildren(el('div', { className: 'card' }, el('div', { className: 'bars' }, ...rows),
      el('p', { className: 'mute small', style: 'margin:12px 0 0', text: `${num(stay)} of these (${pct(stay, top)}) started playing and stayed at least 10 minutes.` })));
  };
  which.addEventListener('change', draw); draw();
  const tb = STEPS.map((s, i) => [s, T[String(i)] != null ? (T[String(i)] < 120 ? T[String(i)] + ' s' : mins(T[String(i)] / 60)) : '–']).slice(1);
  page('First visit', 'Where new players drop off between opening the game and finishing their first goal. A big drop at one step is the first thing to fix.',
    tools(daysPick('funnel', days), which), box,
    el('h3', { text: 'Typical time to reach each step' }), table(['Step', 'Time after opening'], tb));
}

/* ---------- retention ---------- */
async function retention(arg) {
  const days = argDays(arg), d = await insights(days), C = d.cohorts || [], A = d.activity || {};
  const cell = (n, of, ok) => ok ? heatCell(n, of) : el('span', { className: 'mute small', text: 'too soon' });
  const LEN = ['under 1 min', '1 to 5 min', '5 to 15 min', '15 to 30 min', '30 to 60 min', 'over 1 h'], PER = ['1', '2', '3 to 5', '6 to 10', 'over 10'];
  page('Retention', 'Do players come back? Each row is the players whose first visit was in that week.',
    tools(daysPick('retention', days)),
    el('div', { className: 'stats' }, tile(num(A.dau), 'Players today'), tile(num(A.wau), 'Players this week'), tile(num(A.mau), 'Players this month'),
      tile(pct(A.dau || 0, A.mau || 0), 'Stickiness', 'Players today out of this month')),
    el('h3', { text: 'Return rate by first week' }),
    el('p', { className: 'mute small', style: 'margin-top:0', text: 'Next day: played the day after. Week 2: played on days 7 to 13. Month 2: played on days 30 to 59.' }),
    table(['First week', 'New players', 'Next day', 'Week 2', 'Month 2'], C.map(r => [shortDay(r.w), num(r.n), cell(r.d1, r.n, r.age >= 2), cell(r.d7, r.n, r.age >= 14), cell(r.d30, r.n, r.age >= 60)])),
    el('div', { className: 'grid2', style: 'margin-top:14px' },
      colChart((A.len || []).map((n, i) => ({ k: LEN[i], n })), { title: 'How long sessions last', tickEvery: 1 }),
      colChart((A.per || []).map((n, i) => ({ k: PER[i], n })), { title: `Sessions per player, last ${days} days`, tickEvery: 1 })));
}

/* ---------- economy ---------- */
const SRC = { ride_bus: 'Bus fares', ride_metro: 'Metro fares', ride_taxi: 'Taxi fares', ride_flight: 'Flights', study: 'Study pay', car_buy: 'Buying cars', car_sell: 'Selling cars', home_buy: 'Buying homes', rent: 'Rent',
  wanted_pay: 'Paying off a chase', driving_class: 'Driving class', repair: 'Repairs', tow: 'Towing', food: 'Food', race: 'Race prizes', goal: 'Goal rewards', mission: 'Mission rewards', job_taxi: 'Taxi driving pay', job_bus: 'Bus driving pay', gift: 'Staff gifts' };
const srcName = k => SRC[k] || (k.startsWith('job_') ? 'Job: ' + k.slice(4).replace(/_/g, ' ') : k.startsWith('fine_') ? 'Fines: ' + k.slice(5).replace(/_/g, ' ') : k.startsWith('ride_') ? 'Rides: ' + k.slice(5) : k.replace(/_/g, ' '));
async function economy(arg) {
  const days = argDays(arg), d = await insights(days), E = d.econ || {}, B = E.bal || {}, Fl = E.flows || [];
  const tin = Fl.reduce((a, r) => a + Number(r.in || 0), 0), tout = Fl.reduce((a, r) => a + Number(r.out || 0), 0), h = Number(E.hours) || 0;
  const daily = E.daily || [];
  page('Economy', 'Where players earn credits and where they spend them. If players pile up credits with nothing to buy, or run dry early, change job pay, fines and prizes in Settings.',
    tools(daysPick('economy', days), csvBtn('Download flows CSV', async () => csv('economy', ['source', 'earned', 'spent', 'times'], Fl.map(r => [r.k, r.in, r.out, r.n])))),
    el('div', { className: 'stats' }, tile(cr(tin), 'Earned'), tile(cr(tout), 'Spent'), tile(h ? cr(Math.round(tin / h)) : '–', 'Earned per hour played'), tile(h ? cr(Math.round(tout / h)) : '–', 'Spent per hour played'),
      tile(cr(B.p50), 'Typical balance', `Half of players hold between ${cr(B.p25)} and ${cr(B.p75)}`), tile(cr(B.p90), 'Richest 10% hold at least', `${num(B.neg)} players are below zero`)),
    el('div', { className: 'grid2' },
      barList('Where credits come from', Fl.filter(r => r.in > 0).map(r => ({ k: srcName(r.k), n: Number(r.in) })).sort((a, b) => b.n - a.n)),
      barList('Where credits go', Fl.filter(r => r.out > 0).map(r => ({ k: srcName(r.k), n: Number(r.out) })).sort((a, b) => b.n - a.n))),
    el('div', { className: 'dash', style: 'margin-top:14px' },
      cls('c7', lineChart(daily.map(r => ({ k: shortDay(r.d), tip: shortDay(r.d), i: Number(r.in) || 0, o: Number(r.out) || 0 })), { title: 'Credits earned and spent per day', fmt: n => cr(n), series: [{ key: 'i', name: 'Earned' }, { key: 'o', name: 'Spent' }] })),
      cls('c5', netChart(daily.map(r => ({ k: shortDay(r.d), tip: shortDay(r.d), n: (Number(r.in) || 0) - (Number(r.out) || 0) })), { title: 'Credits added to the game per day', sub: 'Earned minus spent', fmt: n => cr(n) }))));
}

/* ---------- map ---------- */
const MAPL = [['here', 'Where players spend time'], ['crash', 'Crashes'], ['chase', 'Police chases start'], ['fine', 'Fines'], ['busted', 'Arrests']];
let mapData = null, liveTimer = 0;
async function cityMap() { if (!mapData) { const r = await fetch('admin-map.json', { cache: 'force-cache' }); if (!r.ok) throw new Error('The city map could not be loaded.'); mapData = await r.json(); } return mapData; }
function drawCity(cv, M, cells, cellSize, live) {
  const [x0, x1, z0, z1] = M.bounds, W = cv.width, H = cv.height, s = Math.min(W / (x1 - x0), H / (z1 - z0));
  const ox = (W - (x1 - x0) * s) / 2, oz = (H - (z1 - z0) * s) / 2, X = x => ox + (x - x0) * s, Z = z => oz + (z - z0) * s;
  const g = cv.getContext('2d');
  g.fillStyle = '#e7ece9'; g.fillRect(0, 0, W, H);
  for (const [, a, b, c, d, col] of M.dists || []) { g.fillStyle = col || '#dde3e0'; g.globalAlpha = .55; g.fillRect(X(a), Z(c), (b - a) * s, (d - c) * s); }
  g.globalAlpha = 1; g.fillStyle = '#b9d6e6';
  if (M.river) g.fillRect(X(M.river[0]), 0, (M.river[1] - M.river[0]) * s, H);
  if (M.sea) g.fillRect(X(M.sea), 0, W - X(M.sea), H);
  if (M.lake) { g.beginPath(); g.ellipse(X(M.lake[0]), Z(M.lake[1]), M.lake[2] * s, M.lake[3] * s, 0, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = Math.max(2, 9 * s);
  for (const r of M.roads || []) { g.beginPath(); r.forEach(([x, z], i) => i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))); g.stroke(); }
  g.fillStyle = '#c4cbc8';
  for (const [x, z, w, d, rot] of M.blds || []) { g.save(); g.translate(X(x), Z(z)); g.rotate(rot || 0); g.fillRect(-w * s / 2, -d * s / 2, w * s, d * s); g.restore(); }
  g.lineWidth = Math.max(1.5, 3 * s);
  for (const l of M.metro || []) { g.strokeStyle = l.c; g.globalAlpha = .6; g.beginPath(); l.p.forEach(([x, z], i) => i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))); g.stroke(); }
  g.globalAlpha = 1;
  if (cells && cells.length) {
    const max = Math.max(...cells.map(c => c[2])), r = Math.max(4, cellSize * s * 1.1);
    g.globalCompositeOperation = 'multiply';
    for (const [cx, cz, n] of cells) {
      const t = Math.sqrt(n / max), x = X((cx + .5) * cellSize), z = Z((cz + .5) * cellSize);
      const gr = g.createRadialGradient(x, z, 0, x, z, r * (1 + t));
      gr.addColorStop(0, `rgba(${Math.round(255 - 40 * t)},${Math.round(150 - 120 * t)},40,${.35 + .55 * t})`); gr.addColorStop(1, 'rgba(255,200,60,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, z, r * (1 + t), 0, Math.PI * 2); g.fill();
    }
    g.globalCompositeOperation = 'source-over';
  }
  g.font = '600 11px "Schibsted Grotesk",system-ui,sans-serif'; g.fillStyle = '#12171c'; g.textAlign = 'center';
  for (const [n, x, z] of M.places || []) { g.beginPath(); g.arc(X(x), Z(z), 2.5, 0, Math.PI * 2); g.fill(); if (s > .45) g.fillText(n, X(x), Z(z) - 6); }
  if (live) for (const [x, z, m] of live) { g.fillStyle = m === 'walk' ? '#257de0' : m === 'drive' ? '#138c80' : '#a86a00'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(X(x), Z(z), 6, 0, Math.PI * 2); g.fill(); g.stroke(); }
}
async function map(arg) {
  clearInterval(liveTimer);
  const [lay0, d0] = String(arg || '').split(',');
  const layer = MAPL.some(l => l[0] === lay0) ? lay0 : lay0 === 'live' ? 'live' : 'here', days = argDays(d0, 7);
  const [M, ins] = await Promise.all([cityMap(), insights(days)]);
  const U = ins.use || {};
  const pick = el('select', { ariaLabel: 'Layer' }, ...MAPL.map(([k, t]) => el('option', { value: k, text: t })), el('option', { value: 'live', text: 'Players right now' }));
  pick.value = layer;
  const range = el('select', { ariaLabel: 'Time range', disabled: layer === 'live' }, ...[1, 7, 30, 90].map(v => el('option', { value: v, text: v === 1 ? 'Last day' : `Last ${v} days` })));
  range.value = String(days);
  const go = () => location.hash = `map/${pick.value},${range.value}`;
  pick.addEventListener('change', go); range.addEventListener('change', go);
  const cv = el('canvas', { width: 1100, height: 940, style: 'width:100%;height:auto;border-radius:8px;border:1px solid var(--line);display:block', role: 'img', ariaLabel: 'City map' });
  const note = el('p', { className: 'mute small' });
  const tm = (U.time || []).map(r => ({ k: r.k.startsWith('car_') ? 'Driving: ' + r.k.slice(4) : ({ walk: 'On foot', drive: 'Driving', bus: 'On the bus', metro: 'On the metro', maglev: 'On the maglev', inside: 'Inside buildings', taxi: 'In a taxi', flight: 'Flying' })[r.k] || r.k, n: Math.round(Number(r.v) / 60) }));
  const C = U.counts || {};
  page('City map', 'Where players go and where trouble happens. Positions are sampled every 30 seconds without names. Darker means more.',
    tools(pick, range),
    el('div', { className: 'card', style: 'padding:8px' }, cv, note),
    el('div', { className: 'stats' }, tile(num(C.crash), 'Crashes'), tile(num(C.chase), 'Police chases'), tile(num(C.busted), 'Arrests'), tile(num(C.fine), 'Fines'), tile(num(C.goal), 'Goals finished'), tile(num(C.gl_lost), 'Graphics crashes')),
    el('div', { className: 'grid2' }, barList('Places visited', kn(U.visits)), barList('Minutes by way of getting around', tm),
      barList('Rides taken', kn(U.rides)), barList('Jobs taken', kn(U.jobs)), barList('Races run', kn(U.races)), barList('Race medals', kn(U.medals).map(r => ({ k: MED[r.k] || (r.k === '0' ? 'No medal' : r.k), n: r.n }))),
      barList('Cars bought', kn(U.cars)), barList('Homes bought', kn(U.homes)), barList('Homes rented', kn(U.rents)), barList('Fines by kind', kn(U.fines))));
  if (layer === 'live') {
    const tick = async () => {
      if (!cv.isConnected) return clearInterval(liveTimer);
      try { const { data } = await q(S.sb.rpc('ops_live')); drawCity(cv, M, null, 20, data.pts || []); note.textContent = `${data.n} playing now, ${(data.pts || []).length} with a position. Blue on foot, green driving, amber riding. Updates every 15 seconds.`; }
      catch (e) { note.textContent = errText(e); }
    };
    await tick(); liveTimer = setInterval(tick, 15000);
  } else {
    const { data } = await q(S.sb.rpc('ops_map', { p_days: days, p_layer: layer }));
    drawCity(cv, M, data.cells || [], data.cell || 20, null);
    const tot = (data.cells || []).reduce((a, c) => a + c[2], 0);
    note.textContent = tot ? `${num(tot)} ${layer === 'here' ? 'position samples' : 'events'} in the last ${days === 1 ? 'day' : days + ' days'}.` : 'Nothing recorded for this layer yet.';
  }
}

/* ---------- alerts ---------- */
const AK = { slack: 'Slack', discord: 'Discord', webhook: 'Web hook', email: 'Email' };
async function alerts() {
  const own = isOwner(), m = msgEl();
  const [chs, logR, setR] = await Promise.all([q(S.sb.rpc('ops_alert_channels')), q(S.sb.from('alerts_log').select('at,rule,level,title,body,sent').order('at', { ascending: false }).limit(60)), q(S.sb.from('game_settings').select('value').eq('key', 'alerts').maybeSingle())]);
  const list = chs.data || [], A = Object.assign({ on: true, errors: 20, new_error: true, down: true, db_ms: 1500, gl: 5, bugs: true, slow: true, digest: true, digest_hour: 9, tz: 'Asia/Dhaka', cooldown: 60 }, setR.data ? setR.data.value : {});
  const act = async (fn, ok) => { try { await fn(); say(m, ok); setTimeout(rerun, 900); } catch (e) { say(m, errText(e), true); } };
  const ctb = list.map(c => [el('span', null, el('b', { text: c.label || AK[c.kind] }), el('div', { className: 'mute small', text: `${AK[c.kind]}: ${c.target}` })),
    c.active ? tag('On', 'on') : tag('Off'),
    c.status == null ? el('span', { className: 'mute small', text: 'Not used yet' }) : c.status >= 200 && c.status < 300 ? tag('Delivered', 'on') : tag(c.status ? 'Refused ' + c.status : 'No answer', 'bad'),
    own ? el('div', { className: 'row' }, btn('Send a test', () => act(() => q(S.sb.rpc('ops_alert_test', { p_id: c.id })), 'Test sent. Its result shows here after the next check, within 5 minutes.')),
      btn(c.active ? 'Switch off' : 'Switch on', () => act(() => q(S.sb.rpc('ops_alert_channel', { p_action: c.active ? 'off' : 'on', p_id: c.id })), 'Saved.')),
      btn('Remove', () => confirm('Remove this channel?') && act(() => q(S.sb.rpc('ops_alert_channel', { p_action: 'remove', p_id: c.id })), 'Removed.'), 'bad')) : '']);
  // add a channel
  const kind = el('select', { ariaLabel: 'Kind' }, ...Object.entries(AK).map(([k, t]) => el('option', { value: k, text: t })));
  const label = el('input', { type: 'text', maxLength: 40, placeholder: 'Name, for example Team' });
  const target = el('input', { type: 'text', maxLength: 400, style: 'flex:1;min-width:280px', autocomplete: 'off' });
  const key = el('input', { type: 'password', maxLength: 120, placeholder: 're_…', autocomplete: 'off' });
  const sender = el('input', { type: 'text', maxLength: 120, placeholder: 'Alerts <alerts@yourdomain.com>', autocomplete: 'off' });
  const help = el('p', { className: 'mute small', style: 'margin:6px 0 0' });
  const emailRow = el('div', { className: 'row', style: 'margin-top:8px' }, el('label', null, 'Resend API key', key), el('label', { style: 'flex:1' }, 'Sender (optional)', sender));
  const HELP = {
    slack: ['https://hooks.slack.com/services/…', 'In Slack, add the Incoming WebHooks app (or create an app with Incoming Webhooks), pick a channel and paste its webhook link here.'],
    discord: ['https://discord.com/api/webhooks/…', 'In Discord, open the channel settings, then Integrations, then Webhooks, create one and copy its link.'],
    webhook: ['https://…', 'Any public https address. It gets a JSON post with rule, level, title, body and at.'],
    email: ['you@example.com', 'Emails go through Resend. Make a free account at resend.com, create an API key and paste it here. Until you verify a domain there, Resend only delivers to the address you signed up with, sent from onboarding@resend.dev.']
  };
  const sync = () => { const [ph, hp] = HELP[kind.value]; target.placeholder = ph; help.textContent = hp; emailRow.hidden = kind.value !== 'email'; };
  kind.addEventListener('change', sync); sync();
  const add = () => act(async () => {
    await q(S.sb.rpc('ops_alert_channel', { p_action: 'add', p_kind: kind.value, p_label: clean(label.value), p_target: target.value.trim(), p_secret: kind.value === 'email' ? key.value.trim() : null, p_sender: kind.value === 'email' ? sender.value.trim() : null }));
    key.value = '';
  }, 'Channel added. Send a test to check it.');
  // rules
  const ck = v => el('input', { type: 'checkbox', checked: !!v, disabled: !own });
  const nm = (v, lo, hi) => el('input', { type: 'number', min: lo, max: hi, step: 1, value: v, disabled: !own, style: 'width:100px' });
  const R = { on: ck(A.on), errors: nm(A.errors, 0, 10000), new_error: ck(A.new_error), down: ck(A.down), db_ms: nm(A.db_ms, 200, 20000), gl: nm(A.gl, 0, 1000), bugs: ck(A.bugs), slow: ck(A.slow), digest: ck(A.digest), digest_hour: nm(A.digest_hour, 0, 23), cooldown: nm(A.cooldown, 5, 1440) };
  const saveRules = () => act(async () => {
    const n = (i, lo, hi, def) => { const v = Math.round(Number(i.value)); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def; };
    const v = { on: R.on.checked, errors: n(R.errors, 0, 10000, 20), new_error: R.new_error.checked, down: R.down.checked, db_ms: n(R.db_ms, 200, 20000, 1500), gl: n(R.gl, 0, 1000, 5), bugs: R.bugs.checked, slow: R.slow.checked,
      digest: R.digest.checked, digest_hour: n(R.digest_hour, 0, 23, 9), tz: tzName(), cooldown: n(R.cooldown, 5, 1440, 60) };
    await q(S.sb.from('game_settings').update({ value: v }).eq('key', 'alerts'));
  }, 'Saved. The next check uses these rules.');
  const rl = (box, text) => el('label', { style: 'display:flex;gap:10px;align-items:center;font-size:15px;color:var(--ink);font-weight:600' }, box, text);
  const LV = { crit: tag('Urgent', 'bad'), warn: tag('Warning', 'warn'), info: tag('Info') };
  page('Alerts', 'The database checks the game every 5 minutes and tells you in Slack, Discord, a web hook or by email when something goes wrong. Nothing is sent until a channel is added.',
    el('h3', { text: 'Where alerts go' }),
    list.length ? table(['Channel', 'State', 'Last delivery', ''], ctb) : el('div', { className: 'card' }, el('p', { style: 'margin:0', text: 'No channels yet, so alerts are only listed below.' })),
    own ? el('div', { className: 'card', style: 'margin-top:12px' }, el('h3', { style: 'margin-top:0', text: 'Add a channel' }),
      el('div', { className: 'row' }, el('label', null, 'Kind', kind), el('label', null, 'Name', label), el('label', { style: 'flex:1' }, 'Link or email address', target)), emailRow, help,
      el('p', { className: 'mute small', text: 'Links and keys are stored in the database where no player or staff page can read them back. Only the last four characters are shown.' }),
      el('div', { className: 'row' }, btn('Add channel', add, 'pri'))) : el('p', { className: 'mute small', text: 'Only an owner can add or test channels.' }),
    el('h3', { text: 'Rules' }),
    el('div', { className: 'card' }, el('div', { className: 'grid2' },
      rl(R.on, 'Alerts on'), rl(R.down, 'The game stops answering (two checks in a row)'), rl(R.new_error, 'A new kind of error appears'), rl(R.bugs, 'A player reports a bug'),
      rl(R.slow, 'Most recent players get under 25 frames a second'), rl(R.digest, 'Daily summary')),
      el('div', { className: 'row', style: 'margin-top:12px' }, el('label', null, 'Error reports in 5 minutes', R.errors), el('label', null, 'Database slower than (ms)', R.db_ms),
        el('label', null, 'Graphics crashes in 15 minutes', R.gl), el('label', null, 'Summary hour (your time)', R.digest_hour), el('label', null, 'Wait before repeating (min)', R.cooldown)),
      el('p', { className: 'mute small', style: 'margin:8px 0 0', text: 'Set a number to 0 to switch that alert off. The game coming back up, new kinds of errors, bug reports and the summary always send.' }),
      own ? el('div', { className: 'row', style: 'margin-top:10px' }, btn('Save rules', saveRules, 'pri')) : null),
    m,
    el('h3', { text: 'Recent alerts' }),
    (logR.data || []).length ? table(['When', 'Level', 'Alert', 'Sent to'], logR.data.map(a => [when(a.at), LV[a.level] || a.level, el('span', null, el('b', { text: a.title }), el('pre', { text: a.body || '' })), a.sent ? `${a.sent} channel${a.sent > 1 ? 's' : ''}` : 'Listed only']))
      : el('p', { className: 'mute', text: 'No alerts yet.' }));
}

/* ---------- errors ---------- */
async function errors(arg) {
  const want = ['open', 'resolved', 'ignored', 'all'].includes(arg) ? arg : 'open';
  let p = S.sb.from('client_errors').select('*').order('last_at', { ascending: false }).limit(200);
  if (want !== 'all') p = p.eq('status', want);
  const { data } = await q(p);
  const pick = el('select', { ariaLabel: 'Which errors' }, ...[['open', 'Open'], ['resolved', 'Resolved'], ['ignored', 'Ignored'], ['all', 'All']].map(([v, t]) => el('option', { value: v, text: t })));
  pick.value = want; pick.addEventListener('change', () => location.hash = 'errors/' + pick.value);
  const m = msgEl(), tb = el('tbody');
  const set = async (r, status) => { try { await q(S.sb.from('client_errors').update({ status }).eq('id', r.id)); rerun(); } catch (e) { say(m, errText(e), true); } };
  const note = async r => { const v = prompt('Note for the team (up to 300 letters)', r.note || ''); if (v == null) return; try { await q(S.sb.from('client_errors').update({ note: clean(v).slice(0, 300) }).eq('id', r.id)); rerun(); } catch (e) { say(m, errText(e), true); } };
  const del = async r => { if (!confirm('Delete this error report?')) return; try { await q(S.sb.from('client_errors').delete().eq('id', r.id)); rerun(); } catch (e) { say(m, errText(e), true); } };
  for (const r of data) {
    const st = { open: tag('Open', 'bad'), resolved: tag('Resolved', 'on'), ignored: tag('Ignored') }[r.status];
    tb.append(el('tr', null,
      el('td', null, el('b', { text: r.message }), el('div', { className: 'mute small', text: `${(r.source || 'inline').replace(/^https?:\/\/[^/]+/, '')}${r.line ? ':' + r.line : ''}${r.col ? ':' + r.col : ''}, build ${r.build || '?'}` }),
        r.note ? el('div', { className: 'small', text: 'Note: ' + r.note }) : null,
        r.stack ? el('details', null, el('summary', { className: 'small mute', text: 'Stack' }), el('pre', { text: r.stack })) : null,
        r.ua ? el('div', { className: 'mute small', text: r.ua.slice(0, 140) }) : null),
      el('td', { text: r.count.toLocaleString() }), el('td', null, st), el('td', { className: 'mute small', text: `${when(r.first_at)}\nlast ${when(r.last_at)}`, style: 'white-space:pre-line' }),
      el('td', null, el('div', { className: 'row' }, r.status !== 'resolved' ? btn('Resolve', () => set(r, 'resolved')) : null, r.status === 'open' ? btn('Ignore', () => set(r, 'ignored')) : btn('Reopen', () => set(r, 'open')),
        btn('Note', () => note(r)), isOwner() ? btn('Delete', () => del(r), 'bad') : null))));
  }
  const exp = () => csv('errors', ['message', 'source', 'line', 'col', 'build', 'count', 'status', 'first_at', 'last_at', 'note', 'stack'], data.map(r => [r.message, r.source, r.line, r.col, r.build, r.count, r.status, r.first_at, r.last_at, r.note, r.stack]));
  page('Errors', 'Script errors from players\' browsers, grouped by message and place. A resolved error opens again by itself if it comes back in a newer version.',
    el('div', { className: 'row', style: 'margin-bottom:12px' }, pick, data.length ? csvBtn('Download CSV', exp) : null), m,
    data.length ? el('div', { className: 'wrap' }, el('table', null, el('thead', null, el('tr', null, ...['Error', 'Times', 'State', 'Seen', ''].map(h => el('th', { text: h })))), tb)) : el('p', { className: 'mute', text: want === 'open' ? 'No open errors. Good.' : 'Nothing here.' }));
}

/* ---------- feedback ---------- */
const KIND = { bug: ['Bug', 'bad'], idea: ['Idea', 'on'], player: ['About a player', 'warn'], other: ['Other', ''] };
async function feedback(arg) {
  const want = ['new', 'seen', 'done', 'all'].includes(arg) ? arg : 'new';
  let p = S.sb.from('feedback').select('*').order('at', { ascending: false }).limit(200);
  if (want !== 'all') p = p.eq('status', want);
  const { data } = await q(p);
  await names(data.map(r => r.user_id));
  const pick = el('select', { ariaLabel: 'Which feedback' }, ...[['new', 'New'], ['seen', 'Seen'], ['done', 'Done'], ['all', 'All']].map(([v, t]) => el('option', { value: v, text: t })));
  pick.value = want; pick.addEventListener('change', () => location.hash = 'feedback/' + pick.value);
  const m = msgEl(), tb = el('tbody');
  const set = async (r, status) => { try { await q(S.sb.from('feedback').update({ status }).eq('id', r.id)); rerun(); } catch (e) { say(m, errText(e), true); } };
  const note = async r => { const v = prompt('Note for the team (up to 300 letters)', r.note || ''); if (v == null) return; try { await q(S.sb.from('feedback').update({ note: clean(v).slice(0, 300) }).eq('id', r.id)); rerun(); } catch (e) { say(m, errText(e), true); } };
  const del = async r => { if (!confirm('Delete this message?')) return; try { await q(S.sb.from('feedback').delete().eq('id', r.id)); rerun(); } catch (e) { say(m, errText(e), true); } };
  for (const r of data) {
    const [kt, kc] = KIND[r.kind] || KIND.other;
    tb.append(el('tr', null, el('td', null, tag(kt, kc)),
      el('td', null, el('div', { text: r.message, style: 'white-space:pre-wrap' }), r.note ? el('div', { className: 'small', text: 'Note: ' + r.note }) : null,
        r.context && Object.keys(r.context).length ? el('details', null, el('summary', { className: 'small mute', text: 'Where in the game' }), el('pre', { text: JSON.stringify(r.context, null, 1) })) : null),
      el('td', null, r.user_id ? playerLink(r.user_id) : el('span', { className: 'mute', text: 'Guest' }), el('div', { className: 'mute small', text: `${when(r.at)}${r.build ? ', build ' + r.build : ''}` })),
      el('td', null, el('div', { className: 'row' }, r.status === 'new' ? btn('Seen', () => set(r, 'seen')) : null, r.status !== 'done' ? btn('Done', () => set(r, 'done')) : btn('Reopen', () => set(r, 'new')),
        btn('Note', () => note(r)), isOwner() ? btn('Delete', () => del(r), 'bad') : null))));
  }
  const exp = () => csv('feedback', ['at', 'kind', 'status', 'player', 'user_id', 'build', 'message', 'note', 'context'], data.map(r => [r.at, r.kind, r.status, r.user_id ? nameOf(r.user_id) : 'guest', r.user_id, r.build, r.message, r.note, r.context]));
  page('Feedback', 'Messages players send from the Feedback button on the phone menu. Switch the button off in Settings.',
    el('div', { className: 'row', style: 'margin-bottom:12px' }, pick, data.length ? csvBtn('Download CSV', exp) : null), m,
    data.length ? el('div', { className: 'wrap' }, el('table', null, el('thead', null, el('tr', null, ...['Kind', 'Message', 'From', ''].map(h => el('th', { text: h })))), tb)) : el('p', { className: 'mute', text: want === 'new' ? 'No new feedback.' : 'Nothing here.' }));
}

/* ---------- gifts ---------- */
async function gifts() {
  const [{ data: list }, own] = [await q(S.sb.from('gifts').select('*').order('created_at', { ascending: false }).limit(100)), isOwner()];
  const ids = list.map(g => g.id), claims = {};
  if (ids.length) { const { data: c } = await q(S.sb.from('gift_claims').select('gift_id').in('gift_id', ids)); for (const r of c) claims[r.gift_id] = (claims[r.gift_id] || 0) + 1; }
  await names(list.flatMap(g => [g.user_id, g.created_by]));
  const m = msgEl(), now = Date.now(), tb = el('tbody');
  const local = t => { const d = new Date(t); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
  const who = el('input', { type: 'text', placeholder: 'Leave empty for every player, or type a name or email', style: 'min-width:300px;flex:1' });
  const amt = el('input', { type: 'number', min: 1, max: 1000000, step: 1, value: 500, style: 'width:140px' });
  const nt = el('input', { type: 'text', maxLength: 80, placeholder: 'Thanks for playing during the launch week', style: 'flex:1;min-width:240px' });
  const st = el('input', { type: 'datetime-local', value: local(now) }), en = el('input', { type: 'datetime-local', value: local(now + 7 * 864e5) });
  const make = async () => {
    const n = Math.round(Number(amt.value)); if (!(n >= 1 && n <= 1e6)) return say(m, 'Credits must be between 1 and 1,000,000.', true);
    let uid = null; const t = who.value.replace(/[,()*%\\"']/g, ' ').trim().slice(0, 80);
    if (t) {
      const { data } = await S.sb.from('profiles').select('id,display_name,email').or(`email.ilike.${t},display_name.ilike.${t}`).limit(3);
      if (!data || !data.length) return say(m, 'No player has that exact name or email.', true);
      if (data.length > 1) return say(m, 'More than one player matches. Use their email.', true);
      uid = data[0].id;
    }
    const row = { user_id: uid, credits: n, note: clean(nt.value).slice(0, 80), starts_at: new Date(st.value || now).toISOString(), ends_at: en.value ? new Date(en.value).toISOString() : null };
    if (row.ends_at && row.ends_at <= row.starts_at) return say(m, 'The end has to come after the start.', true);
    if (!confirm(`Give ${n.toLocaleString()} credits to ${uid ? nameOf(uid) || t : 'every player'}? Each player can claim it once, the next time they start a game while signed in.`)) return;
    try { await q(S.sb.from('gifts').insert(row)); say(m, 'Gift made.'); setTimeout(rerun, 700); } catch (e) { say(m, errText(e), true); }
  };
  for (const g of list) {
    const live = new Date(g.starts_at) <= now && (!g.ends_at || new Date(g.ends_at) > now);
    const end = async () => { try { await q(S.sb.from('gifts').update({ ends_at: new Date().toISOString() }).eq('id', g.id)); rerun(); } catch (e) { say(m, errText(e), true); } };
    const del = async () => { if (!confirm('Delete this gift? Credits already claimed stay with the players.')) return; try { await q(S.sb.from('gifts').delete().eq('id', g.id)); rerun(); } catch (e) { say(m, errText(e), true); } };
    tb.append(el('tr', null, el('td', null, g.user_id ? playerLink(g.user_id) : el('b', { text: 'Every player' })), el('td', { text: cr(g.credits) }), el('td', { text: g.note || '' }),
      el('td', null, live ? tag('Live', 'on') : new Date(g.starts_at) > now ? tag('Scheduled', 'warn') : tag('Ended'), el('div', { className: 'mute small', text: when(g.starts_at) + (g.ends_at ? ' to ' + when(g.ends_at) : '') })),
      el('td', { text: String(claims[g.id] || 0) }), el('td', { className: 'mute small', text: nameOf(g.created_by) }),
      el('td', null, own ? el('div', { className: 'row' }, live ? btn('End now', end) : null, btn('Delete', del, 'bad')) : null)));
  }
  page('Gifts', 'Credit gifts land in a signed-in player\'s current game the next time they start it, once per player. Use them to say sorry after an outage or to reward an event.',
    own ? el('div', { className: 'card' }, el('h3', { style: 'margin-top:0', text: 'New gift' }),
      el('div', { className: 'row' }, el('label', { style: 'flex:1' }, 'Who', who), el('label', null, 'Credits', amt)),
      el('div', { className: 'row', style: 'margin-top:10px' }, el('label', { style: 'flex:1' }, 'Message the player sees', nt), el('label', null, 'From', st), el('label', null, 'Until', en)),
      el('div', { className: 'row', style: 'margin-top:12px' }, btn('Make gift', make, 'pri')), m) : el('p', { className: 'mute', text: 'Only an owner can make gifts.' }),
    list.length ? el('div', { className: 'wrap' }, el('table', null, el('thead', null, el('tr', null, ...['For', 'Credits', 'Message', 'When', 'Claimed', 'By', ''].map(h => el('th', { text: h })))), tb)) : el('p', { className: 'mute', text: 'No gifts yet.' }));
}

/* ---------- system ---------- */
async function system() {
  const own = isOwner(), m = msgEl();
  const health = el('div', { className: 'stats' }, tile('…', 'Checking'));
  const deps = el('div', null, el('p', { className: 'mute', text: 'Loading deployments…' }));
  const count = t => S.sb.from(t).select('*', { count: 'exact', head: true }).then(r => r.error ? '?' : (r.count ?? 0));
  const sizes = el('div', { className: 'stats' });
  const keep = el('select', { ariaLabel: 'Keep statistics for' }, ...[[30, '30 days'], [90, '90 days'], [180, '180 days'], [365, '1 year']].map(([v, t]) => el('option', { value: v, text: t })));
  keep.value = '90';
  const prune = async () => {
    if (!confirm(`Delete play sessions, game events and resolved or ignored errors older than ${keep.selectedOptions[0].text}? Accounts, saves and race times are not touched.`)) return;
    try { const { data } = await q(S.sb.rpc('ops_prune', { p_days: Number(keep.value) })); say(m, `Cleared: ${Object.entries(data || {}).map(([k, n]) => `${n} ${k.replace(/_/g, ' ')}`).join(', ') || 'nothing old enough'}.`); setTimeout(rerun, 1500); }
    catch (e) { say(m, errText(e), true); }
  };
  const ex = {
    players: async () => { const r = await allRows(() => S.sb.from('profiles').select('id,display_name,email,created_at').order('created_at')); csv('players', ['id', 'name', 'email', 'joined'], r.map(p => [p.id, p.display_name, p.email, p.created_at])); },
    times: async () => { const r = await allRows(() => S.sb.from('race_times').select('race_id,user_id,player_name,best_ms,medal,hidden,updated_at').order('race_id')); csv('race-times', ['race', 'user_id', 'name', 'best_ms', 'medal', 'hidden', 'updated'], r.map(t => [t.race_id, t.user_id, t.player_name, t.best_ms, MED[t.medal] || '', t.hidden, t.updated_at])); },
    sessions: async () => { const since = new Date(Date.now() - 30 * 864e5).toISOString(); const r = await allRows(() => S.sb.from('play_sessions').select('started_at,last_seen,seconds,visitor,user_id,device,os,browser,lang,screen,ref_host,build,quality').gte('started_at', since).order('started_at'), 50000); csv('sessions-30d', ['started', 'last_seen', 'seconds', 'visitor', 'user_id', 'device', 'os', 'browser', 'lang', 'screen', 'from', 'build', 'quality'], r.map(s => [s.started_at, s.last_seen, s.seconds, s.visitor, s.user_id, s.device, s.os, s.browser, s.lang, s.screen, s.ref_host, s.build, s.quality])); },
    log: async () => { const r = await allRows(() => S.sb.from('admin_log').select('*').order('at')); await names(r.flatMap(x => [x.admin_id, x.target_user])); csv('staff-log', ['at', 'staff', 'action', 'player', 'detail'], r.map(x => [x.at, nameOf(x.admin_id), x.action, x.target_user ? nameOf(x.target_user) : '', x.detail])); }
  };
  page('System', 'Is everything up, which version is live, and the tools to keep the database tidy.',
    el('h3', { text: 'Health' }), health,
    el('h3', { text: 'Deployments' }), deps,
    el('h3', { text: 'Stored data' }), sizes,
    el('div', { className: 'card' }, el('h3', { style: 'margin-top:0', text: 'Download data' }), el('p', { className: 'mute small', style: 'margin-top:0', text: 'CSV files open in Excel, Numbers or Google Sheets. They hold player emails, so keep them private.' }),
      el('div', { className: 'row' }, csvBtn('Players', ex.players), csvBtn('Race times', ex.times), csvBtn('Sessions, last 30 days', ex.sessions), csvBtn('Staff log', ex.log))),
    el('div', { className: 'card' }, el('h3', { style: 'margin-top:0', text: 'Clear old statistics' }), el('p', { className: 'mute small', style: 'margin-top:0', text: 'The game also clears events after 90 days and sessions after 400 days by itself.' }),
      own ? el('div', { className: 'row' }, el('label', null, 'Keep the last', keep), btn('Clear older data', prune, 'bad')) : el('p', { className: 'mute small', text: 'Only an owner can clear data.' }), m),
    el('p', null, el('a', { href: VDASH, target: '_blank', rel: 'noopener', text: 'Vercel project' }), ', ', el('a', { href: 'https://supabase.com/dashboard/project/phtxoqiumgrdwxfjiwsp', target: '_blank', rel: 'noopener', text: 'Supabase project' }), ' and ', el('a', { href: '/api/health', target: '_blank', rel: 'noopener', text: 'Health check' })));
  Promise.all([count('profiles'), count('saves'), count('race_times'), count('play_sessions'), count('game_events'), count('client_errors'), count('feedback'), count('admin_log')])
    .then(([a, b, c, d, e, f, g, h]) => sizes.replaceChildren(tile(a, 'Players'), tile(b, 'Cloud saves'), tile(c, 'Race times'), tile(d, 'Play sessions'), tile(e, 'Game events'), tile(f, 'Error reports'), tile(g, 'Feedback'), tile(h, 'Log rows')));
  (async () => {
    const t0 = performance.now(); const dbOk = await S.sb.from('game_settings').select('key').limit(1).then(r => !r.error); const dbMs = Math.round(performance.now() - t0);
    let h = null; try { const r = await fetch('/api/health', { cache: 'no-store' }); h = r.ok ? await r.json() : null; } catch (e) { h = null; }
    health.replaceChildren(tile(h ? (h.ok ? 'Up' : 'Trouble') : 'No answer', 'Server', h ? `${h.env || ''} ${h.region || ''}`.trim() : 'The health check did not answer'),
      tile(h ? h.build : '?', 'Live version', h && h.commit ? `${h.commit}: ${h.message || ''}` : ''),
      tile(dbOk ? `${dbMs} ms` : 'Down', 'Database from your browser'), tile(h && h.db ? (h.db.ok ? `${h.db.ms} ms` : 'Down') : '?', 'Database from the server'));
  })();
  (async () => {
    let v; try { v = await api('/api/vercel?days=1'); } catch (e) { deps.replaceChildren(el('p', { className: 'msg err', text: errText(e) })); return; }
    if (!v.configured) return vercelSetup(deps);
    if (v.errors && v.errors.deployments) return deps.replaceChildren(el('p', { className: 'msg err', text: 'Vercel: ' + v.errors.deployments }));
    const tb = el('tbody'), dm = msgEl();
    const back = async d => {
      if (!confirm(`Roll production back to ${d.sha || d.id} (${d.msg || 'no message'})? Players get that version within a minute. The next push to main goes live as usual.`)) return;
      try { await api(`/api/vercel?do=rollback&id=${encodeURIComponent(d.id)}`, { method: 'POST' }); say(dm, 'Rollback started. Check this list again in a minute.'); } catch (e) { say(dm, errText(e), true); }
    };
    for (const d of v.deployments) {
      const live = d.id === v.live, ok = d.state === 'READY';
      tb.append(el('tr', null, el('td', null, el('b', { text: d.msg || '(no message)' }), el('div', { className: 'mute small', text: `${d.sha} on ${d.ref || '?'}${d.by ? ' by ' + d.by : ''}` })),
        el('td', null, live ? tag('Live', 'on') : ok ? tag(d.target === 'production' ? 'Ready' : 'Preview') : tag(d.state, d.state === 'ERROR' ? 'bad' : 'warn')),
        el('td', { className: 'mute small', text: when(d.created) }),
        el('td', null, own && ok && !live && d.target === 'production' ? btn('Roll back to this', () => back(d)) : null)));
    }
    deps.replaceChildren(el('div', { className: 'wrap' }, el('table', null, el('thead', null, el('tr', null, ...['Change', 'State', 'Made', ''].map(x => el('th', { text: x })))), tb)), dm);
  })();
}

start().catch(e => gateMsg(errText(e)));
