/**
 * Database types for Smart Student.
 *
 * In a real environment, regenerate this file from the live schema with:
 *   npm run db:types
 * which runs: supabase gen types typescript --project-id $SUPABASE_PROJECT_ID --schema public
 *
 * This hand-authored version mirrors the migrations in supabase/migrations
 * exactly, so the app is fully typed even before the first `db:types` run.
 */

export type AppRole = "student" | "student_affairs" | "admin";
export type StudentStatus = "active" | "suspended" | "graduated" | "withdrawn" | "on_leave";
export type SemesterTerm = "first" | "second" | "summer";
export type DayOfWeek =
  | "sunday"
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday";
export type ExamType = "midterm" | "final" | "quiz" | "practical";
export type GradeLetter =
  | "A+" | "A" | "A-"
  | "B+" | "B" | "B-"
  | "C+" | "C" | "C-"
  | "D+" | "D"
  | "F" | "I" | "W";
export type AttendanceStatus = "present" | "absent" | "late" | "excused";
export type PaymentStatus = "paid" | "pending" | "overdue" | "cancelled" | "refunded";
export type NotificationAudience = "all" | "faculty" | "department" | "level" | "student";
export type AnnouncementStatus = "draft" | "published" | "archived";

export type Database = {
  public: {
    Tables: {
      universities: {
        Row: {
          id: string;
          name: string;
          name_en: string | null;
          slug: string;
          logo_url: string | null;
          primary_color: string;
          address: string | null;
          phone: string | null;
          email: string | null;
          website: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["universities"]["Row"]> & {
          name: string;
          slug: string;
        };
        Update: Partial<Database["public"]["Tables"]["universities"]["Row"]>;
        Relationships: [];
      };
      faculties: {
        Row: {
          id: string;
          university_id: string;
          name: string;
          name_en: string | null;
          code: string;
          dean_name: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["faculties"]["Row"]> & {
          university_id: string;
          name: string;
          code: string;
        };
        Update: Partial<Database["public"]["Tables"]["faculties"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "faculties_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          }
        ];
      };
      departments: {
        Row: {
          id: string;
          faculty_id: string;
          name: string;
          name_en: string | null;
          code: string;
          head_name: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["departments"]["Row"]> & {
          faculty_id: string;
          name: string;
          code: string;
        };
        Update: Partial<Database["public"]["Tables"]["departments"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "departments_faculty_id_fkey";
            columns: ["faculty_id"];
            isOneToOne: false;
            referencedRelation: "faculties";
            referencedColumns: ["id"];
          }
        ];
      };
      academic_levels: {
        Row: {
          id: string;
          university_id: string;
          name: string;
          name_en: string | null;
          level_order: number;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["academic_levels"]["Row"]> & {
          university_id: string;
          name: string;
          level_order: number;
        };
        Update: Partial<Database["public"]["Tables"]["academic_levels"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "academic_levels_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          }
        ];
      };
      semesters: {
        Row: {
          id: string;
          university_id: string;
          name: string;
          term: SemesterTerm;
          academic_year: string;
          start_date: string;
          end_date: string;
          is_current: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["semesters"]["Row"]> & {
          university_id: string;
          name: string;
          term: SemesterTerm;
          academic_year: string;
          start_date: string;
          end_date: string;
        };
        Update: Partial<Database["public"]["Tables"]["semesters"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "semesters_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          }
        ];
      };
      roles: {
        Row: {
          id: string;
          key: AppRole;
          name_ar: string;
          name_en: string;
          description_ar: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["roles"]["Row"]> & {
          key: AppRole;
          name_ar: string;
          name_en: string;
        };
        Update: Partial<Database["public"]["Tables"]["roles"]["Row"]>;
        Relationships: [];
      };
      students: {
        Row: {
          id: string;
          clerk_user_id: string | null;
          university_id: string;
          faculty_id: string;
          department_id: string;
          academic_level_id: string;
          student_number: string;
          full_name: string;
          full_name_en: string | null;
          national_id: string | null;
          email: string;
          phone: string | null;
          birth_date: string | null;
          gender: "male" | "female" | null;
          address: string | null;
          profile_image_url: string | null;
          status: StudentStatus;
          gpa: number;
          total_credits_earned: number;
          enrollment_year: number;
          role: AppRole;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["students"]["Row"]> & {
          university_id: string;
          faculty_id: string;
          department_id: string;
          academic_level_id: string;
          student_number: string;
          full_name: string;
          email: string;
          enrollment_year: number;
        };
        Update: Partial<Database["public"]["Tables"]["students"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "students_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "students_faculty_id_fkey";
            columns: ["faculty_id"];
            isOneToOne: false;
            referencedRelation: "faculties";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "students_department_id_fkey";
            columns: ["department_id"];
            isOneToOne: false;
            referencedRelation: "departments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "students_academic_level_id_fkey";
            columns: ["academic_level_id"];
            isOneToOne: false;
            referencedRelation: "academic_levels";
            referencedColumns: ["id"];
          }
        ];
      };
      instructors: {
        Row: {
          id: string;
          clerk_user_id: string | null;
          university_id: string;
          faculty_id: string | null;
          department_id: string | null;
          employee_number: string | null;
          full_name: string;
          full_name_en: string | null;
          email: string;
          phone: string | null;
          title: string | null;
          profile_image_url: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["instructors"]["Row"]> & {
          university_id: string;
          full_name: string;
          email: string;
        };
        Update: Partial<Database["public"]["Tables"]["instructors"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "instructors_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "instructors_faculty_id_fkey";
            columns: ["faculty_id"];
            isOneToOne: false;
            referencedRelation: "faculties";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "instructors_department_id_fkey";
            columns: ["department_id"];
            isOneToOne: false;
            referencedRelation: "departments";
            referencedColumns: ["id"];
          }
        ];
      };
      courses: {
        Row: {
          id: string;
          university_id: string;
          department_id: string;
          code: string;
          name: string;
          name_en: string | null;
          description: string | null;
          credit_hours: number;
          academic_level_id: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["courses"]["Row"]> & {
          university_id: string;
          department_id: string;
          code: string;
          name: string;
          credit_hours: number;
        };
        Update: Partial<Database["public"]["Tables"]["courses"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "courses_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "courses_department_id_fkey";
            columns: ["department_id"];
            isOneToOne: false;
            referencedRelation: "departments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "courses_academic_level_id_fkey";
            columns: ["academic_level_id"];
            isOneToOne: false;
            referencedRelation: "academic_levels";
            referencedColumns: ["id"];
          }
        ];
      };
      classrooms: {
        Row: {
          id: string;
          university_id: string;
          building: string;
          room_number: string;
          capacity: number | null;
          has_projector: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["classrooms"]["Row"]> & {
          university_id: string;
          building: string;
          room_number: string;
        };
        Update: Partial<Database["public"]["Tables"]["classrooms"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "classrooms_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          }
        ];
      };
      schedules: {
        Row: {
          id: string;
          university_id: string;
          semester_id: string;
          course_id: string;
          instructor_id: string | null;
          classroom_id: string | null;
          academic_level_id: string;
          department_id: string;
          day_of_week: DayOfWeek;
          start_time: string;
          end_time: string;
          session_type: "lecture" | "lab" | "tutorial";
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["schedules"]["Row"]> & {
          university_id: string;
          semester_id: string;
          course_id: string;
          academic_level_id: string;
          department_id: string;
          day_of_week: DayOfWeek;
          start_time: string;
          end_time: string;
        };
        Update: Partial<Database["public"]["Tables"]["schedules"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "schedules_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "schedules_semester_id_fkey";
            columns: ["semester_id"];
            isOneToOne: false;
            referencedRelation: "semesters";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "schedules_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "schedules_instructor_id_fkey";
            columns: ["instructor_id"];
            isOneToOne: false;
            referencedRelation: "instructors";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "schedules_classroom_id_fkey";
            columns: ["classroom_id"];
            isOneToOne: false;
            referencedRelation: "classrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "schedules_academic_level_id_fkey";
            columns: ["academic_level_id"];
            isOneToOne: false;
            referencedRelation: "academic_levels";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "schedules_department_id_fkey";
            columns: ["department_id"];
            isOneToOne: false;
            referencedRelation: "departments";
            referencedColumns: ["id"];
          }
        ];
      };
      exams: {
        Row: {
          id: string;
          university_id: string;
          semester_id: string;
          course_id: string;
          classroom_id: string | null;
          exam_type: ExamType;
          exam_date: string;
          start_time: string;
          end_time: string;
          max_score: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["exams"]["Row"]> & {
          university_id: string;
          semester_id: string;
          course_id: string;
          exam_date: string;
          start_time: string;
          end_time: string;
        };
        Update: Partial<Database["public"]["Tables"]["exams"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "exams_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "exams_semester_id_fkey";
            columns: ["semester_id"];
            isOneToOne: false;
            referencedRelation: "semesters";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "exams_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "exams_classroom_id_fkey";
            columns: ["classroom_id"];
            isOneToOne: false;
            referencedRelation: "classrooms";
            referencedColumns: ["id"];
          }
        ];
      };
      grades: {
        Row: {
          id: string;
          university_id: string;
          student_id: string;
          course_id: string;
          semester_id: string;
          coursework_score: number | null;
          final_exam_score: number | null;
          total_score: number | null;
          letter_grade: GradeLetter | null;
          grade_points: number | null;
          is_published: boolean;
          entered_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["grades"]["Row"]> & {
          university_id: string;
          student_id: string;
          course_id: string;
          semester_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["grades"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "grades_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "grades_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "grades_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "grades_semester_id_fkey";
            columns: ["semester_id"];
            isOneToOne: false;
            referencedRelation: "semesters";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "grades_entered_by_fkey";
            columns: ["entered_by"];
            isOneToOne: false;
            referencedRelation: "instructors";
            referencedColumns: ["id"];
          }
        ];
      };
      attendance: {
        Row: {
          id: string;
          university_id: string;
          student_id: string;
          schedule_id: string;
          course_id: string;
          semester_id: string;
          session_date: string;
          status: AttendanceStatus;
          recorded_by: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["attendance"]["Row"]> & {
          university_id: string;
          student_id: string;
          schedule_id: string;
          course_id: string;
          semester_id: string;
          session_date: string;
        };
        Update: Partial<Database["public"]["Tables"]["attendance"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "attendance_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "attendance_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "attendance_schedule_id_fkey";
            columns: ["schedule_id"];
            isOneToOne: false;
            referencedRelation: "schedules";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "attendance_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "attendance_semester_id_fkey";
            columns: ["semester_id"];
            isOneToOne: false;
            referencedRelation: "semesters";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "attendance_recorded_by_fkey";
            columns: ["recorded_by"];
            isOneToOne: false;
            referencedRelation: "instructors";
            referencedColumns: ["id"];
          }
        ];
      };
      payments: {
        Row: {
          id: string;
          university_id: string;
          student_id: string;
          semester_id: string | null;
          description: string;
          amount: number;
          currency: string;
          due_date: string | null;
          paid_date: string | null;
          status: PaymentStatus;
          payment_method: string | null;
          reference_number: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["payments"]["Row"]> & {
          university_id: string;
          student_id: string;
          description: string;
          amount: number;
        };
        Update: Partial<Database["public"]["Tables"]["payments"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "payments_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_semester_id_fkey";
            columns: ["semester_id"];
            isOneToOne: false;
            referencedRelation: "semesters";
            referencedColumns: ["id"];
          }
        ];
      };
      announcements: {
        Row: {
          id: string;
          university_id: string;
          title: string;
          body: string;
          cover_image_url: string | null;
          status: AnnouncementStatus;
          is_pinned: boolean;
          published_at: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["announcements"]["Row"]> & {
          university_id: string;
          title: string;
          body: string;
        };
        Update: Partial<Database["public"]["Tables"]["announcements"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "announcements_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          }
        ];
      };
      activities: {
        Row: {
          id: string;
          university_id: string;
          title: string;
          description: string | null;
          category: "event" | "workshop" | "competition" | "seminar";
          cover_image_url: string | null;
          location: string | null;
          start_date: string;
          end_date: string | null;
          start_time: string | null;
          is_published: boolean;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["activities"]["Row"]> & {
          university_id: string;
          title: string;
          start_date: string;
        };
        Update: Partial<Database["public"]["Tables"]["activities"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "activities_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          }
        ];
      };
      notifications: {
        Row: {
          id: string;
          university_id: string;
          title: string;
          body: string;
          audience: NotificationAudience;
          faculty_id: string | null;
          department_id: string | null;
          academic_level_id: string | null;
          student_id: string | null;
          sent_by: string | null;
          sent_at: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["notifications"]["Row"]> & {
          university_id: string;
          title: string;
          body: string;
        };
        Update: Partial<Database["public"]["Tables"]["notifications"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "notifications_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_faculty_id_fkey";
            columns: ["faculty_id"];
            isOneToOne: false;
            referencedRelation: "faculties";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_department_id_fkey";
            columns: ["department_id"];
            isOneToOne: false;
            referencedRelation: "departments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_academic_level_id_fkey";
            columns: ["academic_level_id"];
            isOneToOne: false;
            referencedRelation: "academic_levels";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          }
        ];
      };
      notification_reads: {
        Row: {
          id: string;
          notification_id: string;
          student_id: string;
          read_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["notification_reads"]["Row"]> & {
          notification_id: string;
          student_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["notification_reads"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "notification_reads_notification_id_fkey";
            columns: ["notification_id"];
            isOneToOne: false;
            referencedRelation: "notifications";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notification_reads_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          }
        ];
      };
      audit_logs: {
        Row: {
          id: string;
          university_id: string | null;
          actor_clerk_user_id: string | null;
          actor_name: string | null;
          actor_role: AppRole | null;
          action: string;
          entity_type: string;
          entity_id: string | null;
          before_data: Record<string, unknown> | null;
          after_data: Record<string, unknown> | null;
          ip_address: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["audit_logs"]["Row"]> & {
          action: string;
          entity_type: string;
        };
        Update: Partial<Database["public"]["Tables"]["audit_logs"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "audit_logs_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: {
      student_attendance_summary: {
        Row: {
          student_id: string;
          course_id: string;
          attended_sessions: number;
          total_sessions: number;
          attendance_percentage: number | null;
        };
        Relationships: [];
      };
      admin_dashboard_stats: {
        Row: {
          university_id: string;
          university_name: string;
          active_students: number;
          active_instructors: number;
          active_courses: number;
          overdue_payments: number;
        };
        Relationships: [];
      };
    };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];
export type Views<T extends keyof Database["public"]["Views"]> =
  Database["public"]["Views"][T]["Row"];
