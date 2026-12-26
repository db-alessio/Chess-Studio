export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      games: {
        Row: {
          id: string;
          user_id: string;
          client_game_id: string;
          mode: "bot" | "instructor" | "local" | "import" | "online";
          pgn: string;
          result: "1-0" | "0-1" | "1/2-1/2";
          termination: string | null;
          white_name: string;
          black_name: string;
          user_color: "w" | "b" | null;
          opponent_elo: number | null;
          bot_level: number | null;
          move_count: number;
          played_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          client_game_id: string;
          mode: "bot" | "instructor" | "local" | "import" | "online";
          pgn: string;
          result: "1-0" | "0-1" | "1/2-1/2";
          termination?: string | null;
          white_name: string;
          black_name: string;
          user_color?: "w" | "b" | null;
          opponent_elo?: number | null;
          bot_level?: number | null;
          move_count: number;
          played_at?: string;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
      activity_days: {
        Row: {
          user_id: string;
          day: string;
        };
        Insert: {
          user_id: string;
          day: string;
        };
        Update: never;
        Relationships: [];
      };
      game_analyses: {
        Row: {
          game_id: string;
          user_id: string;
          version: number;
          depth: number;
          data: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          game_id: string;
          user_id: string;
          version: number;
          depth: number;
          data: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          game_id?: string;
          user_id?: string;
          version?: number;
          depth?: number;
          data?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
