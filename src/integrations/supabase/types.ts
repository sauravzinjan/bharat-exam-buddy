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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      chat_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          thread_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          thread_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          thread_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "chat_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_threads: {
        Row: {
          created_at: string
          id: string
          subject: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          subject?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          subject?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_mock_tests: {
        Row: {
          created_at: string
          duration_minutes: number
          exam_slug: string
          id: string
          max_marks: number
          stage_code: string
          test_date: string
          test_number: number
          title: string
          total_questions: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_minutes?: number
          exam_slug: string
          id?: string
          max_marks?: number
          stage_code: string
          test_date?: string
          test_number: number
          title: string
          total_questions?: number
        }
        Update: {
          created_at?: string
          duration_minutes?: number
          exam_slug?: string
          id?: string
          max_marks?: number
          stage_code?: string
          test_date?: string
          test_number?: number
          title?: string
          total_questions?: number
        }
        Relationships: []
      }
      exam_attempts: {
        Row: {
          correct_count: number
          created_at: string
          exam_code: string
          exam_name: string
          id: string
          max_marks: number
          mode: string
          percentile: number
          score: number
          subject_breakdown: NonNullable<Json>
          time_taken_seconds: number
          total_questions: number
          unanswered_count: number
          user_id: string
          wrong_count: number
        }
        ComputedFields: never
        Insert: {
          correct_count: number
          created_at?: string
          exam_code: string
          exam_name: string
          id?: string
          max_marks: number
          mode?: string
          percentile: number
          score: number
          subject_breakdown?: NonNullable<Json>
          time_taken_seconds?: number
          total_questions: number
          unanswered_count: number
          user_id: string
          wrong_count: number
        }
        Update: {
          correct_count?: number
          created_at?: string
          exam_code?: string
          exam_name?: string
          id?: string
          max_marks?: number
          mode?: string
          percentile?: number
          score?: number
          subject_breakdown?: NonNullable<Json>
          time_taken_seconds?: number
          total_questions?: number
          unanswered_count?: number
          user_id?: string
          wrong_count?: number
        }
        Relationships: []
      }
      mock_test_submissions: {
        Row: {
          accuracy: number
          avatar_url: string | null
          created_at: string
          exam_slug: string
          id: string
          max_marks: number
          rushed_wrong_count: number
          score: number
          stage_code: string
          student_name: string
          test_date: string
          test_key: string
          test_number: number
          user_id: string
          weak_topic: string | null
        }
        ComputedFields: never
        Insert: {
          accuracy?: number
          avatar_url?: string | null
          created_at?: string
          exam_slug: string
          id?: string
          max_marks: number
          rushed_wrong_count?: number
          score: number
          stage_code: string
          student_name: string
          test_date?: string
          test_key: string
          test_number?: number
          user_id: string
          weak_topic?: string | null
        }
        Update: {
          accuracy?: number
          avatar_url?: string | null
          created_at?: string
          exam_slug?: string
          id?: string
          max_marks?: number
          rushed_wrong_count?: number
          score?: number
          stage_code?: string
          student_name?: string
          test_date?: string
          test_key?: string
          test_number?: number
          user_id?: string
          weak_topic?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string
          id: string
          is_pro: boolean
          preferred_language: string
          target_exam: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id: string
          is_pro?: boolean
          preferred_language?: string
          target_exam?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          is_pro?: boolean
          preferred_language?: string
          target_exam?: string
          updated_at?: string
        }
        Relationships: []
      }
      question_bank: {
        Row: {
          created_at: string
          exam_code: string
          fingerprint: string
          id: string
          question: NonNullable<Json>
          source: string
          stage_code: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exam_code: string
          fingerprint: string
          id?: string
          question: NonNullable<Json>
          source?: string
          stage_code: string
        }
        Update: {
          created_at?: string
          exam_code?: string
          fingerprint?: string
          id?: string
          question?: NonNullable<Json>
          source?: string
          stage_code?: string
        }
        Relationships: []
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

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
