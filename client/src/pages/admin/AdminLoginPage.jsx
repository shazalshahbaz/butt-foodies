import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flame, Lock, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function AdminLoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedUser = await login(form);
      if (loggedUser.role !== 'admin') {
        logout();
        setError('Access denied. Admin account required.');
        return;
      }
      showToast('Welcome to Admin Dashboard');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white p-8 shadow-2xl">
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-700 text-white shadow-soft">
            <Flame className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold text-ink-900">Butt Foodies Admin</h1>
          <p className="mt-1 text-xs text-ink-500">Sign in to manage menu, orders, and WhatsApp updates.</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-brand-700">
              {error}
            </p>
          )}
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-ink-700">Admin Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="admin@buttfoodies.pk"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-ink-700">Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Enter password"
              className="input-field"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
            <Lock className="h-4 w-4" />
            {loading ? 'Signing in...' : 'Open Admin Dashboard'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-brand-700">
            <ArrowLeft className="h-3.5 w-3.5" /> View Live Store
          </Link>
        </div>
      </div>
    </div>
  );
}