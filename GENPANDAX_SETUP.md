# GenPandax Schools Portal - Complete Setup Guide

## Overview
GenPandax Schools Portal is an advanced, hierarchical school management system with super admin controls, bulk data uploads, and an attractive modern UI.

## Key Features

### System Hierarchy
```
Super Admin (Key: 723899)
    ↓
  Principals (Per School)
    ↓
Teachers, Students, Parents
```

### Capabilities by Role

**Super Admin**
- Access with admin key: 723899
- Manage all schools across the platform
- Add and manage principals for each school
- Full visibility and control over all data
- Platform-wide analytics

**Principal**
- Manage their school's teachers, students, and parents
- Upload data in bulk using Excel/CSV
- Add marks, attendance, homework, schedules
- Full control over school operations
- View all school reports and analytics

**Teacher**
- Add and manage homework
- Mark attendance for classes
- Upload student performance/marks
- Post notices and announcements
- View class schedules

**Student**
- View homework assignments
- Check attendance records
- View performance reports and grades
- Read notices and announcements
- Access class timetable

**Parent**
- View linked student's homework
- Monitor attendance
- Check performance reports
- Read school notices
- Access student's timetable

## Initial Setup

### 1. Create Super Admin Account

First, create your super admin account in Supabase:

#### Step A: Sign Up Through Auth
```sql
-- This will be done automatically when you sign up through the app
-- Just use the admin login page and enter:
-- Email: your admin email
-- Password: your secure password
-- Admin Key: 723899
```

#### Step B: Add Admin Profile (Run in Supabase SQL Editor)
```sql
-- Replace YOUR_AUTH_USER_ID with the ID from auth.users table
-- Replace YOUR_EMAIL with your admin email
INSERT INTO user_profiles (
  id,
  school_id,
  role,
  full_name,
  email,
  admin_key,
  is_active
)
VALUES (
  'YOUR_AUTH_USER_ID',
  NULL,  -- Super admin doesn't belong to a specific school
  'super_admin',
  'Super Administrator',
  'YOUR_EMAIL',
  '723899',
  true
);
```

### 2. Create Schools

```sql
INSERT INTO schools (name, logo_url, primary_color, secondary_color, contact_email, contact_phone, address)
VALUES
  ('Springfield High School', '', '#f97316', '#ea580c', 'contact@springfield.edu', '+1234567890', '123 Education Lane'),
  ('Riverside Academy', '', '#3b82f6', '#2563eb', 'info@riverside.edu', '+1234567891', '456 Learning Ave');
```

### 3. Create Principal Accounts

For each school, create a principal:

#### Step A: Create Auth User (Through Signup)
Use the regular signup page, select role "teacher" (we'll change it to principal)

#### Step B: Update to Principal Role
```sql
-- Replace USER_ID with the new user's ID
-- Replace SCHOOL_ID with the school's ID
UPDATE user_profiles
SET
  role = 'principal',
  school_id = 'SCHOOL_ID'
WHERE id = 'USER_ID';
```

## Using the System

### Admin Login (Key: 723899)
1. Go to the login page
2. Click "Admin Access" button
3. Enter admin key: **723899**
4. Enter your admin email and password
5. Access granted to admin dashboard

### Principal/Teacher/Student/Parent Login
1. Go to the login page
2. Enter email and password
3. Sign in normally
4. Access role-specific dashboard

## Bulk Upload Feature

Principals can upload data in bulk using Excel/CSV files:

### Supported Upload Types
- Students
- Teachers
- Homework
- Attendance
- Performance/Marks
- Timetables

### Excel Format Examples

#### Students Upload
```
full_name, email, class_name, section, parent_name, parent_email, phone
John Doe, john@example.com, 10th, A, Jane Doe, jane@example.com, +1234567890
Sarah Smith, sarah@example.com, 10th, A, Bob Smith, bob@example.com, +1234567891
```

#### Homework Upload
```
class_name, section, subject, title, description, due_date
10th, A, Mathematics, Algebra Problems, Complete exercises 1-10, 2025-11-01
10th, A, English, Essay Writing, Write a 500-word essay, 2025-11-05
```

#### Attendance Upload
```
student_email, date, status, remarks
john@example.com, 2025-10-18, present,
sarah@example.com, 2025-10-18, absent, Sick leave
```

#### Performance Upload
```
student_email, subject, exam_name, max_marks, obtained_marks, grade, exam_date, remarks
john@example.com, Mathematics, Mid-term, 100, 85, A, 2025-10-15, Excellent
sarah@example.com, Mathematics, Mid-term, 100, 92, A+, 2025-10-15, Outstanding
```

## Workflow Examples

### Workflow 1: Adding a New School
1. Super Admin logs in with key 723899
2. Navigates to Schools section
3. Clicks "Add School"
4. Fills in school details (name, colors, contact info)
5. Creates principal account for the school
6. Principal receives credentials and can start managing their school

### Workflow 2: Principal Adding Students
**Option A: Individual Entry**
1. Principal logs into their dashboard
2. Clicks "Students" section
3. Clicks "Add Student"
4. Fills in student details
5. Student account created and accessible

**Option B: Bulk Upload**
1. Principal prepares Excel file with student data
2. Goes to "Bulk Upload" section
3. Selects "Students" upload type
4. Uploads Excel file
5. System processes and creates all student accounts
6. View upload report with success/failure status

### Workflow 3: Teacher Adding Marks
1. Teacher logs into dashboard
2. Navigates to "Performance" section
3. Option to add individual marks or bulk upload
4. For individual: Select student, subject, enter marks
5. For bulk: Upload Excel with all student marks
6. Students and parents can immediately view updated performance

### Workflow 4: Students/Parents Viewing Data
1. Student/Parent logs in with their credentials
2. Dashboard shows:
   - Pending homework with due dates
   - Recent attendance records
   - Latest performance reports
   - School notices
   - Weekly timetable
3. All data is filtered to show only their relevant information

## UI Features

### Modern Design Elements
- **GenPandax Branding**: Orange/red gradient color scheme
- **Animated Background**: Floating blob animations
- **Smooth Transitions**: Fade-in, slide-up, float animations
- **Grid Pattern**: Subtle background texture
- **Glass morphism**: Frosted glass effects on cards
- **Micro-interactions**: Hover effects, scale animations
- **Responsive**: Perfect on mobile, tablet, and desktop

### Navigation
- **Desktop**: Side navigation with icons
- **Mobile**: Bottom tab bar for easy thumb access
- **Sticky Header**: Always visible with school branding

### Loading Experience
- Professional loading screen with school logo
- Animated progress bar
- Smooth fade-in transition to dashboard

## Database Structure

### Main Tables
- **schools**: School information and branding
- **user_profiles**: All users with role-based access
- **homework**: Assignment tracking
- **notices**: Announcements and circulars
- **attendance**: Daily attendance records
- **timetable**: Class schedules
- **performance**: Marks and grades
- **bulk_uploads**: Track bulk data imports

### Security (RLS)
- Row Level Security enabled on all tables
- Super admin (with key 723899) has full access
- Principals can only access their school's data
- Teachers can manage academic data for their school
- Students/Parents can only view their own data
- No cross-school data visibility

## API Endpoints
All data access is handled through Supabase:
- Authentication: Supabase Auth
- Database: Supabase PostgreSQL with RLS
- Real-time: Automatic updates through Supabase subscriptions

## Troubleshooting

### Issue: Can't login as admin
- Verify admin_key is exactly '723899' in database
- Ensure role is 'super_admin'
- Check that is_active is true

### Issue: Principal can't see teachers
- Verify principal's school_id matches teachers' school_id
- Check that principal's role is 'principal' not 'teacher'
- Ensure is_active is true for all users

### Issue: Bulk upload fails
- Check Excel format matches expected columns
- Verify all required fields are filled
- Check for duplicate email addresses
- Ensure school_id exists for the principal

### Issue: Students can't see homework
- Verify student's class_name and section match homework entries
- Check that homework due_date is in the future
- Ensure student's school_id matches homework school_id

## Color Scheme

### Primary Colors (GenPandax Branding)
- Orange: `#f97316` (Primary actions, highlights)
- Red: `#ef4444` (Gradients, accents)
- Amber: `#f59e0b` (Secondary highlights)

### Functional Colors
- Success/Present: Green (`#10b981`)
- Warning/Late: Amber (`#f59e0b`)
- Error/Absent: Red (`#ef4444`)
- Info: Blue (`#3b82f6`)

### Neutral Colors
- Slate: Base UI colors
- White/Transparent: Cards and overlays

## Best Practices

### For Super Admins
1. Keep admin key (723899) secure
2. Create one principal per school
3. Regularly monitor platform usage
4. Back up data periodically

### For Principals
5. Use bulk upload for large datasets
6. Keep parent contact information updated
7. Regularly post notices to keep everyone informed
8. Review teacher-submitted data for accuracy

### For Teachers
9. Submit attendance daily
10. Post homework with clear due dates
11. Upload marks promptly after exams
12. Use descriptive titles for homework

### For Students/Parents
13. Check dashboard daily for updates
14. Contact school for any discrepancies
15. Monitor attendance regularly
16. Review performance reports

## Support

For issues or questions:
- Check this guide first
- Review database RLS policies in Supabase
- Verify user roles and school associations
- Check browser console for error messages

---

**GenPandax Schools Portal** - Making Education Management Simple and Beautiful
