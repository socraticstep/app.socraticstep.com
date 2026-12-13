-- Applied by hand in the Supabase SQL Editor on 2026-12-13 (the migration tool timed out), so it is not in
-- supabase_migrations.schema_migrations. It is safe to run again: it only adds what is missing.
-- SocraticStep v31 alerts: tables, functions and the 5-minute check.
-- Paste all of it into Supabase > SQL Editor > New query and press Run.
-- Safe to run more than once. It adds things and deletes nothing of yours.

begin;

-- v31: alerts by Slack, Discord, a web hook or email, checked every 5 minutes
create table if not exists public.alert_channels (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('slack', 'discord', 'webhook', 'email')),
  label text,
  target text not null,
  secret text,
  sender text,
  active boolean not null default true,
  last_status integer,
  last_at timestamptz,
  created_by uuid,
  created_at timestamptz not null default now()
);
alter table public.alert_channels enable row level security;
revoke all on public.alert_channels from anon, authenticated;

create table if not exists public.alerts_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  rule text not null,
  level text not null default 'warn' check (level in ('info', 'warn', 'crit')),
  title text not null,
  body text,
  sent integer not null default 0,
  detail jsonb
);
create index if not exists alerts_log_at_idx on public.alerts_log (at desc);
alter table public.alerts_log enable row level security;
revoke all on public.alerts_log from anon, authenticated;
grant select on public.alerts_log to authenticated;
drop policy if exists "Staff read alerts" on public.alerts_log;
create policy "Staff read alerts" on public.alerts_log for select to authenticated using ((select public.is_admin()));

create table if not exists public.alert_state (k text primary key, v jsonb not null default '{}'::jsonb, at timestamptz not null default now());
alter table public.alert_state enable row level security;
revoke all on public.alert_state from anon, authenticated;

insert into public.game_settings (key, value) values ('alerts', jsonb_build_object(
  'on', true, 'errors', 20, 'new_error', true, 'down', true, 'db_ms', 1500, 'gl', 5, 'bugs', true,
  'slow', true, 'digest', true, 'digest_hour', 9, 'tz', 'Asia/Dhaka', 'cooldown', 60))
on conflict (key) do nothing;

/* sends one alert to every active channel, or to one channel, unless the same rule fired within the cool-down */
create or replace function public.alert_fire(p_rule text, p_level text, p_title text, p_body text, p_force boolean default false, p_channel bigint default null)
returns integer language plpgsql security definer set search_path to '' as $function$
declare cfg jsonb := coalesce((select value from public.game_settings where key = 'alerts'), '{}'::jsonb);
  cd int := least(greatest(coalesce((cfg->>'cooldown')::int, 60), 5), 1440); last timestamptz; ch record; rid bigint; n int := 0; reqs jsonb := '[]'::jsonb;
  t text := left(coalesce(p_title, ''), 150); b text := left(coalesce(p_body, ''), 1500); lvl text := case when p_level in ('info', 'warn', 'crit') then p_level else 'warn' end;
  icon text := case lvl when 'crit' then '[!] ' when 'warn' then '' else '' end;
begin
  if not p_force then
    select (s.v->>'at')::timestamptz into last from public.alert_state s where s.k = 'cd:' || p_rule;
    if last is not null and last > now() - make_interval(mins => cd) then return 0; end if;
  end if;
  insert into public.alert_state (k, v, at) values ('cd:' || p_rule, jsonb_build_object('at', now()), now())
    on conflict (k) do update set v = excluded.v, at = now();
  for ch in select * from public.alert_channels c where c.active and (p_channel is null or c.id = p_channel) loop
    begin
      if ch.kind = 'slack' then
        rid := net.http_post(url := ch.target, body := jsonb_build_object('text', icon || '*' || t || '*' || chr(10) || b),
          headers := jsonb_build_object('Content-Type', 'application/json'), timeout_milliseconds := 8000);
      elsif ch.kind = 'discord' then
        rid := net.http_post(url := ch.target, body := jsonb_build_object('content', left(icon || '**' || t || '**' || chr(10) || b, 1900), 'allowed_mentions', jsonb_build_object('parse', '[]'::jsonb)),
          headers := jsonb_build_object('Content-Type', 'application/json'), timeout_milliseconds := 8000);
      elsif ch.kind = 'webhook' then
        rid := net.http_post(url := ch.target, body := jsonb_build_object('rule', p_rule, 'level', lvl, 'title', t, 'body', b, 'at', now(), 'app', 'play.socraticstep.com'),
          headers := jsonb_build_object('Content-Type', 'application/json'), timeout_milliseconds := 8000);
      elsif ch.kind = 'email' then
        rid := net.http_post(url := 'https://api.resend.com/emails',
          body := jsonb_build_object('from', coalesce(nullif(ch.sender, ''), 'SocraticStep alerts <onboarding@resend.dev>'), 'to', jsonb_build_array(ch.target),
            'subject', '[SocraticStep] ' || t, 'text', b || chr(10) || chr(10) || 'Staff portal: https://play.socraticstep.com/admin'),
          headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || coalesce(ch.secret, '')), timeout_milliseconds := 8000);
      end if;
      reqs := reqs || jsonb_build_array(jsonb_build_object('ch', ch.id, 'req', rid));
      n := n + 1;
    exception when others then
      reqs := reqs || jsonb_build_array(jsonb_build_object('ch', ch.id, 'err', left(sqlerrm, 120)));
    end;
  end loop;
  insert into public.alerts_log (rule, level, title, body, sent, detail) values (left(p_rule, 30), lvl, t, b, n, jsonb_build_object('reqs', reqs));
  return n;
end $function$;

/* runs every 5 minutes */
create or replace function public.ops_alert_check()
returns void language plpgsql security definer set search_path to '' as $function$
declare cfg jsonb := coalesce((select value from public.game_settings where key = 'alerts'), '{}'::jsonb);
  st jsonb; prev timestamptz; hs jsonb; resp record; ok boolean; ms numeric; fails int; down boolean; rid bigint;
  total bigint; delta bigint; msg text; n int; m numeric; tz text; hr int; today date; lg record; rq jsonb;
begin
  if coalesce(cfg->>'on', 'true') <> 'true' then return; end if;
  select s.v into st from public.alert_state s where s.k = 'check';
  prev := coalesce((st->>'at')::timestamptz, now() - interval '5 minutes');

  -- how the last messages went
  for lg in select * from public.alerts_log l where l.at > now() - interval '1 hour' and l.detail ? 'reqs' and not (l.detail ? 'done') loop
    for rq in select x from jsonb_array_elements(lg.detail->'reqs') x where x ? 'req' loop
      select r.status_code, r.timed_out into resp from net._http_response r where r.id = (rq->>'req')::bigint;
      if found then update public.alert_channels c set last_status = coalesce(resp.status_code, 0), last_at = now() where c.id = (rq->>'ch')::bigint; end if;
    end loop;
    if lg.at < now() - interval '4 minutes' then update public.alerts_log l set detail = l.detail || '{"done": true}'::jsonb where l.id = lg.id; end if;
  end loop;

  -- the site's health: answer of the last check, then a new check
  select s.v into hs from public.alert_state s where s.k = 'health';
  hs := coalesce(hs, '{}'::jsonb); fails := coalesce((hs->>'fails')::int, 0); down := coalesce((hs->>'down')::boolean, false);
  if hs ? 'req' then
    select r.status_code, r.timed_out, r.content into resp from net._http_response r where r.id = (hs->>'req')::bigint;
    if found then
      ok := resp.status_code = 200 and not coalesce(resp.timed_out, false);
      if ok then
        begin
          ms := ((resp.content::jsonb)->'db'->>'ms')::numeric;
          if ((resp.content::jsonb)->'db'->>'ok') = 'false' then
            perform public.alert_fire('db_down', 'crit', 'The game cannot reach its database', 'The health check at play.socraticstep.com/api/health says the database did not answer.');
          elsif ms is not null and ms > coalesce((cfg->>'db_ms')::numeric, 1500) then
            perform public.alert_fire('db_slow', 'warn', 'The database is slow', 'The health check took ' || round(ms) || ' ms to reach Supabase (limit ' || coalesce(cfg->>'db_ms', '1500') || ' ms).');
          end if;
        exception when others then null;
        end;
        if down then
          perform public.alert_fire('up', 'info', 'The game is back up', 'play.socraticstep.com answers again.', true);
        end if;
        fails := 0; down := false;
      else
        fails := fails + 1;
        if fails >= 2 and not down and coalesce(cfg->>'down', 'true') = 'true' then
          down := true;
          perform public.alert_fire('down', 'crit', 'The game looks down', 'play.socraticstep.com did not answer its health check twice in a row'
            || case when resp.status_code is not null then ' (status ' || resp.status_code || ')' else ' (no answer within 10 seconds)' end || '.', true);
        end if;
      end if;
    end if;
  end if;
  begin
    rid := net.http_get(url := 'https://play.socraticstep.com/api/health', timeout_milliseconds := 10000);
  exception when others then rid := null;
  end;
  insert into public.alert_state (k, v, at) values ('health', jsonb_build_object('req', rid, 'fails', fails, 'down', down), now())
    on conflict (k) do update set v = excluded.v, at = now();

  -- error reports
  select coalesce(sum(c.count), 0) into total from public.client_errors c;
  delta := total - coalesce((st->>'errors')::bigint, total);
  if delta >= coalesce((cfg->>'errors')::int, 20) and coalesce((cfg->>'errors')::int, 20) > 0 then
    select string_agg('- ' || left(c.message, 120) || ' (' || c.count || ')', chr(10)) into msg from (
      select message, count from public.client_errors where last_at > prev order by last_at desc limit 3) c;
    perform public.alert_fire('errors', 'warn', delta || ' error reports in the last few minutes', coalesce(msg, ''));
  end if;
  if coalesce(cfg->>'new_error', 'true') = 'true' then
    select count(*), string_agg('- ' || left(c.message, 140) || coalesce(' [' || c.build || ']', ''), chr(10)) into n, msg from (
      select message, build from public.client_errors where first_at > prev order by first_at limit 3) c;
    if n > 0 then perform public.alert_fire('new_error', 'warn', 'A new kind of error in the game', msg, true); end if;
  end if;

  -- lost WebGL contexts
  select count(*) into n from public.game_events g where g.name = 'gl_lost' and g.at > now() - interval '15 minutes';
  if n >= coalesce((cfg->>'gl')::int, 5) and coalesce((cfg->>'gl')::int, 5) > 0 then
    perform public.alert_fire('gl', 'warn', n || ' graphics crashes in 15 minutes', 'Browsers lost the WebGL context ' || n || ' times. Open Performance in the staff portal to see which graphics cards.');
  end if;

  -- bug reports from players
  if coalesce(cfg->>'bugs', 'true') = 'true' then
    select count(*), string_agg('- ' || left(regexp_replace(f.message, '\s+', ' ', 'g'), 200), chr(10)) into n, msg from (
      select message from public.feedback where kind = 'bug' and at > prev order by at limit 3) f;
    if n > 0 then perform public.alert_fire('bug', 'info', n || ' new bug report' || case when n > 1 then 's' else '' end || ' from players', msg, true); end if;
  end if;

  -- slow frame rate for most recent players
  if coalesce(cfg->>'slow', 'true') = 'true' then
    select count(*), avg((fps_avg < 25)::int) into n, m from public.play_sessions where last_seen > now() - interval '1 hour' and frames > 0;
    if n >= 5 and m >= .5 then
      perform public.alert_fire('slow', 'warn', 'The game runs slowly for most players', round(m * 100) || '% of the ' || n || ' players in the last hour had under 25 frames a second.');
    end if;
  end if;

  -- a summary once a day
  tz := coalesce(nullif(cfg->>'tz', ''), 'UTC');
  begin hr := extract(hour from now() at time zone tz); today := (now() at time zone tz)::date; exception when others then tz := 'UTC'; hr := extract(hour from now()); today := now()::date; end;
  if coalesce(cfg->>'digest', 'true') = 'true' and hr = coalesce((cfg->>'digest_hour')::int, 9)
     and coalesce((select s.v->>'day' from public.alert_state s where s.k = 'digest'), '') <> today::text then
    insert into public.alert_state (k, v, at) values ('digest', jsonb_build_object('day', today), now()) on conflict (k) do update set v = excluded.v, at = now();
    select 'Yesterday: ' || count(distinct visitor) || ' players, ' || count(*) || ' visits, ' || round(coalesce(sum(seconds), 0) / 3600.0, 1) || ' hours played'
      || coalesce(', ' || round(avg(fps_avg) filter (where frames > 0)) || ' frames a second on average', '') || '.'
      into msg from public.play_sessions where (started_at at time zone tz)::date = today - 1;
    msg := msg || chr(10) || 'New error kinds: ' || (select count(*) from public.client_errors where (first_at at time zone tz)::date = today - 1)
      || '. Open errors: ' || (select count(*) from public.client_errors where status = 'open')
      || '. New feedback: ' || (select count(*) from public.feedback where (at at time zone tz)::date = today - 1) || '.';
    perform public.alert_fire('digest', 'info', 'Daily summary for ' || to_char(today - 1, 'Mon DD'), msg, true);
  end if;

  delete from public.alerts_log where at < now() - interval '90 days';
  insert into public.alert_state (k, v, at) values ('check', jsonb_build_object('at', now(), 'errors', total), now())
    on conflict (k) do update set v = excluded.v, at = now();
end $function$;

/* owners add, switch on or off, and remove channels; the link or key is never read back */
create or replace function public.ops_alert_channel(p_action text, p_id bigint default null, p_kind text default null, p_label text default null,
  p_target text default null, p_secret text default null, p_sender text default null)
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare t text := trim(coalesce(p_target, '')); nid bigint; host text;
begin
  if not public.is_owner() then raise exception 'owners only' using errcode = '42501'; end if;
  if p_action = 'add' then
    if (select count(*) from public.alert_channels) >= 10 then raise exception 'Ten channels at most.' using errcode = '22023'; end if;
    if p_kind = 'slack' and t !~ '^https://hooks\.slack\.com/(services|workflows|triggers)/[A-Za-z0-9/_-]{10,200}$' then
      raise exception 'A Slack link starts with https://hooks.slack.com/services/' using errcode = '22023'; end if;
    if p_kind = 'discord' and t !~ '^https://(discord|discordapp)\.com/api/webhooks/[0-9]{5,30}/[A-Za-z0-9_-]{20,120}$' then
      raise exception 'A Discord link starts with https://discord.com/api/webhooks/' using errcode = '22023'; end if;
    if p_kind = 'webhook' then
      host := lower(substring(t from '^https://([^/:?#]+)'));
      if host is null or length(t) > 400 or host ~ '^(localhost|[0-9.]+|\[.*\]|.*\.local|.*\.internal|.*\.supabase\.co)$' then
        raise exception 'Use a public https address.' using errcode = '22023'; end if;
    end if;
    if p_kind = 'email' then
      if t !~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' or length(t) > 200 then raise exception 'Check the email address.' using errcode = '22023'; end if;
      if coalesce(p_secret, '') !~ '^re_[A-Za-z0-9_]{10,100}$' then raise exception 'A Resend key starts with re_' using errcode = '22023'; end if;
      if coalesce(p_sender, '') <> '' and p_sender !~ '^[^<>@]{0,60}<?[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}>?$' then raise exception 'Check the sender address.' using errcode = '22023'; end if;
    end if;
    if p_kind not in ('slack', 'discord', 'webhook', 'email') then raise exception 'Pick Slack, Discord, web hook or email.' using errcode = '22023'; end if;
    insert into public.alert_channels (kind, label, target, secret, sender, created_by)
      values (p_kind, left(nullif(trim(coalesce(p_label, '')), ''), 40), t, case when p_kind = 'email' then p_secret end, case when p_kind = 'email' then nullif(trim(coalesce(p_sender, '')), '') end, (select auth.uid()))
      returning id into nid;
    insert into public.admin_log (admin_id, action, detail) values ((select auth.uid()), 'ops.alert_channel', jsonb_build_object('do', 'add', 'kind', p_kind, 'id', nid));
    return jsonb_build_object('id', nid);
  elsif p_action in ('on', 'off') then
    update public.alert_channels set active = (p_action = 'on') where id = p_id;
  elsif p_action = 'remove' then
    delete from public.alert_channels where id = p_id;
  else
    raise exception 'unknown action' using errcode = '22023';
  end if;
  insert into public.admin_log (admin_id, action, detail) values ((select auth.uid()), 'ops.alert_channel', jsonb_build_object('do', p_action, 'id', p_id));
  return jsonb_build_object('id', p_id);
end $function$;

create or replace function public.ops_alert_channels()
returns jsonb language plpgsql stable security definer set search_path to '' as $function$
begin
  if not public.is_admin() then raise exception 'staff only' using errcode = '42501'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'kind', kind, 'label', label, 'active', active, 'status', last_status, 'last', last_at, 'created', created_at,
    'target', case kind when 'email' then target else regexp_replace(target, '^(https://[^/]+/).*(.{4})$', '\1…\2') end) order by id), '[]'::jsonb) from public.alert_channels);
end $function$;

create or replace function public.ops_alert_test(p_id bigint default null)
returns integer language plpgsql security definer set search_path to '' as $function$
declare n int;
begin
  if not public.is_owner() then raise exception 'owners only' using errcode = '42501'; end if;
  n := public.alert_fire('test', 'info', 'Test alert from the staff portal', 'If you can read this, alerts reach this channel.', true, p_id);
  insert into public.admin_log (admin_id, action, detail) values ((select auth.uid()), 'ops.alert_test', jsonb_build_object('id', p_id, 'sent', n));
  return n;
end $function$;

revoke all on function public.alert_fire(text, text, text, text, boolean, bigint) from public, anon, authenticated;
revoke all on function public.ops_alert_check() from public, anon, authenticated;
revoke all on function public.ops_alert_channel(text, bigint, text, text, text, text, text) from public, anon;
revoke all on function public.ops_alert_channels() from public, anon;
revoke all on function public.ops_alert_test(bigint) from public, anon;
grant execute on function public.ops_alert_channel(text, bigint, text, text, text, text, text) to authenticated;
grant execute on function public.ops_alert_channels() to authenticated;
grant execute on function public.ops_alert_test(bigint) to authenticated;

-- the 5-minute check
-- apply after m2.sql
select cron.unschedule(jobid) from cron.job where jobname = 'ops-alerts';
select cron.schedule('ops-alerts', '*/5 * * * *', 'select public.ops_alert_check()');

commit;
