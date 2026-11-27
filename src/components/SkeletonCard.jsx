/**
 * SkeletonCard Component
 * Placeholder skeleton loader matching Journey and Dashboard card layouts during async data fetching.
 */
export default function SkeletonCard({ count = 1 }) {
  const items = Array.from({ length: count }, (_, i) => `skel-${i}`);

  return (
    <>
      {items.map((key) => (
        <div
          key={key}
          className="animate-pulse bg-surface-container rounded-2xl p-5 border border-outline/10 shadow-sm flex flex-col justify-between h-44"
        >
          {/* Header placeholder */}
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex-1 space-y-2">
              <div className="h-5 bg-surface-container-high rounded-md w-3/4" />
              <div className="h-3.5 bg-surface-container-high/60 rounded-md w-1/2" />
            </div>
            {/* Badge placeholder */}
            <div className="h-6 w-16 bg-surface-container-high rounded-full" />
          </div>

          {/* Progress bar placeholder */}
          <div className="space-y-2 mt-auto">
            <div className="flex justify-between items-center text-xs">
              <div className="h-3 bg-surface-container-high/60 rounded w-12" />
              <div className="h-3 bg-surface-container-high/60 rounded w-8" />
            </div>
            <div className="w-full h-2 bg-surface-container-high rounded-full overflow-hidden" />
          </div>
        </div>
      ))}
    </>
  );
}

/**
 * Inline action loading spinner
 */
export function SkeletonSpinner({ size = 24, strokeWidth = 2, className = 'animate-spin' }) {
  return (
    <svg
      className={`text-primary ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={strokeWidth} />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

export { SkeletonCard };
