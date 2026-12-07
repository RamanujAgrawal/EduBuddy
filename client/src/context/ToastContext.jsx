import { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const ToastContext = createContext({
  showToast: () => {},
});

let toastCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, variant = 'success') => {
    const id = ++toastCounter;
    setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Bottom-right non-intrusive toast container */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-20 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 md:bottom-5 md:right-5"
      >
        {toasts.map((toast) => {
          const isError = toast.variant === 'error';
          const isInfo = toast.variant === 'info';
          const Icon = isError ? AlertCircle : isInfo ? Info : CheckCircle2;
          const iconColor = isError
            ? 'text-[#DC2626] dark:text-[#E5484D]'
            : isInfo
            ? 'text-[#1D4ED8] dark:text-blue-400'
            : 'text-[#16A34A] dark:text-[#4CC38A]';

          return (
            <div
              key={toast.id}
              role="status"
              className="pointer-events-auto flex items-center gap-3 rounded-xl border border-[#1C1917]/10 bg-white px-4 py-3 text-sm font-medium text-[#1C1917] shadow-sm transition-[transform,opacity] duration-150 ease-out dark:border-white/[0.08] dark:bg-[#18181B] dark:text-[#EDEDEB]"
            >
              <Icon className={`h-4 w-4 shrink-0 ${iconColor}`} strokeWidth={1.5} />
              <span className="flex-1 text-xs sm:text-sm">{toast.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#78716C] transition-colors duration-150 ease-out hover:bg-[#EFECE6] hover:text-[#1C1917] dark:text-[#7D7D85] dark:hover:bg-[#232327] dark:hover:text-[#EDEDEB]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
