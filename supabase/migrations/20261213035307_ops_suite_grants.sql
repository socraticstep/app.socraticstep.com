grant select on public.play_sessions, public.game_events, public.client_errors, public.feedback, public.gifts, public.gift_claims to authenticated;
grant insert, update, delete on public.gifts to authenticated;
grant delete on public.client_errors, public.feedback to authenticated;
