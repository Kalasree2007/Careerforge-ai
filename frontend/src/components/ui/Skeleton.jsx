/**
 * Skeleton — shimmer loading placeholder
 *
 * <Skeleton />                        — single line
 * <Skeleton width="60%" height={12} />
 * <Skeleton variant="circle" size={40} />
 * <Skeleton variant="card" />         — full card skeleton
 * <Skeleton count={3} gap={8} />      — multiple lines
 */

export default function Skeleton({
  width = '100%',
  height = 16,
  variant = 'rect',   // rect | circle | text | card | avatar
  size,               // for circle
  count = 1,
  gap = 8,
  className = '',
  rounded = 'rounded-md',
}) {
  if (variant === 'circle' || variant === 'avatar') {
    const s = size || 40
    return (
      <div
        className={`skeleton shrink-0 ${className}`}
        style={{ width: s, height: s, borderRadius: '50%' }}
      />
    )
  }

  if (variant === 'card') {
    return (
      <div className="glass rounded-xl p-5 space-y-4 overflow-hidden">
        <div className="flex items-center gap-8">
          <div className="skeleton w-10 h-10 rounded-xl" />
          <div className="flex-1 space-y-4">
            <div className="skeleton h-3 rounded w-1/2" />
            <div className="skeleton h-2 rounded w-1/3" />
          </div>
        </div>
        <div className="space-y-4">
          <div className="skeleton h-2.5 rounded w-full" />
          <div className="skeleton h-2.5 rounded w-5/6" />
          <div className="skeleton h-2.5 rounded w-4/6" />
        </div>
        <div className="flex gap-2">
          <div className="skeleton h-7 rounded-lg w-24" />
          <div className="skeleton h-7 rounded-lg w-20" />
        </div>
      </div>
    )
  }

  if (count > 1) {
    return (
      <div className={`flex flex-col ${className}`} style={{ gap }}>
        {Array.from({ length: count }, (_, i) => (
          <div
            key={i}
            className={`skeleton ${rounded}`}
            style={{
              width: i === count - 1 ? '70%' : width,
              height,
            }}
          />
        ))}
      </div>
    )
  }

  return (
    <div
      className={`skeleton ${rounded} ${className}`}
      style={{ width, height }}
    />
  )
}

/* ─── Pre-built skeleton layouts ─────────────────────────────────────────── */

export function SkeletonTable({ rows = 5, cols = 4 }) {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="grid gap-7 px-4 py-3 rounded-lg bg-[#091525]"
           style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {Array.from({ length: cols }, (_, i) => (
          <div key={i} className="skeleton h-2.5 rounded w-16" />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="grid gap-7 px-4 py-3"
             style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {Array.from({ length: cols }, (_, c) => (
            <div key={c} className="skeleton h-2.5 rounded"
                 style={{ width: c === 0 ? '60%' : '80%' }} />
          ))}
        </div>
      ))}
    </div>
  )
}

export function SkeletonStatCard() {
  return (
    <div className="glass rounded-xl p-5 space-y-3 overflow-hidden">
      <div className="flex items-center justify-between">
        <div className="skeleton h-2.5 rounded w-20" />
        <div className="skeleton w-8 h-8 rounded-xl" />
      </div>
      <div className="skeleton h-7 rounded w-16" />
      <div className="skeleton h-1.5 rounded-full w-full" />
      <div className="skeleton h-2 rounded w-24" />
    </div>
  )
}

export function SkeletonProblemCard() {
  return (
    <div className="glass rounded-xl p-4 space-y-3 overflow-hidden">
      <div className="flex items-center justify-between">
        <div className="skeleton h-3 rounded w-2/5" />
        <div className="skeleton h-5 rounded-full w-12" />
      </div>
      <div className="skeleton h-2.5 rounded w-1/4" />
      <div className="flex gap-2">
        <div className="skeleton h-6 rounded-md w-16" />
        <div className="skeleton h-6 rounded-md w-16" />
      </div>
    </div>
  )
}
