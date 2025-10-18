import { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Award } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Performance } from '../lib/supabase';

export const PerformanceView = () => {
  const { profile, school } = useAuth();
  const [performance, setPerformance] = useState<Performance[]>([]);
  const [loading, setLoading] = useState(true);

  const primaryColor = school?.primary_color || '#2563eb';

  useEffect(() => {
    fetchPerformance();
  }, [profile]);

  const fetchPerformance = async () => {
    if (!profile) return;

    setLoading(true);
    let query = supabase
      .from('performance')
      .select('*')
      .eq('school_id', profile.school_id)
      .order('exam_date', { ascending: false });

    if (profile.role === 'student') {
      query = query.eq('student_id', profile.id);
    } else if (profile.role === 'parent' && profile.student_id) {
      query = query.eq('student_id', profile.student_id);
    }

    const { data } = await query;
    setPerformance(data || []);
    setLoading(false);
  };

  const calculateAverage = () => {
    if (performance.length === 0) return 0;
    const total = performance.reduce((sum, p) => sum + p.obtained_marks, 0);
    const maxTotal = performance.reduce((sum, p) => sum + p.max_marks, 0);
    return Math.round((total / maxTotal) * 100);
  };

  const getGradeColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-green-100 text-green-700';
    if (percentage >= 75) return 'bg-blue-100 text-blue-700';
    if (percentage >= 60) return 'bg-amber-100 text-amber-700';
    return 'bg-red-100 text-red-700';
  };

  const getGradeLetter = (percentage: number) => {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B+';
    if (percentage >= 60) return 'B';
    if (percentage >= 50) return 'C';
    return 'D';
  };

  const averagePercentage = calculateAverage();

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
        <h2 className="text-3xl font-bold text-slate-800">Performance Reports</h2>
        <p className="text-slate-500 mt-1">Track academic progress and grades</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Overall Average</p>
              <p className="text-3xl font-bold text-slate-800 mt-2">{averagePercentage}%</p>
            </div>
            <div className="h-12 w-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${primaryColor}20` }}>
              <BarChart3 className="h-6 w-6" style={{ color: primaryColor }} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Grade</p>
              <p className="text-3xl font-bold text-slate-800 mt-2">{getGradeLetter(averagePercentage)}</p>
            </div>
            <div className="h-12 w-12 rounded-lg bg-amber-100 flex items-center justify-center">
              <Award className="h-6 w-6 text-amber-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Total Exams</p>
              <p className="text-3xl font-bold text-slate-800 mt-2">{performance.length}</p>
            </div>
            <div className="h-12 w-12 rounded-lg bg-purple-100 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-lg font-bold text-slate-800">Exam Results</h3>
        </div>
        {performance.length === 0 ? (
          <div className="p-12 text-center">
            <BarChart3 className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No performance records available</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Exam
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Subject
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Marks
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Percentage
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Grade
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Remarks
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {performance.map((record) => {
                  const percentage = Math.round((record.obtained_marks / record.max_marks) * 100);
                  return (
                    <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-medium text-slate-800">{record.exam_name}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-slate-600">{record.subject}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-slate-600">
                          {new Date(record.exam_date).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-medium text-slate-800">
                          {record.obtained_marks} / {record.max_marks}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-medium text-slate-800">{percentage}%</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 rounded-lg text-sm font-medium ${getGradeColor(percentage)}`}>
                          {record.grade || getGradeLetter(percentage)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-slate-600">{record.remarks || '-'}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
