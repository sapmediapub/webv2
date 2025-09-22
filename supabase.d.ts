import { PayoutDetails, PayoutStatus, Revision, SongStatus, UserRole, UserStatus, WriterRole } from "./types";

// Note: This file was manually adjusted to fix Supabase type inference issues.
// The default generated `Update` types were causing the client to infer 'never' for update/insert payloads.
// By explicitly defining the `Update` type for each table as a fully optional version of the `Row` type,
// we help TypeScript correctly resolve the types and avoid these errors.

type ProfileRow = {
  id: string;
  updated_at: string | null;
  name: string;
  email: string;
  country: string | null;
  ipi_cae: string | null;
  pro: string | null;
  status: UserStatus;
  role: UserRole;
  payoutDetails: PayoutDetails | null;
};

type SongRow = {
  id: string;
  created_at: string | null;
  ownerUserId: string;
  title: string;
  duration_ms: number;
  genre: string;
  isrc: string | null;
  cover_art_url: string;
  spotify_track_id: string | null;
  album: string | null;
  release_date: string | null;
  status: SongStatus;
  available_for_sync: boolean;
  mood_tags: string[];
  tempo: number | null;
  artists: string[];
  preview_url: string | null;
  rejection_reason: string | null;
  revisionHistory: Revision[] | null;
  contract_text: string | null;
};

type WriterRow = {
  id: string;
  song_id: string;
  name: string;
  ipi_cae: string;
  role: WriterRole;
  split_percent: number;
  pro: string;
};

type PayoutRow = {
  id: string;
  created_at: string | null;
  userId: string;
  userName: string;
  amount: number;
  status: PayoutStatus;
  requestedDate: string;
  processedDate: string | null;
  payoutDetails: PayoutDetails;
  rejectionReason: string | null;
};

type EarningRow = {
  id: string;
  created_at: string;
  song_id: string;
  user_id: string;
  amount: number;
  platform: string;
  source: string;
  date: string;
};

type SettingRow = {
  id: string;
  content: string | null;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow
        Insert: {
          id: string
          updated_at?: string | null
          name: string
          email: string
          country?: string | null
          ipi_cae?: string | null
          pro?: string | null
          status: UserStatus
          role: UserRole
          payoutDetails?: PayoutDetails | null
        }
        // FIX: Replaced `never` with an explicit Update type to resolve Supabase type inference issues.
        Update: {
          id?: string;
          updated_at?: string | null;
          name?: string;
          email?: string;
          country?: string | null;
          ipi_cae?: string | null;
          pro?: string | null;
          status?: UserStatus;
          role?: UserRole;
          payoutDetails?: PayoutDetails | null;
        }
      }
      songs: {
        Row: SongRow
        Insert: {
          id?: string
          created_at?: string | null
          ownerUserId: string
          title: string
          duration_ms: number
          genre: string
          isrc?: string | null
          cover_art_url: string
          spotify_track_id?: string | null
          album?: string | null
          release_date?: string | null
          status: SongStatus
          available_for_sync: boolean
          mood_tags: string[]
          tempo?: number | null
          artists: string[]
          preview_url?: string | null
          rejection_reason?: string | null
          revisionHistory?: Revision[] | null
          contract_text?: string | null
        }
        // FIX: Replaced `never` with an explicit Update type to resolve Supabase type inference issues.
        Update: {
          id?: string;
          created_at?: string | null;
          ownerUserId?: string;
          title?: string;
          duration_ms?: number;
          genre?: string;
          isrc?: string | null;
          cover_art_url?: string;
          spotify_track_id?: string | null;
          album?: string | null;
          release_date?: string | null;
          status?: SongStatus;
          available_for_sync?: boolean;
          mood_tags?: string[];
          tempo?: number | null;
          artists?: string[];
          preview_url?: string | null;
          rejection_reason?: string | null;
          revisionHistory?: Revision[] | null;
          contract_text?: string | null;
        }
      }
      writers: {
        Row: WriterRow
        Insert: {
            id?: string
            song_id: string
            name: string
            ipi_cae: string
            role: WriterRole
            split_percent: number
            pro: string
        }
        // FIX: Replaced `never` with an explicit Update type to resolve Supabase type inference issues.
        Update: {
          id?: string;
          song_id?: string;
          name?: string;
          ipi_cae?: string;
          role?: WriterRole;
          split_percent?: number;
          pro?: string;
        }
      }
      payouts: {
        Row: PayoutRow
        Insert: {
            id?: string
            created_at?: string | null
            userId: string
            userName: string
            amount: number
            status: PayoutStatus
            requestedDate: string
            processedDate?: string | null
            payoutDetails: PayoutDetails
            rejectionReason?: string | null
        }
        // FIX: Replaced `never` with an explicit Update type to resolve Supabase type inference issues.
        Update: {
          id?: string;
          created_at?: string | null;
          userId?: string;
          userName?: string;
          amount?: number;
          status?: PayoutStatus;
          requestedDate?: string;
          processedDate?: string | null;
          payoutDetails?: PayoutDetails;
          rejectionReason?: string | null;
        }
      }
      earnings: {
        Row: EarningRow
        Insert: {
          id?: string
          created_at?: string
          song_id: string
          user_id: string
          amount: number
          platform: string
          source: string
          date: string
        }
        Update: {
          id?: string;
          created_at?: string;
          song_id?: string;
          user_id?: string;
          amount?: number;
          platform?: string;
          source?: string;
          date?: string;
        }
      }
      settings: {
        Row: SettingRow
        Insert: {
          id: string
          content: string | null
        }
        // FIX: Replaced `never` with an explicit Update type to resolve Supabase type inference issues.
        Update: {
          id?: string;
          content?: string | null;
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}