create or replace function public.audit_staff() returns trigger language plpgsql security definer set search_path = '' as $$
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
  if tg_table_name = 'race_times' and tg_op = 'UPDATE'
     and (o - 'hidden' - 'updated_at') = (n - 'hidden' - 'updated_at') then return null; end if;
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