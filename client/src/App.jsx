import { useEffect, useState } from 'react';
import { fetchHealthStatus } from './services/healthService';

export default function App() {
  const [status, setStatus] = useState({
    loading: true,
    data: null,
    error: null,
  });

  const checkBackend = async () => {
    setStatus({ loading: true, data: null, error: null });
    try {
      const data = await fetchHealthStatus();
      setStatus({ loading: false, data, error: null });
    } catch (err) {
      setStatus({ loading: false, data: null, error: err.message });
    }
  };

  useEffect(() => {
    checkBackend();
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <section className="w-full max-w-xl rounded-2xl bg-white shadow-sm border border-stone-200 p-8">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Phase 1 Foundation
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-stone-900 mt-1">
              Butt Foodies
            </h1>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${
              status.loading
                ? 'bg-stone-100 text-stone-600'
                : status.data
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-red-50 text-red-700'
            }`}
          >
            {status.loading
              ? 'Checking...'
              : status.data
                ? 'API Online'
                : 'API Offline'}
          </span>
        </div>

        <p className="text-sm text-stone-600 mb-6">
          Client (React + Vite + Tailwind) and Server (Express + MongoDB Atlas)
          foundation is ready. This panel verifies live communication via Axios.
        </p>

        <div className="rounded-xl bg-stone-50 border border-stone-200 p-4 space-y-2 text-sm">
          {status.loading && (
            <p className="text-stone-500">Connecting to backend API...</p>
          )}

          {status.error && (
            <div className="text-red-700 space-y-1">
              <p className="font-semibold">Unable to reach backend API</p>
              <p className="text-xs text-red-600">{status.error}</p>
            </div>
          )}

          {status.data && (
            <dl className="grid grid-cols-2 gap-y-2 gap-x-4">
              <dt className="text-stone-500">Environment</dt>
              <dd className="font-medium text-right">{status.data.environment}</dd>

              <dt className="text-stone-500">Database</dt>
              <dd className="font-medium text-right capitalize">
                {status.data.database}
              </dd>

              <dt className="text-stone-500">Cloudinary</dt>
              <dd className="font-medium text-right">
                {status.data.cloudinaryConfigured ? 'Configured' : 'Pending'}
              </dd>

              <dt className="text-stone-500">Server Uptime</dt>
              <dd className="font-medium text-right">{status.data.uptime}</dd>
            </dl>
          )}
        </div>

        <button
          type="button"
          onClick={checkBackend}
          className="mt-6 w-full rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
        >
          Re-check API Connection
        </button>
      </section>
    </main>
  );
}