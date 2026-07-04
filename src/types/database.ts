export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          avatar_url: string | null
          created_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
        }
        Relationships: []
      }
      trips: {
        Row: {
          id: string
          name: string
          created_by: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          created_by: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          created_by?: string
          created_at?: string
        }
        Relationships: []
      }
      trip_members: {
        Row: {
          id: string
          trip_id: string
          user_id: string
          role: string
          created_at: string
        }
        Insert: {
          id?: string
          trip_id: string
          user_id: string
          role?: string
          created_at?: string
        }
        Update: {
          id?: string
          trip_id?: string
          user_id?: string
          role?: string
          created_at?: string
        }
        Relationships: []
      }
      widgets: {
        Row: {
          id: string
          trip_id: string
          type: string
          position_x: number
          position_y: number
          width: number | null
          height: number | null
          data: Json
          created_by: string
          updated_at: string
        }
        Insert: {
          id?: string
          trip_id: string
          type: string
          position_x: number
          position_y: number
          width?: number | null
          height?: number | null
          data: Json
          created_by: string
          updated_at?: string
        }
        Update: {
          id?: string
          trip_id?: string
          type?: string
          position_x?: number
          position_y?: number
          width?: number | null
          height?: number | null
          data?: Json
          created_by?: string
          updated_at?: string
        }
        Relationships: []
      }
      trip_invites: {
        Row: {
          id: string
          trip_id: string
          token: string
          created_by: string
          created_at: string
          expires_at: string | null
        }
        Insert: {
          id?: string
          trip_id: string
          token: string
          created_by: string
          created_at?: string
          expires_at?: string | null
        }
        Update: {
          id?: string
          trip_id?: string
          token?: string
          created_by?: string
          created_at?: string
          expires_at?: string | null
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}
