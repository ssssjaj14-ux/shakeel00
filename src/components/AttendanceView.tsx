import { useEffect, useState } from 'react';
import { CheckSquare, Calendar } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Attendance } from '../lib/supabase';

export const AttendanceView = () => {
  const { profile, school } = useAuth();
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const primaryColor = school?.primary_color || '#2563eb';

  useEffect(() => {
    fetchAttendance();
  }, [profile, selectedMonth, selectedYear]);

  const fetchAttendance = async () => {
    if (!profile) return;

    setLoading(true);

    const startDate = new Date(selectedYear, selectedMonth, 1).toISOString().split('T')[0];
    const endDate = new Date(selectedYear, selectedMonth + 1, 0).toISOString().split('T')[0];

    let query = supabase
      .from('attendance')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: false });

    if (profile.role === 'student') {
      query = query.eq('student_id', profile.id);
    } else if (profile.role === 'parent' && profile.student_id) {
      query = query.eq('student_id', profile.student_id);
    } else {
      query = query.eq('school_id', profile.school_id);
    }

    const { data } = await query;
    setAttendance(data || []);
    setLoading(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return { bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500' };
      case 'absent':
        return { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500' };
      case 'late':
        return { bg: 'bg-amber-100', text: 'text-amber-700', dot: 'bg-amber-500' };
      default:
        return { bg: 'bg-slate-100', text: 'text-slate-700', dot: 'bg-slate-500' };
    }
  };

  const getAttendanceStats = () => {
    const total = attendance.length;
    if (total === 0) return { present: 0, absent: 0, late: 0, percentage: 0 };

    const present = attendance.filter(a => a.status === 'present').length;
    const absent = attendance.filter(a => a.status === 'absent').length;
    const late = attendance.filter(a => a.status === 'late').length;
    const percentage = Math.round((present / total) * 100);

    return { present, absent, late, percentage };
  };

  const stats = getAttendanceStats();

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-1/4"></div>
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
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
        <h2 className="text-3xl font-bold text-slate-800">Attendance</h2>
        <p className="text-slate-500 mt-1">Track attendance records</p>
      </div>

      <div className="flex gap-4">
        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(Number(e.target.value))}
          className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-offset-2 outline-none"
        >
          {months.map((month, index) => (
            <option key={month} value={index}>{month}</option>
          ))}
        </select>
        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(Number(e.target.value))}
          className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-offset-2 outline-none"
        >
          {[2024, 2025, 2026].map((year) => (
            <option key={year} value={year}>{year}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Total Days</p>
              <p className="text-3xl font-bold text-slate-800 mt-2">{attendance.length}</p>
            </div>
            <div className="h-12 w-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${primaryColor}20` }}>
              <Calendar className="h-6 w-6" style={{ color: primaryColor }} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Present</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{stats.present}</p>
            </div>
            <div className="h-12 w-12 rounded-lg bg-green-100 flex items-center justify-center">
              <CheckSquare className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Absent</p>
              <p className="text-3xl font-bold text-red-600 mt-2">{stats.absent}</p>
            </div>
            <div className="h-12 w-12 rounded-lg bg-red-100 flex items-center justify-center">
              <CheckSquare className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Attendance Rate</p>
              <p className="text-3xl font-bold text-slate-800 mt-2">{stats.percentage}%</p>
            </div>
            <div className="h-12 w-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${primaryColor}20` }}>
              <CheckSquare className="h-6 w-6" style={{ color: primaryColor }} />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Attendance Records</h3>
        <div className="space-y-3">
          {attendance.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-8">No attendance records for this period</p>
          ) : (
            attendance.map((record) => {
              const colors = getStatusColor(record.status);
              return (
                <div key={record.id} className="flex items-center justify-between p-4 rounded-lg hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${colors.bg}`}>
                      <CheckSquare className={`h-5 w-5 ${colors.text}`} />
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">{new Date(record.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                      {record.remarks && (
                        <p className="text-sm text-slate-500">{record.remarks}</p>
                      )}
                    </div>
                  </div>
                  <span className={`px-4 py-2 rounded-lg font-medium ${colors.bg} ${colors.text}`}>
                    {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
