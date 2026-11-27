import { useState, useEffect, useCallback } from 'react';
import { TOAST_TYPE_STYLES, createToastPayload } from '../utils/normalizer.js';

export const DEFAULT_TOAST_DURATION = 5000;
export const MAX_TOASTS = 4;

/**
 * ToastItem Component
 * Single toast notification banner supporting auto-dismiss and optional Undo action.
 */
function ToastItem({ toast, onDismiss }) {
  useEffect(() => {
    const duration = toast.duration || DEFAULT_TOAST_DURATION;
    if (duration <= 0) return;

    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, duration);

    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onDismiss]);

  const style = TOAST_TYPE_STYLES[toast.type] || TOAST_TYPE_STYLES.info;

  return (
    <div
      role="alert"
      className={`pointer-events-auto flex items-center justify-between gap-3 p-4 rounded-xl shadow-lg border backdrop-blur-md transition-all duration-300 animate-slide-up min-w-[280px] max-w-sm ${style}`}
    >
      <div className="flex items-center gap-2 text-sm font-medium">
        <span>{toast.msg || toast.message}</span>
      </div>

      <div className="flex items-center gap-2">
        {(toast.onAction || toast.actionLabel) && (
          <button
            type="button"
            onClick={() => {
              if (typeof toast.onAction === 'function') {
                toast.onAction();
              }
              onDismiss(toast.id);
            }}
            className="px-2.5 py-1 text-xs font-semibold text-primary rounded-lg hover:bg-primary/10 transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          >
            {toast.actionLabel || 'Undo'}
          </button>
        )}

        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={() => onDismiss(toast.id)}
          className="p-1 text-on-surface-variant hover:text-on-surface rounded-md transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}

/**
 * ToastContainer Component
 * Floating toast stack container pinned to the bottom-right viewport.
 * Supports external props or internal window event listener ('resumeflow:toast').
 */
export default function ToastContainer({ toasts: externalToasts = [], onDismiss: externalDismiss }) {
  const [internalToasts, setInternalToasts] = useState([]);

  useEffect(() => {
    const handleToastEvent = (e) => {
      if (e.detail) {
        const newToast = createToastPayload(e.detail);
        setInternalToasts(prev => [...prev.slice(-(MAX_TOASTS - 1)), newToast]);
      }
    };

    window.addEventListener('resumeflow:toast', handleToastEvent);
    return () => window.removeEventListener('resumeflow:toast', handleToastEvent);
  }, []);

  const handleDismiss = useCallback((id) => {
    if (typeof externalDismiss === 'function') {
      externalDismiss(id);
    }
    setInternalToasts(prev => prev.filter(t => t.id !== id));
  }, [externalDismiss]);

  const activeToasts = (externalToasts && externalToasts.length > 0)
    ? externalToasts
    : internalToasts;

  const visibleToasts = activeToasts.slice(-MAX_TOASTS);

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-20 md:bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none"
    >
      {visibleToasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={handleDismiss} />
      ))}
    </div>
  );
}

export { ToastContainer };
