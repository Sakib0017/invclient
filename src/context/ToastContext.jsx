import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { classNames } from '../lib/utils';

const ToastContext = createContext(null);

const TONES = {
  success: {
    icon: CheckCircle2,
    ring: 'ring-emerald-200',
    iconClass: 'text-emerald-500',
    bar: 'bg-emerald-500',
  },
  error: {
    icon: XCircle,
    ring: 'ring-rose-200',
    iconClass: 'text-rose-500',
    bar: 'bg-rose-500',
  },
  info: {
    icon: Info,
    ring: 'ring-brand-200',
    iconClass: 'text-brand-500',
    bar: 'bg-brand-500',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((items) => items.filter((item) => item.id !== id));
  }, []);

  const push = useCallback(
    (message, type = 'info', title) => {
      const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      setToasts((items) => [...items, { id, message, type, title }]);
      setTimeout(() => remove(id), 4800);
    },
    [remove]
  );

  const toast = useMemo(
    () => ({
      success: (message, title) => push(message, 'success', title),
      error: (message, title) => push(message, 'error', title),
      info: (message, title) => push(message, 'info', title),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[100] flex flex-col items-end gap-2 p-4 sm:p-6">
        {toasts.map((item) => {
          const tone = TONES[item.type] || TONES.info;
          const Icon = tone.icon;
          return (
            <div
              key={item.id}
              className={classNames(
                'pointer-events-auto relative w-full max-w-sm animate-slide-in-right overflow-hidden rounded-xl bg-white p-4 pr-10 shadow-xl ring-1',
                tone.ring
              )}
              role="status"
            >
              <span className={classNames('absolute inset-y-0 left-0 w-1', tone.bar)} />
              <div className="flex items-start gap-3">
                <Icon className={classNames('mt-0.5 h-5 w-5 shrink-0', tone.iconClass)} />
                <div className="min-w-0">
                  {item.title && (
                    <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                  )}
                  <p className="text-sm text-slate-600">{item.message}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => remove(item.id)}
                className="absolute right-3 top-3 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}
