/*
  # GenPandax Schools Portal - Enhanced Hierarchy System

  ## Overview
  Updates the schema to support proper hierarchy:
  - Super Admin (key: 723899) manages all schools and principals
  - Principals manage their school's teachers, students, and parents
  - Teachers and Principals can add marks, attendance, homework, schedules
  - Students and Parents can only view their data

  ## Changes Made

  1. **Add admin_key column to user_profiles**
     - For super admin authentication with key 723899
  
  2. **Add principal_id to user_profiles**
     - Links teachers, students, and parents to their principal
  
  3. **Add is_active column**
     - Allow enabling/disabling users
  
  4. **Update RLS policies**
     - Super admin has full access with key validation
     - Principals can manage their school's users
     - Teachers can manage academic data
  
  5. **Add bulk_uploads table**
     - Track bulk data uploads from Excel/CSV
*/

-- Add new columns to user_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'admin_key'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN admin_key text DEFAULT '';
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'principal_id'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN principal_id uuid REFERENCES user_profiles(id) ON DELETE SET NULL;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'is_active'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN is_active boolean DEFAULT true;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'parent_name'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN parent_name text DEFAULT '';
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'parent_email'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN parent_email text DEFAULT '';
  END IF;
END $$;

-- Create bulk_uploads table for tracking Excel/CSV imports
CREATE TABLE IF NOT EXISTS bulk_uploads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid REFERENCES schools(id) ON DELETE CASCADE NOT NULL,
  uploaded_by uuid REFERENCES user_profiles(id) ON DELETE SET NULL,
  upload_type text NOT NULL CHECK (upload_type IN ('students', 'teachers', 'homework', 'attendance', 'performance', 'timetable')),
  file_name text NOT NULL,
  total_records int DEFAULT 0,
  successful_records int DEFAULT 0,
  failed_records int DEFAULT 0,
  status text DEFAULT 'processing' CHECK (status IN ('processing', 'completed', 'failed')),
  error_log jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE bulk_uploads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins and principals can view uploads"
  ON bulk_uploads FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND (
        (role = 'super_admin' AND admin_key = '723899')
        OR (role = 'principal' AND school_id = bulk_uploads.school_id)
      )
    )
  );

CREATE POLICY "Admins and principals can create uploads"
  ON bulk_uploads FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND (
        (role = 'super_admin' AND admin_key = '723899')
        OR (role = 'principal' AND school_id = bulk_uploads.school_id)
      )
    )
  );

-- Drop existing policies that conflict
DROP POLICY IF EXISTS "Super admins can manage all schools" ON schools;
DROP POLICY IF EXISTS "School admins can view school users" ON user_profiles;
DROP POLICY IF EXISTS "School admins can manage school users" ON user_profiles;
DROP POLICY IF EXISTS "School admins can update school users" ON user_profiles;
DROP POLICY IF EXISTS "School admins can delete school users" ON user_profiles;

-- Update RLS policies for schools
CREATE POLICY "Super admin with key can manage all schools"
  ON schools FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'super_admin'
      AND user_profiles.admin_key = '723899'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'super_admin'
      AND user_profiles.admin_key = '723899'
    )
  );

-- Update RLS policies for user_profiles
CREATE POLICY "Principals can view their school users"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (
    school_id IN (
      SELECT school_id FROM user_profiles
      WHERE id = auth.uid()
      AND role IN ('principal', 'super_admin')
    )
    OR id = auth.uid()
  );

CREATE POLICY "Principals can create users in their school"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid()
      AND (
        (up.role = 'super_admin' AND up.admin_key = '723899')
        OR (up.role = 'principal' AND up.school_id = user_profiles.school_id)
      )
    )
  );

CREATE POLICY "Principals can update their school users"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (
    id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid()
      AND (
        (up.role = 'super_admin' AND up.admin_key = '723899')
        OR (up.role = 'principal' AND up.school_id = user_profiles.school_id)
      )
    )
  )
  WITH CHECK (
    id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid()
      AND (
        (up.role = 'super_admin' AND up.admin_key = '723899')
        OR (up.role = 'principal' AND up.school_id = user_profiles.school_id)
      )
    )
  );

CREATE POLICY "Principals can delete their school users"
  ON user_profiles FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid()
      AND (
        (up.role = 'super_admin' AND up.admin_key = '723899')
        OR (up.role = 'principal' AND up.school_id = user_profiles.school_id)
      )
    )
  );

-- Drop old teacher policies
DROP POLICY IF EXISTS "Teachers and admins can create homework" ON homework;
DROP POLICY IF EXISTS "Teachers and admins can update homework" ON homework;
DROP POLICY IF EXISTS "Teachers and admins can delete homework" ON homework;

-- Update homework policies to allow both principals and teachers
CREATE POLICY "Principals and teachers can create homework"
  ON homework FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = homework.school_id
      AND role IN ('teacher', 'principal', 'super_admin')
    )
  );

CREATE POLICY "Principals and teachers can update homework"
  ON homework FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = homework.school_id
      AND role IN ('teacher', 'principal', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = homework.school_id
      AND role IN ('teacher', 'principal', 'super_admin')
    )
  );

CREATE POLICY "Principals and teachers can delete homework"
  ON homework FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = homework.school_id
      AND role IN ('teacher', 'principal', 'super_admin')
    )
  );

-- Update similar policies for notices
DROP POLICY IF EXISTS "Admins and teachers can create notices" ON notices;
DROP POLICY IF EXISTS "Admins and teachers can update notices" ON notices;
DROP POLICY IF EXISTS "Admins and teachers can delete notices" ON notices;

CREATE POLICY "Principals and teachers can create notices"
  ON notices FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = notices.school_id
      AND role IN ('teacher', 'principal', 'super_admin')
    )
  );

CREATE POLICY "Principals and teachers can update notices"
  ON notices FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = notices.school_id
      AND role IN ('teacher', 'principal', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = notices.school_id
      AND role IN ('teacher', 'principal', 'super_admin')
    )
  );

CREATE POLICY "Principals and teachers can delete notices"
  ON notices FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = notices.school_id
      AND role IN ('teacher', 'principal', 'super_admin')
    )
  );

-- Update attendance policies
DROP POLICY IF EXISTS "Teachers and admins can create attendance" ON attendance;
DROP POLICY IF EXISTS "Teachers and admins can update attendance" ON attendance;
DROP POLICY IF EXISTS "Teachers and admins can delete attendance" ON attendance;

CREATE POLICY "Principals and teachers can create attendance"
  ON attendance FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = attendance.school_id
      AND role IN ('teacher', 'principal', 'super_admin')
    )
  );

CREATE POLICY "Principals and teachers can update attendance"
  ON attendance FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = attendance.school_id
      AND role IN ('teacher', 'principal', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = attendance.school_id
      AND role IN ('teacher', 'principal', 'super_admin')
    )
  );

CREATE POLICY "Principals and teachers can delete attendance"
  ON attendance FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = attendance.school_id
      AND role IN ('teacher', 'principal', 'super_admin')
    )
  );

-- Update performance policies
DROP POLICY IF EXISTS "Teachers and admins can create performance" ON performance;
DROP POLICY IF EXISTS "Teachers and admins can update performance" ON performance;
DROP POLICY IF EXISTS "Teachers and admins can delete performance" ON performance;

CREATE POLICY "Principals and teachers can create performance"
  ON performance FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = performance.school_id
      AND role IN ('teacher', 'principal', 'super_admin')
    )
  );

CREATE POLICY "Principals and teachers can update performance"
  ON performance FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = performance.school_id
      AND role IN ('teacher', 'principal', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = performance.school_id
      AND role IN ('teacher', 'principal', 'super_admin')
    )
  );

CREATE POLICY "Principals and teachers can delete performance"
  ON performance FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = performance.school_id
      AND role IN ('teacher', 'principal', 'super_admin')
    )
  );

-- Update timetable policies
DROP POLICY IF EXISTS "Admins can create timetable" ON timetable;
DROP POLICY IF EXISTS "Admins can update timetable" ON timetable;
DROP POLICY IF EXISTS "Admins can delete timetable" ON timetable;

CREATE POLICY "Principals can create timetable"
  ON timetable FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = timetable.school_id
      AND role IN ('principal', 'super_admin')
    )
  );

CREATE POLICY "Principals can update timetable"
  ON timetable FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = timetable.school_id
      AND role IN ('principal', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = timetable.school_id
      AND role IN ('principal', 'super_admin')
    )
  );

CREATE POLICY "Principals can delete timetable"
  ON timetable FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = timetable.school_id
      AND role IN ('principal', 'super_admin')
    )
  );

-- Update contact_messages policies
DROP POLICY IF EXISTS "Admins can manage messages" ON contact_messages;
DROP POLICY IF EXISTS "Admins can update messages" ON contact_messages;

CREATE POLICY "Principals can update messages"
  ON contact_messages FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = contact_messages.school_id
      AND role IN ('principal', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND school_id = contact_messages.school_id
      AND role IN ('principal', 'super_admin')
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_principal ON user_profiles(principal_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_admin_key ON user_profiles(admin_key);
CREATE INDEX IF NOT EXISTS idx_bulk_uploads_school ON bulk_uploads(school_id);
CREATE INDEX IF NOT EXISTS idx_bulk_uploads_status ON bulk_uploads(status);