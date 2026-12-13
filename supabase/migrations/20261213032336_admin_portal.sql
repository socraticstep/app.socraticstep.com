-- Admin portal: staff roles, bans, announcements, game settings and an action log.
-- Every check runs in the database. Staff rights come from public.admins, which
-- only the owner can change (through admin_staff) or the project owner by SQL.

create table public.admins (
  user_id uuid primary key references auth.users on delete cascade,
  role text not null check (role in ('owner','moderator')),
  added_by uuid,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
create policy "Staff read their own role" on public.admins for select to authenticated
  using (user_id = (select auth.uid()));
grant select on public.admins to anon, authenticated;

create function public.is_admin() returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()))
$$;
create function public.is_owner() returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()) and a.role = 'owner')
$$;

-- bans
create table public.bans (
  user_id uuid primary key references auth.users on delete cascade,
  scope text not null default 'leaderboard' check (scope in ('leaderboard','full')),
  reason text not null default '' check (char_length(reason) <= 200),
  until timestamptz,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.bans enable row level security;
create policy "Players see their own ban, staff see all" on public.bans for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "Staff add bans" on public.bans for insert to authenticated with check ((select public.is_admin()));
create policy "Staff change bans" on public.bans for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Staff lift bans" on public.bans for delete to authenticated using ((select public.is_admin()));
grant select, delete on public.bans to authenticated;
grant insert (user_id, scope, reason, until) on public.bans to authenticated;
grant update (scope, reason, until) on public.bans to authenticated;
create trigger bans_touch before update on public.bans for each row execute function public.touch_updated_at();

create function public.am_banned(p_scope text default 'leaderboard') returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from public.bans b where b.user_id = (select auth.uid())
    and (b.until is null or b.until > now()) and (p_scope = 'leaderboard' or b.scope = 'full'))
$$;

-- game settings
create table public.game_settings (
  key text primary key check (key in ('maintenance','leaderboards','cloud_saves')),
  value jsonb not null check (jsonb_typeof(value) = 'object' and pg_column_size(value) < 2000),
  updated_at timestamptz not null default now(),
  updated_by uuid
);
alter table public.game_settings enable row level security;
create policy "Anyone reads game settings" on public.game_settings for select to anon, authenticated using (true);
create policy "Owners change game settings" on public.game_settings for update to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));
grant select on public.game_settings to anon, authenticated;
grant update (value) on public.game_settings to authenticated;
insert into public.game_settings (key, value) values
  ('maintenance', '{"on": false, "message": ""}'), ('leaderboards', '{"on": true}'), ('cloud_saves', '{"on": true}');
create function public.settings_touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); new.updated_by := (select auth.uid()); return new; end $$;
create trigger game_settings_touch before update on public.game_settings for each row execute function public.settings_touch();

create function public.cloud_open(k text) returns boolean language sql stable set search_path = '' as $$
  select coalesce((select (s.value->>'on')::boolean from public.game_settings s where s.key = k), true)
     and not coalesce((select (s.value->>'on')::boolean from public.game_settings s where s.key = 'maintenance'), false)
$$;

-- announcements
create table public.announcements (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 80),
  body text not null default '' check (char_length(body) <= 600),
  kind text not null default 'info' check (kind in ('info','event','warning')),
  active boolean not null default true,
  starts_at timestamptz not null default now(),
  ends_at timestamptz check (ends_at is null or ends_at > starts_at),
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.announcements enable row level security;
create policy "Anyone reads live announcements" on public.announcements for select to anon, authenticated
  using ((active and starts_at <= now() and (ends_at is null or ends_at > now())) or (select public.is_admin()));
create policy "Staff post announcements" on public.announcements for insert to authenticated with check ((select public.is_admin()));
create policy "Staff edit announcements" on public.announcements for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Staff remove announcements" on public.announcements for delete to authenticated using ((select public.is_admin()));
grant select on public.announcements to anon, authenticated;
grant insert (title, body, kind, active, starts_at, ends_at), update (title, body, kind, active, starts_at, ends_at), delete on public.announcements to authenticated;
create trigger announcements_touch before update on public.announcements for each row execute function public.touch_updated_at();
create index announcements_live on public.announcements (starts_at desc) where active;

-- action log, written only by triggers and admin_staff
create table public.admin_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  admin_id uuid,
  action text not null,
  target_user uuid,
  detail jsonb not null default '{}'
);
alter table public.admin_log enable row level security;
create policy "Staff read the action log" on public.admin_log for select to authenticated using ((select public.is_admin()));
grant select on public.admin_log to authenticated;
create index admin_log_at on public.admin_log (at desc);
create index admin_log_target on public.admin_log (target_user, at desc);

-- profiles: an email column for staff, filled by the database only
alter table public.profiles add column email text;
update public.profiles p set email = u.email from auth.users u where u.id = p.id;
revoke insert, update on public.profiles from authenticated;
grant insert (id, display_name), update (display_name) on public.profiles to authenticated;
create function public.profiles_fill() returns trigger language plpgsql security definer set search_path = '' as $$
begin select u.email into new.email from auth.users u where u.id = new.id; return new; end $$;
revoke execute on function public.profiles_fill() from public, anon, authenticated;
create trigger profiles_fill before insert on public.profiles for each row execute function public.profiles_fill();
create index profiles_created on public.profiles (created_at desc);

drop policy "Players read their own profile" on public.profiles;
drop policy "Players edit their own profile" on public.profiles;
create policy "Players read their own profile, staff read all" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
create policy "Players edit their own profile, staff edit names" on public.profiles for update to authenticated
  using (id = (select auth.uid()) or (select public.is_admin())) with check (id = (select auth.uid()) or (select public.is_admin()));

-- saves: staff read all, owners change or delete; bans and settings stop player writes
drop policy "Players read their own saves" on public.saves;
drop policy "Players add their own saves" on public.saves;
drop policy "Players change their own saves" on public.saves;
drop policy "Players delete their own saves" on public.saves;
create policy "Players read their own saves, staff read all" on public.saves for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "Players add their own saves" on public.saves for insert to authenticated
  with check (user_id = (select auth.uid()) and not (select public.am_banned('full')) and (select public.cloud_open('cloud_saves')));
create policy "Players change their own saves, owners change any" on public.saves for update to authenticated
  using (user_id = (select auth.uid()) or (select public.is_owner()))
  with check ((user_id = (select auth.uid()) and not (select public.am_banned('full')) and (select public.cloud_open('cloud_saves'))) or (select public.is_owner()));
create policy "Players delete their own saves, owners delete any" on public.saves for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.is_owner()));
create index saves_updated on public.saves (updated_at desc);

-- race times: hidden while the player is banned; staff remove or rename
alter table public.race_times add column hidden boolean not null default false;
drop policy "Anyone reads the leaderboards" on public.race_times;
drop policy "Players add their own race times" on public.race_times;
drop policy "Players improve their own race times" on public.race_times;
drop policy "Players remove their own race times" on public.race_times;
create policy "Anyone reads the leaderboards" on public.race_times for select to anon, authenticated
  using (not hidden or user_id = (select auth.uid()) or (select public.is_admin()));
create policy "Players add their own race times" on public.race_times for insert to authenticated
  with check (user_id = (select auth.uid()) and not (select public.am_banned()) and (select public.cloud_open('leaderboards')));
create policy "Players improve their own race times, staff rename" on public.race_times for update to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()))
  with check ((user_id = (select auth.uid()) and not (select public.am_banned()) and (select public.cloud_open('leaderboards'))) or (select public.is_admin()));
create policy "Players and staff remove race times" on public.race_times for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
drop index if exists public.race_times_board;
create index race_times_board on public.race_times (race_id, best_ms) where not hidden;

create function public.race_times_hide() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.hidden := exists (select 1 from public.bans b where b.user_id = new.user_id and (b.until is null or b.until > now()));
  return new;
end $$;
revoke execute on function public.race_times_hide() from public, anon, authenticated;
create trigger race_times_hide before insert or update on public.race_times for each row execute function public.race_times_hide();

create function public.bans_apply() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.race_times set hidden = hidden where user_id = coalesce(new.user_id, old.user_id);
  return null;
end $$;
revoke execute on function public.bans_apply() from public, anon, authenticated;
create trigger bans_apply after insert or update or delete on public.bans for each row execute function public.bans_apply();

-- the log: every staff change to someone else's data
create function public.audit_staff() returns trigger language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := (select auth.uid());
  r jsonb := to_jsonb(coalesce(new, old));
  o jsonb := case when tg_op = 'INSERT' then null else to_jsonb(old) end;
  n jsonb := case when tg_op = 'DELETE' then null else to_jsonb(new) end;
  tgt uuid;
begin
  if actor is null or not exists (select 1 from public.admins a where a.user_id = actor) then return null; end if;
  tgt := coalesce((r->>'user_id')::uuid, case when tg_table_name = 'profiles' then (r->>'id')::uuid end);
  if tg_table_name in ('profiles','saves','race_times') and tgt = actor then return null; end if;
  if tg_table_name = 'saves' then
    o := case when o is null then null else jsonb_build_object('slot', o->'slot', 'credits', o->'credits', 'day', o->'game_day') end;
    n := case when n is null then null else jsonb_build_object('slot', n->'slot', 'credits', n->'credits', 'day', n->'game_day') end;
  end if;
  insert into public.admin_log (admin_id, action, target_user, detail)
  values (actor, tg_table_name || '.' || lower(tg_op), tgt,
          jsonb_strip_nulls(jsonb_build_object('old', o - 'email', 'new', n - 'email')));
  return null;
end $$;
revoke execute on function public.audit_staff() from public, anon, authenticated;
create trigger audit_staff after insert or update or delete on public.profiles for each row execute function public.audit_staff();
create trigger audit_staff after update or delete on public.saves for each row execute function public.audit_staff();
create trigger audit_staff after update or delete on public.race_times for each row execute function public.audit_staff();
create trigger audit_staff after insert or update or delete on public.bans for each row execute function public.audit_staff();
create trigger audit_staff after insert or update or delete on public.announcements for each row execute function public.audit_staff();
create trigger audit_staff after update on public.game_settings for each row execute function public.audit_staff();

-- the staff list: any staff member reads it, only an owner changes it
create function public.admin_staff(p_action text default 'list', p_email text default null, p_role text default null)
returns table (user_id uuid, email text, display_name text, role text, created_at timestamptz)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  actor uuid := (select auth.uid());
  tgt uuid;
  was text;
begin
  if actor is null or not exists (select 1 from public.admins a where a.user_id = actor) then
    raise exception 'staff only' using errcode = '42501';
  end if;
  if p_action in ('set','remove') then
    if not exists (select 1 from public.admins a where a.user_id = actor and a.role = 'owner') then
      raise exception 'owners only' using errcode = '42501';
    end if;
    select u.id into tgt from auth.users u where lower(u.email) = lower(btrim(coalesce(p_email, '')));
    if tgt is null then raise exception 'no player has signed in with that email'; end if;
    select a.role into was from public.admins a where a.user_id = tgt;
    if p_action = 'set' then
      if p_role not in ('owner','moderator') then raise exception 'role must be owner or moderator'; end if;
      if was = 'owner' and p_role <> 'owner' and (select count(*) from public.admins a where a.role = 'owner') = 1 then
        raise exception 'the game needs at least one owner';
      end if;
      insert into public.admins (user_id, role, added_by) values (tgt, p_role, actor)
        on conflict (user_id) do update set role = excluded.role;
      insert into public.admin_log (admin_id, action, target_user, detail)
        values (actor, 'admins.set', tgt, jsonb_build_object('old', was, 'new', p_role));
    else
      if was is null then raise exception 'that player is not on the staff'; end if;
      if was = 'owner' and (select count(*) from public.admins a where a.role = 'owner') = 1 then
        raise exception 'the game needs at least one owner';
      end if;
      delete from public.admins a where a.user_id = tgt;
      insert into public.admin_log (admin_id, action, target_user, detail)
        values (actor, 'admins.remove', tgt, jsonb_build_object('old', was));
    end if;
  elsif p_action <> 'list' then
    raise exception 'unknown action';
  end if;
  return query select a.user_id, u.email::text, p.display_name, a.role, a.created_at
    from public.admins a join auth.users u on u.id = a.user_id left join public.profiles p on p.id = a.user_id
    order by a.role, a.created_at;
end $$;
revoke execute on function public.admin_staff(text, text, text) from public, anon;
grant execute on function public.admin_staff(text, text, text) to authenticated;
