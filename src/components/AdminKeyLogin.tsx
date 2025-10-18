import { useState } from 'react';
import { Shield, Key, ArrowLeft } from 'lucide-react';

interface AdminKeyLoginProps {
  onAdminLogin: (email: string, password: string, adminKey: string) => Promise<void>;
  onBack: () => void;
}

export const AdminKeyLogin = ({ onAdminLogin, onBack }: AdminKeyLoginProps) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    adminKey: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.adminKey !== '723899') {
      setError('Invalid admin key');
      return;
    }

    setLoading(true);
    try {
      await onAdminLogin(formData.email, formData.password, formData.adminKey);
    } catch (err: any) {
      setError(err.message || 'Failed to sign in as admin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>

      <div className="w-full max-w-md relative z-10">
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-slate-600 hover:text-slate-800 transition-colors group"
        >
          <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
          Back to regular login
        </button>

        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex h-20 w-20 rounded-3xl bg-gradient-to-br from-orange-500 to-red-600 items-center justify-center mb-4 shadow-2xl animate-float">
            <Shield className="h-12 w-12 text-white" strokeWidth={1.5} />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
            Admin Access
          </h1>
          <p className="text-slate-600 mt-2 font-medium">Super Admin Login - GenPandax Portal</p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl border border-orange-100 overflow-hidden backdrop-blur-lg animate-slide-up">
          <div className="bg-gradient-to-r from-orange-500 to-red-600 p-6 text-center">
            <div className="flex items-center justify-center gap-2 text-white">
              <Key className="h-6 w-6" />
              <p className="font-semibold text-lg">Restricted Area</p>
            </div>
            <p className="text-orange-50 text-sm mt-1">Admin key required for access</p>
          </div>

          <div className="p-8">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium flex items-center gap-2 animate-shake">
                <div className="h-2 w-2 rounded-full bg-red-500"></div>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Admin Key
                </label>
                <div className="relative group">
                  <Key className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-orange-400 group-focus-within:text-orange-600 transition-colors" />
                  <input
                    type="password"
                    value={formData.adminKey}
                    onChange={(e) => setFormData({ ...formData, adminKey: e.target.value })}
                    className="w-full pl-12 pr-4 py-4 border-2 border-slate-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-500 outline-none transition-all font-mono text-lg"
                    placeholder="Enter admin key"
                    required
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">Enter your secure admin access key</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-4 border-2 border-slate-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-500 outline-none transition-all"
                  placeholder="admin@genpandax.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-4 py-4 border-2 border-slate-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-500 outline-none transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white py-4 rounded-xl font-bold text-lg hover:from-orange-600 hover:to-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98]"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="h-5 w-5 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                    Verifying...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Shield className="h-5 w-5" />
                    Access Admin Dashboard
                  </span>
                )}
              </button>
            </form>
          </div>
        </div>

        <p className="text-center text-sm text-slate-500 mt-6">
          Unauthorized access attempts are logged and monitored
        </p>
      </div>
    </div>
  );
};
