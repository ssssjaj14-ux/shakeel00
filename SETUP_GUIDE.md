# SchoolConnect Setup Guide

## Overview
SchoolConnect is a comprehensive multi-school communication platform that connects schools, students, parents, and teachers.

## Features
- Multi-school support with custom branding
- User role management (Super Admin, School Admin, Teacher, Student, Parent)
- Homework and assignment management
- Notices and announcements
- Attendance tracking
- Timetable management
- Performance reports
- Responsive design for web and mobile
- Professional loading screen with school branding

## Database Setup

The database schema has been automatically created in your Supabase instance with the following tables:
- schools
- user_profiles
- homework
- notices
- attendance
- timetable
- performance
- contact_messages

All tables have Row Level Security (RLS) enabled with appropriate policies.

## Sample Data

To test the application, you'll need to create a school and users. Here's how:

### 1. Create a School

Run this SQL in your Supabase SQL Editor:

```sql
INSERT INTO schools (name, logo_url, primary_color, secondary_color, contact_email, contact_phone, address)
VALUES (
  'Springfield High School',
  '',
  '#2563eb',
  '#1e40af',
  'contact@springfield.edu',
  '+1 234 567 8900',
  '123 Education Lane, Springfield'
);
```

### 2. Get the School ID

After inserting the school, copy its ID from the schools table.

### 3. Create User Accounts

**Important**: Use the Supabase Authentication to create user accounts first, then add their profiles.

#### Sign up through the app:
1. Go to the signup page
2. Fill in the form with:
   - Email
   - Password
   - Full Name
   - Phone
   - School ID (paste the school ID from step 2)
   - Role (Student, Teacher, or Parent)
   - Class and Section (if student)

### 4. Add Sample Data

Once you have users created, you can add sample homework, notices, etc. through the app interface if you're logged in as a teacher or admin.

## Environment Variables

Make sure your `.env` file has the following variables:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## User Roles

- **Super Admin**: Platform owner, can manage all schools
- **School Admin**: Can manage teachers, students, classes, homework, attendance, and notices
- **Teacher**: Can post homework, mark attendance, send notices, update grades
- **Student/Parent**: Can view homework, attendance, notices, timetables, and performance reports

## Customization

Each school can have:
- Custom logo (logo_url)
- Custom primary color (primary_color)
- Custom secondary color (secondary_color)
- Contact information

Update these in the schools table to customize the app's appearance for each school.

## Mobile Experience

The app is fully responsive with:
- Bottom navigation bar on mobile
- Sidebar navigation on desktop
- Touch-friendly interface
- Optimized layouts for all screen sizes

## Support

For issues or questions, refer to the database schema in the migration files or check the RLS policies in your Supabase dashboard.
