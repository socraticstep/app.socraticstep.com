-- v31: performance, funnel, positions, tuning tests on play sessions
alter table public.play_sessions
  add column if not exists first boolean not null default false,
  add column if not exists gpu text,
  add column if not exists gpu_tier smallint,
  add column if not exists cores smallint,
  add column if not exists mem_gb real,
  add column if not exists dpr real,
  add column if not exists load_ms integer,
  add column if not exists fps_avg real,
  add column if not exists fps_low real,
  add column if not exists frames integer not null default 0,
  add column if not exists heap_mb integer,
  add column if not exists gl_lost smallint not null default 0,
  add column if not exists step smallint not null default 0,
  add column if not exists grp text,
  add column if not exists last_x smallint,
  add column if not exists last_z smallint,
  add column if not exists mode text;

create index if not exists play_sessions_visitor_started_idx on public.play_sessions (visitor, started_at);
create index if not exists play_sessions_last_seen_idx on public.play_sessions (last_seen);
create index if not exists game_events_name_at_idx on public.game_events (name, at);

create or replace function public.track_start(p_id uuid, p_visitor text, p_info jsonb)
returns boolean language plpgsql security definer set search_path to '' as $function$
declare n int; i jsonb := coalesce(p_info, '{}'::jsonb); fst boolean;
  num_ok text := '^-?[0-9]{1,7}(\.[0-9]{1,3})?$';
begin
  if not public.setting_on('analytics') then return false; end if;
  if p_id is null or p_visitor is null or p_visitor !~ '^[A-Za-z0-9_-]{8,40}$' then return false; end if;
  select count(*) into n from public.play_sessions s where s.visitor = p_visitor and s.started_at > now() - interval '1 hour';
  if n >= 20 then return false; end if;
  select count(*) into n from public.play_sessions s where s.started_at > now() - interval '1 minute';
  if n >= 600 then return false; end if;
  fst := not exists (select 1 from public.play_sessions s where s.visitor = p_visitor);
  insert into public.play_sessions (id, visitor, user_id, device, os, browser, lang, screen, ref_host, build, quality,
    first, gpu, gpu_tier, cores, mem_gb, dpr, load_ms, grp)
  values (p_id, p_visitor, (select auth.uid()),
    case when i->>'device' in ('desktop', 'phone', 'tablet') then i->>'device' end,
    left(i->>'os', 20), left(i->>'browser', 20), left(i->>'lang', 12), left(i->>'screen', 12),
    nullif(left(lower(regexp_replace(coalesce(i->>'ref', ''), '[^a-zA-Z0-9.-]', '', 'g')), 80), ''),
    left(i->>'build', 12), left(i->>'quality', 12),
    fst,
    nullif(left(regexp_replace(coalesce(i->>'gpu', ''), '[^A-Za-z0-9 ._()/+-]', '', 'g'), 60), ''),
    case when i->>'tier' ~ '^[0-3]$' then (i->>'tier')::smallint end,
    case when i->>'cores' ~ '^[0-9]{1,3}$' then least((i->>'cores')::int, 256)::smallint end,
    case when i->>'mem' ~ num_ok then least(greatest((i->>'mem')::real, 0), 64) end,
    case when i->>'dpr' ~ num_ok then least(greatest((i->>'dpr')::real, 0), 8) end,
    case when i->>'load' ~ '^[0-9]{1,7}$' then least((i->>'load')::int, 600000) end,
    nullif(left(regexp_replace(coalesce(i->>'grp', ''), '[^A-Za-z0-9 :_-]', '', 'g'), 32), ''))
  on conflict (id) do nothing;
  if random() < 0.02 then
    delete from public.game_events e where e.at < now() - interval '90 days';
    delete from public.play_sessions s where s.started_at < now() - interval '400 days';
  end if;
  return true;
end $function$;

create or replace function public.track_pulse(p_id uuid, p_seconds integer, p_events jsonb, p_perf jsonb default null)
returns boolean language plpgsql security definer set search_path to '' as $function$
declare st timestamptz; e jsonb; k int; p jsonb := coalesce(p_perf, '{}'::jsonb);
  num_ok text := '^-?[0-9]{1,7}(\.[0-9]{1,3})?$';
begin
  select s.started_at into st from public.play_sessions s where s.id = p_id;
  if st is null or st < now() - interval '1 day' then return false; end if;
  update public.play_sessions s set last_seen = now(),
    seconds = least(greatest(s.seconds, coalesce(p_seconds, 0)), extract(epoch from now() - s.started_at)::int + 30, 86400),
    user_id = coalesce(s.user_id, (select auth.uid())),
    fps_avg = case when p->>'fps' ~ num_ok then least(greatest((p->>'fps')::real, 0), 500) else s.fps_avg end,
    fps_low = case when p->>'low' ~ num_ok then least(greatest((p->>'low')::real, 0), 500) else s.fps_low end,
    frames = case when p->>'frames' ~ '^[0-9]{1,9}$' then greatest(s.frames, least((p->>'frames')::int, 100000000)) else s.frames end,
    heap_mb = case when p->>'heap' ~ '^[0-9]{1,6}$' then least((p->>'heap')::int, 100000) else s.heap_mb end,
    gl_lost = case when p->>'gl' ~ '^[0-9]{1,3}$' then greatest(s.gl_lost, least((p->>'gl')::int, 999))::smallint else s.gl_lost end,
    step = case when p->>'step' ~ '^[0-9]$' then greatest(s.step, (p->>'step')::smallint) else s.step end,
    load_ms = coalesce(s.load_ms, case when p->>'load' ~ '^[0-9]{1,7}$' then least((p->>'load')::int, 600000) end),
    grp = coalesce(nullif(left(regexp_replace(coalesce(p->>'grp', ''), '[^A-Za-z0-9 :_-]', '', 'g'), 32), ''), s.grp),
    last_x = case when p->>'x' ~ '^-?[0-9]{1,4}$' then least(greatest((p->>'x')::int, -9999), 9999)::smallint else s.last_x end,
    last_z = case when p->>'z' ~ '^-?[0-9]{1,4}$' then least(greatest((p->>'z')::int, -9999), 9999)::smallint else s.last_z end,
    mode = case when p->>'m' ~ '^[a-z_]{2,16}$' then p->>'m' else s.mode end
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
end $function$;

revoke all on function public.track_start(uuid, text, jsonb) from public;
revoke all on function public.track_pulse(uuid, integer, jsonb, jsonb) from public;
grant execute on function public.track_start(uuid, text, jsonb) to anon, authenticated;
grant execute on function public.track_pulse(uuid, integer, jsonb, jsonb) to anon, authenticated;
