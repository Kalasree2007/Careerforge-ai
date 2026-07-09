import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RiCheckLine, RiArrowDownSLine } from 'react-icons/ri'

/**
 * Dropdown — floating menu anchored to a trigger
 *
 * Usage (items-based):
 *   <Dropdown
 *     trigger={<Button>Options</Button>}
 *     items={[
 *       { label: 'Edit', icon: <RiEditLine />, onClick: fn },
 *       { divider: true },
 *       { label: 'Delete', icon: <RiDeleteLine />, danger: true, onClick: fn },
 *     ]}
 *   />
 */

export default function Dropdown({
  trigger,
  items = [],
  children,          // or render custom panel
  align = 'left',    // 'left' | 'right'
  width = 'w-52',
  className = '',
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} className={`relative inline-block ${className}`}>
      {/* Trigger */}
      <div onClick={() => setOpen(!open)} className="cursor-pointer">
        {trigger}
      </div>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -6 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className={`
              absolute z-50 top-full mt-2
              ${align === 'right' ? 'right-0' : 'left-0'}
              ${width}
              bg-[#16161f] border border-blue-500/[0.14] rounded-xl
              shadow-2xl shadow-black/50 overflow-hidden
            `}
            onClick={() => setOpen(false)}
          >
            {children || (
              <div className="py-1">
                {items.map((item, i) => {
                  if (item.divider) {
                    return <div key={i} className="my-1 border-t border-blue-500/[0.12]" />
                  }
                  return (
                    <button
                      key={i}
                      onClick={item.onClick}
                      disabled={item.disabled}
                      className={`
                        w-full flex items-center gap-8 px-4 py-2.5 text-sm
                        transition-colors duration-150
                        ${item.danger
                          ? 'text-red-400 hover:bg-red-500/10'
                          : 'text-[#94b4d4] hover:bg-[#0b1a30] hover:text-white'}
                        ${item.disabled ? 'opacity-40 cursor-not-allowed' : ''}
                      `}
                    >
                      {item.icon && (
                        <span className="text-base opacity-70">{item.icon}</span>
                      )}
                      <span className="flex-1 text-left">{item.label}</span>
                      {item.checked && <RiCheckLine className="text-blue-400" />}
                    </button>
                  )
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ─── SelectDropdown — styled native-replacement ─────────────────────────── */
export function SelectDropdown({
  options = [],
  value,
  onChange,
  placeholder = 'Select...',
  className = '',
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const selected = options.find((o) => o.value === value)

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-2 h-10 px-3.5
                   bg-[#0a1628] border border-blue-500/[0.14] rounded-lg
                   text-sm text-left transition-colors
                   hover:border-white/[0.16] focus:outline-none focus:border-indigo-500/70"
      >
        <span className={selected ? 'text-white' : 'text-[#3a5070]'}>
          {selected?.label || placeholder}
        </span>
        <RiArrowDownSLine
          className={`text-[#4a6080] transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 top-full mt-1.5 w-full
                       bg-[#16161f] border border-blue-500/[0.14] rounded-xl
                       shadow-xl shadow-black/40 overflow-hidden py-1 max-h-56 overflow-y-auto"
          >
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => { onChange?.(opt.value); setOpen(false) }}
                className={`
                  w-full flex items-center justify-between gap-8 px-4 py-2.5 text-sm text-left
                  transition-colors
                  ${value === opt.value
                    ? 'bg-blue-600/15 text-blue-300'
                    : 'text-[#94b4d4] hover:bg-[#0b1a30] hover:text-white'}
                `}
              >
                {opt.label}
                {value === opt.value && <RiCheckLine className="text-blue-400 shrink-0" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
