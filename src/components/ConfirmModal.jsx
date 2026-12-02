import { useEffect, useRef } from 'react';

/**
 * ConfirmModal Component
 * Accessible confirmation dialog modal for destructive and high-impact actions.
 * Implements WAI-ARIA modal dialog pattern with keyboard focus handling and Escape key dismissal.
 */
export default function ConfirmModal({
  isOpen = false,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmText,
  cancelText,
  isDestructive = false,
  confirmVariant = 'danger',
  isLoading = false,
  onConfirm,
  onCancel
}) {
  const modalRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (typeof onCancel === 'function') {
          onCancel();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const actualConfirmText = confirmText || confirmLabel;
  const actualCancelText = cancelText || cancelLabel;
  const isDestruct = isDestructive || confirmVariant === 'danger';

  const confirmBtnClasses = isDestruct
    ? 'bg-error text-on-error hover:bg-error/90'
    : 'bg-primary text-on-primary hover:bg-primary/90';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget && typeof onCancel === 'function' && !isLoading) {
          onCancel();
        }
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        aria-describedby="modal-description"
        className="relative w-full max-w-md rounded-2xl bg-surface-container p-6 shadow-2xl border border-outline/20 text-on-surface"
      >
        <button
          type="button"
          aria-label="Close confirmation dialog"
          disabled={isLoading}
          onClick={onCancel}
          className="absolute right-4 top-4 rounded-full p-1 text-on-surface-variant hover:bg-surface-container-high transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h2 id="modal-title" className="text-xl font-bold tracking-tight mb-2">
          {title}
        </h2>

        <p id="modal-description" className="text-sm text-on-surface-variant mb-6 leading-relaxed">
          {message}
        </p>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-sm font-medium text-on-surface hover:bg-surface-container-high transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          >
            {actualCancelText}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className={`px-5 py-2 rounded-xl text-sm font-semibold transition-[background-color,transform] duration-150 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none flex items-center gap-2 ${confirmBtnClasses}`}
          >
            {isLoading && (
              <svg className="w-4 h-4 animate-spin text-current" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            )}
            {actualConfirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export { ConfirmModal };
