import { useRef } from 'react'
import { motion } from 'framer-motion'

/**
 * Button variants:
 *   primary  — indigo→purple gradient (default)
 *   secondary — ghost with border
 *   outline   — border only, transparent bg
 *   ghost     — no bg, no border
 *   danger    — red gradient
 *   success   — green gradient
 *   cyan      — cyan→blue gradient
 *
 * Sizes: sm | md (default) | lg | xl
 */

const variants = {
  primary: [
    'text-white font-semibold',
  ],
  secondary: [
    'text-[#c0d8f0] hover:text-white',
    'border',
  ],
  outline: [
    'text-blue-400 hover:text-blue-300',
    'border',
  ],
  ghost: [
    'text-[#5a7a9a] hover:text-white',
    'border border-transparent',
  ],
  danger: [
    'bg-gradient-to-r from-red-600 to-rose-600',
    'hover:from-red-500 hover:to-rose-500',
    'text-white shadow-lg shadow-red-500/20',
    'border border-red-500/30',
  ],
  success: [
    'bg-gradient-to-r from-emerald-600 to-teal-600',
    'hover:from-emerald-500 hover:to-teal-500',
    'text-white shadow-lg shadow-emerald-500/20',
    'border border-emerald-500/30',
  ],
  cyan: [
    'text-white font-semibold',
  ],
}

const sizes = {
  sm: 'h-7 px-3 text-xs gap-1.5 rounded-md',
  md: 'h-9 px-4 text-sm gap-2 rounded-lg',
  lg: 'h-11 px-6 text-sm gap-2 rounded-xl',
  xl: 'h-13 px-8 text-base gap-2.5 rounded-xl',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  onClick,
  type = 'button',
  ...props
}) {
  const btnRef = useRef(null)

  const handleClick = (e) => {
    // Ripple effect
    const btn = btnRef.current
    if (!btn) return
    const rect = btn.getBoundingClientRect()
    const ripple = document.createElement('span')
    const size = Math.max(rect.width, rect.height)
    ripple.style.cssText = `
      width: ${size}px; height: ${size}px;
      left: ${e.clientX - rect.left - size / 2}px;
      top: ${e.clientY - rect.top - size / 2}px;
    `
    ripple.className = 'ripple'
    btn.appendChild(ripple)
    setTimeout(() => ripple.remove(), 700)
    onClick?.(e)
  }

  const isDisabled = disabled || loading
  const INLINE_STYLES = {
    primary:   { background:'linear-gradient(135deg, #1d4ed8, #2563eb, #0ea5e9)', border:'1px solid rgba(59,130,246,0.4)', boxShadow:'0 4px 16px rgba(29,78,216,0.4), 0 1px 0 rgba(147,197,253,0.1) inset' },
    secondary: { background:'rgba(14,28,52,0.7)', border:'1px solid rgba(59,130,246,0.22)', boxShadow:'none' },
    outline:   { background:'transparent', border:'1px solid rgba(59,130,246,0.45)' },
    ghost:     { background:'transparent', border:'1px solid transparent' },
    cyan:      { background:'linear-gradient(135deg, #0891b2, #0ea5e9)', border:'1px solid rgba(14,165,233,0.4)', boxShadow:'0 4px 16px rgba(8,145,178,0.35)' },
    danger:    {},
    success:   {},
  }

  const cls = [
    'ripple-container',
    'inline-flex items-center justify-center font-semibold',
    'transition-all duration-200',
    'select-none cursor-pointer',
    'focus-visible:outline-2 focus-visible:outline-blue-500 focus-visible:outline-offset-2',
    ...(variants[variant] || variants.primary),
    sizes[size] || sizes.md,
    fullWidth ? 'w-full' : '',
    isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : '',
    className,
  ].filter(Boolean).join(' ')

  return (
    <motion.button
      ref={btnRef}
      type={type}
      className={cls}
      style={INLINE_STYLES[variant] || INLINE_STYLES.primary}
      onClick={handleClick}
      disabled={isDisabled}
      whileHover={!isDisabled ? { scale: 1.02, filter: 'brightness(1.08)' } : {}}
      whileTap={!isDisabled ? { scale: 0.97 } : {}}
      {...props}
    >
      {loading ? (
        <Spinner size={size === 'sm' ? 12 : 14} />
      ) : (
        leftIcon && <span className="shrink-0">{leftIcon}</span>
      )}
      {children}
      {!loading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </motion.button>
  )
}

/* ─── Inline spinner used inside Button ─── */
function Spinner({ size = 14 }) {
  return (
    <svg
      className="animate-spin"
      style={{ width: size, height: size }}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle
        cx="12" cy="12" r="10"
        stroke="currentColor" strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="32"
        strokeDashoffset="12"
        opacity="0.3"
      />
      <circle
        cx="12" cy="12" r="10"
        stroke="currentColor" strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="8"
        strokeDashoffset="0"
      />
    </svg>
  )
}
