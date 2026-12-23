export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2";
  };
  public: {
    Tables: {
      academic_assessments: {
        Row: {
          completed_at: string | null;
          course_id: string | null;
          created_at: string;
          due_date: string | null;
          id: string;
          kind: string;
          notes: string | null;
          priority: string;
          semester_id: string | null;
          status: string;
          title: string;
          updated_at: string;
          user_id: string;
          weight_pct: number | null;
        };
        ComputedFields: never;
        Insert: {
          completed_at?: string | null;
          course_id?: string | null;
          created_at?: string;
          due_date?: string | null;
          id?: string;
          kind?: string;
          notes?: string | null;
          priority?: string;
          semester_id?: string | null;
          status?: string;
          title: string;
          updated_at?: string;
          user_id: string;
          weight_pct?: number | null;
        };
        Update: {
          completed_at?: string | null;
          course_id?: string | null;
          created_at?: string;
          due_date?: string | null;
          id?: string;
          kind?: string;
          notes?: string | null;
          priority?: string;
          semester_id?: string | null;
          status?: string;
          title?: string;
          updated_at?: string;
          user_id?: string;
          weight_pct?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "academic_assessments_user_course_fkey";
            columns: ["user_id", "course_id"];
            isOneToOne: false;
            referencedRelation: "academic_courses";
            referencedColumns: ["user_id", "id"];
          },
          {
            foreignKeyName: "academic_assessments_user_semester_fkey";
            columns: ["user_id", "semester_id"];
            isOneToOne: false;
            referencedRelation: "academic_semesters";
            referencedColumns: ["user_id", "id"];
          },
        ];
      };
      academic_courses: {
        Row: {
          accent: string;
          classes_attended: number;
          classes_held: number;
          code: string;
          created_at: string;
          credits: number;
          grade_point: number | null;
          id: string;
          instructor: string | null;
          letter_grade: string | null;
          semester_id: string;
          target_attendance_pct: number;
          title: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          accent?: string;
          classes_attended?: number;
          classes_held?: number;
          code: string;
          created_at?: string;
          credits?: number;
          grade_point?: number | null;
          id?: string;
          instructor?: string | null;
          letter_grade?: string | null;
          semester_id: string;
          target_attendance_pct?: number;
          title: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          accent?: string;
          classes_attended?: number;
          classes_held?: number;
          code?: string;
          created_at?: string;
          credits?: number;
          grade_point?: number | null;
          id?: string;
          instructor?: string | null;
          letter_grade?: string | null;
          semester_id?: string;
          target_attendance_pct?: number;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "academic_courses_user_semester_fkey";
            columns: ["user_id", "semester_id"];
            isOneToOne: false;
            referencedRelation: "academic_semesters";
            referencedColumns: ["user_id", "id"];
          },
        ];
      };
      academic_semesters: {
        Row: {
          created_at: string;
          end_date: string | null;
          id: string;
          is_current: boolean;
          name: string;
          sgpa_override: number | null;
          start_date: string | null;
          term_number: number;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          end_date?: string | null;
          id?: string;
          is_current?: boolean;
          name: string;
          sgpa_override?: number | null;
          start_date?: string | null;
          term_number: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          end_date?: string | null;
          id?: string;
          is_current?: boolean;
          name?: string;
          sgpa_override?: number | null;
          start_date?: string | null;
          term_number?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          academic_year: string;
          created_at: string;
          current_semester: number;
          degree_program: string;
          focus_areas: string[];
          full_name: string;
          grading_scale: string;
          graduation_year: number;
          id: string;
          institution: string;
          major: string;
          onboarding_completed: boolean;
          target_role: string;
          updated_at: string;
          weekly_study_goal_hours: number;
        };
        ComputedFields: never;
        Insert: {
          academic_year?: string;
          created_at?: string;
          current_semester?: number;
          degree_program?: string;
          focus_areas?: string[];
          full_name?: string;
          grading_scale?: string;
          graduation_year?: number;
          id: string;
          institution?: string;
          major?: string;
          onboarding_completed?: boolean;
          target_role?: string;
          updated_at?: string;
          weekly_study_goal_hours?: number;
        };
        Update: {
          academic_year?: string;
          created_at?: string;
          current_semester?: number;
          degree_program?: string;
          focus_areas?: string[];
          full_name?: string;
          grading_scale?: string;
          graduation_year?: number;
          id?: string;
          institution?: string;
          major?: string;
          onboarding_completed?: boolean;
          target_role?: string;
          updated_at?: string;
          weekly_study_goal_hours?: number;
        };
        Relationships: [];
      };
      study_material_progress: {
        Row: {
          completed_at: string | null;
          created_at: string;
          id: string;
          is_bookmarked: boolean;
          last_viewed_at: string;
          status: string;
          subject_slug: string;
          topic_id: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          completed_at?: string | null;
          created_at?: string;
          id?: string;
          is_bookmarked?: boolean;
          last_viewed_at?: string;
          status?: string;
          subject_slug: string;
          topic_id: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          completed_at?: string | null;
          created_at?: string;
          id?: string;
          is_bookmarked?: boolean;
          last_viewed_at?: string;
          status?: string;
          subject_slug?: string;
          topic_id?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
