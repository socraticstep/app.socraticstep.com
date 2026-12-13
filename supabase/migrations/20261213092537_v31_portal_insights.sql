-- v31: summaries for the staff portal
create or replace function public.ops__tally(p_name text, p_key text, p_since timestamptz, p_limit int default 20)
returns jsonb language sql stable set search_path to '' as $function$
  select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]'::jsonb) from (
    select left(coalesce(g.props->>p_key, '?'), 40) k, count(*) n
    from public.game_events g where g.name = p_name and g.at >= p_since
    group by 1 order by 2 desc limit p_limit) q
$function$;
revoke all on function public.ops__tally(text, text, timestamptz, int) from public, anon, authenticated;

create or replace function public.ops_insights(p_days integer default 30, p_tz text default 'UTC')
returns jsonb language plpgsql stable security definer set search_path to '' as $function$
declare d int := least(greatest(coalesce(p_days, 30), 1), 400); tz text := coalesce(nullif(p_tz, ''), 'UTC');
  since timestamptz; r jsonb := '{}'::jsonb; x jsonb;
begin
  if not public.is_admin() then raise exception 'staff only' using errcode = '42501'; end if;
  perform now() at time zone tz;
  since := now() - make_interval(days => d);

  -- performance
  with s as (select * from public.play_sessions where started_at >= since),
  f as (select * from s where frames > 0)
  select jsonb_build_object(
    'n', (select count(*) from f),
    'all', (select count(*) from s),
    'fps', (select round(percentile_cont(.5) within group (order by fps_avg)::numeric, 1) from f),
    'low', (select round(percentile_cont(.5) within group (order by fps_low)::numeric, 1) from f where fps_low is not null),
    'slow', (select round(avg((fps_avg < 30)::int)::numeric, 3) from f),
    'load', (select percentile_cont(.5) within group (order by load_ms) from s where load_ms > 0),
    'load90', (select percentile_cont(.9) within group (order by load_ms) from s where load_ms > 0),
    'heap', (select percentile_cont(.5) within group (order by heap_mb) from s where heap_mb > 0),
    'gl', (select count(*) filter (where gl_lost > 0) from s),
    'tiers', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n, 'fps', fps, 'low', low) order by k), '[]') from (
        select coalesce(gpu_tier::text, '?') k, count(*) n, round(avg(fps_avg)::numeric, 1) fps, round(avg(fps_low)::numeric, 1) low from f group by 1) q),
    'devices', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n, 'fps', fps, 'load', ld) order by n desc), '[]') from (
        select coalesce(device, '?') k, count(*) n, round(avg(fps_avg) filter (where frames > 0)::numeric, 1) fps, round(avg(load_ms) filter (where load_ms > 0)) ld from s group by 1) q),
    'quality', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n, 'fps', fps) order by n desc), '[]') from (
        select coalesce(nullif(quality, ''), '?') k, count(*) n, round(avg(fps_avg)::numeric, 1) fps from f group by 1) q),
    'gpus', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n, 'fps', fps, 'low', low, 't', t, 'gl', gl) order by n desc), '[]') from (
        select coalesce(gpu, 'Unknown') k, count(*) n, round(avg(fps_avg)::numeric, 1) fps, round(avg(fps_low)::numeric, 1) low, max(gpu_tier) t, count(*) filter (where gl_lost > 0) gl
        from s where frames > 0 or gl_lost > 0 group by 1 order by 2 desc limit 15) q),
    'mem', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n, 'fps', fps) order by k::real), '[]') from (
        select mem_gb::text k, count(*) n, round(avg(fps_avg)::numeric, 1) fps from f where mem_gb is not null group by 1) q),
    'fps_hist', (select jsonb_build_array(
        count(*) filter (where fps_avg < 15), count(*) filter (where fps_avg >= 15 and fps_avg < 25), count(*) filter (where fps_avg >= 25 and fps_avg < 35),
        count(*) filter (where fps_avg >= 35 and fps_avg < 50), count(*) filter (where fps_avg >= 50 and fps_avg < 58), count(*) filter (where fps_avg >= 58)) from f),
    'load_hist', (select jsonb_build_array(
        count(*) filter (where load_ms < 2000), count(*) filter (where load_ms >= 2000 and load_ms < 4000), count(*) filter (where load_ms >= 4000 and load_ms < 8000),
        count(*) filter (where load_ms >= 8000 and load_ms < 15000), count(*) filter (where load_ms >= 15000 and load_ms < 30000), count(*) filter (where load_ms >= 30000)) from s where load_ms > 0),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('d', dd, 'fps', fps, 'load', ld) order by dd), '[]') from (
        select (started_at at time zone tz)::date dd, round(avg(fps_avg) filter (where frames > 0)::numeric, 1) fps, round(avg(load_ms) filter (where load_ms > 0)) ld from s group by 1) q)
  ) into x;
  r := r || jsonb_build_object('perf', x);

  -- first visit funnel: a visitor's earliest session counts as their first
  with s as (select step, seconds, device, started_at,
      started_at = min(started_at) over (partition by visitor) fst from public.play_sessions where started_at >= since - interval '400 days'),
  w as (select * from s where started_at >= since)
  select jsonb_build_object(
    'all', (select jsonb_agg(c order by k) from (select k, (select count(*) from w where step >= k) c from generate_series(0, 5) k) q),
    'new', (select jsonb_agg(c order by k) from (select k, (select count(*) from w where fst and step >= k) c from generate_series(0, 5) k) q),
    'phone', (select jsonb_agg(c order by k) from (select k, (select count(*) from w where fst and device in ('phone', 'tablet') and step >= k) c from generate_series(0, 5) k) q),
    'stay', jsonb_build_object('all', (select count(*) from w where step >= 2 and seconds >= 600), 'new', (select count(*) from w where fst and step >= 2 and seconds >= 600),
       'phone', (select count(*) from w where fst and device in ('phone', 'tablet') and step >= 2 and seconds >= 600)),
    'times', (select coalesce(jsonb_object_agg(sk, t), '{}') from (
        select g.props->>'s' sk, round(percentile_cont(.5) within group (order by (g.props->>'t')::numeric)) t
        from public.game_events g where g.name = 'step' and g.at >= since and g.props->>'s' ~ '^[0-9]$' and g.props->>'t' ~ '^[0-9]{1,6}$' group by 1) q)
  ) into x;
  r := r || jsonb_build_object('funnel', x);

  -- retention by the week a visitor first played, last 12 weeks
  with fv as (select visitor, min(started_at) f0 from public.play_sessions group by visitor),
  c as (select visitor, f0, date_trunc('week', f0 at time zone tz)::date w from fv where f0 >= now() - interval '84 days'),
  a as (select distinct s.visitor, (s.started_at at time zone tz)::date - (c.f0 at time zone tz)::date dd from public.play_sessions s join c using (visitor))
  select coalesce(jsonb_agg(jsonb_build_object('w', w, 'n', n, 'd1', d1, 'd7', d7, 'd30', d30, 'age', age) order by w desc), '[]') into x from (
    select c.w, count(*) n,
      count(*) filter (where exists (select 1 from a where a.visitor = c.visitor and a.dd = 1)) d1,
      count(*) filter (where exists (select 1 from a where a.visitor = c.visitor and a.dd between 7 and 13)) d7,
      count(*) filter (where exists (select 1 from a where a.visitor = c.visitor and a.dd between 30 and 59)) d30,
      (now() at time zone tz)::date - c.w age
    from c group by c.w) q;
  r := r || jsonb_build_object('cohorts', x);

  select jsonb_build_object(
    'dau', (select count(distinct visitor) from public.play_sessions where started_at >= now() - interval '1 day'),
    'wau', (select count(distinct visitor) from public.play_sessions where started_at >= now() - interval '7 days'),
    'mau', (select count(distinct visitor) from public.play_sessions where started_at >= now() - interval '30 days'),
    'len', (select jsonb_build_array(count(*) filter (where seconds < 60), count(*) filter (where seconds >= 60 and seconds < 300), count(*) filter (where seconds >= 300 and seconds < 900),
        count(*) filter (where seconds >= 900 and seconds < 1800), count(*) filter (where seconds >= 1800 and seconds < 3600), count(*) filter (where seconds >= 3600))
        from public.play_sessions where started_at >= since),
    'per', (select jsonb_build_array(count(*) filter (where n = 1), count(*) filter (where n = 2), count(*) filter (where n between 3 and 5), count(*) filter (where n between 6 and 10), count(*) filter (where n > 10))
        from (select count(*) n from public.play_sessions where started_at >= since group by visitor) q)
  ) into x;
  r := r || jsonb_build_object('activity', x);

  -- economy: credits earned (positive) and spent (negative) by source
  with e as (select g.session_id, g.at, g.props from public.game_events g where g.name = 'econ' and g.at >= since and jsonb_typeof(g.props) = 'object'),
  kv as (select e.session_id, e.at, k.key, (k.value)::numeric v from e cross join lateral jsonb_each(e.props) k where k.key <> 'bal' and jsonb_typeof(k.value) = 'number'),
  b as (select distinct on (e.session_id) (e.props->>'bal')::numeric bal from e where jsonb_typeof(e.props->'bal') = 'number' order by e.session_id, e.at desc)
  select jsonb_build_object(
    'flows', (select coalesce(jsonb_agg(jsonb_build_object('k', key, 'in', i, 'out', o, 'n', n) order by greatest(i, o) desc), '[]') from (
        select left(key, 30) key, round(coalesce(sum(v) filter (where v > 0), 0)) i, round(coalesce(-sum(v) filter (where v < 0), 0)) o, count(*) n from kv group by 1 order by greatest(sum(v) filter (where v > 0), -sum(v) filter (where v < 0)) desc nulls last limit 30) q),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('d', dd, 'in', i, 'out', o) order by dd), '[]') from (
        select (at at time zone tz)::date dd, round(coalesce(sum(v) filter (where v > 0), 0)) i, round(coalesce(-sum(v) filter (where v < 0), 0)) o from kv group by 1) q),
    'bal', (select jsonb_build_object('n', count(*), 'p25', percentile_cont(.25) within group (order by bal), 'p50', percentile_cont(.5) within group (order by bal),
        'p75', percentile_cont(.75) within group (order by bal), 'p90', percentile_cont(.9) within group (order by bal), 'neg', count(*) filter (where bal < 0)) from b),
    'hours', (select round(coalesce(sum(s.seconds), 0) / 3600.0, 2) from public.play_sessions s where s.id in (select distinct session_id from e))
  ) into x;
  r := r || jsonb_build_object('econ', x);

  -- what people use
  with u as (select k.key, (k.value)::numeric v from public.game_events g cross join lateral jsonb_each(g.props) k
      where g.name = 'use' and g.at >= since and jsonb_typeof(g.props) = 'object' and jsonb_typeof(k.value) = 'number')
  select jsonb_build_object(
    'time', (select coalesce(jsonb_agg(jsonb_build_object('k', key, 'v', v) order by v desc), '[]') from (select left(key, 30) key, round(sum(v)) v from u group by 1 order by 2 desc limit 30) q),
    'rides', public.ops__tally('ride', 'k', since),
    'jobs', public.ops__tally('job', 'k', since),
    'races', public.ops__tally('race', 'r', since),
    'medals', public.ops__tally('race', 'm', since),
    'visits', public.ops__tally('visit', 'z', since, 30),
    'cars', public.ops__tally('car_buy', 'id', since),
    'homes', public.ops__tally('home_buy', 'id', since),
    'rents', public.ops__tally('home_rent', 'id', since),
    'fines', public.ops__tally('fine', 'by', since),
    'counts', (select coalesce(jsonb_object_agg(name, n), '{}') from (select name, count(*) n from public.game_events where at >= since
        and name in ('crash', 'chase', 'busted', 'fine', 'goal', 'gl_lost', 'job', 'race', 'ride', 'car_buy', 'home_buy', 'home_rent', 'new_game') group by 1) q)
  ) into x;
  r := r || jsonb_build_object('use', x);

  -- tuning tests: each group's play time, return next day and credits earned
  select coalesce(jsonb_agg(jsonb_build_object('g', grp, 'n', n, 'v', v, 'mins', mins, 'ret', ret, 'firsts', firsts) order by grp), '[]') into x from (
    select s.grp, count(*) n, count(distinct s.visitor) v, round(avg(s.seconds) / 60.0, 1) mins,
      count(*) filter (where s.first and exists (select 1 from public.play_sessions t where t.visitor = s.visitor
         and t.started_at between s.started_at + interval '20 hours' and s.started_at + interval '48 hours')) ret,
      count(*) filter (where s.first) firsts
    from public.play_sessions s where s.started_at >= since and s.grp is not null group by s.grp) q;
  r := r || jsonb_build_object('tests', x);

  -- releases
  select coalesce(jsonb_agg(jsonb_build_object('b', build, 'n', n, 'mins', mins, 'fps', fps, 'gl', gl, 'moved', moved, 'firsts', firsts, 'errs', errs, 'last', last) order by last desc), '[]') into x from (
    select coalesce(s.build, '?') build, count(*) n, round(avg(s.seconds) / 60.0, 1) mins, round(avg(s.fps_avg) filter (where s.frames > 0)::numeric, 1) fps,
      count(*) filter (where s.gl_lost > 0) gl, count(*) filter (where s.first and s.step >= 3) moved, count(*) filter (where s.first) firsts,
      (select coalesce(sum(c.count), 0) from public.client_errors c where c.build = s.build) errs, max(s.started_at) last
    from public.play_sessions s where s.started_at >= since group by s.build order by max(s.started_at) desc limit 12) q;
  r := r || jsonb_build_object('releases', x, 'since', since, 'days', d);
  return r;
end $function$;

create or replace function public.ops_map(p_days integer default 7, p_layer text default 'here')
returns jsonb language plpgsql stable security definer set search_path to '' as $function$
declare d int := least(greatest(coalesce(p_days, 7), 1), 400); since timestamptz := now() - make_interval(days => d); x jsonb; cell int := 20;
begin
  if not public.is_admin() then raise exception 'staff only' using errcode = '42501'; end if;
  if p_layer = 'here' then
    select coalesce(jsonb_agg(jsonb_build_array(cx, cz, n)), '[]') into x from (
      select floor((p->>0)::int / cell::numeric)::int cx, floor((p->>1)::int / cell::numeric)::int cz, count(*) n
      from public.game_events g cross join lateral jsonb_array_elements(g.props->'pts') p
      where g.name = 'pos' and g.at >= since and jsonb_typeof(g.props->'pts') = 'array'
        and jsonb_typeof(p) = 'array' and p->>0 ~ '^-?[0-9]{1,4}$' and p->>1 ~ '^-?[0-9]{1,4}$'
      group by 1, 2 order by 3 desc limit 6000) q;
  elsif p_layer in ('crash', 'chase', 'fine', 'busted') then
    select coalesce(jsonb_agg(jsonb_build_array(cx, cz, n)), '[]') into x from (
      select floor((g.props->>'x')::int / cell::numeric)::int cx, floor((g.props->>'z')::int / cell::numeric)::int cz, count(*) n
      from public.game_events g
      where g.name = p_layer and g.at >= since and g.props->>'x' ~ '^-?[0-9]{1,4}$' and g.props->>'z' ~ '^-?[0-9]{1,4}$'
      group by 1, 2 order by 3 desc limit 6000) q;
  else
    raise exception 'unknown layer' using errcode = '22023';
  end if;
  return jsonb_build_object('cell', cell, 'cells', x, 'layer', p_layer, 'days', d);
end $function$;

create or replace function public.ops_live()
returns jsonb language plpgsql stable security definer set search_path to '' as $function$
declare x jsonb;
begin
  if not public.is_admin() then raise exception 'staff only' using errcode = '42501'; end if;
  select jsonb_build_object('n', count(*), 'at', now(), 'pts', coalesce(jsonb_agg(jsonb_build_array(last_x, last_z, coalesce(mode, '?'), coalesce(device, '?'), seconds)) filter (where last_x is not null), '[]'))
  into x from public.play_sessions where last_seen > now() - interval '2 minutes';
  return x;
end $function$;

revoke all on function public.ops_insights(integer, text) from public, anon;
revoke all on function public.ops_map(integer, text) from public, anon;
revoke all on function public.ops_live() from public, anon;
grant execute on function public.ops_insights(integer, text) to authenticated;
grant execute on function public.ops_map(integer, text) to authenticated;
grant execute on function public.ops_live() to authenticated;
