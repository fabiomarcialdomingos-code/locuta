export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      challenge_streaks: {
        Row: {
          anon_id: string
          created_at: string
          id: string
          last_played: string | null
          streak: number
          updated_at: string
        }
        Insert: {
          anon_id: string
          created_at?: string
          id?: string
          last_played?: string | null
          streak?: number
          updated_at?: string
        }
        Update: {
          anon_id?: string
          created_at?: string
          id?: string
          last_played?: string | null
          streak?: number
          updated_at?: string
        }
        Relationships: []
      }
      daily_challenges: {
        Row: {
          correct_option: string
          created_at: string
          day: string
          explanation: string | null
          id: string
          options: string[]
          phrase: string
          updated_at: string
        }
        Insert: {
          correct_option: string
          created_at?: string
          day: string
          explanation?: string | null
          id?: string
          options: string[]
          phrase: string
          updated_at?: string
        }
        Update: {
          correct_option?: string
          created_at?: string
          day?: string
          explanation?: string | null
          id?: string
          options?: string[]
          phrase?: string
          updated_at?: string
        }
        Relationships: []
      }
      daily_polls: {
        Row: {
          created_at: string
          day: string | null
          id: string
          options: string[]
          question: string
          week_start: string
        }
        Insert: {
          created_at?: string
          day?: string | null
          id?: string
          options: string[]
          question: string
          week_start: string
        }
        Update: {
          created_at?: string
          day?: string | null
          id?: string
          options?: string[]
          question?: string
          week_start?: string
        }
        Relationships: []
      }
      dictionary_likes: {
        Row: {
          anon_id: string
          created_at: string
          id: string
          word_id: string
        }
        Insert: {
          anon_id: string
          created_at?: string
          id?: string
          word_id: string
        }
        Update: {
          anon_id?: string
          created_at?: string
          id?: string
          word_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dictionary_likes_word_id_fkey"
            columns: ["word_id"]
            isOneToOne: false
            referencedRelation: "dictionary_words"
            referencedColumns: ["id"]
          },
        ]
      }
      dictionary_words: {
        Row: {
          created_at: string
          example: string | null
          id: string
          likes_count: number
          locuta_confidence: number | null
          locuta_origem: string | null
          locuta_validated: boolean | null
          meaning: string
          region: string
          state_uf: string | null
          word: string
        }
        Insert: {
          created_at?: string
          example?: string | null
          id?: string
          likes_count?: number
          locuta_confidence?: number | null
          locuta_origem?: string | null
          locuta_validated?: boolean | null
          meaning: string
          region: string
          state_uf?: string | null
          word: string
        }
        Update: {
          created_at?: string
          example?: string | null
          id?: string
          likes_count?: number
          locuta_confidence?: number | null
          locuta_origem?: string | null
          locuta_validated?: boolean | null
          meaning?: string
          region?: string
          state_uf?: string | null
          word?: string
        }
        Relationships: []
      }
      interactions: {
        Row: {
          anon_id: string
          created_at: string
          day: string
          id: string
          prompt: string
          response: string
        }
        Insert: {
          anon_id: string
          created_at?: string
          day?: string
          id?: string
          prompt: string
          response: string
        }
        Update: {
          anon_id?: string
          created_at?: string
          day?: string
          id?: string
          prompt?: string
          response?: string
        }
        Relationships: []
      }
      jokes: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          text: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          text: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          text?: string
        }
        Relationships: []
      }
      poll_votes: {
        Row: {
          anon_id: string
          created_at: string
          day: string
          id: string
          option: string
        }
        Insert: {
          anon_id: string
          created_at?: string
          day?: string
          id?: string
          option: string
        }
        Update: {
          anon_id?: string
          created_at?: string
          day?: string
          id?: string
          option?: string
        }
        Relationships: []
      }
      suggestions: {
        Row: {
          anon_id: string
          city: string | null
          created_at: string
          id: string
          kind: string
          meaning: string | null
          moderated_at: string | null
          region: string | null
          state_uf: string | null
          status: string
          word: string
        }
        Insert: {
          anon_id: string
          city?: string | null
          created_at?: string
          id?: string
          kind: string
          meaning?: string | null
          moderated_at?: string | null
          region?: string | null
          state_uf?: string | null
          status?: string
          word: string
        }
        Update: {
          anon_id?: string
          city?: string | null
          created_at?: string
          id?: string
          kind?: string
          meaning?: string | null
          moderated_at?: string | null
          region?: string | null
          state_uf?: string | null
          status?: string
          word?: string
        }
        Relationships: []
      }
      translation_usage: {
        Row: {
          anon_id: string
          count: number
          day: string
          id: string
          updated_at: string
        }
        Insert: {
          anon_id: string
          count?: number
          day?: string
          id?: string
          updated_at?: string
        }
        Update: {
          anon_id?: string
          count?: number
          day?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      translations: {
        Row: {
          accent_id: string
          created_at: string
          id: string
          mode: string
          original: string
          phrase_normalized: string
          source: string
          translated: string
        }
        Insert: {
          accent_id: string
          created_at?: string
          id?: string
          mode?: string
          original: string
          phrase_normalized: string
          source?: string
          translated: string
        }
        Update: {
          accent_id?: string
          created_at?: string
          id?: string
          mode?: string
          original?: string
          phrase_normalized?: string
          source?: string
          translated?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_streak: {
        Args: { _anon_id: string }
        Returns: {
          last_played: string
          streak: number
        }[]
      }
      my_dictionary_likes: {
        Args: { _anon_id: string }
        Returns: {
          word_id: string
        }[]
      }
      toggle_dictionary_like: {
        Args: { _anon_id: string; _word_id: string }
        Returns: boolean
      }
      upsert_streak: {
        Args: { _anon_id: string; _last_played: string; _streak: number }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
