import { useEffect, useState } from 'react';
import { Plus, BookOpen, Calendar, X, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Homework } from '../lib/supabase';

export const HomeworkView = () => {
  const { profile, school } = useAuth();
  const [homework, setHomework] = useState<Homework[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterSubject, setFilterSubject] = useState('all');
  const [newHomework, setNewHomework] = useState({
    class_name: '',
    section: '',
    subject: '',
    title: '',
    description: '',
    due_date: '',
  });

  const primaryColor = school?.primary_color || '#2563eb';
  const canManage = profile?.role && ['teacher', 'school_admin', 'super_admin'].includes(profile.role);

  useEffect(() => {
    fetchHomework();
  }, [profile]);

  const fetchHomework = async () => {
    if (!profile) return;

    setLoading(true);
    let query = supabase
      .from('homework')
      .select('*')
      .eq('school_id', profile.school_id)
      .order('due_date', { ascending: true });

    if (profile.role === 'student' && profile.class_name) {
      query = query
        .eq('class_name', profile.class_name)
        .eq('section', profile.section);
    }

    const { data } = await query;
    setHomework(data || []);
    setLoading(false);
  };

  const handleAddHomework = async () => {
    if (!profile) return;

    const { error } = await supabase
      .from('homework')
      .insert([
        {
          ...newHomework,
          school_id: profile.school_id,
          uploaded_by: profile.id,
        },
      ]);

    if (!error) {
      setShowAddModal(false);
      setNewHomework({
        class_name: '',
        section: '',
        subject: '',
        title: '',
        description: '',
        due_date: '',
      });
      fetchHomework();
    }
  };

  const handleDeleteHomework = async (id: string) => {
    const { error } = await supabase
      .from('homework')
      .delete()
      .eq('id', id);

    if (!error) {
      fetchHomework();
    }
  };

  const subjects = Array.from(new Set(homework.map(h => h.subject)));
  const filteredHomework = filterSubject === 'all'
    ? homework
    : homework.filter(h => h.subject === filterSubject);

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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Homework</h2>
          <p className="text-slate-500 mt-1">Manage assignments and track progress</p>
        </div>
        {canManage && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 text-white rounded-lg shadow-lg hover:shadow-xl transition-all"
            style={{ backgroundColor: primaryColor }}
          >
            <Plus className="h-5 w-5" />
            Add Homework
          </button>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setFilterSubject('all')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
            filterSubject === 'all'
              ? 'text-white'
              : 'bg-white text-slate-600 hover:bg-slate-50'
          }`}
          style={filterSubject === 'all' ? { backgroundColor: primaryColor } : {}}
        >
          All Subjects
        </button>
        {subjects.map((subject) => (
          <button
            key={subject}
            onClick={() => setFilterSubject(subject)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
              filterSubject === subject
                ? 'text-white'
                : 'bg-white text-slate-600 hover:bg-slate-50'
            }`}
            style={filterSubject === subject ? { backgroundColor: primaryColor } : {}}
          >
            {subject}
          </button>
        ))}
      </div>

      <div className="grid gap-4">
        {filteredHomework.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
            <BookOpen className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No homework found</p>
          </div>
        ) : (
          filteredHomework.map((hw) => {
            const dueDate = new Date(hw.due_date);
            const today = new Date();
            const isOverdue = dueDate < today;
            const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

            return (
              <div key={hw.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="h-12 w-12 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${primaryColor}20` }}>
                      <BookOpen className="h-6 w-6" style={{ color: primaryColor }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-slate-800">{hw.title}</h3>
                      <p className="text-sm text-slate-600 mt-1">{hw.description}</p>
                      <div className="flex flex-wrap gap-3 mt-3">
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium">
                          {hw.subject}
                        </span>
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium">
                          {hw.class_name} - {hw.section}
                        </span>
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-sm font-medium ${
                          isOverdue ? 'bg-red-100 text-red-700' :
                          daysUntilDue <= 2 ? 'bg-amber-100 text-amber-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          <Calendar className="h-4 w-4" />
                          Due: {dueDate.toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  {canManage && (
                    <button
                      onClick={() => handleDeleteHomework(hw.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="text-xl font-bold text-slate-800">Add New Homework</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Class</label>
                <input
                  type="text"
                  value={newHomework.class_name}
                  onChange={(e) => setNewHomework({ ...newHomework, class_name: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-offset-2 outline-none"
                  style={{ focusRingColor: primaryColor }}
                  placeholder="e.g., 10th"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Section</label>
                <input
                  type="text"
                  value={newHomework.section}
                  onChange={(e) => setNewHomework({ ...newHomework, section: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-offset-2 outline-none"
                  placeholder="e.g., A"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Subject</label>
                <input
                  type="text"
                  value={newHomework.subject}
                  onChange={(e) => setNewHomework({ ...newHomework, subject: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-offset-2 outline-none"
                  placeholder="e.g., Mathematics"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Title</label>
                <input
                  type="text"
                  value={newHomework.title}
                  onChange={(e) => setNewHomework({ ...newHomework, title: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-offset-2 outline-none"
                  placeholder="Homework title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
                <textarea
                  value={newHomework.description}
                  onChange={(e) => setNewHomework({ ...newHomework, description: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-offset-2 outline-none"
                  rows={4}
                  placeholder="Homework details"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Due Date</label>
                <input
                  type="date"
                  value={newHomework.due_date}
                  onChange={(e) => setNewHomework({ ...newHomework, due_date: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-offset-2 outline-none"
                />
              </div>
            </div>
            <div className="p-6 border-t border-slate-200 flex gap-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleAddHomework}
                className="flex-1 px-4 py-2 text-white rounded-lg shadow-lg hover:shadow-xl transition-all font-medium"
                style={{ backgroundColor: primaryColor }}
              >
                Add Homework
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
