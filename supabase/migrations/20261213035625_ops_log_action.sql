create or replace function public.ops_note(p_action text, p_detail jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'staff only' using errcode = '42501'; end if;
  if p_action !~ '^ops\.[a-z_]{2,30}$' then raise exception 'bad action' using errcode = '22023'; end if;
  insert into public.admin_log (admin_id, action, detail)
  values ((select auth.uid()), p_action, case when jsonb_typeof(p_detail) = 'object' and pg_column_size(p_detail) < 1500 then p_detail end);
end $$;
revoke all on function public.ops_note(text, jsonb) from public, anon;
grant execute on function public.ops_note(text, jsonb) to authenticated;
