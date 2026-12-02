import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

interface FeedbackContextValue {
  notify: (opts: { type?: ToastType; title: string; description?: string; durationMs?: number }) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
  warning: (title: string, description?: string) => void;
  confirm: (opts: ConfirmOptions) => Promise<boolean>;
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export const FeedbackProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<{
    opts: ConfirmOptions;
    resolve: (v: boolean) => void;
  } | null>(null);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    ({
      type = 'info',
      title,
      description,
      durationMs = 4500,
    }: {
      type?: ToastType;
      title: string;
      description?: string;
      durationMs?: number;
    }) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-4), { id, type, title, description }]);
      if (durationMs > 0) {
        window.setTimeout(() => dismiss(id), durationMs);
      }
    },
    [dismiss]
  );

  const success = useCallback((title: string, description?: string) => notify({ type: 'success', title, description }), [notify]);
  const error = useCallback((title: string, description?: string) => notify({ type: 'error', title, description, durationMs: 6500 }), [notify]);
  const info = useCallback((title: string, description?: string) => notify({ type: 'info', title, description }), [notify]);
  const warning = useCallback((title: string, description?: string) => notify({ type: 'warning', title, description, durationMs: 5500 }), [notify]);

  const confirm = useCallback((opts: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setConfirmState({ opts, resolve });
    });
  }, []);

  const handleConfirmClose = (accepted: boolean) => {
    if (confirmState) {
      confirmState.resolve(accepted);
      setConfirmState(null);
    }
  };

  return (
    <FeedbackContext.Provider value={{ notify, success, error, info, warning, confirm }}>
      {children}

      {/* Global Toast Stack */}
      <div
        aria-live="polite"
        aria-label="Admin notifications"
        className="fixed top-4 right-4 z-[90] flex flex-col gap-2.5 w-full max-w-sm pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((t) => {
          const styles =
            t.type === 'success'
              ? 'bg-[#071415] border-[#00A99D] text-white'
              : t.type === 'error'
              ? 'bg-[#3B0A0D] border-rose-500 text-white'
              : t.type === 'warning'
              ? 'bg-[#2B1D05] border-amber-400 text-white'
              : 'bg-[#071415] border-white/25 text-white';
          const Icon =
            t.type === 'success'
              ? CheckCircle2
              : t.type === 'error'
              ? XCircle
              : t.type === 'warning'
              ? AlertTriangle
              : Info;
          const iconColor =
            t.type === 'success'
              ? 'text-[#00A99D]'
              : t.type === 'error'
              ? 'text-rose-400'
              : t.type === 'warning'
              ? 'text-amber-300'
              : 'text-[#95F2ED]';
          return (
            <div
              key={t.id}
              role="status"
              className={`pointer-events-auto rounded-xl border p-3.5 shadow-2xl flex items-start gap-3 transition-all ${styles}`}
            >
              <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold leading-snug">{t.title}</div>
                {t.description && <div className="text-[11px] text-white/80 mt-0.5 leading-relaxed">{t.description}</div>}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss notification"
                className="text-white/60 hover:text-white shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Global Confirmation Dialog */}
      {confirmState && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#071415] text-white border border-[#00A99D]/40 p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold">{confirmState.opts.title}</h3>
            <p className="text-xs text-[#9FAEAD] leading-relaxed">{confirmState.opts.message}</p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleConfirmClose(false)}
                className="px-4 py-2 rounded-lg border border-white/20 text-xs font-semibold text-white/85 hover:bg-white/10"
              >
                {confirmState.opts.cancelLabel || 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => handleConfirmClose(true)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold text-white ${
                  confirmState.opts.destructive ? 'bg-rose-600 hover:bg-rose-500' : 'bg-[#087F7B] hover:bg-[#00A99D]'
                }`}
              >
                {confirmState.opts.confirmLabel || 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </FeedbackContext.Provider>
  );
};

export function useFeedback(): FeedbackContextValue {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    return {
      notify: () => {},
      success: () => {},
      error: () => {},
      info: () => {},
      warning: () => {},
      confirm: async () => true,
    };
  }
  return ctx;
}
