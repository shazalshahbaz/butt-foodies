import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AuthPage({ defaultMode = 'login' }) {
  const [mode, setMode] = useState(defaultMode);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    try {
      if (mode === 'register') {
        if (!form.name.trim() || !form.email.trim() || form.password.length < 6) {
          setError('Name, valid email, and password (min 6 chars) are required.');
          return;
        }
        register(form);
        showToast('Account created (demo mode)');
      } else {
        login(form);
        showToast('Welcome back!');
      }
      navigate('/menu');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14">
      <div className="rounded-3xl border border-cream-200 bg-white p-8 shadow-card">
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-700 text-white shadow-soft">
            <Flame className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold text-ink-900">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="mt-1 text-xs text-ink-500">
            Demo local session active until JWT backend phase.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-xl bg-cream-100 p-1">
          {['login', 'register'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setMode(tab);
                setError('');
              }}
              className={`rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition ${
                mode === tab ? 'bg-white text-brand-700 shadow-sm' : 'text-ink-500'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-brand-700">
              {error}
            </p>
          )}

          {mode === 'register' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-bold text-ink-700">Full Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ali Raza"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-ink-700">Phone</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="03XX-XXXXXXX"
                  className="input-field"
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold text-ink-700">Email Address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-ink-700">Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 6 characters"
              className="input-field"
            />
          </div>

          <button type="submit" className="btn-primary w-full py-3.5">
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}