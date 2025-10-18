/*
  # SchoolConnect Multi-School Communication Platform Schema

  ## Overview
  Complete database schema for a multi-school communication platform supporting
  homework management, attendance tracking, notices, timetables, and performance reports.

  ## Tables Created

  1. **schools** - School information and branding
  2. **user_profiles** - User information and roles
  3. **homework** - Homework assignments
  4. **notices** - School announcements
  5. **attendance** - Student attendance records
  6. **timetable** - Class schedules
  7. **performance** - Student academic performance
  8. **contact_messages** - Communication with school

  ## Security
  All tables have RLS enabled with appropriate policies for multi-school data isolation.
*/

-- Create schools table
CREATE TABLE IF NOT EXISTS schools (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  logo_url text DEFAULT '',
  primary_color text DEFAULT '#2563eb',
  secondary_color text DEFAULT '#1e40af',
  contact_email text DEFAULT '',
  contact_phone text DEFAULT '',
  address text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE schools ENABLE ROW LEVEL SECURITY;

-- Create user_profiles table (without student_id first)
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  school_id uuid REFERENCES schools(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('super_admin', 'school_admin', 'teacher', 'student', 'parent')),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text DEFAULT '',
  class_name text DEFAULT '',
  section text DEFAULT '',
  subject text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Add student_id column after table creation
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'student_id'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN student_id uuid REFERENCES user_profiles(id) ON DELETE SET NULL;
  END IF;
END $$;

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Create homework table
CREATE TABLE IF NOT EXISTS homework (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid REFERENCES schools(id) ON DELETE CASCADE NOT NULL,
  class_name text NOT NULL,
  section text NOT NULL,
  subject text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  due_date date NOT NULL,
  uploaded_by uuid REFERENCES user_profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE homework ENABLE ROW LEVEL SECURITY;

-- Create notices table
CREATE TABLE IF NOT EXISTS notices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid REFERENCES schools(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  priority text DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
  target_audience text DEFAULT 'all' CHECK (target_audience IN ('all', 'students', 'parents', 'teachers')),
  uploaded_by uuid REFERENCES user_profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notices ENABLE ROW LEVEL SECURITY;

-- Create attendance table
CREATE TABLE IF NOT EXISTS attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid REFERENCES schools(id) ON DELETE CASCADE NOT NULL,
  student_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE NOT NULL,
  class_name text NOT NULL,
  section text NOT NULL,
  date date NOT NULL,
  status text NOT NULL CHECK (status IN ('present', 'absent', 'late')),
  remarks text DEFAULT '',
  marked_by uuid REFERENCES user_profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(student_id, date)
);

ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

-- Create timetable table
CREATE TABLE IF NOT EXISTS timetable (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid REFERENCES schools(id) ON DELETE CASCADE NOT NULL,
  class_name text NOT NULL,
  section text NOT NULL,
  day_of_week text NOT NULL CHECK (day_of_week IN ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')),
  subject text NOT NULL,
  teacher_id uuid REFERENCES user_profiles(id) ON DELETE SET NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE timetable ENABLE ROW LEVEL SECURITY;

-- Create performance table
CREATE TABLE IF NOT EXISTS performance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid REFERENCES schools(id) ON DELETE CASCADE NOT NULL,
  student_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE NOT NULL,
  subject text NOT NULL,
  exam_name text NOT NULL,
  grade text DEFAULT '',
  max_marks numeric DEFAULT 100,
  obtained_marks numeric NOT NULL,
  remarks text DEFAULT '',
  exam_date date NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE performance ENABLE ROW LEVEL SECURITY;

-- Create contact_messages table
CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid REFERENCES schools(id) ON DELETE CASCADE NOT NULL,
  sender_id uuid REFERENCES user_profiles(id) ON DELETE SET NULL,
  subject text NOT NULL,
  message text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'replied', 'closed')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for schools
CREATE POLICY "Super admins can manage all schools"
  ON schools FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'super_admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'super_admin'
    )
  );

CREATE POLICY "Users can view their own school"
  ON schools FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT school_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
    )
  );

-- RLS Policies for user_profiles
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "School admins can view school users"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (
    school_id IN (
      SELECT school_id FROM user_profiles
      WHERE id = auth.uid()
      AND role IN ('school_admin', 'super_admin')
    )
  );

CREATE POLICY "School admins can manage school users"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid()
      AND up.role IN ('school_admin', 'super_admin')
      AND up.school_id = user_profiles.school_id
    )
  );

CREATE POLICY "School admins can update school users"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid()
      AND up.role IN ('school_admin', 'super_admin')
      AND up.school_id = user_profiles.school_id
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid()
      AND up.role IN ('school_admin', 'super_admin')
      AND up.school_id = user_profiles.school_id
    )
  );

CREATE POLICY "School admins can delete school users"
  ON user_profiles FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid()
      AND up.role IN ('school_admin', 'super_admin')
      AND up.school_id = user_profiles.school_id
    )
  );

-- RLS Policies for homework
CREATE POLICY "Users can view homework for their school"
  ON homework FOR SELECT
  TO authenticated
  USING (
    school_id IN (
      SELECT school_id FROM user_profiles
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "Teachers and admins can create homework"
  ON homework FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = homework.school_id
      AND role IN ('teacher', 'school_admin', 'super_admin')
    )
  );

CREATE POLICY "Teachers and admins can update homework"
  ON homework FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = homework.school_id
      AND role IN ('teacher', 'school_admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = homework.school_id
      AND role IN ('teacher', 'school_admin', 'super_admin')
    )
  );

CREATE POLICY "Teachers and admins can delete homework"
  ON homework FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = homework.school_id
      AND role IN ('teacher', 'school_admin', 'super_admin')
    )
  );

-- RLS Policies for notices
CREATE POLICY "Users can view notices for their school"
  ON notices FOR SELECT
  TO authenticated
  USING (
    school_id IN (
      SELECT school_id FROM user_profiles
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "Admins and teachers can create notices"
  ON notices FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = notices.school_id
      AND role IN ('teacher', 'school_admin', 'super_admin')
    )
  );

CREATE POLICY "Admins and teachers can update notices"
  ON notices FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = notices.school_id
      AND role IN ('teacher', 'school_admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = notices.school_id
      AND role IN ('teacher', 'school_admin', 'super_admin')
    )
  );

CREATE POLICY "Admins and teachers can delete notices"
  ON notices FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = notices.school_id
      AND role IN ('teacher', 'school_admin', 'super_admin')
    )
  );

-- RLS Policies for attendance
CREATE POLICY "Users can view attendance for their school"
  ON attendance FOR SELECT
  TO authenticated
  USING (
    school_id IN (
      SELECT school_id FROM user_profiles
      WHERE id = auth.uid()
    )
    OR student_id = auth.uid()
  );

CREATE POLICY "Teachers and admins can create attendance"
  ON attendance FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = attendance.school_id
      AND role IN ('teacher', 'school_admin', 'super_admin')
    )
  );

CREATE POLICY "Teachers and admins can update attendance"
  ON attendance FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = attendance.school_id
      AND role IN ('teacher', 'school_admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = attendance.school_id
      AND role IN ('teacher', 'school_admin', 'super_admin')
    )
  );

CREATE POLICY "Teachers and admins can delete attendance"
  ON attendance FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = attendance.school_id
      AND role IN ('teacher', 'school_admin', 'super_admin')
    )
  );

-- RLS Policies for timetable
CREATE POLICY "Users can view timetable for their school"
  ON timetable FOR SELECT
  TO authenticated
  USING (
    school_id IN (
      SELECT school_id FROM user_profiles
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "Admins can create timetable"
  ON timetable FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = timetable.school_id
      AND role IN ('school_admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can update timetable"
  ON timetable FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = timetable.school_id
      AND role IN ('school_admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = timetable.school_id
      AND role IN ('school_admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can delete timetable"
  ON timetable FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = timetable.school_id
      AND role IN ('school_admin', 'super_admin')
    )
  );

-- RLS Policies for performance
CREATE POLICY "Users can view performance for their school"
  ON performance FOR SELECT
  TO authenticated
  USING (
    school_id IN (
      SELECT school_id FROM user_profiles
      WHERE id = auth.uid()
    )
    OR student_id = auth.uid()
    OR student_id IN (
      SELECT student_id FROM user_profiles
      WHERE id = auth.uid()
      AND role = 'parent'
    )
  );

CREATE POLICY "Teachers and admins can create performance"
  ON performance FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = performance.school_id
      AND role IN ('teacher', 'school_admin', 'super_admin')
    )
  );

CREATE POLICY "Teachers and admins can update performance"
  ON performance FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = performance.school_id
      AND role IN ('teacher', 'school_admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = performance.school_id
      AND role IN ('teacher', 'school_admin', 'super_admin')
    )
  );

CREATE POLICY "Teachers and admins can delete performance"
  ON performance FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = performance.school_id
      AND role IN ('teacher', 'school_admin', 'super_admin')
    )
  );

-- RLS Policies for contact_messages
CREATE POLICY "Users can view their own messages"
  ON contact_messages FOR SELECT
  TO authenticated
  USING (
    sender_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = contact_messages.school_id
      AND role IN ('school_admin', 'super_admin')
    )
  );

CREATE POLICY "Authenticated users can create messages"
  ON contact_messages FOR INSERT
  TO authenticated
  WITH CHECK (sender_id = auth.uid());

CREATE POLICY "Admins can update messages"
  ON contact_messages FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = contact_messages.school_id
      AND role IN ('school_admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = contact_messages.school_id
      AND role IN ('school_admin', 'super_admin')
    )
  );

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_school ON user_profiles(school_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON user_profiles(role);
CREATE INDEX IF NOT EXISTS idx_homework_school ON homework(school_id);
CREATE INDEX IF NOT EXISTS idx_homework_due_date ON homework(due_date);
CREATE INDEX IF NOT EXISTS idx_notices_school ON notices(school_id);
CREATE INDEX IF NOT EXISTS idx_attendance_school ON attendance(school_id);
CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date);
CREATE INDEX IF NOT EXISTS idx_timetable_school ON timetable(school_id);
CREATE INDEX IF NOT EXISTS idx_performance_school ON performance(school_id);
CREATE INDEX IF NOT EXISTS idx_performance_student ON performance(student_id);