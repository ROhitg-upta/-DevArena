import { createContext, useCallback, useContext, useMemo } from 'react';
import { Toaster, toast as sonnerToast } from 'sonner';
import { useTheme } from '@/context/ThemeContext';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const { resolvedTheme } = useTheme();

  const dismiss = useCallback((id) => {
    sonnerToast.dismiss(id);
  }, []);

  const api = useMemo(
    () => ({
      success: (message, title = '') =>
        sonnerToast.success(title || message, title ? { description: message } : undefined),
      error: (message, title = '') =>
        sonnerToast.error(title || message, title ? { description: message } : undefined),
      info: (message, title = '') =>
        sonnerToast.info(title || message, title ? { description: message } : undefined),
      dismiss,
    }),
    [dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <Toaster
        theme={resolvedTheme}
        position="bottom-right"
        visibleToasts={3}
        richColors
        closeButton
        toastOptions={{
          duration: 4200,
          className: 'font-sans',
        }}
      />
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
