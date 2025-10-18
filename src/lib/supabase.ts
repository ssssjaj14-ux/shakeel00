import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface School {
  id: string;
  name: string;
  logo_url: string;
  primary_color: string;
  secondary_color: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  created_at: string;
}

export interface UserProfile {
  id: string;
  school_id: string;
  role: 'super_admin' | 'principal' | 'teacher' | 'student' | 'parent';
  full_name: string;
  email: string;
  phone: string;
  class_name: string;
  section: string;
  subject: string;
  student_id?: string;
  admin_key?: string;
  principal_id?: string;
  is_active: boolean;
  parent_name: string;
  parent_email: string;
  created_at: string;
}

export interface Homework {
  id: string;
  school_id: string;
  class_name: string;
  section: string;
  subject: string;
  title: string;
  description: string;
  due_date: string;
  uploaded_by: string;
  created_at: string;
}

export interface Notice {
  id: string;
  school_id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  target_audience: 'all' | 'students' | 'parents' | 'teachers';
  uploaded_by: string;
  created_at: string;
}

export interface Attendance {
  id: string;
  school_id: string;
  student_id: string;
  class_name: string;
  section: string;
  date: string;
  status: 'present' | 'absent' | 'late';
  remarks: string;
  marked_by: string;
  created_at: string;
}

export interface Timetable {
  id: string;
  school_id: string;
  class_name: string;
  section: string;
  day_of_week: string;
  subject: string;
  teacher_id: string;
  start_time: string;
  end_time: string;
  created_at: string;
}

export interface Performance {
  id: string;
  school_id: string;
  student_id: string;
  subject: string;
  exam_name: string;
  grade: string;
  max_marks: number;
  obtained_marks: number;
  remarks: string;
  exam_date: string;
  created_at: string;
}

export interface BulkUpload {
  id: string;
  school_id: string;
  uploaded_by: string;
  upload_type: 'students' | 'teachers' | 'homework' | 'attendance' | 'performance' | 'timetable';
  file_name: string;
  total_records: number;
  successful_records: number;
  failed_records: number;
  status: 'processing' | 'completed' | 'failed';
  error_log: any[];
  created_at: string;
}
