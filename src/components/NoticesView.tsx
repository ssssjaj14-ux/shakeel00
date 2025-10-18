import { useEffect, useState } from 'react';
import { Plus, Bell, X, Trash2, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Notice } from '../lib/supabase';

export const NoticesView = () => {
  const { profile, school } = useAuth();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterPriority, setFilterPriority] = useState('all');
  const [newNotice, setNewNotice] = useState({
    title: '',
    description: '',
    priority: 'medium' as 'high' | 'medium' | 'low',
    target_audience: 'all' as 'all' | 'students' | 'parents' | 'teachers',
  });

  const primaryColor = school?.primary_color || '#2563eb';
  const canManage = profile?.role && ['teacher', 'school_admin', 'super_admin'].includes(profile.role);

  useEffect(() => {
    fetchNotices();
  }, [profile]);

  const fetchNotices = async () => {
    if (!profile) return;

    setLoading(true);
    const { data } = await supabase
      .from('notices')
      .select('*')
      .eq('school_id', profile.school_id)
      .order('created_at', { ascending: false });

    setNotices(data || []);
    setLoading(false);
  };

  const handleAddNotice = async () => {
    if (!profile) return;

    const { error } = await supabase
      .from('notices')
      .insert([
        {
          ...newNotice,
          school_id: profile.school_id,
          uploaded_by: profile.id,
        },
      ]);

    if (!error) {
      setShowAddModal(false);
      setNewNotice({
        title: '',
        description: '',
        priority: 'medium',
        target_audience: 'all',
      });
      fetchNotices();
    }
  };

  const handleDeleteNotice = async (id: string) => {
    const { error } = await supabase
      .from('notices')
      .delete()
      .eq('id', id);

    if (!error) {
      fetchNotices();
    }
  };

  const filteredNotices = filterPriority === 'all'
    ? notices
    : notices.filter(n => n.priority === filterPriority);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return { bg: 'bg-red-100', text: 'text-red-700', icon: 'text-red-600' };
      case 'medium':
        return { bg: 'bg-amber-100', text: 'text-amber-700', icon: 'text-amber-600' };
      case 'low':
        return { bg: 'bg-blue-100', text: 'text-blue-700', icon: 'text-blue-600' };
      default:
        return { bg: 'bg-slate-100', text: 'text-slate-700', icon: 'text-slate-600' };
    }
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Notices & Announcements</h2>
          <p className="text-slate-500 mt-1">Stay updated with school announcements</p>
        </div>
        {canManage && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 text-white rounded-lg shadow-lg hover:shadow-xl transition-all"
            style={{ backgroundColor: primaryColor }}
          >
            <Plus className="h-5 w-5" />
            Add Notice
          </button>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setFilterPriority('all')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
            filterPriority === 'all'
              ? 'text-white'
              : 'bg-white text-slate-600 hover:bg-slate-50'
          }`}
          style={filterPriority === 'all' ? { backgroundColor: primaryColor } : {}}
        >
          All Priorities
        </button>
        {['high', 'medium', 'low'].map((priority) => (
          <button
            key={priority}
            onClick={() => setFilterPriority(priority)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
              filterPriority === priority
                ? 'text-white'
                : 'bg-white text-slate-600 hover:bg-slate-50'
            }`}
            style={filterPriority === priority ? { backgroundColor: primaryColor } : {}}
          >
            {priority.charAt(0).toUpperCase() + priority.slice(1)}
          </button>
        ))}
      </div>

      <div className="grid gap-4">
        {filteredNotices.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
            <Bell className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No notices found</p>
          </div>
        ) : (
          filteredNotices.map((notice) => {
            const colors = getPriorityColor(notice.priority);
            return (
              <div key={notice.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`h-12 w-12 rounded-lg flex items-center justify-center flex-shrink-0 ${colors.bg}`}>
                      {notice.priority === 'high' ? (
                        <AlertCircle className={`h-6 w-6 ${colors.icon}`} />
                      ) : (
                        <Bell className={`h-6 w-6 ${colors.icon}`} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-lg font-bold text-slate-800">{notice.title}</h3>
                      </div>
                      <p className="text-slate-600 mt-2 whitespace-pre-wrap">{notice.description}</p>
                      <div className="flex flex-wrap gap-2 mt-3">
                        <span className={`inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium ${colors.bg} ${colors.text}`}>
                          {notice.priority.toUpperCase()} Priority
                        </span>
                        <span className="inline-flex items-center px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium">
                          {notice.target_audience === 'all' ? 'All' : notice.target_audience.charAt(0).toUpperCase() + notice.target_audience.slice(1)}
                        </span>
                        <span className="inline-flex items-center px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium">
                          {new Date(notice.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  {canManage && (
                    <button
                      onClick={() => handleDeleteNotice(notice.id)}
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
              <h3 className="text-xl font-bold text-slate-800">Add New Notice</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Title</label>
                <input
                  type="text"
                  value={newNotice.title}
                  onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-offset-2 outline-none"
                  placeholder="Notice title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
                <textarea
                  value={newNotice.description}
                  onChange={(e) => setNewNotice({ ...newNotice, description: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-offset-2 outline-none"
                  rows={6}
                  placeholder="Notice details"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Priority</label>
                <select
                  value={newNotice.priority}
                  onChange={(e) => setNewNotice({ ...newNotice, priority: e.target.value as 'high' | 'medium' | 'low' })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-offset-2 outline-none"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Target Audience</label>
                <select
                  value={newNotice.target_audience}
                  onChange={(e) => setNewNotice({ ...newNotice, target_audience: e.target.value as 'all' | 'students' | 'parents' | 'teachers' })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-offset-2 outline-none"
                >
                  <option value="all">All</option>
                  <option value="students">Students</option>
                  <option value="parents">Parents</option>
                  <option value="teachers">Teachers</option>
                </select>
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
                onClick={handleAddNotice}
                className="flex-1 px-4 py-2 text-white rounded-lg shadow-lg hover:shadow-xl transition-all font-medium"
                style={{ backgroundColor: primaryColor }}
              >
                Add Notice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
