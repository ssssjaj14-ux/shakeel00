import { useEffect, useState } from 'react';
import { Calendar, Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Timetable } from '../lib/supabase';

export const TimetableView = () => {
  const { profile, school } = useAuth();
  const [timetable, setTimetable] = useState<Timetable[]>([]);
  const [loading, setLoading] = useState(true);

  const primaryColor = school?.primary_color || '#2563eb';

  const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

  useEffect(() => {
    fetchTimetable();
  }, [profile]);

  const fetchTimetable = async () => {
    if (!profile) return;

    setLoading(true);
    let query = supabase
      .from('timetable')
      .select('*')
      .eq('school_id', profile.school_id);

    if (profile.role === 'student' && profile.class_name) {
      query = query
        .eq('class_name', profile.class_name)
        .eq('section', profile.section);
    } else if (profile.role === 'teacher') {
      query = query.eq('teacher_id', profile.id);
    }

    const { data } = await query;
    setTimetable(data || []);
    setLoading(false);
  };

  const getTimetableForDay = (day: string) => {
    return timetable
      .filter(t => t.day_of_week === day)
      .sort((a, b) => a.start_time.localeCompare(b.start_time));
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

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
        <h2 className="text-3xl font-bold text-slate-800">Timetable</h2>
        <p className="text-slate-500 mt-1">Weekly class schedule</p>
      </div>

      {timetable.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
          <Calendar className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">No timetable available</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {daysOfWeek.map((day) => {
            const daySchedule = getTimetableForDay(day);
            if (daySchedule.length === 0) return null;

            return (
              <div key={day} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200" style={{ backgroundColor: `${primaryColor}10` }}>
                  <h3 className="text-lg font-bold text-slate-800 capitalize">{day}</h3>
                </div>
                <div className="p-6">
                  <div className="grid gap-4">
                    {daySchedule.map((period) => (
                      <div
                        key={period.id}
                        className="flex items-center gap-4 p-4 rounded-lg border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all"
                      >
                        <div className="h-12 w-12 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${primaryColor}20` }}>
                          <Clock className="h-6 w-6" style={{ color: primaryColor }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline gap-2">
                            <h4 className="text-lg font-bold text-slate-800">{period.subject}</h4>
                            {profile?.role !== 'student' && (
                              <span className="text-sm text-slate-500">
                                {period.class_name} - {period.section}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 mt-1">
                            <span className="text-sm text-slate-600 font-medium">
                              {formatTime(period.start_time)} - {formatTime(period.end_time)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
