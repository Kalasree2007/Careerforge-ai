import { motion } from 'framer-motion'

/**
 * Card variants:
 *   default   — glass surface, subtle border
 *   elevated  — slightly brighter bg, more prominent
 *   gradient  — gradient border (indigo→purple→cyan)
 *   glow      — hover triggers colored glow
 *   flat      — solid dark bg, no blur
 *   stat      — compact stat card with colored left accent bar
 */

const base = 'rounded-xl transition-all duration-250 relative overflow-hidden'

const variants = {
  default:  'hover-lift',
  elevated: 'hover-lift',
  gradient: 'hover-lift',
  glow:     'hover-royal',
  flat:     '',
  stat:     'hover-lift',
}

export default function Card({
  children,
  variant = 'default',
  className = '',
  animate = true,
  hover = true,
  padding = true,
  onClick,
  accentColor,   // for stat variant: 'indigo' | 'purple' | 'cyan' | 'green' | 'orange' | 'red'
  ...props
}) {
  const variantStyles = {
    default:  { background:'linear-gradient(135deg, rgba(10,22,40,0.85), rgba(6,14,28,0.9))', border:'1px solid rgba(59,130,246,0.13)', boxShadow:'0 4px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(147,197,253,0.03)' },
    elevated: { background:'linear-gradient(135deg, rgba(12,24,44,0.92), rgba(8,16,32,0.95))', border:'1px solid rgba(59,130,246,0.18)', boxShadow:'0 8px 32px rgba(0,0,0,0.45), 0 0 0 1px rgba(147,197,253,0.02) inset' },
    gradient: { background:'linear-gradient(135deg, rgba(29,78,216,0.12), rgba(10,22,40,0.9))', border:'1px solid rgba(59,130,246,0.25)', boxShadow:'0 4px 24px rgba(29,78,216,0.12)' },
    glow:     { background:'linear-gradient(135deg, rgba(10,22,40,0.85), rgba(6,14,28,0.9))', border:'1px solid rgba(59,130,246,0.14)' },
    flat:     { background:'rgba(8,16,30,0.95)', border:'1px solid rgba(59,130,246,0.12)' },
    stat:     { background:'linear-gradient(135deg, rgba(10,22,40,0.85), rgba(6,14,28,0.9))', border:'1px solid rgba(59,130,246,0.13)' },
  }

  const accentMap = {
    indigo: 'from-blue-500 to-cyan-400',
    purple: 'from-violet-500 to-blue-500',
    cyan:   'from-cyan-400 to-blue-500',
    green:  'from-emerald-400 to-teal-500',
    orange: 'from-amber-400 to-orange-500',
    red:    'from-rose-500 to-red-500',
    blue:   'from-blue-400 to-cyan-500',
    violet: 'from-violet-500 to-blue-500',
    gold:   'from-amber-400 to-yellow-500',
  }

  const cls = [
    base,
    variants[variant] || variants.default,
    padding ? 'p-5' : '',
    onClick ? 'cursor-pointer' : '',
    hover && !onClick ? 'hover-lift' : '',
    className,
  ].filter(Boolean).join(' ')

  const content = (
    <>
      {/* Accent bar for stat variant */}
      {variant === 'stat' && accentColor && (
        <div className={`absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r ${accentMap[accentColor] || accentMap.indigo}`} />
      )}

      {/* Subtle inner glow dot (top-right) */}
      {(variant === 'glow' || variant === 'gradient') && (
        <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-blue-600/10 blur-2xl pointer-events-none" />
      )}

      {children}
    </>
  )

  if (animate) {
    return (
      <motion.div
        className={cls}
        style={variantStyles[variant] || variantStyles.default}
        onClick={onClick}
        whileHover={onClick ? { scale: 1.01 } : {}}
        whileTap={onClick ? { scale: 0.99 } : {}}
        {...props}
      >
        {content}
      </motion.div>
    )
  }

  return (
    <div className={cls} style={variantStyles[variant] || variantStyles.default} onClick={onClick} {...props}>
      {content}
    </div>
  )
}

/* ─── Convenience sub-components ─────────────────────────────────────────── */

export function CardHeader({ children, className = '' }) {
  return (
    <div className={`flex items-center justify-between mb-4 ${className}`}>
      {children}
    </div>
  )
}

export function CardTitle({ children, className = '' }) {
  return (
    <h3 className={`text-sm font-semibold text-white ${className}`}>
      {children}
    </h3>
  )
}

export function CardBody({ children, className = '' }) {
  return <div className={className}>{children}</div>
}

export function CardFooter({ children, className = '' }) {
  return (
    <div className={`mt-4 pt-4 border-t border-blue-500/[0.12] ${className}`}>
      {children}
    </div>
  )
}
