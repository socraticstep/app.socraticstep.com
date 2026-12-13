alter table public.game_settings drop constraint if exists game_settings_key_check;
alter table public.game_settings add constraint game_settings_key_check
  check (key = any (array['maintenance', 'leaderboards', 'cloud_saves', 'analytics', 'feedback', 'config', 'alerts']));
