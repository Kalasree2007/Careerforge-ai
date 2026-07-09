import { motion } from 'framer-motion'

/**
 * ProgressBar — animated fill on mount
 * colors: indigo (default) | cyan | green | orange | red | purple
 * sizes:  xs (2px) | sm (4px) | md (6px) | lg (8px)
 */

const colorMap = {
  indigo: 'from-blue-500 to-cyan-400',
  purple: 'from-purple-500 to-pink-500',
  cyan:   'from-cyan-500 to-blue-500',
  green:  'from-emerald-500 to-teal-500',
  orange: 'from-orange-500 to-amber-500',
  red:    'from-red-500 to-rose-500',
  blue:   'from-blue-500 to-cyan-500',
  yellow: 'from-yellow-500 to-orange-500',
}

const sizeMap = {
  xs: 'h-[2px]',
  sm: 'h-1',
  md: 'h-1.5',
  lg: 'h-2.5',
  xl: 'h-4',
}

export default function ProgressBar({
  value = 0,          // 0–100
  color = 'indigo',
  size = 'md',
  showLabel = false,
  label,
  animated = true,
  className = '',
  trackClass = '',
}) {
  const pct = Math.min(100, Math.max(0, value))
  const gradient = colorMap[color] || colorMap.indigo
  const height = sizeMap[size] || sizeMap.md

  return (
    <div className={className}>
      {(showLabel || label) && (
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-[#5a7a9a]">{label}</span>
          <span className="text-xs font-semibold text-white">{pct}%</span>
        </div>
      )}
      <div className={`w-full ${height} bg-[#0b1a30] rounded-full overflow-hidden ${trackClass}`}>
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${gradient}`}
          initial={animated ? { width: 0 } : { width: `${pct}%` }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: [0.4, 0, 0.2, 1], delay: 0.1 }}
        />
      </div>
    </div>
  )
}

/* ─── Circular progress gauge ────────────────────────────────────────────── */
export function CircularProgress({
  value = 0,
  size = 80,
  strokeWidth = 6,
  color = '#6366f1',
  trackColor = 'rgba(255,255,255,0.06)',
  children,
  className = '',
}) {
  const pct = Math.min(100, Math.max(0, value))
  const r = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * r
  const offset = circumference - (pct / 100) * circumference

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}
         style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {/* Track */}
        <circle cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={trackColor} strokeWidth={strokeWidth} />
        {/* Fill */}
        <motion.circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={color} strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1], delay: 0.2 }}
        />
      </svg>
      {/* Center content */}
      <div className="absolute inset-0 flex items-center justify-center">
        {children || (
          <span className="text-sm font-bold text-white">{pct}%</span>
        )}
      </div>
    </div>
  )
}
