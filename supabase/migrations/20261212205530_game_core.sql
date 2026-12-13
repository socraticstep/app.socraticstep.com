
-- Player profiles, one per signed-in account
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Player' check (char_length(display_name) between 1 and 18),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Cloud copies of the three save slots
create table public.saves (
  user_id uuid not null references auth.users(id) on delete cascade,
  slot smallint not null check (slot between 0 and 2),
  data jsonb not null check (jsonb_typeof(data) = 'object' and (data ? 'started') and pg_column_size(data) <= 65536),
  passport smallint[] not null default '{}' check (cardinality(passport) <= 8),
  saved_at bigint not null check (saved_at > 0),
  player_name text generated always as (left(data->>'name', 18)) stored,
  credits bigint generated always as (case when jsonb_typeof(data->'cr') = 'number' then (data->>'cr')::numeric::bigint end) stored,
  game_day int generated always as (case when jsonb_typeof(data->'day') = 'number' then (data->>'day')::numeric::int end) stored,
  updated_at timestamptz not null default now(),
  primary key (user_id, slot)
);

-- The three street races, with the length used for the fastest plausible time
create table public.races (
  id smallint primary key,
  name text not null,
  length_m int not null check (length_m > 0)
);
insert into public.races (id, name, length_m) values
  (0, 'Park Ring', 896), (1, 'Old Town Sprint', 1170), (2, 'Coast Run', 730);

-- Each player's best time per race, read by everyone for the leaderboards
create table public.race_times (
  user_id uuid not null references auth.users(id) on delete cascade,
  race_id smallint not null references public.races(id),
  best_ms int not null check (best_ms between 1000 and 3600000),
  medal smallint not null default 0 check (medal between 0 and 3),
  player_name text not null default 'Player' check (char_length(player_name) between 1 and 18),
  updated_at timestamptz not null default now(),
  primary key (user_id, race_id)
);
create index race_times_board on public.race_times (race_id, best_ms);

-- Keep only better times and reject times faster than about 75 m/s average
create or replace function public.race_times_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  len int;
begin
  select length_m into len from public.races where id = new.race_id;
  if new.best_ms < (len * 1000) / 75 then
    raise exception 'race time too fast';
  end if;
  if tg_op = 'UPDATE' then
    if new.user_id <> old.user_id or new.race_id <> old.race_id then
      raise exception 'cannot move a race time';
    end if;
    new.best_ms := least(new.best_ms, old.best_ms);
    new.medal := greatest(new.medal, old.medal);
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger race_times_guard before insert or update on public.race_times
  for each row execute function public.race_times_guard();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger saves_touch before update on public.saves for each row execute function public.touch_updated_at();
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();

-- Make a profile for every new account
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  nm text;
begin
  nm := coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'user_name', split_part(coalesce(new.email, ''), '@', 1));
  nm := left(regexp_replace(coalesce(nm, ''), '[<>]', '', 'g'), 18);
  if nm is null or btrim(nm) = '' then nm := 'Player'; end if;
  insert into public.profiles (id, display_name) values (new.id, btrim(nm)) on conflict (id) do nothing;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row-level security
alter table public.profiles enable row level security;
alter table public.saves enable row level security;
alter table public.races enable row level security;
alter table public.race_times enable row level security;

create policy "Players read their own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Players make their own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "Players edit their own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "Players read their own saves" on public.saves for select to authenticated using ((select auth.uid()) = user_id);
create policy "Players add their own saves" on public.saves for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Players change their own saves" on public.saves for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Players delete their own saves" on public.saves for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Anyone reads the race list" on public.races for select to anon, authenticated using (true);

create policy "Anyone reads the leaderboards" on public.race_times for select to anon, authenticated using (true);
create policy "Players add their own race times" on public.race_times for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Players improve their own race times" on public.race_times for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Players remove their own race times" on public.race_times for delete to authenticated using ((select auth.uid()) = user_id);

-- Table rights: guests only read leaderboards and races
revoke all on public.profiles, public.saves, public.race_times, public.races from anon;
grant select on public.races, public.race_times to anon;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.saves, public.race_times to authenticated;
grant select on public.races to authenticated;
revoke insert, update, delete, truncate on public.races from authenticated;
revoke update (user_id) on public.saves from authenticated;
