/**
 * Spinner — loading indicator
 * sizes: xs | sm | md (default) | lg | xl
 * colors: indigo (default) | white | cyan | green | red
 */

const sizeMap = {
  xs: 'w-3 h-3',
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
  xl: 'w-12 h-12',
}

const colorMap = {
  indigo: 'border-indigo-500',
  purple: 'border-purple-500',
  white:  'border-white',
  cyan:   'border-cyan-500',
  green:  'border-emerald-500',
  red:    'border-red-500',
  gray:   'border-slate-500',
}

export default function Spinner({ size = 'md', color = 'indigo', className = '' }) {
  return (
    <div
      className={`
        ${sizeMap[size] || sizeMap.md}
        ${colorMap[color] || colorMap.indigo}
        border-2 border-t-transparent rounded-full animate-spin
        ${className}
      `}
    />
  )
}

/* ─── Full-page loading overlay ─────────────────────────────────────────── */
export function PageLoader({ message = 'Loading...' }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0a0a0f]/90 backdrop-blur-sm">
      <div className="relative">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-700 to-cyan-600 flex items-center justify-center mb-4 animate-float mx-auto">
          <span className="text-2xl">⚡</span>
        </div>
        <Spinner size="lg" className="absolute -inset-2" />
      </div>
      <p className="mt-6 text-sm text-[#5a7a9a]">{message}</p>
    </div>
  )
}

/* ─── Inline loading state ───────────────────────────────────────────────── */
export function LoadingDots() {
  return (
    <span className="inline-flex gap-1 items-center">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </span>
  )
}
