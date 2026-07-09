/**
 * Badge — small inline label
 *
 * colors: indigo | purple | cyan | green | orange | red | yellow | blue | gray
 * sizes:  sm | md (default)
 * variants: solid (default) | outline | soft
 */

const colorMap = {
  indigo: {
    solid:   'bg-blue-600/20 text-blue-300 border-blue-500/30',
    outline: 'border border-blue-500/60 text-blue-400 bg-transparent',
    soft:    'bg-blue-600/10 text-blue-400 border-transparent',
  },
  purple: {
    solid:   'bg-purple-500/20 text-violet-300 border-purple-500/30',
    outline: 'border border-purple-500/60 text-violet-400 bg-transparent',
    soft:    'bg-purple-500/10 text-violet-400 border-transparent',
  },
  cyan: {
    solid:   'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    outline: 'border border-cyan-500/60 text-cyan-400 bg-transparent',
    soft:    'bg-cyan-500/10 text-cyan-400 border-transparent',
  },
  green: {
    solid:   'bg-emerald-500/20 score-high border-emerald-500/30',
    outline: 'border border-emerald-500/60 score-high bg-transparent',
    soft:    'bg-emerald-500/10 score-high border-transparent',
  },
  orange: {
    solid:   'bg-orange-500/20 text-orange-300 border-orange-500/30',
    outline: 'border border-orange-500/60 text-orange-400 bg-transparent',
    soft:    'bg-orange-500/10 text-orange-400 border-transparent',
  },
  red: {
    solid:   'bg-red-500/20 text-red-300 border-red-500/30',
    outline: 'border border-red-500/60 text-red-400 bg-transparent',
    soft:    'bg-red-500/10 text-red-400 border-transparent',
  },
  yellow: {
    solid:   'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
    outline: 'border border-yellow-500/60 text-yellow-400 bg-transparent',
    soft:    'bg-yellow-500/10 text-yellow-400 border-transparent',
  },
  blue: {
    solid:   'bg-blue-500/20 text-blue-300 border-blue-500/30',
    outline: 'border border-blue-500/60 text-blue-400 bg-transparent',
    soft:    'bg-blue-500/10 text-blue-400 border-transparent',
  },
  gray: {
    solid:   'bg-slate-500/20 text-[#94b4d4] border-slate-500/30',
    outline: 'border border-slate-500/50 text-[#5a7a9a] bg-transparent',
    soft:    'bg-slate-500/10 text-[#5a7a9a] border-transparent',
  },
}

const sizeMap = {
  sm: 'text-[10px] px-1.5 py-0.5 rounded',
  md: 'text-xs px-2 py-0.5 rounded-md',
  lg: 'text-sm px-3 py-1 rounded-md',
}

export default function Badge({
  children,
  color = 'indigo',
  size = 'md',
  variant = 'solid',
  dot = false,
  className = '',
}) {
  const colors = colorMap[color] || colorMap.indigo
  const cls = [
    'inline-flex items-center gap-1 font-medium border',
    colors[variant] || colors.solid,
    sizeMap[size] || sizeMap.md,
    className,
  ].join(' ')

  return (
    <span className={cls}>
      {dot && (
        <span
          className="w-1.5 h-1.5 rounded-full bg-current opacity-80 shrink-0"
        />
      )}
      {children}
    </span>
  )
}

/* ─── Difficulty badge shortcut ─────────────────────────────────────────── */
export function DifficultyBadge({ difficulty }) {
  const map = { Easy: 'green', Medium: 'orange', Hard: 'red' }
  return (
    <Badge color={map[difficulty] || 'gray'} size="sm" dot>
      {difficulty}
    </Badge>
  )
}
