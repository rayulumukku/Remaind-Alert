/**
 * EmptyState Component
 * Contextual empty state placeholder with friendly illustrative iconography and actionable CTA.
 */
export default function EmptyState({
  icon = null,
  title = 'No Active Journeys',
  description = 'You have no interrupted or tracked journeys. Open a tab or add one manually.',
  ctaLabel = 'Create First Journey',
  actionText,
  onAction,
  secondaryActionText,
  onSecondaryAction,
  context = 'journeys'
}) {
  const isSearch = context === 'search' || title.toLowerCase().includes('match') || title.toLowerCase().includes('search');
  const primaryLabel = actionText || ctaLabel;

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center min-h-[300px] w-full rounded-2xl bg-surface-container/40 border border-outline/10">
      <div className="w-16 h-16 rounded-2xl bg-surface-container-high/80 border border-[var(--border-color,rgba(255,255,255,0.08))] flex items-center justify-center mb-4 text-primary">
        {icon ? (
          icon
        ) : isSearch ? (
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
          </svg>
        ) : (
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        )}
      </div>

      <h3 className="text-lg font-bold text-on-surface mb-1">
        {title}
      </h3>

      <p className="text-sm text-on-surface-variant max-w-sm mb-6 leading-relaxed">
        {description}
      </p>

      <div className="flex items-center gap-3">
        {primaryLabel && (
          <button
            type="button"
            onClick={onAction}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-primary text-on-primary hover:bg-primary/90 transition-[background-color,transform] duration-150 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          >
            {primaryLabel}
          </button>
        )}

        {secondaryActionText && onSecondaryAction && (
          <button
            type="button"
            onClick={onSecondaryAction}
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-on-surface hover:bg-surface-container-high transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          >
            {secondaryActionText}
          </button>
        )}
      </div>
    </div>
  );
}

export { EmptyState };
