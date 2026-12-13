/* Public configuration shared by the game and the staff portal.
   Only public values live here: the Supabase project address and its publishable key.
   Row-level security in the database decides what each signed-in user may read or write.
   Override at build time with VITE_SUPABASE_URL and VITE_SUPABASE_KEY (see docs/setup.md). */

export const SUPABASE_URL: string = import.meta.env.VITE_SUPABASE_URL || 'https://phtxoqiumgrdwxfjiwsp.supabase.co';
export const SUPABASE_KEY: string =
  import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_Rv8StOyBFFyAIuGXFIQJwg_x6dI_-7Y';
export const SUPABASE_REF = SUPABASE_URL.replace(/^https:\/\/([a-z0-9]+)\..*$/, '$1');

export { BUILD, BUILD_N } from './version.js';
