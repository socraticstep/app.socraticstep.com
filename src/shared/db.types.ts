// Generated from the live Supabase schema (generate_typescript_types). Do not edit by hand:
// regenerate after a migration with `npx supabase gen types typescript --project-id phtxoqiumgrdwxfjiwsp`.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '17.1';
  };
  public: {
    Tables: {
      admin_log: {
        Row: {
          action: string;
          admin_id: string | null;
          at: string;
          detail: NonNullable<Json>;
          id: number;
          target_user: string | null;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          admin_id?: string | null;
          at?: string;
          detail?: NonNullable<Json>;
          id?: never;
          target_user?: string | null;
        };
        Update: {
          action?: string;
          admin_id?: string | null;
          at?: string;
          detail?: NonNullable<Json>;
          id?: never;
          target_user?: string | null;
        };
        Relationships: [];
      };
      admins: {
        Row: {
          added_by: string | null;
          created_at: string;
          role: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          added_by?: string | null;
          created_at?: string;
          role: string;
          user_id: string;
        };
        Update: {
          added_by?: string | null;
          created_at?: string;
          role?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      alert_channels: {
        Row: {
          active: boolean;
          created_at: string;
          created_by: string | null;
          id: number;
          kind: string;
          label: string | null;
          last_at: string | null;
          last_status: number | null;
          secret: string | null;
          sender: string | null;
          target: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          created_at?: string;
          created_by?: string | null;
          id?: never;
          kind: string;
          label?: string | null;
          last_at?: string | null;
          last_status?: number | null;
          secret?: string | null;
          sender?: string | null;
          target: string;
        };
        Update: {
          active?: boolean;
          created_at?: string;
          created_by?: string | null;
          id?: never;
          kind?: string;
          label?: string | null;
          last_at?: string | null;
          last_status?: number | null;
          secret?: string | null;
          sender?: string | null;
          target?: string;
        };
        Relationships: [];
      };
      alert_state: {
        Row: {
          at: string;
          k: string;
          v: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          k: string;
          v?: NonNullable<Json>;
        };
        Update: {
          at?: string;
          k?: string;
          v?: NonNullable<Json>;
        };
        Relationships: [];
      };
      alerts_log: {
        Row: {
          at: string;
          body: string | null;
          detail: Json | null;
          id: number;
          level: string;
          rule: string;
          sent: number;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          body?: string | null;
          detail?: Json | null;
          id?: never;
          level?: string;
          rule: string;
          sent?: number;
          title: string;
        };
        Update: {
          at?: string;
          body?: string | null;
          detail?: Json | null;
          id?: never;
          level?: string;
          rule?: string;
          sent?: number;
          title?: string;
        };
        Relationships: [];
      };
      announcements: {
        Row: {
          active: boolean;
          body: string;
          created_at: string;
          created_by: string | null;
          ends_at: string | null;
          id: number;
          kind: string;
          starts_at: string;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          body?: string;
          created_at?: string;
          created_by?: string | null;
          ends_at?: string | null;
          id?: never;
          kind?: string;
          starts_at?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          body?: string;
          created_at?: string;
          created_by?: string | null;
          ends_at?: string | null;
          id?: never;
          kind?: string;
          starts_at?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      bans: {
        Row: {
          created_at: string;
          created_by: string | null;
          reason: string;
          scope: string;
          until: string | null;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          reason?: string;
          scope?: string;
          until?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          reason?: string;
          scope?: string;
          until?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      client_errors: {
        Row: {
          build: string | null;
          col: number | null;
          count: number;
          first_at: string;
          fp: string;
          id: number;
          last_at: string;
          line: number | null;
          message: string;
          note: string | null;
          source: string | null;
          stack: string | null;
          status: string;
          ua: string | null;
        };
        ComputedFields: never;
        Insert: {
          build?: string | null;
          col?: number | null;
          count?: number;
          first_at?: string;
          fp: string;
          id?: never;
          last_at?: string;
          line?: number | null;
          message: string;
          note?: string | null;
          source?: string | null;
          stack?: string | null;
          status?: string;
          ua?: string | null;
        };
        Update: {
          build?: string | null;
          col?: number | null;
          count?: number;
          first_at?: string;
          fp?: string;
          id?: never;
          last_at?: string;
          line?: number | null;
          message?: string;
          note?: string | null;
          source?: string | null;
          stack?: string | null;
          status?: string;
          ua?: string | null;
        };
        Relationships: [];
      };
      feedback: {
        Row: {
          at: string;
          build: string | null;
          context: Json | null;
          id: number;
          kind: string;
          message: string;
          note: string | null;
          status: string;
          user_id: string | null;
          visitor: string | null;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          build?: string | null;
          context?: Json | null;
          id?: never;
          kind: string;
          message: string;
          note?: string | null;
          status?: string;
          user_id?: string | null;
          visitor?: string | null;
        };
        Update: {
          at?: string;
          build?: string | null;
          context?: Json | null;
          id?: never;
          kind?: string;
          message?: string;
          note?: string | null;
          status?: string;
          user_id?: string | null;
          visitor?: string | null;
        };
        Relationships: [];
      };
      game_events: {
        Row: {
          at: string;
          id: number;
          name: string;
          props: Json | null;
          session_id: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          id?: never;
          name: string;
          props?: Json | null;
          session_id: string;
        };
        Update: {
          at?: string;
          id?: never;
          name?: string;
          props?: Json | null;
          session_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'game_events_session_id_fkey';
            columns: ['session_id'];
            isOneToOne: false;
            referencedRelation: 'play_sessions';
            referencedColumns: ['id'];
          }
        ];
      };
      game_settings: {
        Row: {
          key: string;
          updated_at: string;
          updated_by: string | null;
          value: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          key: string;
          updated_at?: string;
          updated_by?: string | null;
          value: NonNullable<Json>;
        };
        Update: {
          key?: string;
          updated_at?: string;
          updated_by?: string | null;
          value?: NonNullable<Json>;
        };
        Relationships: [];
      };
      gift_claims: {
        Row: {
          at: string;
          gift_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          gift_id: string;
          user_id: string;
        };
        Update: {
          at?: string;
          gift_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'gift_claims_gift_id_fkey';
            columns: ['gift_id'];
            isOneToOne: false;
            referencedRelation: 'gifts';
            referencedColumns: ['id'];
          }
        ];
      };
      gifts: {
        Row: {
          created_at: string;
          created_by: string | null;
          credits: number;
          ends_at: string | null;
          id: string;
          note: string | null;
          starts_at: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          credits: number;
          ends_at?: string | null;
          id?: string;
          note?: string | null;
          starts_at?: string;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          credits?: number;
          ends_at?: string | null;
          id?: string;
          note?: string | null;
          starts_at?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      play_sessions: {
        Row: {
          browser: string | null;
          build: string | null;
          cores: number | null;
          device: string | null;
          dpr: number | null;
          first: boolean;
          fps_avg: number | null;
          fps_low: number | null;
          frames: number;
          gl_lost: number;
          gpu: string | null;
          gpu_tier: number | null;
          grp: string | null;
          heap_mb: number | null;
          id: string;
          lang: string | null;
          last_seen: string;
          last_x: number | null;
          last_z: number | null;
          load_ms: number | null;
          mem_gb: number | null;
          mode: string | null;
          os: string | null;
          quality: string | null;
          ref_host: string | null;
          screen: string | null;
          seconds: number;
          started_at: string;
          step: number;
          user_id: string | null;
          visitor: string;
        };
        ComputedFields: never;
        Insert: {
          browser?: string | null;
          build?: string | null;
          cores?: number | null;
          device?: string | null;
          dpr?: number | null;
          first?: boolean;
          fps_avg?: number | null;
          fps_low?: number | null;
          frames?: number;
          gl_lost?: number;
          gpu?: string | null;
          gpu_tier?: number | null;
          grp?: string | null;
          heap_mb?: number | null;
          id: string;
          lang?: string | null;
          last_seen?: string;
          last_x?: number | null;
          last_z?: number | null;
          load_ms?: number | null;
          mem_gb?: number | null;
          mode?: string | null;
          os?: string | null;
          quality?: string | null;
          ref_host?: string | null;
          screen?: string | null;
          seconds?: number;
          started_at?: string;
          step?: number;
          user_id?: string | null;
          visitor: string;
        };
        Update: {
          browser?: string | null;
          build?: string | null;
          cores?: number | null;
          device?: string | null;
          dpr?: number | null;
          first?: boolean;
          fps_avg?: number | null;
          fps_low?: number | null;
          frames?: number;
          gl_lost?: number;
          gpu?: string | null;
          gpu_tier?: number | null;
          grp?: string | null;
          heap_mb?: number | null;
          id?: string;
          lang?: string | null;
          last_seen?: string;
          last_x?: number | null;
          last_z?: number | null;
          load_ms?: number | null;
          mem_gb?: number | null;
          mode?: string | null;
          os?: string | null;
          quality?: string | null;
          ref_host?: string | null;
          screen?: string | null;
          seconds?: number;
          started_at?: string;
          step?: number;
          user_id?: string | null;
          visitor?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          created_at: string;
          display_name: string;
          email: string | null;
          id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          display_name?: string;
          email?: string | null;
          id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          display_name?: string;
          email?: string | null;
          id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      race_times: {
        Row: {
          best_ms: number;
          hidden: boolean;
          medal: number;
          player_name: string;
          race_id: number;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          best_ms: number;
          hidden?: boolean;
          medal?: number;
          player_name?: string;
          race_id: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          best_ms?: number;
          hidden?: boolean;
          medal?: number;
          player_name?: string;
          race_id?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'race_times_race_id_fkey';
            columns: ['race_id'];
            isOneToOne: false;
            referencedRelation: 'races';
            referencedColumns: ['id'];
          }
        ];
      };
      races: {
        Row: {
          id: number;
          length_m: number;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          id: number;
          length_m: number;
          name: string;
        };
        Update: {
          id?: number;
          length_m?: number;
          name?: string;
        };
        Relationships: [];
      };
      saves: {
        Row: {
          credits: number | null;
          data: NonNullable<Json>;
          game_day: number | null;
          passport: number[];
          player_name: string | null;
          saved_at: number;
          slot: number;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          credits?: never;
          data: NonNullable<Json>;
          game_day?: never;
          passport?: number[];
          player_name?: never;
          saved_at: number;
          slot: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          credits?: never;
          data?: NonNullable<Json>;
          game_day?: never;
          passport?: number[];
          player_name?: never;
          saved_at?: number;
          slot?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      admin_staff: {
        Args: { p_action?: string; p_email?: string; p_role?: string };
        Returns: { created_at: string; display_name: string; email: string; role: string; user_id: string }[];
      };
      alert_fire: {
        Args: {
          p_body: string;
          p_channel?: number;
          p_force?: boolean;
          p_level: string;
          p_rule: string;
          p_title: string;
        };
        Returns: number;
      };
      am_banned: { Args: { p_scope?: string }; Returns: boolean };
      claim_gifts: { Args: Record<PropertyKey, never>; Returns: { credits: number; id: string; note: string }[] };
      cloud_open: { Args: { k: string }; Returns: boolean };
      delete_my_account: { Args: Record<PropertyKey, never>; Returns: undefined };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_owner: { Args: Record<PropertyKey, never>; Returns: boolean };
      ops__tally: { Args: { p_key: string; p_limit?: number; p_name: string; p_since: string }; Returns: Json };
      ops_alert_channel: {
        Args: {
          p_action: string;
          p_id?: number;
          p_kind?: string;
          p_label?: string;
          p_secret?: string;
          p_sender?: string;
          p_target?: string;
        };
        Returns: Json;
      };
      ops_alert_channels: { Args: Record<PropertyKey, never>; Returns: Json };
      ops_alert_check: { Args: Record<PropertyKey, never>; Returns: undefined };
      ops_alert_test: { Args: { p_id?: number }; Returns: number };
      ops_insights: { Args: { p_days?: number; p_tz?: string }; Returns: Json };
      ops_live: { Args: Record<PropertyKey, never>; Returns: Json };
      ops_map: { Args: { p_days?: number; p_layer?: string }; Returns: Json };
      ops_note: { Args: { p_action: string; p_detail: Json }; Returns: undefined };
      ops_prune: { Args: { p_days: number }; Returns: Json };
      ops_stats: { Args: { p_days: number; p_tz: string }; Returns: Json };
      report_error: {
        Args: {
          p_build: string;
          p_col: number;
          p_line: number;
          p_message: string;
          p_source: string;
          p_stack: string;
          p_ua: string;
        };
        Returns: undefined;
      };
      send_feedback: {
        Args: { p_build: string; p_context: Json; p_kind: string; p_message: string; p_visitor: string };
        Returns: string;
      };
      setting_on: { Args: { k: string }; Returns: boolean };
      track_beat: { Args: { p_events: Json; p_id: string; p_seconds: number }; Returns: boolean };
      track_pulse: { Args: { p_events: Json; p_id: string; p_perf?: Json; p_seconds: number }; Returns: boolean };
      track_start: { Args: { p_id: string; p_info: Json; p_visitor: string }; Returns: boolean };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

type PublicSchema = Database['public'];
/** A table's row type, e.g. `Tables<'saves'>`. */
export type Tables<T extends keyof PublicSchema['Tables']> = PublicSchema['Tables'][T]['Row'];
export type TablesInsert<T extends keyof PublicSchema['Tables']> = PublicSchema['Tables'][T]['Insert'];
export type TablesUpdate<T extends keyof PublicSchema['Tables']> = PublicSchema['Tables'][T]['Update'];
export type Rpc<F extends keyof PublicSchema['Functions']> = PublicSchema['Functions'][F];
