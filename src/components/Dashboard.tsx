import { useEffect, useState } from 'react';
import { BookOpen, Bell, CheckSquare, TrendingUp } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Homework, Notice, Attendance } from '../lib/supabase';

export const Dashboard = () => {
  const { profile, school } = useAuth();
  const [homework, setHomework] = useState<Homework[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);

  const primaryColor = school?.primary_color || '#2563eb';

  useEffect(() => {
    fetchDashboardData();
  }, [profile]);

  const fetchDashboardData = async () => {
    if (!profile) return;

    setLoading(true);

    const today = new Date().toISOString().split('T')[0];
    const oneWeekFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    let homeworkQuery = supabase
      .from('homework')
      .select('*')
      .eq('school_id', profile.school_id)
      .gte('due_date', today)
      .lte('due_date', oneWeekFromNow)
      .order('due_date', { ascending: true })
      .limit(5);

    if (profile.role === 'student' && profile.class_name) {
      homeworkQuery = homeworkQuery
        .eq('class_name', profile.class_name)
        .eq('section', profile.section);
    }

    const { data: homeworkData } = await homeworkQuery;

    const { data: noticesData } = await supabase
      .from('notices')
      .select('*')
      .eq('school_id', profile.school_id)
      .order('created_at', { ascending: false })
      .limit(5);

    if (profile.role === 'student') {
      const { data: attendanceData } = await supabase
        .from('attendance')
        .select('*')
        .eq('student_id', profile.id)
        .order('date', { ascending: false })
        .limit(7);

      setAttendance(attendanceData || []);
    }

    setHomework(homeworkData || []);
    setNotices(noticesData || []);
    setLoading(false);
  };

  const getAttendanceRate = () => {
    if (attendance.length === 0) return 0;
    const present = attendance.filter(a => a.status === 'present').length;
    return Math.round((present / attendance.length) * 100);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-slate-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      <div>
        <h2 className="text-3xl font-bold text-slate-800">Welcome back, {profile?.full_name}!</h2>
        <p className="text-slate-500 mt-1">Here's what's happening today</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Pending Homework</p>
              <p className="text-3xl font-bold text-slate-800 mt-2">{homework.length}</p>
            </div>
            <div className="h-12 w-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${primaryColor}20` }}>
              <BookOpen className="h-6 w-6" style={{ color: primaryColor }} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">New Notices</p>
              <p className="text-3xl font-bold text-slate-800 mt-2">{notices.length}</p>
            </div>
            <div className="h-12 w-12 rounded-lg bg-amber-100 flex items-center justify-center">
              <Bell className="h-6 w-6 text-amber-600" />
            </div>
          </div>
        </div>

        {profile?.role === 'student' && (
          <>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Attendance Rate</p>
                  <p className="text-3xl font-bold text-slate-800 mt-2">{getAttendanceRate()}%</p>
                </div>
                <div className="h-12 w-12 rounded-lg bg-green-100 flex items-center justify-center">
                  <CheckSquare className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Performance</p>
                  <p className="text-3xl font-bold text-slate-800 mt-2">--</p>
                </div>
                <div className="h-12 w-12 rounded-lg bg-purple-100 flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Upcoming Homework</h3>
          <div className="space-y-3">
            {homework.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-8">No pending homework</p>
            ) : (
              homework.map((hw) => (
                <div key={hw.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                  <div className="h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${primaryColor}20` }}>
                    <BookOpen className="h-5 w-5" style={{ color: primaryColor }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800 truncate">{hw.title}</p>
                    <p className="text-sm text-slate-500">{hw.subject} - Due: {new Date(hw.due_date).toLocaleDateString()}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Recent Notices</h3>
          <div className="space-y-3">
            {notices.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-8">No recent notices</p>
            ) : (
              notices.map((notice) => (
                <div key={notice.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    notice.priority === 'high' ? 'bg-red-100' :
                    notice.priority === 'medium' ? 'bg-amber-100' : 'bg-blue-100'
                  }`}>
                    <Bell className={`h-5 w-5 ${
                      notice.priority === 'high' ? 'text-red-600' :
                      notice.priority === 'medium' ? 'text-amber-600' : 'text-blue-600'
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800 truncate">{notice.title}</p>
                    <p className="text-sm text-slate-500 line-clamp-2">{notice.description}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
