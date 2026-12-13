-- v30: ops suite. Settings keys, play analytics, error reports, feedback, gifts, stats.
alter table public.game_settings drop constraint game_settings_key_check;
alter table public.game_settings add constraint game_settings_key_check
  check (key = any (array['maintenance','leaderboards','cloud_saves','analytics','feedback','config']));
insert into public.game_settings (key, value) values
  ('analytics', '{"on": true}'), ('feedback', '{"on": true}'),
  ('config', '{"fine": 1, "pay": 1, "race": 1, "event": "", "event_until": null, "min_build": 0}')
on conflict (key) do nothing;

create or replace function public.setting_on(k text) returns boolean
language sql stable set search_path = '' as $$
  select coalesce((select (s.value->>'on')::boolean from public.game_settings s where s.key = k), true)
$$;

-- play sessions: one row per visit to the game
create table public.play_sessions (
  id uuid primary key,
  visitor text not null check (visitor ~ '^[A-Za-z0-9_-]{8,40}$'),
  user_id uuid references auth.users (id) on delete set null,
  started_at timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  seconds int not null default 0 check (seconds between 0 and 86400),
  device text check (device in ('desktop', 'phone', 'tablet')),
  os text check (char_length(os) <= 20),
  browser text check (char_length(browser) <= 20),
  lang text check (char_length(lang) <= 12),
  screen text check (char_length(screen) <= 12),
  ref_host text check (char_length(ref_host) <= 80),
  build text check (char_length(build) <= 12),
  quality text check (char_length(quality) <= 12)
);
create index play_sessions_started on public.play_sessions (started_at desc);
create index play_sessions_seen on public.play_sessions (last_seen desc);
create index play_sessions_visitor on public.play_sessions (visitor);
create index play_sessions_user on public.play_sessions (user_id);
alter table public.play_sessions enable row level security;
create policy "Staff read play sessions" on public.play_sessions for select to authenticated using ((select public.is_admin()));

create table public.game_events (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.play_sessions (id) on delete cascade,
  at timestamptz not null default now(),
  name text not null check (name ~ '^[a-z_]{2,32}$'),
  props jsonb check (props is null or (jsonb_typeof(props) = 'object' and pg_column_size(props) < 600))
);
create index game_events_at on public.game_events (at desc);
create index game_events_session on public.game_events (session_id);
create index game_events_name on public.game_events (name, at desc);
alter table public.game_events enable row level security;
create policy "Staff read game events" on public.game_events for select to authenticated using ((select public.is_admin()));

create or replace function public.track_start(p_id uuid, p_visitor text, p_info jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
declare n int; i jsonb := coalesce(p_info, '{}'::jsonb);
begin
  if not public.setting_on('analytics') then return false; end if;
  if p_id is null or p_visitor is null or p_visitor !~ '^[A-Za-z0-9_-]{8,40}$' then return false; end if;
  select count(*) into n from public.play_sessions s where s.visitor = p_visitor and s.started_at > now() - interval '1 hour';
  if n >= 20 then return false; end if;
  select count(*) into n from public.play_sessions s where s.started_at > now() - interval '1 minute';
  if n >= 600 then return false; end if;
  insert into public.play_sessions (id, visitor, user_id, device, os, browser, lang, screen, ref_host, build, quality)
  values (p_id, p_visitor, (select auth.uid()),
    case when i->>'device' in ('desktop', 'phone', 'tablet') then i->>'device' end,
    left(i->>'os', 20), left(i->>'browser', 20), left(i->>'lang', 12), left(i->>'screen', 12),
    nullif(left(lower(regexp_replace(coalesce(i->>'ref', ''), '[^a-zA-Z0-9.-]', '', 'g')), 80), ''),
    left(i->>'build', 12), left(i->>'quality', 12))
  on conflict (id) do nothing;
  if random() < 0.02 then
    delete from public.game_events e where e.at < now() - interval '90 days';
    delete from public.play_sessions s where s.started_at < now() - interval '400 days';
  end if;
  return true;
end $$;

create or replace function public.track_beat(p_id uuid, p_seconds int, p_events jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
declare st timestamptz; e jsonb; k int;
begin
  select s.started_at into st from public.play_sessions s where s.id = p_id;
  if st is null or st < now() - interval '1 day' then return false; end if;
  update public.play_sessions s set last_seen = now(),
    seconds = least(greatest(s.seconds, coalesce(p_seconds, 0)), extract(epoch from now() - s.started_at)::int + 30, 86400),
    user_id = coalesce(s.user_id, (select auth.uid()))
  where s.id = p_id;
  if jsonb_typeof(p_events) = 'array' then
    select count(*) into k from public.game_events g where g.session_id = p_id;
    if k < 3000 then
      for e in select x from jsonb_array_elements(p_events) x limit 30 loop
        if jsonb_typeof(e) = 'object' and (e->>'n') ~ '^[a-z_]{2,32}$' then
          insert into public.game_events (session_id, name, props) values (p_id, e->>'n',
            case when jsonb_typeof(e->'p') = 'object' and pg_column_size(e->'p') < 600 then e->'p' end);
        end if;
      end loop;
    end if;
  end if;
  return true;
end $$;

-- error reports from players' browsers, grouped by fingerprint
create table public.client_errors (
  id bigint generated always as identity primary key,
  fp text not null unique,
  message text not null check (char_length(message) <= 300),
  source text check (char_length(source) <= 200),
  line int, col int,
  stack text check (char_length(stack) <= 2000),
  build text check (char_length(build) <= 12),
  ua text check (char_length(ua) <= 160),
  first_at timestamptz not null default now(),
  last_at timestamptz not null default now(),
  count int not null default 1,
  status text not null default 'open' check (status in ('open', 'resolved', 'ignored')),
  note text check (char_length(note) <= 500)
);
create index client_errors_last on public.client_errors (last_at desc);
alter table public.client_errors enable row level security;
create policy "Staff read error reports" on public.client_errors for select to authenticated using ((select public.is_admin()));
create policy "Staff mark error reports" on public.client_errors for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Owners delete error reports" on public.client_errors for delete to authenticated using ((select public.is_owner()));
revoke insert, update on public.client_errors from anon, authenticated;
grant update (status, note) on public.client_errors to authenticated;

create or replace function public.report_error(p_message text, p_source text, p_line int, p_col int, p_stack text, p_build text, p_ua text) returns void
language plpgsql security definer set search_path = '' as $$
declare m text := left(trim(coalesce(p_message, '')), 300); src text := left(regexp_replace(coalesce(p_source, ''), '[?#].*$', ''), 200); f text; n int;
begin
  if m = '' or not public.setting_on('analytics') then return; end if;
  f := md5(m || '|' || src || '|' || coalesce(p_line, 0)::text);
  if not exists (select 1 from public.client_errors c where c.fp = f) then
    select count(*) into n from public.client_errors c where c.first_at > now() - interval '1 hour';
    if n >= 300 then return; end if;
  end if;
  insert into public.client_errors (fp, message, source, line, col, stack, build, ua)
  values (f, m, nullif(src, ''), p_line, p_col, left(p_stack, 2000), left(p_build, 12), left(p_ua, 160))
  on conflict (fp) do update set count = least(public.client_errors.count + 1, 2000000000), last_at = now(),
    build = excluded.build, ua = excluded.ua, stack = coalesce(excluded.stack, public.client_errors.stack),
    status = case when public.client_errors.status = 'resolved' and excluded.build is distinct from public.client_errors.build then 'open' else public.client_errors.status end;
end $$;

-- feedback from players
create table public.feedback (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete set null,
  visitor text check (visitor ~ '^[A-Za-z0-9_-]{8,40}$'),
  kind text not null check (kind in ('bug', 'idea', 'player', 'other')),
  message text not null check (char_length(message) between 3 and 1000),
  build text check (char_length(build) <= 12),
  context jsonb check (context is null or (jsonb_typeof(context) = 'object' and pg_column_size(context) < 800)),
  status text not null default 'new' check (status in ('new', 'seen', 'done')),
  note text check (char_length(note) <= 500)
);
create index feedback_at on public.feedback (at desc);
alter table public.feedback enable row level security;
create policy "Staff read feedback" on public.feedback for select to authenticated using ((select public.is_admin()));
create policy "Staff mark feedback" on public.feedback for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Owners delete feedback" on public.feedback for delete to authenticated using ((select public.is_owner()));
revoke insert, update on public.feedback from anon, authenticated;
grant update (status, note) on public.feedback to authenticated;

create or replace function public.send_feedback(p_kind text, p_message text, p_visitor text, p_build text, p_context jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare m text := left(trim(coalesce(p_message, '')), 1000); n int; v text := case when p_visitor ~ '^[A-Za-z0-9_-]{8,40}$' then p_visitor end;
begin
  if not public.setting_on('feedback') then return 'off'; end if;
  if char_length(m) < 3 or coalesce(p_kind, '') not in ('bug', 'idea', 'player', 'other') then return 'bad'; end if;
  if (select auth.uid()) is not null and public.am_banned('full') then return 'banned'; end if;
  select count(*) into n from public.feedback f where f.at > now() - interval '1 hour'
    and ((v is not null and f.visitor = v) or ((select auth.uid()) is not null and f.user_id = (select auth.uid())));
  if n >= 5 then return 'slow'; end if;
  select count(*) into n from public.feedback f where f.at > now() - interval '1 hour';
  if n >= 300 then return 'slow'; end if;
  insert into public.feedback (user_id, visitor, kind, message, build, context)
  values ((select auth.uid()), v, p_kind, m, left(p_build, 12),
    case when jsonb_typeof(p_context) = 'object' and pg_column_size(p_context) < 800 then p_context end);
  return 'ok';
end $$;

-- credit gifts from the owners
create table public.gifts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  credits int not null check (credits between 1 and 1000000),
  note text check (char_length(note) <= 140),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create table public.gift_claims (
  gift_id uuid not null references public.gifts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  at timestamptz not null default now(),
  primary key (gift_id, user_id)
);
create index gift_claims_user on public.gift_claims (user_id);
create index gifts_user on public.gifts (user_id);
alter table public.gifts enable row level security;
alter table public.gift_claims enable row level security;
create policy "Staff read gifts" on public.gifts for select to authenticated using ((select public.is_admin()));
create policy "Owners add gifts" on public.gifts for insert to authenticated with check ((select public.is_owner()));
create policy "Owners change gifts" on public.gifts for update to authenticated using ((select public.is_owner())) with check ((select public.is_owner()));
create policy "Owners delete gifts" on public.gifts for delete to authenticated using ((select public.is_owner()));
create policy "Staff and the player read claims" on public.gift_claims for select to authenticated
  using ((select public.is_admin()) or user_id = (select auth.uid()));
create trigger audit_staff after insert or update or delete on public.gifts for each row execute function public.audit_staff();

create or replace function public.claim_gifts() returns table (id uuid, credits int, note text)
language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid());
begin
  if uid is null or public.am_banned('full') then return; end if;
  return query
  with g as (
    select x.id, x.credits, x.note from public.gifts x
    where (x.user_id is null or x.user_id = uid) and x.starts_at <= now() and (x.ends_at is null or x.ends_at > now())
      and not exists (select 1 from public.gift_claims c where c.gift_id = x.id and c.user_id = uid)
    limit 20
  ), ins as (
    insert into public.gift_claims (gift_id, user_id) select g.id, uid from g on conflict do nothing returning gift_id
  )
  select g.id, g.credits, g.note from g join ins on ins.gift_id = g.id;
end $$;

-- numbers for the staff overview
create or replace function public.ops_stats(p_days int, p_tz text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare d int := least(greatest(coalesce(p_days, 30), 1), 365);
  tz text := case when exists (select 1 from pg_catalog.pg_timezone_names t where t.name = p_tz) then p_tz else 'UTC' end;
  today date; since timestamptz; r jsonb;
begin
  if not public.is_admin() then raise exception 'staff only' using errcode = '42501'; end if;
  today := (now() at time zone tz)::date;
  since := ((today - (d - 1))::timestamp) at time zone tz;
  with s as (select * from public.play_sessions x where x.started_at >= since),
  days as (select g::date dd from generate_series(today - (d - 1), today, interval '1 day') g),
  sd as (select (s.started_at at time zone tz)::date dd, count(*) n, count(distinct s.visitor) v,
           count(distinct s.user_id) p, coalesce(sum(s.seconds), 0) secs from s group by 1),
  ud as (select (u.created_at at time zone tz)::date dd, count(*) n from auth.users u where u.created_at >= since group by 1),
  ed as (select (e.at at time zone tz)::date dd, count(*) filter (where e.name = 'race') races, count(*) filter (where e.name = 'fine') fines from public.game_events e where e.at >= since group by 1),
  firsts as (select x.visitor, min((x.started_at at time zone tz)::date) f from public.play_sessions x group by 1),
  coh as (select f.visitor, f.f from firsts f where f.f >= today - (d - 1) and f.f < today)
  select jsonb_build_object(
    'tz', tz, 'days_n', d,
    'days', (select coalesce(jsonb_agg(jsonb_build_object('d', to_char(days.dd, 'YYYY-MM-DD'), 'sessions', coalesce(sd.n, 0), 'visitors', coalesce(sd.v, 0),
               'players', coalesce(sd.p, 0), 'minutes', round(coalesce(sd.secs, 0) / 60.0), 'signups', coalesce(ud.n, 0), 'races', coalesce(ed.races, 0), 'fines', coalesce(ed.fines, 0)) order by days.dd), '[]'::jsonb)
             from days left join sd on sd.dd = days.dd left join ud on ud.dd = days.dd left join ed on ed.dd = days.dd),
    'now', jsonb_build_object(
      'online', (select count(*) from public.play_sessions x where x.last_seen > now() - interval '3 minutes'),
      'dau', (select count(distinct x.visitor) from public.play_sessions x where x.last_seen > now() - interval '1 day'),
      'wau', (select count(distinct x.visitor) from public.play_sessions x where x.last_seen > now() - interval '7 days'),
      'mau', (select count(distinct x.visitor) from public.play_sessions x where x.last_seen > now() - interval '30 days')),
    'totals', jsonb_build_object(
      'sessions', (select count(*) from s), 'visitors', (select count(distinct s.visitor) from s),
      'avg_min', (select round(avg(s.seconds) / 60.0, 1) from s where s.seconds > 0),
      'median_min', (select round((percentile_cont(0.5) within group (order by s.seconds) / 60.0)::numeric, 1) from s where s.seconds > 0),
      'hours', (select round(coalesce(sum(s.seconds), 0) / 3600.0, 1) from s),
      'accounts', (select count(*) from auth.users), 'profiles', (select count(*) from public.profiles),
      'saves', (select count(*) from public.saves), 'times', (select count(*) from public.race_times),
      'open_errors', (select count(*) from public.client_errors c where c.status = 'open'),
      'new_feedback', (select count(*) from public.feedback f where f.status = 'new'),
      'active_bans', (select count(*) from public.bans b where b.until is null or b.until > now()),
      'live_news', (select count(*) from public.announcements a where a.active and a.starts_at <= now() and (a.ends_at is null or a.ends_at > now()))),
    'retention', (select jsonb_build_object('cohort', count(*),
        'd1', count(*) filter (where exists (select 1 from public.play_sessions x where x.visitor = coh.visitor and (x.started_at at time zone tz)::date = coh.f + 1)),
        'back', count(*) filter (where exists (select 1 from public.play_sessions x where x.visitor = coh.visitor and (x.started_at at time zone tz)::date > coh.f))) from coh),
    'devices', (select coalesce(jsonb_object_agg(k, n), '{}'::jsonb) from (select coalesce(s.device, 'unknown') k, count(*) n from s group by 1) q),
    'browsers', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]'::jsonb) from (select coalesce(s.browser, 'unknown') k, count(*) n from s group by 1 order by 2 desc limit 6) q),
    'os', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]'::jsonb) from (select coalesce(s.os, 'unknown') k, count(*) n from s group by 1 order by 2 desc limit 6) q),
    'refs', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]'::jsonb) from (select coalesce(s.ref_host, 'direct') k, count(*) n from s group by 1 order by 2 desc limit 8) q),
    'builds', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]'::jsonb) from (select coalesce(s.build, 'unknown') k, count(*) n from s group by 1 order by 2 desc limit 6) q),
    'langs', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]'::jsonb) from (select coalesce(s.lang, 'unknown') k, count(*) n from s group by 1 order by 2 desc limit 6) q),
    'quality', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]'::jsonb) from (select coalesce(s.quality, 'unknown') k, count(*) n from s group by 1 order by 2 desc limit 6) q),
    'events', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]'::jsonb) from (select e.name k, count(*) n from public.game_events e where e.at >= since group by 1 order by 2 desc limit 16) q),
    'hours_of_day', (select coalesce(jsonb_agg(jsonb_build_object('h', h, 'n', n) order by h), '[]'::jsonb) from (select extract(hour from s.started_at at time zone tz)::int h, count(*) n from s group by 1) q)
  ) into r;
  return r;
end $$;

create or replace function public.ops_prune(p_days int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare d int := greatest(coalesce(p_days, 90), 7); a int; b int; c int;
begin
  if not public.is_owner() then raise exception 'owners only' using errcode = '42501'; end if;
  delete from public.game_events e where e.at < now() - make_interval(days => d); get diagnostics a = row_count;
  delete from public.play_sessions s where s.started_at < now() - make_interval(days => d); get diagnostics b = row_count;
  delete from public.client_errors x where x.status <> 'open' and x.last_at < now() - make_interval(days => d); get diagnostics c = row_count;
  insert into public.admin_log (admin_id, action, detail) values ((select auth.uid()), 'ops.prune', jsonb_build_object('days', d, 'events', a, 'sessions', b, 'errors', c));
  return jsonb_build_object('events', a, 'sessions', b, 'errors', c);
end $$;

revoke all on function public.track_start(uuid, text, jsonb), public.track_beat(uuid, int, jsonb),
  public.report_error(text, text, int, int, text, text, text), public.send_feedback(text, text, text, text, jsonb) from public;
grant execute on function public.track_start(uuid, text, jsonb), public.track_beat(uuid, int, jsonb),
  public.report_error(text, text, int, int, text, text, text), public.send_feedback(text, text, text, text, jsonb) to anon, authenticated;
revoke all on function public.claim_gifts(), public.ops_stats(int, text), public.ops_prune(int) from public, anon;
grant execute on function public.claim_gifts(), public.ops_stats(int, text), public.ops_prune(int) to authenticated;
