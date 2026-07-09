import { forwardRef, useState } from 'react'
import { RiEyeLine, RiEyeOffLine } from 'react-icons/ri'

/**
 * Input — text, email, password, number, search
 * Textarea — multi-line text
 * Select   — styled dropdown
 */

const baseInput = [
  'w-full bg-[#0a1628] border border-blue-500/[0.14] rounded-lg',
  'text-white text-sm placeholder-slate-600',
  'transition-all duration-200',
  'focus:outline-none focus:border-indigo-500/70 focus:bg-[#0b1a30] focus:ring-1 focus:ring-blue-500/30',
  'disabled:opacity-50 disabled:cursor-not-allowed',
  'read-only:opacity-70',
].join(' ')

/* ─── Input ─────────────────────────────────────────────────────────────── */
export const Input = forwardRef(function Input(
  {
    label,
    error,
    hint,
    leftIcon,
    rightIcon,
    type = 'text',
    size = 'md',
    className = '',
    containerClass = '',
    ...props
  },
  ref
) {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password'
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type

  const sizeClass = {
    sm: 'h-8 px-3 text-xs',
    md: 'h-10 px-3.5',
    lg: 'h-12 px-4 text-base',
  }[size] || 'h-10 px-3.5'

  const paddingLeft  = leftIcon  ? (size === 'sm' ? 'pl-8'  : 'pl-10') : ''
  const paddingRight = (rightIcon || isPassword) ? (size === 'sm' ? 'pr-8' : 'pr-10') : ''

  return (
    <div className={`space-y-1.5 ${containerClass}`}>
      {label && (
        <label className="block text-sm font-medium text-[#5a7a9a]">
          {label}
        </label>
      )}

      <div className="relative">
        {leftIcon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4a6080] text-sm pointer-events-none">
            {leftIcon}
          </span>
        )}

        <input
          ref={ref}
          type={resolvedType}
          className={`${baseInput} ${sizeClass} ${paddingLeft} ${paddingRight} ${
            error ? 'border-red-500/60 focus:border-red-500/80 focus:ring-red-500/20' : ''
          } ${className}`}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4a6080] hover:text-[#94b4d4] transition-colors"
            tabIndex={-1}
          >
            {showPassword ? <RiEyeOffLine /> : <RiEyeLine />}
          </button>
        )}

        {!isPassword && rightIcon && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4a6080] pointer-events-none">
            {rightIcon}
          </span>
        )}
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}
      {hint && !error && <p className="text-xs text-[#3a5070]">{hint}</p>}
    </div>
  )
})

/* ─── Textarea ───────────────────────────────────────────────────────────── */
export const Textarea = forwardRef(function Textarea(
  { label, error, hint, rows = 4, className = '', containerClass = '', ...props },
  ref
) {
  return (
    <div className={`space-y-1.5 ${containerClass}`}>
      {label && (
        <label className="block text-sm font-medium text-[#5a7a9a]">{label}</label>
      )}
      <textarea
        ref={ref}
        rows={rows}
        className={`${baseInput} px-3.5 py-2.5 resize-none ${
          error ? 'border-red-500/60 focus:border-red-500/80' : ''
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
      {hint && !error && <p className="text-xs text-[#3a5070]">{hint}</p>}
    </div>
  )
})

/* ─── Select ─────────────────────────────────────────────────────────────── */
export const Select = forwardRef(function Select(
  { label, error, hint, options = [], placeholder, className = '', containerClass = '', ...props },
  ref
) {
  return (
    <div className={`space-y-1.5 ${containerClass}`}>
      {label && (
        <label className="block text-sm font-medium text-[#5a7a9a]">{label}</label>
      )}
      <select
        ref={ref}
        className={`${baseInput} h-10 px-3.5 cursor-pointer appearance-none ${
          error ? 'border-red-500/60' : ''
        } ${className}`}
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'right 12px center',
          paddingRight: '36px',
        }}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          typeof opt === 'string'
            ? <option key={opt} value={opt}>{opt}</option>
            : <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <p className="text-xs text-red-400">{error}</p>}
      {hint && !error && <p className="text-xs text-[#3a5070]">{hint}</p>}
    </div>
  )
})

export default Input
