import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const ToastContext = createContext(null);

const TOAST_STYLES = {
  success: {
    icon: CheckCircle2,
    iconClass: 'text-emerald-600 dark:text-emerald-400',
    borderClass: 'border-emerald-500/35',
    role: 'status',
  },
  error: {
    icon: AlertCircle,
    iconClass: 'text-destructive',
    borderClass: 'border-destructive/35',
    role: 'alert',
  },
  info: {
    icon: Info,
    iconClass: 'text-primary',
    borderClass: 'border-primary/35',
    role: 'status',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismiss = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const push = useCallback(
    (type, message, title = '') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message, title }]);
      const timer = setTimeout(() => {
        dismiss(id);
      }, 4200);
      timersRef.current.set(id, timer);
      return id;
    },
    [dismiss]
  );

  const api = useMemo(
    () => ({
      success: (message, title) => push('success', message, title),
      error: (message, title) => push('error', message, title),
      info: (message, title) => push('info', message, title),
      dismiss,
    }),
    [push, dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        aria-label="Notifications"
        className="pointer-events-none fixed right-0 bottom-0 left-0 z-[70] flex flex-col gap-2 p-4 sm:right-4 sm:bottom-4 sm:left-auto sm:w-full sm:max-w-sm"
      >
        {toasts.map((item) => {
          const config = TOAST_STYLES[item.type] || TOAST_STYLES.info;
          const Icon = config.icon;
          return (
            <div
              key={item.id}
              role={config.role}
              className={cn(
                'animate-toast-in pointer-events-auto flex items-start gap-3 rounded-lg border bg-card p-3.5 text-card-foreground shadow-lg',
                config.borderClass
              )}
            >
              <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', config.iconClass)} />
              <div className="min-w-0 flex-1 space-y-0.5">
                {item.title && <p className="text-sm font-semibold leading-tight">{item.title}</p>}
                <p className="text-sm leading-snug text-muted-foreground">{item.message}</p>
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="shrink-0 rounded p-0.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
};
