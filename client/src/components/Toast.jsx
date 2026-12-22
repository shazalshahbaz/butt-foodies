import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function Toast() {
  const { toast, clearToast } = useToast();
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-bounce-once">
      <div
        className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl ${
          isError ? 'bg-red-700' : 'bg-ink-900'
        }`}
      >
        {isError ? (
          <AlertCircle className="h-5 w-5 shrink-0 text-red-200" />
        ) : (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
        )}
        <span>{toast.message}</span>
        <button
          type="button"
          onClick={clearToast}
          aria-label="Close notification"
          className="ml-2 text-white/70 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}